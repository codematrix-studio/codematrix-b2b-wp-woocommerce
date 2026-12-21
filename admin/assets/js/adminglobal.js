/**
*
* JavaScript file that has global action in the admin menu
*
*/
(function($){

	"use strict";

	$( document ).ready(function() {
		let b2bkingOfferProductSelectorObserver = null;

		// One controller owns all delegated listeners registered by initialize_elements().
		// AJAX page navigation calls initialize_elements() again, so the previous set
		// must be aborted before binding listeners for the replacement page.
		let b2bkingAdminEventsController = null;
		let b2bkingAdminPageGeneration = 0;
		const b2bkingAdminPageTimeouts = new Set();

		function clearAdminPageTimeouts() {
			b2bkingAdminPageTimeouts.forEach(function(timerId) {
				window.clearTimeout(timerId);
			});
			b2bkingAdminPageTimeouts.clear();
		}

		function scheduleAdminPageTimeout(callback, delay) {
			const generation = b2bkingAdminPageGeneration;
			const controller = b2bkingAdminEventsController;
			const timerId = window.setTimeout(function() {
				b2bkingAdminPageTimeouts.delete(timerId);
				if (generation !== b2bkingAdminPageGeneration ||
					controller !== b2bkingAdminEventsController ||
					!controller || controller.signal.aborted) {
					return;
				}
				callback();
			}, delay);
			b2bkingAdminPageTimeouts.add(timerId);
			return timerId;
		}

		function addNativeDelegatedHandler(type, selector, handler) {
			if (!b2bkingAdminEventsController) {
				b2bkingAdminEventsController = new AbortController();
			}

			document.body.addEventListener(type, function(event) {
				const target = event.target instanceof Element ? event.target : null;
				const matchedElement = target ? target.closest(selector) : null;
				if (matchedElement) {
					handler.call(matchedElement, event);
				}
			}, { signal: b2bkingAdminEventsController.signal });
		}

		function getB2BKingAdminLocalStorageItem(key) {
			try {
				return window.localStorage.getItem(key);
			} catch (error) {
				return null;
			}
		}

		function setB2BKingAdminLocalStorageItem(key, value) {
			try {
				window.localStorage.setItem(key, String(value));
			} catch (error) {
				// Collapsible pricing groups must remain usable when browser storage is blocked.
			}
		}

				const buttonclass = 'b2bking-btn-gray';

		let last_reports_loading_time = 0;
		let latest_reports_data = null;
		let rules_in_queue = 0;
		let last_toast_success_fired_time = Date.now();
		let page_slug = b2bking.pageslug;
		let old_page_slug = 'none';
		let b2bkingPageSwitchRequestId = 0;
		let b2bkingPageSwitchRequest = null;
		let b2bkingPageSwitchLoadingTimer = null;
		let b2bkingPageSwitchCssTimer = null;
		let b2bkingPageSwitchRenderTimer = null;
		let b2bkingReportsDataRequest = null;

		function showB2BKingAdminRequestError(context, error) {
			const title = b2bking.error || 'Request failed';
			const message = b2bking.ea_network_error || 'The request could not be completed. Please try again.';

			// Keep technical details out of the visible message and browser console.
			if (window.console && typeof window.console.warn === 'function') {
				window.console.warn('CodeMatrix B2B admin request failed: ' + context);
			}

			if (window.Swal && typeof window.Swal.fire === 'function') {
				window.Swal.fire({
					icon: 'error',
					title: title,
					text: message
				});
				return;
			}

			// SweetAlert may not be available on every WordPress admin screen.
			const notice = document.createElement('div');
			notice.className = 'notice notice-error';
			notice.setAttribute('role', 'alert');
			notice.textContent = message;
			const target = document.getElementById('wpbody-content') || document.getElementById('wpbody');
			if (target) {
				target.insertBefore(notice, target.firstChild);
			}
		}

		function b2bkingAdminSelect2Transport(params, success, failure, context) {
			const request = jQuery.ajax(params);
			request.done(success);
			request.fail(function(xhr, status, error) {
				if (status !== 'abort') {
					if (typeof failure === 'function') {
						failure(xhr, status, error);
					}
					showB2BKingAdminRequestError(context, error || status);
				}
			});
			return request;
		}

		function isCurrentAdminPage(generation, controller) {
			return generation === b2bkingAdminPageGeneration &&
				controller === b2bkingAdminEventsController &&
				!!controller && !controller.signal.aborted;
		}

		let b2bkingChartistAssetsPromise = null;
		let b2bkingCustomersTableStylePromise = null;
		let b2bkingCrmHubStylePromise = null;

		function ensureB2BKingCrmHubStyle() {
			const existingStyle = document.querySelector('link[href*="crm-hub.css"]');
			if (existingStyle && existingStyle.sheet) {
				return Promise.resolve();
			}

			if (b2bkingCrmHubStylePromise) {
				return b2bkingCrmHubStylePromise;
			}

			if (!b2bking.crmhubstyleurl) {
				return Promise.reject(new Error('CRM Hub stylesheet URL is unavailable.'));
			}

			b2bkingCrmHubStylePromise = loadB2BKingAdminStyle(
				b2bking.crmhubstyleurl,
				'b2bking-crm-hub-ajax-css'
			).catch(function(error) {
				b2bkingCrmHubStylePromise = null;
				throw error;
			});

			return b2bkingCrmHubStylePromise;
		}


		function ensureB2BKingCustomersTableStyle() {
			const existingStyle = document.querySelector('link[href*="customers-table.css"]');
			if (existingStyle && existingStyle.sheet) {
				return Promise.resolve();
			}

			if (b2bkingCustomersTableStylePromise) {
				return b2bkingCustomersTableStylePromise;
			}

			if (!b2bking.customerstableurl) {
				return Promise.reject(new Error('Customers table stylesheet URL is unavailable.'));
			}

			b2bkingCustomersTableStylePromise = loadB2BKingAdminStyle(
				b2bking.customerstableurl,
				'b2bking-customers-table-ajax-css'
			).catch(function(error) {
				b2bkingCustomersTableStylePromise = null;
				throw error;
			});

			return b2bkingCustomersTableStylePromise;
		}


		function loadB2BKingAdminScript(url, scriptId) {
			return new Promise(function(resolve, reject) {
				const existingScript = document.getElementById(scriptId);
				if (existingScript && existingScript.dataset.b2bkingLoaded === '1') {
					resolve();
					return;
				}

				const script = existingScript || document.createElement('script');
				script.id = scriptId;
				script.src = url;
				script.async = false;
				script.addEventListener('load', function() {
					script.dataset.b2bkingLoaded = '1';
					resolve();
				}, { once: true });
				script.addEventListener('error', function() {
					if (script.parentNode) script.parentNode.removeChild(script);
					reject(new Error('Admin script could not be loaded.'));
				}, { once: true });

				if (!existingScript) {
					document.head.appendChild(script);
				}
			});
		}

		function ensureB2BKingChartistAssets() {
			if (b2bkingChartistAssetsPromise) {
				return b2bkingChartistAssetsPromise;
			}

			if (!b2bking.chartiststyleurl) {
				return Promise.reject(new Error('Dashboard chart stylesheet URL is unavailable.'));
			}

			const existingChartistStyle = document.querySelector('link[href*="chartist.min.css"]');
			const chartistStylePromise = existingChartistStyle && existingChartistStyle.sheet
				? Promise.resolve()
				: loadB2BKingAdminStyle(b2bking.chartiststyleurl, 'b2bking-chartist-ajax-css');

			if (window.Chartist && typeof window.Chartist.Line === 'function' &&
				window.Chartist.plugins && typeof window.Chartist.plugins.tooltip === 'function') {
				b2bkingChartistAssetsPromise = chartistStylePromise.then(function() {});
				return b2bkingChartistAssetsPromise.catch(function(error) {
					b2bkingChartistAssetsPromise = null;
					throw error;
				});
			}

			if (!b2bking.chartisturl || !b2bking.chartisttooltipurl) {
				return Promise.reject(new Error('Dashboard chart asset URLs are unavailable.'));
			}

			let chartistPromise = Promise.resolve();
			if (!window.Chartist || typeof window.Chartist.Line !== 'function') {
				chartistPromise = loadB2BKingAdminScript(b2bking.chartisturl, 'b2bking-chartist-ajax-js');
			}

			b2bkingChartistAssetsPromise = chartistStylePromise.then(function() {
				return chartistPromise;
			}).then(function() {
				if (!window.Chartist || typeof window.Chartist.Line !== 'function') {
					throw new Error('Chartist did not initialize after its script loaded.');
				}
				if (window.Chartist.plugins && typeof window.Chartist.plugins.tooltip === 'function') {
					return;
				}
				return loadB2BKingAdminScript(b2bking.chartisttooltipurl, 'b2bking-chartist-tooltip-ajax-js');
			}).then(function() {
				if (!window.Chartist.plugins || typeof window.Chartist.plugins.tooltip !== 'function') {
					throw new Error('Chartist tooltip plugin did not initialize.');
				}
			});

			return b2bkingChartistAssetsPromise.catch(function(error) {
				b2bkingChartistAssetsPromise = null;
				throw error;
			});
		}
		let b2bkingReportExportAssetsPromise = null;

		function loadB2BKingAdminStyle(url, styleId) {
			return new Promise(function(resolve, reject) {
				const existingStyle = document.getElementById(styleId);
				if (existingStyle && existingStyle.dataset.b2bkingLoaded === '1') {
					resolve();
					return;
				}

				const style = existingStyle || document.createElement('link');
				style.id = styleId;
				style.rel = 'stylesheet';
				style.href = url;
				style.addEventListener('load', function() {
					style.dataset.b2bkingLoaded = '1';
					resolve();
				}, { once: true });
				style.addEventListener('error', function() {
					if (style.parentNode) style.parentNode.removeChild(style);
					reject(new Error('Reports export stylesheet could not be loaded.'));
				}, { once: true });

				if (!existingStyle) {
					document.head.appendChild(style);
				}
			});
		}

		function ensureB2BKingReportExportAssets() {
			const buttons = window.jQuery && window.jQuery.fn.dataTable &&
				window.jQuery.fn.dataTable.ext && window.jQuery.fn.dataTable.ext.buttons;
			if (window.jQuery && typeof window.jQuery.fn.DataTable === 'function' &&
				buttons && buttons.csvHtml5 && buttons.pdfHtml5 &&
				window.pdfMake && typeof window.pdfMake.createPdf === 'function') {
				return Promise.resolve();
			}

			if (b2bkingReportExportAssetsPromise) {
				return b2bkingReportExportAssetsPromise;
			}

			const assets = {
				datatable: b2bking.reportdatatablesurl,
				buttons: b2bking.reportdatatablesbuttonsurl,
				pdfmake: b2bking.reportpdfmakeurl,
				fonts: b2bking.reportvfsfontsurl,
				html5: b2bking.reportdatatableshtml5url,
				css: b2bking.reportdatatablescssurl
			};
			if (Object.keys(assets).some(function(key) { return !assets[key]; })) {
				return Promise.reject(new Error('Reports export asset URLs are unavailable.'));
			}

			b2bkingReportExportAssetsPromise = Promise.all([
				loadB2BKingAdminScript(assets.datatable, 'b2bking-report-datatables-js'),
				loadB2BKingAdminScript(assets.pdfmake, 'b2bking-report-pdfmake-js'),
				loadB2BKingAdminStyle(assets.css, 'b2bking-report-datatables-css')
			]).then(function() {
				return loadB2BKingAdminScript(assets.buttons, 'b2bking-report-datatables-buttons-js');
			}).then(function() {
				return loadB2BKingAdminScript(assets.fonts, 'b2bking-report-vfs-fonts-js');
			}).then(function() {
				return loadB2BKingAdminScript(assets.html5, 'b2bking-report-datatables-html5-js');
			}).then(function() {
				const loadedButtons = window.jQuery && window.jQuery.fn.dataTable &&
					window.jQuery.fn.dataTable.ext && window.jQuery.fn.dataTable.ext.buttons;
				if (!loadedButtons || !loadedButtons.csvHtml5 || !loadedButtons.pdfHtml5 ||
					!window.pdfMake || typeof window.pdfMake.createPdf !== 'function') {
					throw new Error('Reports CSV/PDF export extensions did not initialize.');
				}
			}).catch(function(error) {
				b2bkingReportExportAssetsPromise = null;
				throw error;
			});

			return b2bkingReportExportAssetsPromise;
		}

		const availablepages = ['groups', 'b2c_users', 'logged_out_users', 'customers', 'dashboard', 'reports', 'group_rules_pro', 'group_rules_pro_log', 'group_rule_pro_editor', 'dynamic_rules_pro', 'dynamic_rule_pro_editor', 'early_access'];
		const availablepagesb2bking = ['b2bking_groups', 'b2bking_b2c_users', 'b2bking_logged_out_users', 'b2bking_customers', 'b2bking_dashboard', 'b2bking_reports','b2bking_group_rules_pro','b2bking_group_rules_log','b2bking_group_rule_pro_editor', 'b2bking_dynamic_rules_pro', 'b2bking_dynamic_rule_pro_editor','b2bking_early_access'];
		const availableposts = ['b2bking_conversation', 'b2bking_offer', 'b2bking_rule', 'b2bking_custom_role', 'b2bking_custom_field','b2bking_group','b2bking_grule'];

		const pages_have_assets = ['group_rules_pro','group_rules_pro_log','group_rule_pro_editor', 'dynamic_rules_pro', 'dynamic_rule_pro_editor','early_access'];
		
		const page_css_assets = {
			'group_rules_pro': 'group-rules-pro.css',
			'group_rule_pro_editor': 'group-rule-pro-editor.css',
			'group_rules_pro_log': 'group-rules-pro-log.css',
			'dynamic_rules_pro': 'dynamic-rules-pro.css',
			'dynamic_rule_pro_editor': 'dynamic-rule-pro-editor.css',
			'early_access': 'access.css',
		};


		// if current menu open is b2bking, hide the update count
		if (jQuery('.toplevel_page_b2bking').hasClass('wp-menu-open')){
			// remove
			jQuery('.toplevel_page_b2bking').find('.wp-menu-name .update-plugins').css('display','none');
		}

		window.page_switch = function(switchto, userid = 0, ruleid = 0){

			// Only the latest navigation request may render into #wpbody-content.
			const pageSwitchRequestId = ++b2bkingPageSwitchRequestId;

			// Stop any previous request and page-specific timers before starting a new navigation.
			if (b2bkingPageSwitchRequest && typeof b2bkingPageSwitchRequest.abort === 'function') {
				b2bkingPageSwitchRequest.abort();
			}
			b2bkingPageSwitchRequest = null;

			if (b2bkingPageSwitchLoadingTimer) {
				clearTimeout(b2bkingPageSwitchLoadingTimer);
				b2bkingPageSwitchLoadingTimer = null;
			}
			if (b2bkingPageSwitchCssTimer) {
				clearTimeout(b2bkingPageSwitchCssTimer);
				b2bkingPageSwitchCssTimer = null;
			}
			if (b2bkingPageSwitchRenderTimer) {
				clearTimeout(b2bkingPageSwitchRenderTimer);
				b2bkingPageSwitchRenderTimer = null;
			}

			// Remove a previous navigation overlay before showing the new one.
			jQuery('#b2bking_admin_overlay, .b2bkingpreloader').remove();

			// 1. Replace current page content with loader
			// add overlay and loader
			jQuery('#wpbody-content').prepend('<div id="b2bking_admin_overlay"><img class="b2bking_loader_icon_button" src="'+b2bking.loaderurl+'">');

			// 2. Get page content
			const datavar = {
		        action: 'b2bking_get_page_content',
		        security: b2bking.security,
		        page: switchto,
		        userid: userid,
		        rule_id: ruleid
		    };

			// Timeout mechanism for loading issues
			b2bkingPageSwitchLoadingTimer = setTimeout(function(){
				b2bkingPageSwitchLoadingTimer = null;
				if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
					return;
				}
				if (jQuery('#b2bking_admin_overlay').length > 0) {
					const errorHtml = '<div style="' +
						'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(25, 24, 33, 0.95); ' +
						'display: flex; align-items: center; justify-content: center; z-index: 999999; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;' +
						'">' +
						'<div style="' +
						'background: white; border-radius: 12px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); ' +
						'padding: 40px; max-width: 480px; width: 90%; text-align: center; position: relative;' +
						'">' +
						'<div style="' +
						'width: 64px; height: 64px; background: linear-gradient(135deg, #906a1d, #b8860b); ' +
						'border-radius: 50%; margin: 0 auto 24px; display: flex; align-items: center; justify-content: center;' +
						'">' +
						'<svg width="32" height="32" viewBox="0 0 512 512" style="color: white;">' +
						'<path d="M104.426,139.813l83.563,83.781c14.344-13.766,26.781-25.703,36.109-34.672l-84.297-84.5l-10.313-45.719 L54.27,12.985L33.629,33.642L12.988,54.282l45.719,75.219L104.426,139.813z" fill="currentColor"/>' +
						'<path d="M358.363,276.298L481.926,399.47c22.781,22.766,22.781,59.688,0,82.469c-22.781,22.766-59.688,22.766-82.469,0 L275.895,358.767L358.363,276.298z" fill="currentColor"/>' +
						'<path d="M459.957,203.407c42.547-38.609,49.656-82.484,40.141-119.484c-0.281-2.938-0.984-5.406-3.547-7.25 l-8.563-7.016c-1.484-1.391-3.484-2.063-5.484-1.875c-2.016,0.203-3.844,1.234-5.031,2.875l-49.25,64.031 c-1.375,1.891-3.594,2.969-5.922,2.891l-17.875,1.313c-1.531-0.047-3.016-0.594-4.219-1.563l-34.531-29.266 c-1.406-1.141-2.328-2.766-2.563-4.563l-2.141-16.188c-0.25-1.781,0.203-3.594,1.266-5.063l46.109-62.641 c2.094-2.875,1.688-6.859-0.906-9.281l-11.188-8.75c-2.188-2.031-4.672-1.75-8.063-1.094 c-31.844,6.281-86.219,37.125-100.016,79.75c-12.156,37.516-7.922,63.969-7.922,63.969c0,21.141-6.953,41.516-15.5,50.063 L24.504,424.923c-0.469,0.422-0.922,0.859-1.375,1.313c-19.844,19.844-19.813,52.047-0.641,71.219s51.859,19.672,71.703-0.172 c0.922-0.922,1.813-1.875,2.641-2.859l231.672-250.438C357.004,218.61,413.426,245.642,459.957,203.407z" fill="currentColor"/>' +
						'</svg>' +
						'</div>' +
						'<h3 style="' +
						'color: #191821; font-size: 20px; font-weight: 600; margin: 0 0 12px; line-height: 1.3;' +
						'">Page Loading Issue Detected</h3>' +
						'<p style="' +
						'color: #666; font-size: 15px; line-height: 1.5; margin: 0 0 24px;' +
						'">The page is taking longer than expected to load. This is typically caused by a JavaScript error or plugin conflict in your WordPress admin.</p>' +
						'<div style="' +
						'background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 16px; margin: 0 0 24px; text-align: left;' +
						'">' +
						'<p style="' +
						'color: #495057; font-size: 14px; margin: 0; font-weight: 500;' +
						'">💡 <strong>Quick Solution:</strong> Click the button below to disable AJAX loading and use standard page navigation.</p>' +
						'</div>' +
						'<div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">' +
						'<button type="button" id="b2bking_disable_ajax_loading" style="' +
						'background: linear-gradient(135deg, #906a1d, #b8860b); color: white; border: none; ' +
						'padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 600; ' +
						'transition: all 0.2s ease; box-shadow: 0 4px 12px rgba(144, 106, 29, 0.3);' +
						'">Disable AJAX Loading</button>' +
						'<a href="https://b2bkingplugin.com/docs/issue-b2bking-pages-do-not-load-infinite-loading-icon/" target="_blank" style="' +
						'background: white; color: #191821; border: 2px solid #e9ecef; ' +
						'padding: 10px 20px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 500; ' +
						'transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px;' +
						'">' +
						'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="color: #906a1d;">' +
						'<path d="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z" fill="currentColor"/>' +
						'</svg>' +
						'Learn More' +
						'</a>' +
						'</div>' +
						'</div>' +
						'</div>';
					jQuery('#b2bking_admin_overlay').html(errorHtml);
					
					// Native hover listeners for the temporary admin error overlay.
					const disableAjaxButton = document.getElementById('b2bking_disable_ajax_loading');
					if (disableAjaxButton) {
						disableAjaxButton.addEventListener('mouseenter', function() {
							jQuery(this).css('transform', 'translateY(-2px)').css('box-shadow', '0 6px 16px rgba(144, 106, 29, 0.4)');
						});
						disableAjaxButton.addEventListener('mouseleave', function() {
							jQuery(this).css('transform', 'translateY(0)').css('box-shadow', '0 4px 12px rgba(144, 106, 29, 0.3)');
						});
					}
					document.querySelectorAll('#b2bking_admin_overlay a').forEach(function(link) {
						link.addEventListener('mouseenter', function() {
							jQuery(this).css('border-color', '#906a1d').css('color', '#906a1d');
						});
						link.addEventListener('mouseleave', function() {
							jQuery(this).css('border-color', '#e9ecef').css('color', '#191821');
						});
					});
					
					if (disableAjaxButton) {
						disableAjaxButton.addEventListener('click', function() {
							const originalButtonText = jQuery(this).text();
							jQuery(this).text('Disabling...').prop('disabled', true);
							jQuery.post(ajaxurl, {
								action: 'b2bking_disable_ajax_loading',
								security: b2bking.security
							}, function() {
								location.reload();
							}).fail(function(xhr, status, error) {
								jQuery(disableAjaxButton).text(originalButtonText).prop('disabled', false);
								showB2BKingAdminRequestError('Disable AJAX loading setting', error || status);
							});
						});
					}
				}
			}, 7000);

			const pageSwitchRequest = jQuery.post(ajaxurl, datavar, function(response){

				// Ignore late responses from a navigation that has already been superseded.
				if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
					return;
				}

				if (b2bkingPageSwitchRequest === pageSwitchRequest) {
					b2bkingPageSwitchRequest = null;
				}

				// Clear timeout if request completes successfully.
				if (b2bkingPageSwitchLoadingTimer) {
					clearTimeout(b2bkingPageSwitchLoadingTimer);
					b2bkingPageSwitchLoadingTimer = null;
				}

				// The endpoint can return a WordPress JSON error even when HTTP succeeds.
				// Keep the current page intact unless the response contains non-empty HTML.
				if (typeof response !== 'string' || response.trim() === '') {
					jQuery('#b2bking_admin_overlay').remove();
					showB2BKingAdminRequestError(
						'Admin page navigation',
						(response && response.data) || b2bking.error
					);
					return;
				}

				// the current one becomes the old one
				old_page_slug = page_slug;

				// Customers table styles are loaded on demand for AJAX navigation.
				if (switchto === 'customers') {
					const preloaderhtml = '<div id="b2bking_admin_overlay"><img class="b2bking_loader_icon_button" src="' + b2bking.loaderurl + '"></div>';
					jQuery('#wpbody-content').html(preloaderhtml + '<div style="display:none">' + response + '</div>');

					const renderCustomersAjaxPage = function() {
						if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
							return;
						}
						jQuery('#b2bking_admin_overlay').remove();
						jQuery('#wpbody-content div[style*="display:none"]').show().removeAttr('style');
						jQuery(document).trigger('b2bking_ajax_page_loaded');
					};

					ensureB2BKingCrmHubStyle().then(ensureB2BKingCustomersTableStyle).then(renderCustomersAjaxPage).catch(function(error) {
						if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
							return;
						}
					// Keep the Customers page usable even if its optional stylesheet fails.
						renderCustomersAjaxPage();
						showB2BKingAdminRequestError('Customers table stylesheet loading', error.message);
					});
				} else if (switchto === 'dashboard' || switchto === 'reports'){
					const preloaderhtml = '<div class="b2bkingpreloader"><img class="b2bking_loader_icon_button" src="'+b2bking.loaderurl+'"></div>';
					jQuery('#wpbody-content').html(preloaderhtml);

					const renderAjaxAdminPage = function() {
						if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
							return;
						}
					b2bkingPageSwitchRenderTimer = setTimeout(function(){
						b2bkingPageSwitchRenderTimer = null;
						if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
							return;
						}
						jQuery('.b2bkingpreloader').after(response);
						// Notify editor modules after AJAX content has replaced the previous page.
						jQuery(document).trigger('b2bking_ajax_page_loaded');
					}, 10);
					};

					if (switchto === 'reports') {
						ensureB2BKingReportExportAssets().then(renderAjaxAdminPage).catch(function(error) {
							if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
								return;
							}
						// Keep the report page usable even if an export library fails to load.
						renderAjaxAdminPage();
						showB2BKingAdminRequestError('Reports CSV/PDF export assets', error.message);
					});
					} else {
						renderAjaxAdminPage();
					}
				} else {
					// if pages have assets, show overlay until assets are loaded
					if (pages_have_assets.includes(switchto)){

						// show content with overlay until assets load
						jQuery('#wpbody-content').html('<div id="b2bking_admin_overlay"><img class="b2bking_loader_icon_button" src="'+b2bking.loaderurl+'"></div><div style="display:none">'+response+'</div>');
						
						// Poll for CSS to load
						const checkCSS = function() {
							b2bkingPageSwitchCssTimer = null;
							if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
								return;
							}
							const cssFile = page_css_assets[switchto];
							const cssLink = document.querySelector('link[href*="' + cssFile + '"]');
							const cssLoaded = cssLink && cssLink.sheet;
							
							if (cssLoaded) {
								// CSS ready, remove overlay and show content
								jQuery('#b2bking_admin_overlay').remove();
								jQuery('#wpbody-content div[style*="display:none"]').show().removeAttr('style');
								// CSS is ready and the new page markup is visible; release the previous editor instance.
								jQuery(document).trigger('b2bking_ajax_page_loaded');
								
								// Scroll to top when opening rule editor
								if (switchto === 'dynamic_rule_pro_editor' || switchto === 'group_rule_pro_editor') {
									jQuery('html, body').scrollTop(0);
								}
							} else {
								// CSS not ready, check again in 100ms
								b2bkingPageSwitchCssTimer = setTimeout(checkCSS, 100);
							}
						};
						checkCSS();
					} else {
						// no assets, show page directly
						jQuery('#wpbody-content').html(response);
						jQuery(document).trigger('b2bking_ajax_page_loaded');
					}
				}

				// if pageslug contains user, remove it
				let slugtemp = page_slug.split('&user=')[0];			

				// remove current page slug and set new page slug
				jQuery('body').removeClass('admin_page_'+slugtemp);
				jQuery('body').removeClass('b2bking_page_'+slugtemp);
				jQuery('body').removeClass('toplevel_page_b2bking');

				if (b2bking.whitelabelname !== 'b2bking'){
					jQuery('body').removeClass(b2bking.whitelabelname+'_page_'+slugtemp);
				}

				jQuery('#b2bking_admin_style-css').prop('disabled', true);
				jQuery('#b2bking_style-css').prop('disabled', true);
				jQuery('#semantic-css').prop('disabled', true);


				// remove post php because page switch can never switch to a single post yet
				jQuery('body').removeClass('post-php');

				let new_page_slug = 'b2bking_'+switchto;

				// if post type, remove 'b2bking_edit'
				if (new_page_slug.startsWith('b2bking_edit')){
					new_page_slug = new_page_slug.split('b2bking_edit_')[1];	
				}

				if (userid!== 0){
					new_page_slug = new_page_slug+'&user='+userid;
				}

				// link difference between pages and posts
				let newlocation = window.location.href.replace('='+page_slug,'='+new_page_slug);

				// removed paged
				newlocation = newlocation.split('&paged=')[0];
				newlocation = newlocation.split('&action=edit')[0];
				
				// Clean up rule_id parameters - remove all existing rule_id parameters first
				newlocation = newlocation.replace(/&rule_id=[^&]*/g, '');
				newlocation = newlocation.replace(/\?rule_id=[^&]*&/, '?');
				newlocation = newlocation.replace(/\?rule_id=[^&]*$/, '');
				
				// Add rule_id parameter only if ruleid is not 0
				if (ruleid !== 0) {
					// Add rule_id parameter
					if (newlocation.includes('?')) {
						newlocation += '&rule_id=' + ruleid;
					} else {
						newlocation += '?rule_id=' + ruleid;
					}
				}

				if (newlocation.includes('admin.php?page=') && availableposts.includes(new_page_slug)){
					newlocation = newlocation.replace('admin.php?page=','edit.php?post_type=');
				}

				if (newlocation.includes('edit.php?post_type=') && ( availablepages.includes(new_page_slug) || availablepagesb2bking.includes(new_page_slug)) ){
					newlocation = newlocation.replace('edit.php?post_type=','admin.php?page=');
				}

				if (newlocation.includes('post.php?post=') && ( availablepages.includes(new_page_slug) || availablepagesb2bking.includes(new_page_slug)) ){
					newlocation = newlocation.replace('post.php?post=','admin.php?page=');
				}

				if (newlocation.includes('post.php?post=') && availableposts.includes(new_page_slug)){
					newlocation = newlocation.replace('post.php?post=','edit.php?post_type=');
				}

				// set page url
				window.history.pushState('b2bking_'+switchto, '', newlocation);

				page_slug = new_page_slug;

				// if pageslug contains user, remove it
				slugtemp = page_slug.split('&user=')[0];
				jQuery('body').addClass('b2bking_page_'+slugtemp);

				jQuery('body').removeClass('b2bking_page_initial');
				jQuery('body').addClass('b2bking_page_not_initial');

				if (b2bking.whitelabelname !== 'b2bking'){
					jQuery('body').addClass(b2bking.whitelabelname+'_page_'+slugtemp);
				}

				// expand b2bking menu if not already open (expanded)
				$('.toplevel_page_b2bking').removeClass('wp-not-current-submenu');
				$('.toplevel_page_b2bking').addClass('wp-has-current-submenu wp-menu-open');

				
				// initialize JS
				initialize_elements();

				initialize_on_b2bking_page_load();

				// Scroll to top when opening rule editor
				if (switchto === 'dynamic_rule_pro_editor' || switchto === 'group_rule_pro_editor') {
					jQuery('html, body').scrollTop(0);
				}

				// remove browser 'Leave Page?' warning
				jQuery(window).off('beforeunload');



			}).fail(function(xhr, status, error) {
				// An aborted request belongs to an older navigation and must not
				// remove the loader or display an error over the newer page.
				if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
					return;
				}
				if (b2bkingPageSwitchRequest === pageSwitchRequest) {
					b2bkingPageSwitchRequest = null;
				}
				if (b2bkingPageSwitchLoadingTimer) {
					clearTimeout(b2bkingPageSwitchLoadingTimer);
					b2bkingPageSwitchLoadingTimer = null;
				}
				if (b2bkingPageSwitchCssTimer) {
					clearTimeout(b2bkingPageSwitchCssTimer);
					b2bkingPageSwitchCssTimer = null;
				}
				if (b2bkingPageSwitchRenderTimer) {
					clearTimeout(b2bkingPageSwitchRenderTimer);
					b2bkingPageSwitchRenderTimer = null;
				}
				// The previous page remains in the document beneath the overlay.
				jQuery('#b2bking_admin_overlay, .b2bkingpreloader').remove();
				showB2BKingAdminRequestError('admin page navigation', error || status);
			});

			b2bkingPageSwitchRequest = pageSwitchRequest;
		};

		if (window.location.href.indexOf("b2bking") > -1) {
			jQuery('body').addClass('b2bking_page_initial');
		}

		initialize_elements();

		// Делегированная нативная обработка переходов между разделами админки.
		document.body.addEventListener('click', function(event) {
			const navigationActions = [
				{ selector: '.b2bking_admin_groups_main_container_main_row_right_box_first', page: 'b2c_users' },
				{ selector: '.b2bking_admin_groups_main_container_main_row_right_box_second', page: 'logged_out_users' },
				{ selector: '.b2bking_above_top_title_button_right_button, .b2bking_go_groups', page: 'groups' },
				{ selector: '.b2bking_go_edit_grules', page: 'edit_b2bking_grule', after: function() { $('.post-php.post-type-b2bking_grule .page-title-action').after(linkstext4); } },
				{ selector: '.b2bking_go_edit_conversations', page: 'edit_b2bking_conversation', after: function() { $('.post-php.post-type-b2bking_conversation .page-title-action').after(linkstext5); } },
				{ selector: '.b2bking_go_edit_offers', page: 'edit_b2bking_offer', after: function() { $('.post-php.post-type-b2bking_offer .page-title-action').after(linkstext6); } },
				{ selector: '.b2bking_go_edit_rules', page: 'edit_b2bking_rule', after: function() { $('.post-php.post-type-b2bking_rule .page-title-action').after(linkstext7); } },
				{ selector: '.b2bking_go_edit_roles', page: 'edit_b2bking_custom_role', after: function() { $('.post-php.post-type-b2bking_custom_role .page-title-action').after(linkstext8); } },
				{ selector: '.b2bking_go_edit_fields', page: 'edit_b2bking_custom_field', after: function() { $('.post-php.post-type-b2bking_custom_field .page-title-action').after(linkstext9); } },
				{ selector: '.b2bking_admin_groups_main_container_main_row_left_box, .b2bking_go_edit_groups', page: 'edit_b2bking_group', after: function() {
					const backLink = '<a href="' + b2bking.groupspage + '" class="page-title-action b2bking_go_groups">' + b2bking.goback_text + '</a>';
					setTimeout(function() { $('.page-title-action').after(backLink); }, 650);
				} }
			];

			for (const action of navigationActions) {
				if (!event.target.closest(action.selector)) {
					continue;
				}
				if (b2bking.ajax_pages_load === 'enabled') {
					event.preventDefault();
					page_switch(action.page);
					if (action.after) {
						const afterRequestId = b2bkingPageSwitchRequestId;
						setTimeout(function() {
							if (afterRequestId === b2bkingPageSwitchRequestId) {
								action.after();
							}
						}, 650);
					}
				}
				break;
			}
		});

		const linkstext = '<a href="'+b2bking.groupspage+'" class="page-title-action b2bking_go_groups">'+b2bking.goback_text+'</a>';
		setTimeout(function(){
			$('.edit-php.post-type-b2bking_group .page-title-action').after(linkstext);
		}, 650);

		const linkstext3 = '<a href="'+b2bking.b2bgroups_link+'" class="page-title-action b2bking_go_edit_groups">'+b2bking.goback_text+'</a>';
		setTimeout(function(){
			$('.post-php.post-type-b2bking_group .page-title-action').after(linkstext3);
		}, 650);

		// Кнопка возврата из редактирования правила группы.
		const linkstext4 = '<a href="'+b2bking.group_rules_link+'" class="page-title-action b2bking_go_edit_grules">'+b2bking.goback_text+'</a>';
		setTimeout(function(){
			$('.post-php.post-type-b2bking_grule .page-title-action').after(linkstext4);
		}, 650);

		// Кнопки возврата из редактирования сущностей.
		const linkstext5 = '<a href="'+b2bking.conversations_link+'" class="page-title-action b2bking_go_edit_conversations">'+b2bking.goback_text+'</a>';
		setTimeout(function(){
			$('.post-php.post-type-b2bking_conversation .page-title-action').after(linkstext5);
		}, 650);

		const linkstext6 = '<a href="'+b2bking.offers_link+'" class="page-title-action b2bking_go_edit_offers">'+b2bking.goback_text+'</a>';
		setTimeout(function(){
			$('.post-php.post-type-b2bking_offer .page-title-action').after(linkstext6);
		}, 650);

		const linkstext7 = '<a href="'+b2bking.dynamic_rules_link+'" class="page-title-action b2bking_go_edit_rules">'+b2bking.goback_text+'</a>';
		setTimeout(function(){
			$('.post-php.post-type-b2bking_rule .page-title-action').after(linkstext7);
		}, 650);

		const linkstext8 = '<a href="'+b2bking.roles_link+'" class="page-title-action b2bking_go_edit_roles">'+b2bking.goback_text+'</a>';
		setTimeout(function(){
			$('.post-php.post-type-b2bking_custom_role .page-title-action').after(linkstext8);
		}, 650);

		const linkstext9 = '<a href="'+b2bking.roles_link+'" class="page-title-action b2bking_go_edit_fields">'+b2bking.goback_text+'</a>';
		setTimeout(function(){
			$('.post-php.post-type-b2bking_custom_field .page-title-action').after(linkstext9);
		}, 650);



		
		function initialize_elements(){
			// Invalidate callbacks and cancel the previous page's read-only reports request.
			b2bkingAdminPageGeneration++;
			clearAdminPageTimeouts();
			if (b2bkingReportsDataRequest && typeof b2bkingReportsDataRequest.abort === 'function') {
				b2bkingReportsDataRequest.abort();
			}
			b2bkingReportsDataRequest = null;
			if (b2bkingAdminEventsController) {
				b2bkingAdminEventsController.abort();
			}
			b2bkingAdminEventsController = new AbortController();

			// Move header to top of page
			jQuery('#wpbody-content').prepend(jQuery('#b2bking_admin_header_bar').detach());


			/* Customers */
			//initialize admin customers table if function exists (we are in the Customers panel)
			if (typeof $('#b2bking_admin_customers_table').DataTable === "function") { 
				if (parseInt(b2bking.b2bking_customers_panel_ajax_setting) !== 1){
					$('#b2bking_admin_customers_table').DataTable({
						"retrieve": true,
						"stateSave": true,
						"stateSaveParams": function (settings, data) {
							return {
								time: data.time,
								start: 0,
								length: data.length,
								order: data.order,
								search: data.search,
								columns: data.columns
							};
						},
						"stateLoadParams": function (settings, data) {
							data.start = 0;
							return data;
						},
			            "language": {
			                "url": b2bking.datatables_folder+b2bking.purchase_lists_language_option+'.json'
			            },
			            dom: 'Brtip',
			            buttons: {
			                buttons: [
			                    { extend: 'csvHtml5', className: buttonclass, text: '↓ CSV', exportOptions: { columns: ":visible" } },
			                    {
	                                extend: 'pdfHtml5',
	                                className: buttonclass,
	                                text: '↓ PDF',
	                                exportOptions: { columns: ":visible" },
	                                customize: function(doc) {
	                                    if(b2bking.pdf_download_font !== 'standard'){
	                                        pdfMake.fonts = {
	                                            Customfont: {
	                                                normal: b2bking.pdf_download_font,
	                                                bold: b2bking.pdf_download_font,
	                                                italics: b2bking.pdf_download_font,
	                                                bolditalics: b2bking.pdf_download_font
	                                            }
	                                        };
	                                        doc.defaultStyle = {
	                                            font: 'Customfont'
	                                        };
	                                    }
	                                }
	                            },
	                            { extend: 'print', className: buttonclass, text: b2bking.print, exportOptions: { columns: ":visible" } },
			                    { extend: 'colvis', className: buttonclass, text: b2bking.edit_columns },
			                ]
			            },
			        });

			        
				} else {
		       		$('#b2bking_admin_customers_table').DataTable({
		       			"retrieve": true,
		       			"language": {
		       			    "url": b2bking.datatables_folder+b2bking.purchase_lists_language_option+'.json'
		       			},
		       			"processing": true,
		       			"serverSide": true,
		       			"ordering": false,
		       			"info": true,
		       		    "ajax": {
		       		   		"url": ajaxurl,
		       		   		"type": "POST",
		       		   		"data":{
		       		   			action: 'b2bking_admin_customers_ajax',
		       		   			security: b2bking.security,
		       		   		}
		       		   	},
		       		    "stateSave": true,
		       		    "stateSaveParams": function (settings, data) {
		       		        // Only save column visibility and search state, not pagination
		       		        return {
		       		            time: data.time,
		       		            start: 0, // Always start from first page
		       		            length: data.length,
		       		            order: data.order,
		       		            search: data.search,
		       		            columns: data.columns
		       		        };
		       		    },
		       		    "stateLoadParams": function (settings, data) {
		       		        // Always load from first page but keep other settings
		       		        data.start = 0;
		       		        return data;
		       		    },
			            dom: 'Brtip',
			            buttons: {
			                buttons: [
			                    { extend: 'csvHtml5', className: buttonclass, text: '↓ CSV', exportOptions: { columns: ":visible" } },
    		                    {
                                    extend: 'pdfHtml5',
                                    className: buttonclass,
                                    text: '↓ PDF',
                                    exportOptions: { columns: ":visible" },
                                    customize: function(doc) {
                                        if(b2bking.pdf_download_font !== 'standard'){
                                            pdfMake.fonts = {
                                                Customfont: {
                                                    normal: b2bking.pdf_download_font,
                                                    bold: b2bking.pdf_download_font,
                                                    italics: b2bking.pdf_download_font,
                                                    bolditalics: b2bking.pdf_download_font
                                                }
                                            };
                                            doc.defaultStyle = {
                                                font: 'Customfont'
                                            };
                                        }
                                    }
                                },
                                { extend: 'print', className: buttonclass, text: b2bking.print, exportOptions: { columns: ":visible" } },
			                    { extend: 'colvis', className: buttonclass, text: b2bking.edit_columns },
			                ]
			            },

		            });
				}

				// Custom toolbar bindings for customers table
				if ($('#b2bking_admin_customers_table').length) {
					const customersTable = $('#b2bking_admin_customers_table').DataTable();

					// Clear any saved search state on page load
					customersTable.search('').draw();
					$('#b2bking_dt_search_input').val('');

					// Replace empty-table message with image on each draw;
					// also re-inject the length wrapper inside dataTables_info (DT overwrites it on draw)
					const noProductsImg = $('#b2bking_admin_customers_table').data('noproducts-img');
					customersTable.on('draw', function() {
						const $empty = $('#b2bking_admin_customers_table tbody td.dataTables_empty');
						if ($empty.length) {
							$empty.html('<img src="' + noProductsImg + '" class="b2bking-dt-noresults-img" alt=""><span class="b2bking-dt-noresults-text">' + b2bking.no_customers_found + '</span>');
						}
						// Re-prepend the length wrapper if DT wiped it
						if (!$('#b2bking_dt_length_wrapper').parent().is('#b2bking_admin_customers_table_info')) {
							$('#b2bking_admin_customers_table_info').prepend($lengthWrapper);
						}
					});

					// Customer-table interactions use native delegation because DataTables redraws its rows.
					if (!document.documentElement.dataset.b2bkingCustomerTableHandlersBound) {
						document.documentElement.dataset.b2bkingCustomerTableHandlersBound = '1';
						document.addEventListener('click', function(event) {
							const target = event.target;
						const approvalBadge = target.closest('#b2bking_admin_customers_table .approval_badge.pending');
						if (approvalBadge && !target.closest('a')) {
							const approvalLink = approvalBadge.querySelector('a');
							if (approvalLink && approvalLink.href) {
								window.location.href = approvalLink.href;
							}
							return;
						}

						const crmIcon = target.closest('#b2bking_admin_customers_table .b2bking-crm-icon');
						if (crmIcon) {
							event.stopPropagation();
							const tab = crmIcon.dataset.tab || 'overview';
							const userId = crmIcon.dataset.userId;
							Swal.fire({
								width: 700,
								padding: 0,
								backdrop: 'rgba(15,17,23,0.25)',
								showCloseButton: true,
								showConfirmButton: false,
								customClass: { popup: 'b2bking-crm-swal-popup', closeButton: 'b2bking-crm-close-btn' },
								showClass: { popup: 'b2bking-crm-swal-enter', backdrop: 'swal2-backdrop-show' },
								hideClass: { popup: 'b2bking-crm-swal-exit', backdrop: 'swal2-backdrop-hide' },
								didOpen: function() {
									Swal.showLoading();
									const crmPopup = Swal.getPopup();
									$.post(ajaxurl, { action: 'b2bking_crm_panel', security: b2bking.security, user_id: userId, tab: tab }, function(response) {
										if (Swal.getPopup() !== crmPopup) return;
										if (typeof response !== 'string' || response.trim() === '') {
											const responseMessage = response && typeof response.data === 'string'
												? response.data
												: (b2bking.ea_network_error || b2bking.error || 'The CRM panel returned an invalid response.');
											if (window.console && typeof window.console.warn === 'function') {
												window.console.warn('CodeMatrix B2B admin: CRM panel returned an invalid response.', response);
											}
											Swal.update({ text: responseMessage, showCloseButton: true, showConfirmButton: false });
											Swal.hideLoading();
											return;
										}
										Swal.update({ html: response, showCloseButton: true, showConfirmButton: false });
										Swal.hideLoading();
										$(document).trigger('b2bking_crm_panel_loaded');
									}).fail(function(xhr, status, error) {
										if (Swal.getPopup() !== crmPopup) return;
										if (window.console && typeof window.console.warn === 'function') {
											window.console.warn('CodeMatrix B2B admin: CRM panel request failed.', error || status);
										}
										Swal.update({
											text: b2bking.ea_network_error || b2bking.error || 'The CRM panel could not be loaded. Please try again.',
											showCloseButton: true,
											showConfirmButton: false
										});
										Swal.hideLoading();
									});
								}
							});
							return;
						}

						const searchToggle = target.closest('#b2bking_dt_search_toggle');
						if (searchToggle) {
							const searchInput = document.getElementById('b2bking_dt_search_input');
							if (searchInput) {
								searchInput.classList.toggle('b2bking-dt-search-collapsed');
								if (!searchInput.classList.contains('b2bking-dt-search-collapsed')) {
									searchInput.focus();
								}
							}
							return;
						}


						});
					}

					// Customer-table controls use native listeners that survive DataTables redraws.


					// Search toggle is handled by the native delegated customer-table listener.

					// Native delegated controls survive DataTables redraws and menu reconstruction.
					document.addEventListener('keyup', function(event) {
						if (event.target.matches('#b2bking_dt_search_input')) {
							customersTable.search(event.target.value).draw();
						}
					}, { signal: b2bkingAdminEventsController.signal });
					document.addEventListener('change', function(event) {
						if (event.target.matches('#b2bking_dt_length_select')) {
							customersTable.page.len(event.target.value).draw();
						}
					}, { signal: b2bkingAdminEventsController.signal });

					// Length select — injected before the info text once DataTables signals fully ready.
					const $lengthSelect = $('<select id="b2bking_dt_length_select" class="b2bking-dt-toolbar-select"><option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option></select>');
					const $lengthWrapper = $('<div id="b2bking_dt_length_wrapper" class="b2bking-dt-length-wrapper"></div>')
						.append($('<span class="b2bking-dt-length-label">Rows:</span>'))
						.append($lengthSelect);
					$('#b2bking_admin_customers_table').one('init.dt', function() {
						$lengthSelect.val(customersTable.page.len());
						$('#b2bking_admin_customers_table_info').prepend($lengthWrapper);
					});

					// Export and column-visibility dropdown interactions use one native document listener.
					document.addEventListener('click', function(event) {
						const target = event.target;
						const exportToggle = target.closest('#b2bking_dt_export_toggle');
						if (exportToggle) {
							event.stopPropagation();
							const exportMenu = document.getElementById('b2bking_dt_export_menu');
							if (exportMenu) {
								exportMenu.style.display = window.getComputedStyle(exportMenu).display === 'none' ? 'block' : 'none';
							}
							return;
						}

						const exportItem = target.closest('.b2bking-dt-dropdown-item[data-export]');
						if (exportItem) {
							customersTable.button('.buttons-' + exportItem.dataset.export).trigger();
							const exportMenu = document.getElementById('b2bking_dt_export_menu');
							if (exportMenu) {
								exportMenu.style.display = 'none';
							}
							return;
						}

						const colvisButton = target.closest('#b2bking_dt_colvis_btn');
						if (colvisButton) {
							event.stopPropagation();
							bkBuildColvisMenu();
							const colvisMenu = document.getElementById('b2bking_dt_colvis_menu');
							if (colvisMenu) {
								colvisMenu.style.display = window.getComputedStyle(colvisMenu).display === 'none' ? 'block' : 'none';
							}
							return;
						}

						if (!target.closest('#b2bking_dt_export_toggle, #b2bking_dt_export_menu')) {
							const exportMenu = document.getElementById('b2bking_dt_export_menu');
							if (exportMenu) {
								exportMenu.style.display = 'none';
							}
						}
						if (!target.closest('#b2bking_dt_colvis_btn, #b2bking_dt_colvis_menu')) {
							const colvisMenu = document.getElementById('b2bking_dt_colvis_menu');
							if (colvisMenu) {
								colvisMenu.style.display = 'none';
							}
						}
					}, { signal: b2bkingAdminEventsController.signal });

					// Column visibility — custom dropdown using DataTables column API.
					function bkBuildColvisMenu() {
						const $menu = $('#b2bking_dt_colvis_menu').empty();
						customersTable.columns().every(function() {
							const col = this;
							const title = $(col.header()).text().trim();
							const item = $('<button class="b2bking-dt-dropdown-item b2bking-dt-colvis-item">')
								.toggleClass('b2bking-dt-colvis-active', col.visible())
								.text(title);
							item[0].addEventListener('click', function(event) {
								event.stopPropagation();
								col.visible(!col.visible());
								this.classList.toggle('b2bking-dt-colvis-active', col.visible());
							});
							item.appendTo($menu);
						});
					}
				}
			}

			// CRM Hub interactions use delegated native events so dynamically loaded profile panels work.
			// Bind once because initialize_elements() can run again after AJAX page navigation.
			if (!document.documentElement.dataset.b2bkingCrmHandlersBound) {
				document.documentElement.dataset.b2bkingCrmHandlersBound = '1';

				const crmPost = function(data) {
					const body = new URLSearchParams();
					Object.keys(data).forEach(function(key) {
						body.set(key, data[key] === undefined || data[key] === null ? '' : String(data[key]));
					});
					return fetch(ajaxurl, {
						method: 'POST',
						credentials: 'same-origin',
						headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
						body: body.toString()
					});
				};

				const crmTriggerDownload = function(url, filename) {
					const link = document.createElement('a');
					link.href = url;
					if (filename !== undefined) {
						link.download = filename;
					}
					document.body.appendChild(link);
					link.click();
					link.remove();
				};

				document.addEventListener('click', async function(event) {
					const eventTarget = event.target instanceof Element ? event.target : null;
					const target = eventTarget ? eventTarget.closest(
						'.b2bking-crm-tab-btn, .b2bking-crm-save-notes, .b2bking-crm-file-dl-reg, ' +
						'.b2bking-crm-file-dl, .b2bking-crm-file-view, .b2bking-crm-file-del, .b2bking-crm-upload-btn'
					) : null;
					if (!target) {
						return;
					}

					if (target.matches('.b2bking-crm-tab-btn')) {
						const panel = target.closest('.b2bking-crm-panel');
						if (!panel) {
							return;
						}
					const tab = target.dataset.tab;
					panel.querySelectorAll('.b2bking-crm-tab-btn').forEach(function(button) {
						button.classList.toggle('active', button === target);
					});
					panel.querySelectorAll('.b2bking-crm-tab-pane').forEach(function(pane) {
						pane.classList.toggle('active', pane.dataset.tab === tab);
					});
					document.dispatchEvent(new CustomEvent('b2bking_crm_tab_changed', { detail: tab }));
						return;
					}

					if (target.matches('.b2bking-crm-save-notes')) {
						const notesWrap = target.closest('.b2bking-crm-notes-wrap');
						const notesField = notesWrap ? notesWrap.querySelector('.b2bking-crm-notes-textarea') : null;
						const status = notesWrap ? notesWrap.querySelector('.b2bking-crm-notes-status') : null;
						target.disabled = true;
						try {
							const notesResponse = await crmPost({
								action: 'b2bking_crm_save_notes',
								security: b2bking.security,
								user_id: target.dataset.userId,
								notes: notesField ? notesField.value : ''
							});
							const notesResult = await notesResponse.json();
							if (!notesResponse.ok) {
								throw new Error('CRM notes request failed');
							}
							if (status) {
								status.textContent = notesResult.success ? b2bking.saved : b2bking.error;
								status.hidden = false;
								status.style.display = 'inline';
								window.setTimeout(function() { status.style.display = ''; }, 2000);
							}
						} catch (error) {
							if (status) {
								status.textContent = b2bking.error;
								status.hidden = false;
								status.style.display = 'inline';
							}
						} finally {
							target.disabled = false;
						}
						return;
					}

					if (target.matches('.b2bking-crm-file-dl-reg')) {
						const registrationAttachment = target.dataset.attachment;
						if (parseInt(b2bking.download_go_to_file, 10) === 1) {
							try {
								const registrationResponse = await crmPost({
									action: 'b2bkinghandledownloadrequest',
									security: b2bking.security,
									attachment: registrationAttachment
								});
								if (!registrationResponse.ok) {
									throw new Error('CRM registration attachment request failed');
								}
								const registrationUrl = (await registrationResponse.text()).trim();
								if (!registrationUrl) {
									throw new Error('CRM registration attachment URL was empty');
								}
								crmTriggerDownload(registrationUrl, registrationUrl.split('/').pop());
							} catch (error) {
								showB2BKingAdminRequestError('CRM registration attachment download', error);
							}
						} else if (parseInt(b2bking.download_go_to_file, 10) === 2) {
							window.open(b2bking.adminurl + 'upload.php?item=' + encodeURIComponent(registrationAttachment), '_blank');
						} else {
							const downloadUrl = new URL(b2bking.ajaxurl, window.location.href);
							downloadUrl.searchParams.set('action', 'b2bkinghandledownloadrequest');
							downloadUrl.searchParams.set('security', b2bking.security);
						downloadUrl.searchParams.set('attachment', registrationAttachment);
							crmTriggerDownload(downloadUrl.toString(), '');
						}
						return;
					}

					if (target.matches('.b2bking-crm-file-dl, .b2bking-crm-file-view')) {
						try {
							const fileResponse = await crmPost({
								action: 'b2bking_crm_download_file',
								security: b2bking.security,
								attachment_id: target.dataset.attachment,
								user_id: target.dataset.userId
							});
							const fileResult = await fileResponse.json();
							if (!fileResponse.ok || !fileResult.success || !fileResult.data || !fileResult.data.url) {
								throw new Error('CRM file download request failed');
							}
							if (target.matches('.b2bking-crm-file-view')) {
								window.open(fileResult.data.url, '_blank');
							} else {
								crmTriggerDownload(fileResult.data.url, fileResult.data.url.split('/').pop());
							}
						} catch (error) {
							showB2BKingAdminRequestError('CRM file download or preview', error);
						}
						return;
					}

					if (target.matches('.b2bking-crm-file-del')) {
						const fileRow = target.closest('.b2bking-crm-file-row');
						try {
							const removeResponse = await crmPost({
								action: 'b2bking_crm_remove_file',
								security: b2bking.security,
								attachment_id: target.dataset.attachment,
								user_id: target.dataset.userId,
								registration: target.dataset.registration === '1' ? 1 : 0
							});
							const removeResult = await removeResponse.json();
							if (!removeResponse.ok || !removeResult.success) {
								throw new Error('CRM file deletion request failed');
							}
							if (fileRow && fileRow.isConnected) {
								fileRow.remove();
							}
						} catch (error) {
							showB2BKingAdminRequestError('CRM file deletion', error);
						}
						return;
					}

					if (target.matches('.b2bking-crm-upload-btn')) {
						event.preventDefault();
						const userId = target.dataset.userId;
						if (typeof wp === 'undefined' || !wp.media) {
							return;
						}
					const frame = wp.media({
							title: b2bking.select_file,
							button: { text: b2bking.use_file },
							multiple: false
						});
					frame.on('select', async function() {
						const attachment = frame.state().get('selection').first().toJSON();
						try {
							const uploadResponse = await crmPost({
								action: 'b2bking_crm_upload_file',
								security: b2bking.security,
								attachment_id: attachment.id,
								user_id: userId
							});
							const uploadResult = await uploadResponse.json();
							if (!uploadResponse.ok || !uploadResult.success) {
								throw new Error('CRM file upload request failed');
							}
							if (typeof Swal !== 'undefined' && Swal.isVisible()) {
								const crmPopup = Swal.getPopup();
								Swal.showLoading();
								const panelResponse = await crmPost({
									action: 'b2bking_crm_panel',
									security: b2bking.security,
									user_id: userId,
									tab: 'files'
								});
								if (!panelResponse.ok) {
									throw new Error('CRM files panel request failed');
								}
								const panelHtml = await panelResponse.text();
								if (Swal.getPopup() !== crmPopup) {
									return;
								}
								Swal.update({ html: panelHtml, showCloseButton: true, showConfirmButton: false });
								Swal.hideLoading();
							} else {
								window.location.reload();
							}
						} catch (error) {
							if (typeof Swal !== 'undefined' && Swal.isVisible()) {
								Swal.hideLoading();
							}
							showB2BKingAdminRequestError('CRM file upload or panel refresh', error);
						}
					});
					frame.open();
					}
				});
			}

			// Dashboard / Reports may also be injected through the B2BKing AJAX page switch.
			if ($(".b2bkingpreloader").val()!== undefined){
				const dashboardPageGeneration = b2bkingAdminPageGeneration;

				ensureB2BKingChartistAssets().then(function(){
					if (dashboardPageGeneration !== b2bkingAdminPageGeneration) {
						return;
					}

					if (jQuery('#b2bking_admin_dashboard-css').val() === undefined){
						jQuery('#chartist-css').after('<link rel="stylesheet" id="b2bking_admin_dashboard-css" href="'+b2bking.dashboardstyleurl+'" media="all">');
					}
					jQuery('#b2bking_admin_dashboard-css').prop('disabled', false);

					scheduleAdminPageTimeout(function(){
						$(".b2bkingpreloader").fadeOut();
						$(".b2bking_dashboard_page_wrapper").show();

						if (!jQuery('body').hasClass('b2bking_page_b2bking_reports')){
							drawDashboardSalesChart();
							document.getElementById('b2bking_dashboard_days_select')?.addEventListener('change', drawDashboardSalesChart);
						}

						scheduleAdminPageTimeout(function(){ dashboard_failsafe(); }, 60);
						scheduleAdminPageTimeout(function(){ dashboard_failsafe(); }, 110);
						scheduleAdminPageTimeout(function(){ dashboard_failsafe(); }, 150);
						scheduleAdminPageTimeout(function(){ dashboard_failsafe(); }, 350);
					}, 35);
				}).catch(function(error){
					if (dashboardPageGeneration !== b2bkingAdminPageGeneration) {
						return;
					}
					jQuery(".b2bkingpreloader").hide();
					jQuery(".b2bking_dashboard_page_wrapper").show();
					showB2BKingAdminRequestError('Dashboard chart library loading', error);
				});
			} else {
				jQuery('#b2bking_admin_dashboard-css').prop('disabled', true);
			}

			// Reports data requests can start as soon as the chart library and tooltip plugin are ready.
			const reportsPageGeneration = b2bkingAdminPageGeneration;
			scheduleAdminPageTimeout(function(){
				if (!jQuery('.b2bking_reports_page_wrapper').length) {
					return;
				}
				ensureB2BKingChartistAssets().then(function(){
					if (reportsPageGeneration !== b2bkingAdminPageGeneration ||
						!jQuery('.b2bking_reports_page_wrapper').length) {
						return;
					}
					$('#b2bking_reports_link_thismonth').click();
				}).catch(function(error){
					if (reportsPageGeneration === b2bkingAdminPageGeneration) {
						showB2BKingAdminRequestError('Reports chart library loading', error);
					}
				});
			}, 150);

			set_registration_fields_opacity();

			// toolbar
			const toolbarhtml = b2bking.toolbarhtml;
			if ( ($('body').hasClass('post-type-b2bking_rule') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_rule') ){
				jQuery(toolbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			if ( ($('body').hasClass('post-type-b2bking_grule') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_grule') ){
				jQuery(toolbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			if ( ($('body').hasClass('post-type-b2bking_offer') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_offer') ){
				jQuery(toolbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			if ( ($('body').hasClass('post-type-b2bking_quote_field') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_quote_field') ){
				jQuery(toolbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			// to add toolbar, activate this code
			/*
			if ( ($('body').hasClass('post-type-b2bking_custom_role') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_custom_role') ){
				jQuery(toolbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			if ( ($('body').hasClass('post-type-b2bking_custom_field') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_custom_field') ){
				jQuery(toolbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			*/

			// searchbar
			const searchbarhtml = b2bking.searchbarhtml;
			if ( ($('body').hasClass('post-type-b2bking_offer') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_offer') ){
				jQuery(searchbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			if ( ($('body').hasClass('post-type-b2bking_conversation') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_conversation') ){
				jQuery(searchbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			if ( ($('body').hasClass('post-type-b2bking_rule') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_rule') ){
				jQuery(searchbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}

			const regformsvg = '<svg fill="#fff" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" enable-background="new 0 0 52 52" xml:space="preserve"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M31.4,15.3h8.2c0.6,0,1.1-0.5,1.1-1.1l0,0c0-0.3-0.1-0.5-0.3-0.8L30.2,3.3C29.9,3.1,29.7,3,29.4,3l0,0 c-0.6,0-1.1,0.5-1.1,1.1v8.1C28.3,13.9,29.7,15.3,31.4,15.3z"></path> <path d="M49.5,25.7l-0.9-0.9c-0.6-0.6-1.5-0.6-2.2,0L34.5,36.7c-0.1,0.1,0,0.2,0,0.3v2.5c0,0.2,0,0.4,0.2,0.4h2.6 c0.1,0,0.2-0.1,0.3-0.1L49.5,28C50.2,27.2,50.2,26.3,49.5,25.7z"></path> <path d="M39.9,44.4h-1.8h-3.6h-1.7c-1.6,0-2.9-1.3-2.9-2.9v-5.4c0-0.8,0.2-1.6,0.9-2.1l9.5-9.5 c0.3-0.3,0.5-0.7,0.5-1.1v-2c0-0.8-0.7-1.5-1.5-1.5H28.3c-2.6,0-4.6-2.1-4.6-4.6V4.5C23.7,3.7,23,3,22.1,3H6.6C4.1,3,2,5.1,2,7.6 v36.8C2,46.9,4.1,49,6.6,49h29.4c2.2,0,4.2-1.6,4.6-3.7C40.7,44.9,40.3,44.4,39.9,44.4z M8.2,16.8c0-0.8,0.7-1.5,1.5-1.5h6.2 c0.9,0,1.5,0.7,1.5,1.5v1.5c0,0.8-0.7,1.5-1.5,1.5H9.7c-0.9,0-1.5-0.7-1.5-1.5V16.8z M23.7,36.7c0,0.8-0.7,1.5-1.5,1.5H9.7 c-0.9,0-1.5-0.7-1.5-1.5v-1.5c0-0.8,0.7-1.5,1.5-1.5h12.4c0.9,0,1.5,0.7,1.5,1.5V36.7z M26.8,27.5c0,0.8-0.7,1.5-1.5,1.5H9.7 c-0.9,0-1.5-0.7-1.5-1.5V26c0-0.8,0.7-1.5,1.5-1.5h15.5c0.9,0,1.5,0.7,1.5,1.5V27.5z"></path> </g> </g></svg>';

			// add registration form shortcodes button
			if ($('body').hasClass('post-type-b2bking_custom_field') && $('body').hasClass('b2bking_page_initial')){
				jQuery('<button id="b2bking_registration_form_shortcode_button" type="button"><span class="dashicons">'+regformsvg+'</span></span> &nbsp;&nbsp;'+b2bking.registration_form_shortcodes_text+'</button>').insertBefore('.tablenav.top .tablenav-pages');
				jQuery('.top .tablenav-pages').css('display','none');
			} else {
				if ($('body').hasClass('b2bking_page_b2bking_custom_field') && $('body').hasClass('b2bking_page_not_initial')){
					jQuery('<button id="b2bking_registration_form_shortcode_button" type="button"><span class="dashicons">'+regformsvg+'</span> &nbsp;&nbsp;'+b2bking.registration_form_shortcodes_text+'</button>').insertBefore('.tablenav.top .tablenav-pages');
					jQuery('.top .tablenav-pages').css('display','none');
				}
			}
			if ($('body').hasClass('post-type-b2bking_custom_role') && $('body').hasClass('b2bking_page_initial')){
				jQuery('<button id="b2bking_registration_form_shortcode_button" type="button"><span class="dashicons">'+regformsvg+'</span></span> &nbsp;&nbsp;'+b2bking.registration_form_shortcodes_text+'</button>').insertBefore('.tablenav.top .tablenav-pages');
				jQuery('.top .tablenav-pages').css('display','none');
			} else {
				if ($('body').hasClass('b2bking_page_b2bking_custom_role') && $('body').hasClass('b2bking_page_not_initial')){
					jQuery('<button id="b2bking_registration_form_shortcode_button" type="button"><span class="dashicons">'+regformsvg+'</span> &nbsp;&nbsp;'+b2bking.registration_form_shortcodes_text+'</button>').insertBefore('.tablenav.top .tablenav-pages');
					jQuery('.top .tablenav-pages').css('display','none');
				}
			}
			jQuery('<button id="b2bking_registration_form_shortcode_button" type="button"><span class="dashicons">'+regformsvg+'</span></span> &nbsp;&nbsp;'+b2bking.registration_form_shortcodes_text+'</button>').insertAfter('.b2bking_registrationsettings_tab h2.block.header .content');
			jQuery('<button id="b2bking_bulkorder_form_shortcode_button" type="button"><span class="dashicons">'+regformsvg+'</span></span> &nbsp;&nbsp;'+b2bking.bulkorder_form_shortcodes_text+'</button>').insertAfter('.b2bking_bulkordersettings_tab h2.block.header .content');

			// init group rules pro module
			if (jQuery('#b2bking_group_rules_pro_main_container').length === 1){
				initB2BKingGroupRulesPro();
			}

			// init group rules pro editor module
			if (jQuery('#b2bking_group_rule_pro_editor_main_container').length === 1){
				initB2BKingGroupRuleProEditor();
			}

			// init group rules pro log module
			if (jQuery('#b2bking_group_rules_pro_log_main_container').length === 1){
				initB2BKingGroupRulesProLog();
			}

			// init dynamic rules pro module
			if (jQuery('#b2bking_dynamic_rules_pro_main_container').length === 1){
				initB2BKingDynamicRulesPro();
			}

			// init dynamic rules pro editor module
			if (jQuery('#b2bking_dynamic_rule_pro_editor_main_container').length === 1){
				initB2BKingDynamicRuleProEditor();
			}

			// init early access module
			if (jQuery('.b2bking-early-access-container').length === 1){
				initB2BKingEarlyAccess();
			}

		}

		function initialize_on_b2bking_page_load(){
			// run default WP ADMIN JS FILES
			$.ajax({ url: b2bking.inlineeditpostjsurl, dataType: "script" }).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('WordPress inline-edit script loading', error || status);
			});
			$.ajax({ url: b2bking.commonjsurl, dataType: "script" }).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('WordPress common admin script loading', error || status);
			});

			/* sort drag drop backend */
	 		if (parseInt(jQuery('.post-type-b2bking_custom_field').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_custom_field').length) !== 0){
	 			enable_sortable_type('b2bking_custom_field');
	 		}

	 		if (parseInt(jQuery('.post-type-b2bking_custom_role').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_custom_role').length) !== 0){
	 			enable_sortable_type('b2bking_custom_role');
	 		}

	 		if (parseInt(jQuery('.post-type-b2bking_quote_field').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_quote_field').length) !== 0){
	 			enable_sortable_type('b2bking_quote_field');
	 		}

		}

		function dashboard_failsafe(){
			if ($(".b2bking_dashboard_page_wrapper").css('display') !== 'block'){

				if (jQuery('body').hasClass('b2bking_page_b2bking_reports')){
					// reports
					scheduleAdminPageTimeout(function(){
						$(".b2bking_dashboard_page_wrapper").show();

					}, 50);	
				} else {
					// dashboard
					scheduleAdminPageTimeout(function(){
						$(".b2bking_dashboard_page_wrapper").show();
						drawDashboardSalesChart();
					}, 50);	
				}

			}
		}

		// Rules Pro Functions START
		
		// Rules Pro navigation is global to the plugin admin area, not limited to the customers table.
		if (!document.documentElement.dataset.b2bkingRulesProHandlersBound) {
			document.documentElement.dataset.b2bkingRulesProHandlersBound = '1';
			document.body.addEventListener('click', function(event) {
				const target = event.target;
				const ruleAction = target.closest(
					'.b2bking_grulespro_rules_log_btn, ' +
					'.b2bking_group_rules_pro_rule_edit, .b2bking_group_rules_pro_rule_action_edit, ' +
					'.b2bking_grulespro_add_rule_btn, .b2bking_grulespro_empty_action_btn, ' +
					'.b2bking_group_rules_pro_log_back_btn, .b2bking_group_rule_pro_editor_back_btn, ' +
					'.b2bking_rulespro_add_rule_btn, .b2bking_rulespro_empty_action_btn, ' +
					'.b2bking_dynamic_rule_pro_editor_back_btn, ' +
					'.b2bking_dynamic_rules_pro_rule_edit, .b2bking_dynamic_rules_pro_rule_action_edit'
				);
				if (!ruleAction || b2bking.ajax_pages_load !== 'enabled') {
					return;
				}

				let rulePage = '';
				if (ruleAction.matches('.b2bking_grulespro_rules_log_btn')) {
					rulePage = 'group_rules_pro_log';
				} else if (ruleAction.matches('.b2bking_group_rules_pro_rule_edit, .b2bking_group_rules_pro_rule_action_edit, .b2bking_grulespro_add_rule_btn, .b2bking_grulespro_empty_action_btn')) {
					rulePage = 'group_rule_pro_editor';
				} else if (ruleAction.matches('.b2bking_group_rules_pro_log_back_btn, .b2bking_group_rule_pro_editor_back_btn')) {
					rulePage = 'group_rules_pro';
				} else if (ruleAction.matches('.b2bking_rulespro_add_rule_btn, .b2bking_rulespro_empty_action_btn')) {
					rulePage = 'dynamic_rule_pro_editor';
				} else if (ruleAction.matches('.b2bking_dynamic_rule_pro_editor_back_btn')) {
					rulePage = 'dynamic_rules_pro';
				} else if (ruleAction.matches('.b2bking_dynamic_rules_pro_rule_edit, .b2bking_dynamic_rules_pro_rule_action_edit')) {
					rulePage = 'dynamic_rule_pro_editor';
				}

				if (!rulePage) {
					return;
				}
				event.preventDefault();
				let ruleId = 0;
				if (ruleAction.matches('.b2bking_group_rules_pro_rule_edit, .b2bking_group_rules_pro_rule_action_edit, .b2bking_dynamic_rules_pro_rule_edit, .b2bking_dynamic_rules_pro_rule_action_edit')) {
					const href = ruleAction.getAttribute('href');
					if (href) {
						ruleId = new URLSearchParams(href.split('?')[1] || '').get('rule_id') || 0;
					}
				}
				page_switch(rulePage, 0, ruleId);
			});
		}

		function initB2BKingGroupRulesPro(){
			if ($('#b2bking_group_rules_pro_main_container').length === 0) {
				return;
			}

			if (typeof b2bking_group_rules_pro === 'undefined') {
				window.b2bking_group_rules_pro = {
					ajax_url: b2bking.admin_url + 'admin-ajax.php',
					nonce: b2bking.security,
					admin_url: b2bking.admin_url,
					editor_page_url: b2bking.admin_url + 'admin.php?page=b2bking_group_rule_pro_editor',
					log_page_url: b2bking.admin_url + 'admin.php?page=b2bking_group_rules_pro_log',
					strings: b2bking.group_rules_pro_strings || {}
				};
			}

			if (!document.querySelector('link[href*="group-rules-pro.css"]')) {
				const css = document.createElement('link');
				css.rel = 'stylesheet';
				css.href = b2bking.plugin_url + '/modules/group-rules/admin/assets/css/group-rules-pro.css';
				document.head.appendChild(css);
			}

			// The controller class is private to the module IIFE; call its public initializer.
			if (typeof window.b2bkingGroupRulesProInitialize === 'function') {
				window.b2bkingGroupRulesProInitialize();
				return;
			}

			// Avoid starting a second request while the module is already enqueued or loading.
			if (window.b2bkingGroupRulesProScriptLoaded ||
				window.b2bkingGroupRulesProScriptLoading ||
				document.querySelector('script[src*="group-rules-pro.js"]')) {
				return;
			}

			window.b2bkingGroupRulesProScriptLoading = true;
			$.ajax({
				url: b2bking.plugin_url + '/modules/group-rules/admin/assets/js/group-rules-pro.js',
				dataType: 'script',
				success: function() {
					window.b2bkingGroupRulesProScriptLoading = false;
					if (typeof window.b2bkingGroupRulesProInitialize === 'function') {
						window.b2bkingGroupRulesProInitialize();
					}
				},
				error: function(xhr, status, error) {
					window.b2bkingGroupRulesProScriptLoading = false;
					if ($('#b2bking_group_rules_pro_main_container').length) {
						showB2BKingAdminRequestError('Group Rules Pro script loading', error || status);
					}
				}
			});
		}

		function initB2BKingGroupRuleProEditor(){
			// Always check if container exists
			if ($('#b2bking_group_rule_pro_editor_main_container').length === 0) {
				return;
			}
			
			// Extract rule ID from URL
			let ruleId = 0;
			const urlParams = new URLSearchParams(window.location.search);
			ruleId = parseInt(urlParams.get('rule_id'), 10) || 0;
			
			// Add rule ID to form if it exists and form doesn't already have it
			if (ruleId && ruleId !== '0') {
				const existingRuleIdInput = $('input[name="rule_id"]');
				if (existingRuleIdInput.length === 0) {
					// Add hidden input field for rule ID
					$('#b2bking_group_rule_pro_editor_form').append('<input type="hidden" name="rule_id" value="' + ruleId + '">');
				} else {
					// Update existing input value
					existingRuleIdInput.val(ruleId);
				}
			}
			
			// Ensure localized data exists for editor
			if (typeof b2bking_group_rule_pro_editor === 'undefined') {
				window.b2bking_group_rule_pro_editor = {
					ajax_url: b2bking.admin_url + 'admin-ajax.php',
					nonce: b2bking.security,
					main_page_url: b2bking.admin_url + 'admin.php?page=b2bking_group_rules_pro',
					strings: b2bking.group_rule_pro_editor_strings || {}
				};
			}
			
			// Check if already loaded
			if (typeof initGruleIndividualEditor !== 'undefined') {
				initGruleIndividualEditor();
				return;
			}
			
			// Load CSS if not present
			if (!document.querySelector('link[href*="group-rule-pro-editor.css"]')) {
				const css = document.createElement('link');
				css.rel = 'stylesheet';
				css.href = b2bking.plugin_url + '/modules/group-rules/admin/assets/css/group-rule-pro-editor.css';
				document.head.appendChild(css);
			}
			
			// Load JS - handle both new load and reload scenarios
			const existingScript = document.querySelector('script[src*="group-rule-pro-editor.js"]');
			if (existingScript) {
				existingScript.remove(); // Force reload if script exists but function missing
			}
			
			$.ajax({
				url: b2bking.plugin_url + '/modules/group-rules/admin/assets/js/group-rule-pro-editor.js',
				dataType: 'script',
				success: function() {
					// Force initialization since document.ready won't fire for AJAX loaded scripts
					if (typeof initGruleIndividualEditor !== 'undefined' && $('#b2bking_group_rule_pro_editor_main_container').length > 0) {
						initGruleIndividualEditor();
					}
				},
				error: function(xhr, status, error) {
					if ($('#b2bking_group_rule_pro_editor_main_container').length) {
						showB2BKingAdminRequestError('Group Rule Pro editor script loading', error || status);
					}
				}
			});
		}

		function initB2BKingDynamicRulesPro(){
			if ($('#b2bking_dynamic_rules_pro_main_container').length === 0) {
				return;
			}

			if (typeof b2bking_dynamic_rules_pro === 'undefined') {
				window.b2bking_dynamic_rules_pro = {
					ajax_url: b2bking.admin_url + 'admin-ajax.php',
					nonce: b2bking.security,
					admin_url: b2bking.admin_url,
					editor_page_url: b2bking.admin_url + 'admin.php?page=b2bking_dynamic_rule_pro_editor',
					log_page_url: b2bking.admin_url + 'admin.php?page=b2bking_dynamic_rules_pro_log',
					strings: b2bking.dynamic_rules_pro_strings || {}
				};
			}

			if (!document.querySelector('link[href*="dynamic-rules-pro.css"]')) {
				const css = document.createElement('link');
				css.rel = 'stylesheet';
				css.href = b2bking.plugin_url + '/modules/dynamic-rules/admin/assets/css/dynamic-rules-pro.css';
				document.head.appendChild(css);
			}

			// The controller class is private to the module IIFE; call its public initializer.
			if (typeof window.b2bkingDynamicRulesProInitialize === 'function') {
				window.b2bkingDynamicRulesProInitialize();
				return;
			}

			if (window.b2bkingDynamicRulesProScriptLoaded ||
				window.b2bkingDynamicRulesProScriptLoading ||
				document.querySelector('script[src*="dynamic-rules-pro.js"]')) {
				return;
			}

			window.b2bkingDynamicRulesProScriptLoading = true;
			$.ajax({
				url: b2bking.plugin_url + '/modules/dynamic-rules/admin/assets/js/dynamic-rules-pro.js',
				dataType: 'script',
				success: function() {
					window.b2bkingDynamicRulesProScriptLoading = false;
					if (typeof window.b2bkingDynamicRulesProInitialize === 'function') {
						window.b2bkingDynamicRulesProInitialize();
					}
				},
				error: function(xhr, status, error) {
					window.b2bkingDynamicRulesProScriptLoading = false;
					if ($('#b2bking_dynamic_rules_pro_main_container').length) {
						showB2BKingAdminRequestError('Dynamic Rules Pro script loading', error || status);
					}
				}
			});
		}

		function initB2BKingDynamicRuleProEditor(){
			// Always check if container exists
			if ($('#b2bking_dynamic_rule_pro_editor_main_container').length === 0) {
				return;
			}
			
			// Extract rule ID from URL
			let ruleId = 0;
			const urlParams = new URLSearchParams(window.location.search);
			ruleId = parseInt(urlParams.get('rule_id'), 10) || 0;
			
			// Add rule ID to form if it exists and form doesn't already have it
			if (ruleId && ruleId !== '0') {
				const existingRuleIdInput = $('input[name="rule_id"]');
				if (existingRuleIdInput.length === 0) {
					// Add hidden input field for rule ID
					$('#b2bking_dynamic_rule_pro_editor_form').append('<input type="hidden" name="rule_id" value="' + ruleId + '">');
				} else {
					// Update existing input value
					existingRuleIdInput.val(ruleId);
				}
			}
			
			// Ensure localized data exists for editor
			if (typeof b2bking_dynamic_rule_pro_editor === 'undefined') {
				window.b2bking_dynamic_rule_pro_editor = {
					ajax_url: b2bking.admin_url + 'admin-ajax.php',
					nonce: b2bking.security,
					main_page_url: b2bking.admin_url + 'admin.php?page=b2bking_dynamic_rules_pro',
					strings: b2bking.dynamic_rule_pro_editor_strings || {}
				};
			}
			
			// Check if already loaded
			if (typeof initRuleIndividualEditor !== 'undefined') {
				initRuleIndividualEditor();
				return;
			}
			
			// Load CSS if not present
			if (!document.querySelector('link[href*="dynamic-rule-pro-editor.css"]')) {
				const css = document.createElement('link');
				css.rel = 'stylesheet';
				css.href = b2bking.plugin_url + '/modules/dynamic-rules/admin/assets/css/dynamic-rule-pro-editor.css';
				document.head.appendChild(css);
			}
			
			// Load JS - handle both new load and reload scenarios
			const existingScript = document.querySelector('script[src*="dynamic-rule-pro-editor.js"]');
			if (existingScript) {
				existingScript.remove(); // Force reload if script exists but function missing
			}
			
			$.ajax({
				url: b2bking.plugin_url + '/modules/dynamic-rules/admin/assets/js/dynamic-rule-pro-editor.js',
				dataType: 'script',
				success: function() {
					// Force initialization since document.ready won't fire for AJAX loaded scripts
					if (typeof initRuleIndividualEditor !== 'undefined' && $('#b2bking_dynamic_rule_pro_editor_main_container').length > 0) {
						initRuleIndividualEditor();
					}
				},
				error: function(xhr, status, error) {
					if ($('#b2bking_dynamic_rule_pro_editor_main_container').length) {
						showB2BKingAdminRequestError('Dynamic Rule Pro editor script loading', error || status);
					}
				}
			});
		}

		function initB2BKingEarlyAccess(){
			if ($('.b2bking-early-access-container').length === 0) {
				// The global manager survives AJAX page swaps, so explicitly release
				// page-owned timers/data when navigation leaves the Early Access screen.
				if (typeof window.b2bkingEarlyAccessCleanup === 'function') {
					window.b2bkingEarlyAccessCleanup();
				}
				return;
			}

			if (typeof b2bking_early_access === 'undefined') {
				window.b2bking_early_access = {
					ajax_url: b2bking.admin_url + 'admin-ajax.php',
					nonce: b2bking.security,
					admin_url: b2bking.admin_url,
					strings: b2bking.early_access_strings || {}
				};
			}

			if (!document.querySelector('link[href*="access.css"]')) {
				const css = document.createElement('link');
				css.rel = 'stylesheet';
				css.href = b2bking.plugin_url + '/modules/early-access/access.css';
				document.head.appendChild(css);
			}

			// The manager class is private to the module IIFE; call its public initializer.
			if (typeof window.b2bkingEarlyAccessInitialize === 'function') {
				window.b2bkingEarlyAccessInitialize();
				return;
			}

			if (window.b2bkingEarlyAccessScriptLoaded ||
				window.b2bkingEarlyAccessScriptLoading ||
				document.querySelector('script[src*="access.js"]')) {
				return;
			}

			window.b2bkingEarlyAccessScriptLoading = true;
			$.ajax({
				url: b2bking.plugin_url + '/modules/early-access/access.js',
				dataType: 'script',
				success: function() {
					window.b2bkingEarlyAccessScriptLoading = false;
					if (typeof window.b2bkingEarlyAccessInitialize === 'function') {
						window.b2bkingEarlyAccessInitialize();
					}
				},
				error: function(xhr, status, error) {
					window.b2bkingEarlyAccessScriptLoading = false;
					if ($('.b2bking-early-access-container').length) {
						showB2BKingAdminRequestError('Early Access script loading', error || status);
					}
				}
			});
		}

		function initB2BKingGroupRulesProLog(){
			// Always check if container exists
			if ($('#b2bking_group_rules_pro_log_main_container').length === 0) {
				return;
			}
			
			// Ensure localized data exists (reuse from main group rules pro)
			if (typeof b2bking_group_rules_pro === 'undefined') {
				window.b2bking_group_rules_pro = {
					ajax_url: b2bking.admin_url + 'admin-ajax.php',
					nonce: b2bking.security,
					admin_url: b2bking.admin_url,
					editor_page_url: b2bking.admin_url + 'admin.php?page=b2bking_group_rule_pro_editor',
					log_page_url: b2bking.admin_url + 'admin.php?page=b2bking_group_rules_pro_log',
					strings: b2bking.group_rules_pro_strings || {}
				};
			}
			
			// Load CSS if not present
			if (!document.querySelector('link[href*="group-rules-pro-log.css"]')) {
				const css = document.createElement('link');
				css.rel = 'stylesheet';
				css.href = b2bking.plugin_url + '/modules/group-rules/admin/assets/css/group-rules-pro-log.css';
				document.head.appendChild(css);
			}
			

		}

		//  Rules Pro Functions END

		function reports_set_chart(preload = 'yes'){
			// Invalidate the previous export snapshot while new filters are loading.
			latest_reports_data = null;
			const requestGeneration = b2bkingAdminPageGeneration;
			const requestController = b2bkingAdminEventsController;

			const reportResponseError = function(error) {
				b2bkingReportsDataRequest = null;
				$('.b2bking_reports_icon_loader').hide();
				$('.ct-charts, #b2bking_reports_first_row, #b2bking_reports_second_row').css('opacity', 1);
				showB2BKingAdminRequestError('Reports data request', error || b2bking.error);
			};

			if (preload === 'yes'){
				show_reports_preloader();
			}

			const customers = jQuery('#b2bking_reports_days_select').val();
			const firstday = jQuery('.b2bking_reports_date_input_from').val();
			const lastday = jQuery('.b2bking_reports_date_input_to').val();

			// A newer filter selection supersedes the previous read-only report request.
			if (b2bkingReportsDataRequest && typeof b2bkingReportsDataRequest.abort === 'function') {
				b2bkingReportsDataRequest.abort();
			}
			b2bkingReportsDataRequest = null;

			if (firstday !== '' && lastday !== '' && isCurrentAdminPage(requestGeneration, requestController)){
				const datavar = {
					action: 'b2bking_reports_get_data',
					security: b2bking.security,
					customers: customers,
					firstday: firstday,
					lastday: lastday
				};

				const reportsRequest = $.post(ajaxurl, datavar, function(response){
					// Do not let a late response update DOM belonging to a different AJAX page.
					if (!isCurrentAdminPage(requestGeneration, requestController) ||
						b2bkingReportsDataRequest !== reportsRequest) {
						return;
					}
					if (typeof response !== 'string') {
						reportResponseError((response && response.data) || b2bking.error);
						return;
					}

					const data = response.split('*');
					if (data.length < 16) {
						reportResponseError(b2bking.error);
						return;
					}

					const parsedArrays = {};
					try {
						[0, 1, 2, 3, 12, 13, 14, 15].forEach(function(index) {
							parsedArrays[index] = JSON.parse(data[index]);
							if (!Array.isArray(parsedArrays[index])) {
								throw new Error('Invalid report data array.');
							}
						});
					} catch (error) {
						reportResponseError(error);
						return;
					}

					const labels = parsedArrays[0];
					const grosssalestotal = parsedArrays[1];
					const netsalestotal = parsedArrays[2];
					const ordernumbers = parsedArrays[3];

					const gross_sales_wc = data[4];
					const net_total_wc = data[5];
					const order_number = data[6];
					const items_purchased = data[7];
					const average_order_value = data[8];
					const refund_amount = data[9];
					const coupons_amount = data[10];
					const shipping_charges = data[11];
					b2bkingReportsDataRequest = null;

					$('.b2bking_reports_gross_sales, .b2bking_total_b2b_sales_today').html(gross_sales_wc);
					$('.b2bking_reports_net_sales').html(net_total_wc);
					$('.b2bking_reports_number_orders, .b2bking_number_orders_today').html(order_number);
					$('.b2bking_reports_items_purchased').html(items_purchased);
					$('.b2bking_reports_average_order_value').html(average_order_value);
					$('.b2bking_reports_refund_amount').html(refund_amount);
					$('.b2bking_reports_coupons_amount').html(coupons_amount);
					$('.b2bking_reports_shipping_charges').html(shipping_charges);

					drawReportsSalesChart(labels, netsalestotal, ordernumbers, grosssalestotal);
					latest_reports_data = data;
				});
				b2bkingReportsDataRequest = reportsRequest;
				reportsRequest.fail(function(xhr, status, error) {
					// Ignore an aborted response from an older filter selection or page.
					if (!isCurrentAdminPage(requestGeneration, requestController) ||
						b2bkingReportsDataRequest !== reportsRequest) {
						return;
					}
					b2bkingReportsDataRequest = null;
					showB2BKingAdminRequestError('Reports data request', error || status);
				});
			}
		}

		addNativeDelegatedHandler('click', '#b2bking_export_report_button', function(){
			if (!Array.isArray(latest_reports_data) || latest_reports_data.length < 16) {
				showB2BKingAdminRequestError('Reports export', b2bking.error);
				return;
			}

			Swal.fire({
				  title: b2bking.select_export_format,
				  input: 'radio',
				  inputOptions: {
				    csv: 'CSV',
				    pdf: 'PDF',
				  },
				  showCancelButton: true,
				  inputValidator: (value) => {
				  	if (!value) {
			  	      return b2bking.please_select_an_option;
			  	    }
				    if (!Array.isArray(latest_reports_data) || latest_reports_data.length < 16) {
						return b2bking.error;
					}
					if (value === 'csv') {
				      create_download_report('csv');
				    } else {
				      create_download_report('pdf');
				    }
				}
			});
		});

		function create_download_report(format){
			const data = latest_reports_data;

			const labels = JSON.parse(data[0]);
			const grosssalestotal = JSON.parse(data[1]);
			const netsalestotal = JSON.parse(data[2]);
			const ordernumbers = JSON.parse(data[3]);

			const itemnumbers = JSON.parse(data[12]);
			const refunds = JSON.parse(data[13]);
			const coupons = JSON.parse(data[14]);
			const shipping = JSON.parse(data[15]);

			// show table temporarily
			jQuery('#b2bking_admin_reports_export_table').css('display','');

			// clear existing table info 
			jQuery('#b2bking_admin_reports_export_table tbody tr').remove();

			// build html row to add to exports table
			labels.forEach(function(item, index){
				let row = '<tr>';

				row += '<td>' + item + '</td>';
				row += '<td>' + grosssalestotal[index] + '</td>';
				row += '<td>' + netsalestotal[index] + '</td>';
				row += '<td>' + ordernumbers[index] + '</td>';
				row += '<td>' + itemnumbers[index] + '</td>';
				row += '<td>' + refunds[index] + '</td>';
				row += '<td>' + coupons[index] + '</td>';
				row += '<td>' + shipping[index] + '</td>';

				row += '</tr>';

				jQuery('#b2bking_admin_reports_export_table tbody').append(row);
			});

			// make table into datatables
			const filen = 'report-'+jQuery('.b2bking_reports_date_input_from').val()+'-to-'+jQuery('.b2bking_reports_date_input_to').val();
			const reportstable = jQuery('#b2bking_admin_reports_export_table').DataTable({
				dom: 'Bfrtip',
				buttons: {
				    buttons: [
				        { extend: 'csvHtml5',  text: '↓ CSV', exportOptions: { columns: ":visible" }, filename: filen },
				        { extend: 'pdfHtml5',  text: '↓ PDF', exportOptions: { columns: ":visible" }, filename: filen, title: '' },
				    ]
				}
			});

			

			if (format === 'csv'){
				$('.buttons-csv').click();
			}
			if (format === 'pdf'){
				$('.buttons-pdf').click();
			}

			

			reportstable.destroy();

			// hide table again
			jQuery('#b2bking_admin_reports_export_table').css('display','none');

		}

		addNativeDelegatedHandler('click', '.b2bking_reports_link', function(){
		   	const quicklink = jQuery(this).prop('hreflang');

		   	if (quicklink === 'thismonth'){
		   		const date = new Date(), y = date.getFullYear(), m = date.getMonth();
		   		const firstDay = new Date(y, m, 1);
		   		const lastDay = new Date(y, m + 1, 0);

		   	}

		   	if (quicklink === 'lastmonth'){
		   		const date = new Date(), y = date.getFullYear(), m = date.getMonth()-1;

		   		const firstDay = new Date(y, m, 1);
		   		const lastDay = new Date(y, m + 1, 0);
		   	}

		   	if (quicklink === 'thisyear'){
		   		const date = new Date(), y = date.getFullYear();
		   		const firstDay = new Date(y, 0, 1);
		   		const lastDay = new Date(y, 11, 31);

		   	}
		   	if (quicklink === 'lastyear'){
		   		const date = new Date(), y = date.getFullYear()-1;
		   		const firstDay = new Date(y, 0, 1);
		   		const lastDay = new Date(y, 11, 31);
		   	}

		   	let day = firstDay.getDate();
		   	if (day<10) { day="0"+day;}

		   	let month = firstDay.getMonth()+1;
		   	if (month<10) { month="0"+month;}

		   	jQuery('.b2bking_reports_date_input_from').val(firstDay.getFullYear()+'-'+month+'-'+day);

		   	day = lastDay.getDate();
		   	if (day<10) { day="0"+day;}

		   	month = lastDay.getMonth()+1;
		   	if (month<10) { month="0"+month;}

		   	jQuery('.b2bking_reports_date_input_to').val(lastDay.getFullYear()+'-'+month+'-'+day);

		   	reports_set_chart();
		   
		});

		addNativeDelegatedHandler('change', '.b2bking_reports_date_input', function(){
			reports_set_chart();
		});
		addNativeDelegatedHandler('change', '#b2bking_reports_days_select', function(){
			reports_set_chart();
		});

		function show_reports_preloader(){
			$('.b2bking_reports_icon_loader').show();
			$('.ct-charts, #b2bking_reports_first_row, #b2bking_reports_second_row').css('opacity', 0.12);
			// minimum time between show / hide, otherwise looks wrong
			last_reports_loading_time = Date.now();
		}
		function drawReportsSalesChart(labelsdraw, salestotal, ordernumbers, commissiontotal){

			// hide preloader only if minimum 250 ms for good effect
			if (last_reports_loading_time === 0 || (Date.now()-last_reports_loading_time) > 250 ){

				// First, hide preloader
				$('.b2bking_reports_icon_loader').hide();
				$('.ct-charts, #b2bking_reports_first_row, #b2bking_reports_second_row').css('opacity', 1);

				// Second draw chart
				if ($(".b2bking_reports_page_wrapper").val()!== undefined ){

				    $('#b2bking_dashboard_blue_button').text($('#b2bking_reports_days_select option:selected').text());

				    let chart = new Chartist.Line('.campaign', {
				        labels: labelsdraw,
				        series: [
				            salestotal,commissiontotal
				        ]
				    }, {
				        low: 0,
				        high: Math.max(0, Math.max.apply(null, commissiontotal.concat(salestotal))),

				        showArea: true,
				        fullWidth: true,
				        plugins: [
				            Chartist.plugins.tooltip()
				        ],
				        axisY: {
				            onlyInteger: true,
				            scaleMinSpace: 40,
				            offset: 55,
				            labelInterpolationFnc: function(value) {
				                return b2bking_dashboard.currency_symbol + (value / 1);
				            }
				        },
				    });

				    chart = new Chartist.Line('.campaign2', {
				        labels: labelsdraw,
				        series: [
				            [],ordernumbers
				        ]
				    }, {
				        low: 0,
				        high: Math.max(0, Math.max.apply(null, ordernumbers)),

				        showArea: true,
				        fullWidth: true,
				        plugins: [
				            Chartist.plugins.tooltip()
				        ],
				        axisY: {
				            onlyInteger: true,
				            scaleMinSpace: 40,
				            offset: 55,
				        },
				    });

				    // Offset x1 a tiny amount so that the straight stroke gets a bounding box
				    // Straight lines don't get a bounding box 
				    // Last remark on -> http://www.w3.org/TR/SVG11/coords.html#ObjectBoundingBox
				    chart.on('draw', function(ctx) {
				        if (ctx.type === 'area') {
				            ctx.element.attr({
				                x1: ctx.x1 + 0.001
				            });
				        }
				    });

				    // Create the gradient definition on created event (always after chart re-render)
				    chart.on('created', function(ctx) {
				        const defs = ctx.svg.elem('defs');
				        defs.elem('linearGradient', {
				            id: 'gradient',
				            x1: 0,
				            y1: 1,
				            x2: 0,
				            y2: 0
				        }).elem('stop', {
				            offset: 0,
				            'stop-color': 'rgba(255, 255, 255, 1)'
				        }).parent().elem('stop', {
				            offset: 1,
				            'stop-color': 'rgba(64, 196, 255, 1)'
				        });
				    });

				    chart = [chart];

				}
		   	
		   	} else {

				// try again later
				scheduleAdminPageTimeout(function(){
					drawReportsSalesChart(labelsdraw, salestotal, ordernumbers, commissiontotal);
				}, 100);
			}

		}

		function drawDashboardSalesChart(){
		    const selectValue = parseInt($('#b2bking_dashboard_days_select').val());
		    let labelsdraw;
		    let seriesdrawb2b;
		    let seriesdrawb2c;
		    $('#b2bking_dashboard_blue_button').text($('#b2bking_dashboard_days_select option:selected').text());

		    if (selectValue === 0){
		        $('.b2bking_total_b2b_sales_seven_days,.b2bking_total_b2b_sales_thirtyone_days, .b2bking_number_orders_seven, .b2bking_number_orders_thirtyone, .b2bking_number_customers_seven, .b2bking_number_customers_thirtyone, .b2bking_net_earnings_seven, .b2bking_net_earnings_thirtyone').css('display', 'none');
		        $('.b2bking_total_b2b_sales_today, .b2bking_number_orders_today, .b2bking_number_customers_today, .b2bking_net_earnings_today').css('display', 'block');
		    } else if (selectValue === 1){
		        $('.b2bking_total_b2b_sales_today,.b2bking_total_b2b_sales_thirtyone_days, .b2bking_number_orders_today, .b2bking_number_orders_thirtyone, .b2bking_number_customers_today, .b2bking_number_customers_thirtyone, .b2bking_net_earnings_today, .b2bking_net_earnings_thirtyone').css('display', 'none');
		        $('.b2bking_total_b2b_sales_seven_days, .b2bking_number_orders_seven, .b2bking_number_customers_seven, .b2bking_net_earnings_seven').css('display', 'block');
		    } else if (selectValue === 2){
		        $('.b2bking_total_b2b_sales_today,.b2bking_total_b2b_sales_seven_days, .b2bking_number_orders_today, .b2bking_number_orders_seven, .b2bking_number_customers_today, .b2bking_number_customers_seven, .b2bking_net_earnings_today, .b2bking_net_earnings_seven').css('display', 'none');
		        $('.b2bking_total_b2b_sales_thirtyone_days, .b2bking_number_orders_thirtyone, .b2bking_number_customers_thirtyone, .b2bking_net_earnings_thirtyone').css('display', 'block');
		    }

		    if (selectValue === 0){
		        // set label
		        labelsdraw = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'];
		        // set series
		        seriesdrawb2b = b2bking_dashboard.hours_sales_b2b.concat();
		        seriesdrawb2c = b2bking_dashboard.hours_sales_b2c.concat();

		    } else if (selectValue === 1){
		        // set label
		        const date = new Date();
		        const d = date.getDate();
		        labelsdraw = [d-6, d-5, d-4, d-3, d-2, d-1, d];
		        labelsdraw.forEach(myFunction);
		        function myFunction(item, index) {
		          if (parseInt(item)<=0){
		            const last = new Date();
		            const month = last.getMonth();
		            const year = last.getFullYear();
		            const lastMonthDays = new Date(year, month, 0).getDate();
		            console.log(month);
		            labelsdraw[index] = lastMonthDays+item;
		          }
		        }
		        // set series
		        seriesdrawb2b = b2bking_dashboard.days_sales_b2b.concat();
		        seriesdrawb2c = b2bking_dashboard.days_sales_b2c.concat();
		        seriesdrawb2b.splice(7,24);
		        seriesdrawb2c.splice(7,24);
		        seriesdrawb2b.reverse();
		        seriesdrawb2c.reverse();
		    } else if (selectValue === 2){
		        // set label
		        labelsdraw = [];
		        let i = 0;
		        while (i<31){
		            const now = new Date();
		            const pastDate = new Date(now.setDate(now.getDate() - i));
		            const day = pastDate.getDate();
		            labelsdraw.unshift(day);
		            i++;
		        }
		        // set series
		        seriesdrawb2b = b2bking_dashboard.days_sales_b2b.concat();
		        seriesdrawb2c = b2bking_dashboard.days_sales_b2c.concat();
		        seriesdrawb2b.reverse();
		        seriesdrawb2c.reverse();
		    }

		    if (parseInt(b2bking_dashboard.b2bking_demo) === 1){
		    	labelsdraw = [1, 2, 3, 4, 5, 6, 7, 8];
		    	seriesdrawb2b = [0, 5, 6, 8, 25, 9, 8, 24];
		    	seriesdrawb2c = [0, 3, 1, 2, 8, 1, 5, 1];
		    }

		    let chart = new Chartist.Line('.campaign', {
		        labels: labelsdraw,
		        series: [
		            seriesdrawb2b,
		            seriesdrawb2c
		        ]
		    }, {
		        low: 0,
		        high: Math.max(0, Math.max.apply(null, seriesdrawb2c.concat(seriesdrawb2b))),

		        showArea: true,
		        fullWidth: true,
		        plugins: [
		            Chartist.plugins.tooltip()
		        ],
		        axisY: {
		            onlyInteger: true,
		            scaleMinSpace: 40,
		            offset: 55,
		            labelInterpolationFnc: function(value) {
		                return b2bking_dashboard.currency_symbol + (value / 1);
		            }
		        },
		    });

		    // Offset x1 a tiny amount so that the straight stroke gets a bounding box
		    // Straight lines don't get a bounding box 
		    // Last remark on -> http://www.w3.org/TR/SVG11/coords.html#ObjectBoundingBox
		    chart.on('draw', function(ctx) {
		        if (ctx.type === 'area') {
		            ctx.element.attr({
		                x1: ctx.x1 + 0.001
		            });
		        }
		    });

		    // Create the gradient definition on created event (always after chart re-render)
		    chart.on('created', function(ctx) {
		        const defs = ctx.svg.elem('defs');
		        defs.elem('linearGradient', {
		            id: 'gradient',
		            x1: 0,
		            y1: 1,
		            x2: 0,
		            y2: 0
		        }).elem('stop', {
		            offset: 0,
		            'stop-color': 'rgba(255, 255, 255, 1)'
		        }).parent().elem('stop', {
		            offset: 1,
		            'stop-color': 'rgba(64, 196, 255, 1)'
		        });
		    });

		    chart = [chart];
		}

		// Native delegated handler keeps plugin menu navigation available after admin AJAX updates.
		if (!document.documentElement.dataset.b2bkingTopMenuHandlerBound) {
			document.documentElement.dataset.b2bkingTopMenuHandlerBound = '1';
			document.body.addEventListener('click', function(event) {
				const link = event.target.closest('#toplevel_page_b2bking a');
				if (!link || b2bking.ajax_pages_load !== 'enabled') {
					return;
				}

				const currentIsB2BKing = page_slug.startsWith('b2bking') || b2bking.current_post_type.startsWith('b2bking');
				if (!currentIsB2BKing) {
					return;
				}

				const href = link.href;
				const pagePart = href.split('page=b2bking_');
				let switchTo = pagePart[1];
				let targetPage = '';

				if (switchTo && availablepages.includes(switchTo)) {
					targetPage = switchTo;
				} else {
					const postPart = href.split('post_type=');
					switchTo = postPart[1];
					if (switchTo && availableposts.includes(switchTo)) {
						targetPage = 'edit_' + switchTo;
					}
				}

				if (!targetPage) {
					return;
				}

				event.preventDefault();
				page_switch(targetPage);
				document.querySelectorAll('#adminmenu #toplevel_page_b2bking .current').forEach(function(item) {
					item.classList.remove('current');
				});
				link.classList.add('current');
				if (link.parentElement) {
					link.parentElement.classList.add('current');
				}
				link.blur();
			});
		}

		// separate stock variable
		addNativeDelegatedHandler('change', '.b2bking_separate_stock select', quantityseparatestockvariable);

		function quantityseparatestockvariable(){
			
			const val = $(this).val();
			const id = $(this).attr('id');
			const fieldnr = id.split('_')[3];

			if (val === 'yes'){
				$('.variable_stock_b2b_'+fieldnr+'_field').css('display','block');
				$('.variable_stock_b2b_'+fieldnr+'_field').removeClass('b2bking_hidden_wrapper');

			} else if (val === 'no'){
				$('.variable_stock_b2b_'+fieldnr+'_field').css('display','none');
			}

		}

		// separate stock simple
		quantityseparatestocksimple();
		addNativeDelegatedHandler('change', '#_separate_stock_quantities_b2b', quantityseparatestocksimple);
		addNativeDelegatedHandler('click', '.inventory_tab', quantityseparatestocksimple);

		function quantityseparatestocksimple(){
			
			const val = $('#_separate_stock_quantities_b2b').val();
			if (val === 'yes'){
				$('._stock_b2b_field').css('display','block');
			} else if (val === 'no'){
				$('._stock_b2b_field').css('display','none');
			}

		}


		addNativeDelegatedHandler('click', '#b2bking_clear_caches_button', function(){
			const datavar = {
	            action: 'b2bkingclearcaches',
	            security: b2bking.security,
	        };

			const Toast = Swal.mixin({
			  toast: true,
			  position: 'center',
			  showConfirmButton: false,
			  timer: 10000,
			  timerProgressBar: true,
			  didOpen: (toast) => {
			    toast.addEventListener('mouseenter', Swal.stopTimer)
			    toast.addEventListener('mouseleave', Swal.resumeTimer)
			  }
			})

			Toast.fire({
			  icon: 'info',
			  title: b2bking.caches_are_clearing
			});
			      
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success') {
					Swal.fire(
    	            b2bking.caches_have_cleared,
    	            "",
    	            "success"
    	        );
				} else {
					showB2BKingAdminRequestError(
						'Cache clearing',
						(response && response.data) || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Cache clearing', error || status);
			});

		});

		// Quote fields
		$("body.post-type-b2bking_quote_field .wrap a.page-title-action").after('&nbsp;<a href="'+b2bking.quote_fields_link+'" class="page-title-action">'+b2bking.view_quote_fields+'</a>');

		// In admin emails, modify email path for theme folder.
		if (($('#woocommerce_b2bking_new_customer_email_enabled').val() !== undefined)||($('#woocommerce_b2bking_your_account_approved_email_enabled').val() !== undefined)||($('#woocommerce_b2bking_new_customer_requires_approval_email_enabled').val() !== undefined)||($('#woocommerce_b2bking_new_message_email_enabled').val() !== undefined)){
			const text = $('.template_html').html();
			const newtext = text.replace("/woocommerce/", "/");
			$('.template_html').html(newtext);
			$('.template_html p a:nth-child(2)').remove();
			$('.template_html a').remove();
		}

		/* Special Groups: B2C Users and Guests - Payment and Shipping Methods */
		addNativeDelegatedHandler('click', '.b2bking_b2c_special_group_container_save_settings_button', function(){
			const datavar = {
	            action: 'b2bking_b2c_special_group_save_settings',
	            security: b2bking.security,
	        };

    		$("input:checkbox").each(function(){
    			const name = $(this).attr('name');
    			if ($(this).is(':checked')){
    				datavar[name] = 1;
    			} else {
    				datavar[name] = 0;
    			}
            });

			const Toast = Swal.mixin({
			  toast: true,
			  position: 'bottom',
			  showConfirmButton: false,
			  timer: 10000,
			  timerProgressBar: true,
			  didOpen: (toast) => {
			    toast.addEventListener('mouseenter', Swal.stopTimer)
			    toast.addEventListener('mouseleave', Swal.resumeTimer)
			  }
			})

			Toast.fire({
			  icon: 'info',
			  title: b2bking.saving
			});

			jQuery('.b2bking_settings_button').removeClass('active');
			jQuery('.b2bking_settings_button').text('Save Settings');
	        
			$.post(ajaxurl, datavar, function(response){
				const Toast = Swal.mixin({
				  toast: true,
				  position: 'bottom',
				  showConfirmButton: false,
				  timer: 1000,
				  timerProgressBar: false,
				  didOpen: (toast) => {
				    toast.addEventListener('mouseenter', Swal.stopTimer)
				    toast.addEventListener('mouseleave', Swal.resumeTimer)
				  }
				})

				Toast.fire({
				  icon: 'success',
				  title: b2bking.settings_saved
				});

			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('B2C special-group settings save', error || status);
			});
		})

		// settings have changed, you should save them
		const b2bkingSettingsNativeControls = '.toplevel_page_b2bking #b2bking_admin_wrapper input[type="checkbox"], .toplevel_page_b2bking #b2bking_admin_wrapper input[type="radio"], .toplevel_page_b2bking #b2bking_admin_wrapper input[type="color"], .toplevel_page_b2bking #b2bking_admin_wrapper input[type="text"], .toplevel_page_b2bking #b2bking_admin_wrapper textarea';
		function markB2bkingSettingsAsChanged() {
			jQuery('#b2bking-admin-submit').addClass('active');
			jQuery('#b2bking-admin-submit').val(b2bking.click_to_save_settings);
			jQuery('.b2bking_email_send_test').prop('disabled', true).text(b2bking.save_settings_first);
		}
		addNativeDelegatedHandler('change', b2bkingSettingsNativeControls, markB2bkingSettingsAsChanged);
		addNativeDelegatedHandler('input', b2bkingSettingsNativeControls, markB2bkingSettingsAsChanged);

		// Keep Select2-backed and other select controls on jQuery change/input notifications.
		jQuery('.toplevel_page_b2bking #b2bking_admin_wrapper select').on('change input', markB2bkingSettingsAsChanged);

		addNativeDelegatedHandler('change', '.b2bking_group_payment_shipping_methods_container_element_method_checkbox', function(){
			jQuery('.b2bking_settings_button').addClass('active');
			jQuery('.b2bking_settings_button').text(b2bking.click_to_save_settings);
		});

		

		// Shared function to generate PDF document definition for offers
		function generateOfferPdfDefinition() {
			const logoimg = b2bking.offers_logo;

			const imgToExport = document.getElementById('b2bking_img_logo');
			let dataURL = '';
			if (imgToExport && imgToExport.width > 0 && imgToExport.height > 0) {
				const canvas = document.createElement('canvas');
				canvas.width = imgToExport.width; 
				canvas.height = imgToExport.height; 
				canvas.getContext('2d').drawImage(imgToExport, 0, 0);
				dataURL = canvas.toDataURL("image/png");
			} 

			// get all thumbnails 
			const thumbnails = [];
			let thumbnr = 0;
			if (parseInt(b2bking.offers_images_setting) === 1){
				const field = $('#b2bking_offers_thumbnails_str').val();
				const itemsArray = field.split('|');
				itemsArray.forEach(function(item){
					if (item !== 'no'){
						const idimg = 'b2bking_img_logo'+thumbnr;
						const imgToExport = document.getElementById(idimg);
						const canvas = document.createElement('canvas');
						canvas.width = imgToExport.width; 
						canvas.height = imgToExport.height; 
						canvas.getContext('2d').drawImage(imgToExport, 0, 0);
						const datau = canvas.toDataURL("image/png"); 
						thumbnr++;
						thumbnails.push(datau);
					} else {
						thumbnails.push('no');
					}
				});
			}

			const names = $('#b2bking_offers_names_str').val();
			const namesArray = names.split('*|||*');
			let namenr=0;

			thumbnr = 0;
			const customtext = jQuery('#b2bking_offer_customtext_textarea').val();
			let customtexttitle = b2bking.offer_custom_text;
			if (customtext.length === 0){
				customtexttitle = '';
			}

			const bodyarray = [];
			bodyarray.push([{ text: b2bking.item_name, style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: b2bking.item_quantity, style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: b2bking.unit_price, style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: b2bking.item_subtotal, style: 'tableHeader', margin: [7, 7, 7, 7] }]);

			jQuery('.b2bking_offer_line_number').each(function(i){
				const tempvalues = [];
				const namevalue = namesArray[namenr];
				namenr++;

				if (parseInt(b2bking.offers_images_setting) === 1){
					if (thumbnails[thumbnr] !== 'no'){
						tempvalues.push([{ text: namevalue, margin: [7, 7, 7, 7] },{
								image: thumbnails[thumbnr],
								width: 40,
								margin: [15, 5, 5, 5]
							}]);
					} else {
						tempvalues.push({ text: namevalue, margin: [7, 7, 7, 7] });
					}
					thumbnr++;
				} else {
					tempvalues.push({ text: namevalue, margin: [7, 7, 7, 7] });
				}

				tempvalues.push({ text: jQuery(this).find('.b2bking_offer_item_quantity').val(), margin: [7, 7, 7, 7] });
				tempvalues.push({ text: jQuery(this).find('.b2bking_offer_item_price').val(), margin: [7, 7, 7, 7] });
				tempvalues.push({ text: jQuery(this).find('.b2bking_item_subtotal').text(), margin: [7, 7, 7, 7] });
				bodyarray.push(tempvalues);
			});

			bodyarray.push(['','',{ text: b2bking.offer_total+': ', margin: [7, 7, 7, 7], bold: true },{ text: jQuery('#b2bking_offer_total_text_number').text(), margin: [7, 7, 7, 7], bold: true }]);

			let imgobj = null;
			if (dataURL && dataURL.length > 0) {
				imgobj = {
					image: dataURL,
					width: parseInt(b2bking.offerlogowidth),
					margin: [0, parseInt(b2bking.offerlogotopmargin), 0, 30]
				};
			}

			const contentarray =[
					{ text: b2bking.offer_details, fontSize: 14, bold: true, margin: [0, 20, 0, 20] },
					{
						style: 'tableExample',
						table: {
							headerRows: 1,
							widths: ['*', '*', '*', '*'],
							body: bodyarray,
						},
						layout: 'lightHorizontalLines'
					},
					{ text: b2bking.offer_go_to, link: b2bking.offers_endpoint_link, decoration: 'underline', fontSize: 13, bold: true, margin: [0, 20, 40, 8], alignment:'right' },
					{ text: customtexttitle, fontSize: 14, bold: true, margin: [0, 50, 0, 8] },
					{ text: customtext, fontSize: 12, bold: false, margin: [0, 8, 0, 8] },
				];

			const mention_offer_requester = b2bking.mention_offer_requester;
			const custom_content_after_logo_left_1 = b2bking.custom_content_after_logo_left_1;
			const custom_content_after_logo_left_2 = b2bking.custom_content_after_logo_left_2;
			const custom_content_after_logo_center_1 = b2bking.custom_content_after_logo_center_1;
			const custom_content_after_logo_center_2 = b2bking.custom_content_after_logo_center_2;
			if (custom_content_after_logo_left_1.length !== 0){
				const custom_content = { text: custom_content_after_logo_left_1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (mention_offer_requester.length !== 0){
				const custom_content = { text: mention_offer_requester, fontSize: 14, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_after_logo_left_2.length !== 0){
				const custom_content = { text: custom_content_after_logo_left_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_after_logo_center_1.length !== 0){
				const custom_content = { text: custom_content_after_logo_center_1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_after_logo_center_2.length !== 0){
				const custom_content = { text: custom_content_after_logo_center_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (logoimg.length !== 0 && imgobj !== null){
				contentarray.unshift(imgobj);
			}

			const custom_content_center_1 = b2bking.custom_content_center_1;
			const custom_content_center_2 = b2bking.custom_content_center_2;
			const custom_content_left_1 = b2bking.custom_content_left_1;
			const custom_content_left_2 = b2bking.custom_content_left_2;
			if (custom_content_center_1.length !== 0){
				const custom_content = { text: custom_content_center_1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_center_2.length !== 0){
				const custom_content = { text: custom_content_center_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_left_1.length !== 0){
				const custom_content = { text: custom_content_left_1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}
			if (custom_content_left_2.length !== 0){
				const custom_content = { text: custom_content_left_2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(custom_content);
			}

			let docDefinition = {
				content: contentarray
			};

			if(b2bking.pdf_download_lang === 'thai'){
				pdfMake.fonts = {
				  THSarabunNew: {
				    normal: 'THSarabunNew.ttf',
				    bold: 'THSarabunNew-Bold.ttf',
				    italics: 'THSarabunNew-Italic.ttf',
				    bolditalics: 'THSarabunNew-BoldItalic.ttf'
				  }
				};
				docDefinition = {
				  content: contentarray,
				  defaultStyle: {
				    font: 'THSarabunNew'
				  }
				}
			}

			if(b2bking.pdf_download_font !== 'standard'){
				pdfMake.fonts = {
				  Customfont: {
				    normal: b2bking.pdf_download_font,
				    bold: b2bking.pdf_download_font,
				    italics: b2bking.pdf_download_font,
				    bolditalics: b2bking.pdf_download_font
				  }
				};
				docDefinition = {
				  content: contentarray,
				  defaultStyle: {
				    font: 'Customfont'
				  }
				}
			}

			return docDefinition;
		}

		addNativeDelegatedHandler('click', '.b2bking_email_offer_button', function(){

			Swal.fire({
			  title: b2bking.are_you_sure,
			  text: b2bking.email_offer_confirm,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#20d580',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: b2bking.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
					const attachPdf = $('#b2bking_email_offer_attach_pdf').is(':checked');
					const datavar = {
			            action: 'b2bkingemailoffer',
			            security: b2bking.security,
			            offerid: $('#post_ID').val(),
			            offerlink: b2bking.offers_endpoint_link,
			            attach_pdf: attachPdf ? '1' : '0'
			        };

					if (attachPdf) {
						// Generate PDF and attach
						const docDefinition = generateOfferPdfDefinition();
						pdfMake.createPdf(docDefinition).getBase64(function(base64) {
							datavar.pdfdata = base64;
							$.post(ajaxurl, datavar, function(response){
								if (response === 'success') {
									Swal.fire(
										b2bking.email_has_been_sent,
										"",
										"success"
									);
								} else {
									showB2BKingAdminRequestError(
										'Offer email with PDF',
										(response && response.data) || b2bking.error
									);
								}
							}).fail(function(xhr, status, error) {
								showB2BKingAdminRequestError('Offer email with PDF', error || status);
							});
						});
					} else {
						// Send email without PDF
						$.post(ajaxurl, datavar, function(response){
							if (response === 'success') {
								Swal.fire(
									b2bking.email_has_been_sent,
									"",
									"success"
								);
							} else {
								showB2BKingAdminRequestError(
									'Offer email without PDF',
									(response && response.data) || b2bking.error
								);
							}
						}).fail(function(xhr, status, error) {
							showB2BKingAdminRequestError('Offer email without PDF', error || status);
						});
					}
			  }
			});
			
		});

		addNativeDelegatedHandler('click', '.b2bking_make_offer', function(){
			
			window.location = b2bking.new_offer_link+'&quote='+$('#post_ID').val();

		});
		

		// download offer
		addNativeDelegatedHandler('click', '.b2bking_download_offer_button', function(){
			const docDefinition = generateOfferPdfDefinition();
			pdfMake.createPdf(docDefinition).download(b2bking.offer_file_name + '.pdf');
		});

		function ajax_page_reload(){
			// 1. Replace current page content with loader
			// add overlay and loader
			jQuery('#wpbody-content').prepend('<div id="b2bking_admin_overlay"><img class="b2bking_loader_icon_button" src="'+b2bking.loaderurl+'">');

			// if pageslug contains user, remove it
			const slugsplit = window.location.href.split('&user=');
			const switchto = slugsplit[0].split('b2bking_')[1];
			let userid = 0;
			if (slugsplit[1] !== undefined){
				userid = slugsplit[1];
			}

			// 2. Get page content
			const datavar = {
	            action: 'b2bking_get_page_content',
	            security: b2bking.security,
	            page: switchto,
	            userid: userid
	        };

			jQuery.post(ajaxurl, datavar, function(response){
				if (typeof response !== 'string' || response.trim() === '') {
					jQuery('#b2bking_admin_overlay').remove();
					showB2BKingAdminRequestError(
						'Admin page content reload',
						(response && response.data) || b2bking.error
					);
					return;
				}

				// response is the HTML content of the page
				jQuery('#wpbody-content').html(response);
				jQuery(document).trigger('b2bking_ajax_page_loaded');

				// initialize JS
				initialize_elements();

				initialize_on_b2bking_page_load();
			}).fail(function(xhr, status, error) {
				jQuery('#b2bking_admin_overlay').remove();
				showB2BKingAdminRequestError('Admin page content reload', error || status);
			});
		}
	
		addNativeDelegatedHandler('click', '.b2bking_logged_out_special_group_container_save_settings_button', function(){
			const datavar = {
	            action: 'b2bking_logged_out_special_group_save_settings',
	            security: b2bking.security,
	        };

    		$("input:checkbox").each(function(){
    			const name = $(this).attr('name');
    			if ($(this).is(':checked')){
    				datavar[name] = 1;
    			} else {
    				datavar[name] = 0;
    			}
            });

           const Toast = Swal.mixin({
             toast: true,
             position: 'bottom',
             showConfirmButton: false,
             timer: 10000,
             timerProgressBar: true,
             didOpen: (toast) => {
               toast.addEventListener('mouseenter', Swal.stopTimer)
               toast.addEventListener('mouseleave', Swal.resumeTimer)
             }
           })

           jQuery('.b2bking_settings_button').removeClass('active');
           jQuery('.b2bking_settings_button').text('Save Settings');

           Toast.fire({
             icon: 'info',
             title: b2bking.saving
           });
                 
           $.post(ajaxurl, datavar, function(response){
	           	const Toast = Swal.mixin({
	           	  toast: true,
	           	  position: 'bottom',
	           	  showConfirmButton: false,
	           	  timer: 1000,
	           	  timerProgressBar: false,
	           	  didOpen: (toast) => {
	           	    toast.addEventListener('mouseenter', Swal.stopTimer)
	           	    toast.addEventListener('mouseleave', Swal.resumeTimer)
	           	  }
	           	})

	           	Toast.fire({
	           	  icon: 'success',
	           	  title: b2bking.settings_saved
	           	});
	           	
           }).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Logged-out special-group settings save', error || status);
			});

		});

		/* Conversations */
		// On load conversation, scroll to conversation end
		// if conversation exists
		if ($('#b2bking_conversation_messages_container').length){
			$("#b2bking_conversation_messages_container").scrollTop($("#b2bking_conversation_messages_container")[0].scrollHeight);
		}

		/* Product Category Visibility */
		// Initialize Select2 for all user search dropdowns (AJAX search)
		function initializeUserSearchDropdown($select, placeholder) {
			if ($select.length && !$select.hasClass('select2-hidden-accessible')) {
				$select.select2({
					ajax: {
						url: ajaxurl,
						dataType: 'json',
						delay: 300,
						transport: function(params, success, failure) {
							return b2bkingAdminSelect2Transport(params, success, failure, 'Admin user search');
						},
						data: function (params) {
							return {
								action: 'b2bking_admin_user_search',
								security: b2bking.security,
								search: params.term
							};
						},
						processResults: function (data) {
							if (data.success) {
								// Store user_login mapping for later use
								const results = data.data.map(function(item) {
									return {
										id: item.id,
										text: item.text,
										user_login: item.user_login || ''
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
					placeholder: placeholder || b2bking.type_to_search_users,
					allowClear: true,
					width: '100%'
				});
				
				// Store user_login when a user is selected
				$select.on('select2:select', function (e) {
					const data = e.params.data;
					if (data && data.user_login) {
						$select.data('selected-user-login', data.user_login);
					}
				});
				
				// Clear stored user_login when selection is cleared
				$select.on('select2:clear', function () {
					$select.removeData('selected-user-login');
				});
			}
		}
		
		// Initialize Select2 for all instances of b2bking_all_users_dropdown
		$('#b2bking_all_users_dropdown').each(function() {
			initializeUserSearchDropdown($(this));
		});
		initializeUserSearchDropdown($('#b2bking_transfer_subaccounts_from'), b2bking.transfer_subaccounts_from_placeholder);
		initializeUserSearchDropdown($('#b2bking_transfer_subaccounts_to'), b2bking.transfer_subaccounts_to_placeholder);

		// On clicking the "Add user button in the Product Category User Visibility table"
		addNativeDelegatedHandler('click', '#b2bking_category_add_user', function(){
			// Find the closest dropdown relative to this button
			const $button = $(this);
			const $container = $button.closest('.b2bking_category_users_textarea_buttons_container');
			const $select = $container.find('#b2bking_all_users_dropdown');
			
			// Get username
			let username = "";
			
			// Check if Select2 is initialized (all instances now use Select2)
			if ($select.length && $select.hasClass('select2-hidden-accessible')) {
				// Use Select2 - get user_login from stored data attribute
				username = $select.data('selected-user-login');
				if (!username) {
					// Fallback: try to get from Select2 data
					const selectedData = $select.select2('data');
					if (selectedData && selectedData.length > 0 && selectedData[0].user_login) {
						username = selectedData[0].user_login;
					}
				}
			} else {
				// Fallback for non-Select2 selects (shouldn't happen now, but keeping for safety)
				if (parseInt(jQuery('#b2bking_offer_access_metabox').length) === 1){
					// we are on offers page - use value
					username = $select.val();
				} else {
					// Other pages - use text
					username = $select.children("option:selected").text();
				}
			}

			if (!username || username === '') {
				return;
			}

			// Get content and check if username already exists
			let content = $("#b2bking_category_users_textarea").val();
			const usersarray = content.split(',');
			let exists = 0;

			$.each( usersarray, function( i, val ) {
				if (val.trim() === username){
					exists = 1;
				}
			});

			if (exists === 1){
				// Show "Username already in the list" for 3 seconds
				$("#b2bking_category_add_user").text(b2bking.username_already_list);
				scheduleAdminPageTimeout(function(){
					$("#b2bking_category_add_user").text(b2bking.add_user);
				}, 2000);

			} else {
				// remove last comma and whitespace after
				content = content.replace(/,\s*$/, "");
				// if list is not empty, add comma
				if (content.length > 0){
					content = content + ', ';
				}
				// add username
				content = content + username;
				$("#b2bking_category_users_textarea").val(content);
				// Clear the select after adding (for all Select2 instances)
				if ($select.length && $select.hasClass('select2-hidden-accessible')) {
					$select.val(null).trigger('change');
					$select.removeData('selected-user-login');
				}
			}
		});

		/* Product Visibility */
		// On page load, update product visibility options
		updateProductVisibilityOptions();

		// On Product Visibility option change, update product visibility options 
		addNativeDelegatedHandler('change', '#b2bking_product_visibility_override', function() {
			updateProductVisibilityOptions();
		});

		// Checks the selected Product Visibility option and hides or shows Automatic / Manual visibility options
		function updateProductVisibilityOptions(){
			const selectedValue = $("#b2bking_product_visibility_override").children("option:selected").val();
			if(selectedValue === "manual") {
		      	$("#b2bking_metabox_product_categories_wrapper").css("display","none");
		      	$("#b2bking_product_visibility_override_options_wrapper").css("display","block");
		   	} else if (selectedValue === "default"){
				$("#b2bking_product_visibility_override_options_wrapper").css("display","none");
				$("#b2bking_metabox_product_categories_wrapper").css("display","block");
			}
		}


		/* Dynamic Rules */
		// On page load, before everything, set up conditions from hidden field to selectors
		setUpConditionsFromHidden();
		// update dynamic pricing rules
		updateDynamicRulesOptionsConditions();

		// Initialize Select2s
		$('.post-type-b2bking_rule #b2bking_rule_select_who').select2();
		$('.post-type-b2bking_rule #b2bking_rule_select_applies').select2();
		jQuery('#salesking_additional_agents').select2();

		showHideMultipleAgentsSelector();
		addNativeDelegatedHandler('change', '#b2bking_rule_select_agents_who', showHideMultipleAgentsSelector);
		function showHideMultipleAgentsSelector(){
			const selectedValue = $('#b2bking_rule_select_agents_who').val();
			if (selectedValue === 'multiple_options'){
				$('#b2bking_select_multiple_agents_selector').css('display','block');
			} else {
				$('#b2bking_select_multiple_agents_selector').css('display','none');
			}
		}

		// Value Condition Error - show discount everywhere
		addNativeDelegatedHandler('click', '#publish', function(e){

			if (jQuery('#b2bking_rule_select_what').val() === 'discount_amount' || jQuery('#b2bking_rule_select_what').val() === 'discount_percentage'){

				if (jQuery('#b2bking_dynamic_rule_discount_show_everywhere_checkbox_input').is(':checked')){
				// check for value conditions

					let have_value_conditions = 'no';
					jQuery('.b2bking_rule_condition_container').each(function(){
						const value = jQuery(this).find('.b2bking_dynamic_rule_condition_number').val();
						if(value !== ''){
							// check if condition is value condition
							const cond = jQuery(this).find('.b2bking_dynamic_rule_condition_name').val();
							if (cond === 'cart_total_value'){
								have_value_conditions = 'yes';
							} 
							if (cond === 'category_product_value'){
								have_value_conditions = 'yes';
							} 
							if (cond === 'product_value'){
								have_value_conditions = 'yes';
							} 
						}
					});
					if (have_value_conditions === 'yes'){
						e.preventDefault();

		    				Swal.fire(
		        	            b2bking.issue_occurred, 
		        	            b2bking.value_conditions_error, 
		        	            "warning"
		        	        );
					}
					// if any value conditions, show error
				}
			}
		});
		

		// initialize multiple products / categories selector as Select2
		$('.b2bking_select_multiple_product_categories_selector_select, .b2bking_select_multiple_users_selector_select').select2({'width':'100%', 'theme':'classic'});
		// show hide multiple products categories selector
		showHideMultipleProductsCategoriesSelector();
		addNativeDelegatedHandler('change', '#b2bking_rule_select_what', showHideMultipleProductsCategoriesSelector);
		// #b2bking_rule_select_applies is initialized with Select2; retain its jQuery change event.
		$('#b2bking_rule_select_applies').on('change', showHideMultipleProductsCategoriesSelector);
		function showHideMultipleProductsCategoriesSelector(){
			const selectedValue = $('#b2bking_rule_select_applies').val();
			const hiddenwhat = ['replace_prices_quote','set_currency_symbol','payment_method_minmax_order','payment_method_discount','rename_purchase_order'];
			const selectedWhat = $('#b2bking_rule_select_what').val();
			if ( (selectedValue === 'multiple_options' && selectedWhat !== 'tax_exemption_user') || (selectedValue === 'excluding_multiple_options' && selectedWhat !== 'tax_exemption_user')){
				$('#b2bking_select_multiple_product_categories_selector').css('display','block');
			} else {
				$('#b2bking_select_multiple_product_categories_selector').css('display','none');
			}

			if (hiddenwhat.includes(selectedWhat)){
				$('#b2bking_select_multiple_product_categories_selector').css('display','none');
			}
		}

		showHideMultipleUsersSelector();
		$('#b2bking_rule_select_who').change(showHideMultipleUsersSelector);
		function showHideMultipleUsersSelector(){
			const selectedValue = $('#b2bking_rule_select_who').val();
			if (selectedValue === 'multiple_options'){
				$('#b2bking_select_multiple_users_selector').css('display','block');
			} else {
				$('#b2bking_select_multiple_users_selector').css('display','none');
			}
		}

		function setUpConditionsFromHidden(){
			// get all conditions
			let conditions = $('#b2bking_rule_select_conditions').val();
			if (conditions === undefined) {
				conditions = '';
			}

			if(conditions.trim() !== ''){  
				const conditionsArray = conditions.split('|');
				let i=1;
				// foreach condition, create selectors
				conditionsArray.forEach(function(item){
					const conditionDetails = item.split(';');
					// if condition not empty
					if (conditionDetails[0] !== ''){
						$('.b2bking_dynamic_rule_condition_name.b2bking_condition_identifier_'+i).val(conditionDetails[0]);
						$('.b2bking_dynamic_rule_condition_operator.b2bking_condition_identifier_'+i).val(conditionDetails[1]);
						$('.b2bking_dynamic_rule_condition_number.b2bking_condition_identifier_'+i).val(conditionDetails[2]);
						addNewCondition(i, 'programatically');
						i++;
					}
				});
			}
		}

		// On clicking "add condition" in Dynamic rule
		addNativeDelegatedHandler('click', '.b2bking_dynamic_rule_condition_add_button', function(event) {
		    addNewCondition(1,'user');
		});

		function addNewCondition(buttonNumber = 1, type = 'user'){
			let currentNumber;
			let nextNumber;

			// If condition was added by user
			if (type === 'user'){
				// get its current number
				const classList = $('.b2bking_dynamic_rule_condition_add_button').attr('class').split(/\s+/);
				$.each(classList, function(index, item) {
				    if (item.includes('identifier')) {
				    	const itemArray = item.split("_");
				    	currentNumber = parseInt(itemArray[3]);
				    }
				});
				// set next number
				nextNumber = (currentNumber+1);
			} else {
				// If condition was added at page load automatically
				currentNumber = buttonNumber;
				nextNumber = currentNumber+1;
			}

			// add delete button same condition
			$('.b2bking_dynamic_rule_condition_add_button.b2bking_condition_identifier_'+currentNumber).after('<button type="button" class="b2bking_dynamic_rule_condition_delete_button b2bking_condition_identifier_'+currentNumber+'">'+b2bking.delete+'</button>');
			// add next condition
			$('#b2bking_condition_number_'+currentNumber).after('<div id="b2bking_condition_number_'+nextNumber+'" class="b2bking_rule_condition_container">'+
				'<select class="b2bking_dynamic_rule_condition_name b2bking_condition_identifier_'+nextNumber+'">'+
					'<option value="cart_total_quantity" selected="selected">'+b2bking.cart_total_quantity+'</option>'+
					'<option value="selected_products_total_quantity">'+b2bking.applicable_products_total_quantity+'</option>'+
					'<option value="cart_total_value">'+b2bking.cart_total_value+'</option>'+
					'<option value="category_product_quantity">'+b2bking.category_product_quantity+'</option>'+
					'<option value="category_product_value">'+b2bking.category_product_value+'</option>'+
					'<option value="product_quantity">'+b2bking.product_quantity+'</option>'+
					'<option value="product_value">'+b2bking.product_value+'</option>'+
				'</select>'+
				'<select class="b2bking_dynamic_rule_condition_operator b2bking_condition_identifier_'+nextNumber+'">'+
					'<option value="greater">'+b2bking.greater+'</option>'+
					'<option value="equal">'+b2bking.equal+'</option>'+
					'<option value="smaller">'+b2bking.smaller+'</option>'+
				'</select>'+
				'<input type="number" step="0.00001" class="b2bking_dynamic_rule_condition_number b2bking_condition_identifier_'+nextNumber+'" placeholder="'+b2bking.enter_quantity_value+'">'+
				'<button type="button" class="b2bking_dynamic_rule_condition_add_button b2bking_condition_identifier_'+nextNumber+'">'+b2bking.add_condition+'</button>'+
			'</div>');

			// remove self 
			$('.b2bking_dynamic_rule_condition_add_button.b2bking_condition_identifier_'+currentNumber).remove();

			// update available options
			updateDynamicRulesOptionsConditions();
		}

		// On clicking "delete condition" in Dynamic rule
		addNativeDelegatedHandler('click', '.b2bking_dynamic_rule_condition_delete_button', function () {
			// get its current number
			let currentNumber;
			const classList = $(this).attr('class').split(/\s+/);
			$.each(classList, function(index, item) {
			    if (item.includes('identifier')) {
			    	const itemArray = item.split("_");
			    	currentNumber = parseInt(itemArray[3]);
			    }
			});
			// remove current element
			$('#b2bking_condition_number_'+currentNumber).remove();

			// update conditions hidden field
			updateConditionsHiddenField();
		});

		// On Rule selector change, update dynamic rule conditions
		addNativeDelegatedHandler('change', '#b2bking_rule_select_what', updateDynamicRulesOptionsConditions);
		addNativeDelegatedHandler('change', '#b2bking_rule_select', updateDynamicRulesOptionsConditions);
		addNativeDelegatedHandler('change', '#b2bking_rule_select_showtax', updateDynamicRulesOptionsConditions);
		addNativeDelegatedHandler('change', '#b2bking_container_tax_shipping', updateDynamicRulesOptionsConditions);
		// Customer and Applies To selectors use Select2 and keep jQuery-generated change events.
		$('#b2bking_rule_select_who, #b2bking_rule_select_applies').on('change', updateDynamicRulesOptionsConditions);

		// Handle One Time Fee / Tax option visibility based on "what" selection
		addNativeDelegatedHandler('change', '#b2bking_rule_select_what', function() {
			updateOneTimeFeeVisibility();
			updateAllProductsExceptVisibility();
		});

		// Initialize One Time Fee visibility on page load
		updateOneTimeFeeVisibility();
		
		// Initialize All Products Except visibility on page load
		updateAllProductsExceptVisibility();

		function updateOneTimeFeeVisibility() {
			const selectedWhat = $('#b2bking_rule_select_what').val();
			const oneTimeOption = $('#b2bking_one_time');
			const taxOptgroup = $('#b2bking_tax_options_optgroup');
			const appliesSelect = $('#b2bking_rule_select_applies');
			const cartOptgroup = $('#b2bking_cart_total_optgroup');
			
			// Check if it's a tax rule
			if (selectedWhat === 'add_tax_percentage' || selectedWhat === 'add_tax_amount') {
				// Show the option if it doesn't exist
				if (oneTimeOption.length === 0) {
					// Add the optgroup with option right after the Cart optgroup
					const taxOptgroupHtml = '<optgroup label="Tax Options" id="b2bking_tax_options_optgroup"><option id="b2bking_one_time" value="one_time">One Time Fee / Tax</option></optgroup>';
					cartOptgroup.after(taxOptgroupHtml);
				}
			} else {
				// Hide the optgroup if it exists
				if (taxOptgroup.length > 0) {
					taxOptgroup.remove();
				}
			}
		}

		function updateAllProductsExceptVisibility() {
			const selectedWhat = $('#b2bking_rule_select_what').val();
			const appliesSelect = $('#b2bking_rule_select_applies');
			const allProductsExceptOption = $('#b2bking_excluding_multiple_options');
			
			// Rule types that should hide the "All products except..." option
			const hideForRuleTypes = [
				'minimum_order',      // Minimum Order
				'maximum_order',      // Maximum Order
				'free_shipping',      // Free Shipping
				'required_multiple',  // Required Multiple (Quantity Step)
				'tax_exemption'       // Zero Tax Product
			];
			
			// Check if the current rule type should hide the "All products except..." option
			if (hideForRuleTypes.indexOf(selectedWhat) !== -1) {
				// If currently selected option is 'all products except', force switch to cart_total
				if (appliesSelect.val() === 'excluding_multiple_options') {
					appliesSelect.val('cart_total').trigger('change');
				}
				
				// Hide the option in the original select
				allProductsExceptOption.hide();
				
				// Add CSS class to hide the option when Select2 renders it
				allProductsExceptOption.addClass('b2bking-hide-except-option');
				
			} else {
				// Show the option in the original select
				allProductsExceptOption.show();
				
				// Remove CSS class to show the option when Select2 renders it
				allProductsExceptOption.removeClass('b2bking-hide-except-option');
			}
		}

		// Add Select2 event handler to filter out the "All products except..." option
		$('#b2bking_rule_select_applies').on('select2:open', function() {
			const selectedWhat = $('#b2bking_rule_select_what').val();
			const hideForRuleTypes = [
				'minimum_order', 'maximum_order', 'free_shipping', 
				'required_multiple', 'tax_exemption'
			];
			
			if (hideForRuleTypes.indexOf(selectedWhat) !== -1) {
				// Hide the Select2 option after a short delay to ensure it's rendered
				scheduleAdminPageTimeout(function() {
					$('.select2-results__option[data-select2-id*="excluding_multiple_options"]').hide();
				}, 10);
			}
		});

		function updateDynamicRulesOptionsConditions(){
			$('#b2bking_rule_select_applies_replaced_container, #b2bking_rule_select_who_replaced_container').css('display','none');
			// Hide all condition options
			$('.b2bking_dynamic_rule_condition_name option').css('display','none');
			// Hide quantity/value
			$('#b2bking_container_quantity_value').css('display','none');
			// Hide currency
			$('#b2bking_container_currency').css('display','none');
			// Hide payment methods
			$('#b2bking_container_shippingmethods, #b2bking_container_paymentmethods, #b2bking_container_paymentmethods_minmax, #b2bking_container_paymentmethods_percentamount').css('display','none');
			// Hide countries and requires
			$('#b2bking_container_countries, #b2bking_container_requires, #b2bking_container_showtax').css('display','none');
			// Hide tax name
			$('#b2bking_container_taxname, #b2bking_container_tax_taxable, #b2bking_container_tax_shipping, #b2bking_container_tax_shipping_rate, #b2bking_container_tiered_price, #b2bking_container_info_table, #b2bking_container_rulepriority').css('display','none');
			// Hide discount checkbox
			$('.b2bking_dynamic_rule_minimum_all_checkbox_container, .b2bking_dynamic_rule_discount_show_everywhere_checkbox_container, .b2bking_dynamic_rule_quotes_checkbox_container, .b2bking_discount_options_information_box, .b2bking_minimum_options_information_box').css('display','none');
			$('#b2bking_container_discountname').css('display','none');
			$('.b2bking_rule_label_discount, .b2bking_rule_label_minimum, .b2bking_rule_label_quotes').css('display','none');

			// conditions box text
			$('#b2bking_rule_conditions_information_box_text').text(b2bking.conditions_apply_cumulatively);

			// Show all options
			$("#b2bking_container_howmuch").css('display','inline-block');
			$('#b2bking_container_applies').css('display','inline-block');
			// Show conditions + conditions info box
			$('#b2bking_rule_select_conditions_container').css('display','inline-block');
			$('.b2bking_rule_conditions_information_box').css('display','flex');

			const selectedWhat = $("#b2bking_rule_select_what").val();
			const selectedWho = $("#b2bking_rule_select_who").val();
			const selectedApplies = $("#b2bking_rule_select_applies").val();
			// Select Discount Amount or Percentage
			if (selectedWhat === 'discount_amount' || selectedWhat === 'discount_percentage'){
				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total'){
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
				// if select Category also have: category_product_quantity and category_product_value
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value  
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]').css('display','block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'excluding_multiple_options' || selectedApplies === 'replace_ids'){
					$('.b2bking_dynamic_rule_condition_name option').css('display','block');
					// conditions box text
					$('#b2bking_rule_conditions_information_box_text').text(b2bking.conditions_multiselect);
				}
				// Show discount everywhere checkbox
				$('.b2bking_dynamic_rule_discount_show_everywhere_checkbox_container, .b2bking_discount_options_information_box').css('display','flex');
				$('.b2bking_rule_label_discount').css('display','block');
				$('#b2bking_container_discountname').css('display','inline-block');

				$('#b2bking_container_rulepriority').css('display','block');

			} else if (selectedWhat === 'fixed_price'){
				if (selectedApplies === 'cart_total'){
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=product_quantity]').css('display','block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_quantity]').css('display','block');
					$('#b2bking_rule_conditions_information_box_text').text(b2bking.conditions_multiselect);
				}

				$('#b2bking_container_rulepriority').css('display','block');

			} else if (selectedWhat === 'free_shipping'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total'){
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
				// if select Category also have: category_product_quantity and category_product_value
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value 
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]').css('display','block'); 
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					$('.b2bking_dynamic_rule_condition_name option').css('display','block');
					$('#b2bking_rule_conditions_information_box_text').text(b2bking.conditions_multiselect);
				}
			} else if (selectedWhat === 'tiered_price'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				$('#b2bking_container_tiered_price').css('display','block');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');


			} else if (selectedWhat === 'info_table'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				$('#b2bking_container_info_table').css('display','block');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');


			} else if (selectedWhat === 'hidden_price'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');

			} else if (selectedWhat === 'quotes_products'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');

				$('.b2bking_dynamic_rule_quotes_checkbox_container, .b2bking_quotes_options_information_box').css('display','flex');
				$('.b2bking_rule_label_quotes').css('display','block');

			} else if (selectedWhat === 'unpurchasable'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');

			} else if (selectedWhat === 'required_multiple'){

				// Show discount everywhere checkbox
				$('.b2bking_dynamic_rule_minimum_all_checkbox_container, .b2bking_minimum_options_information_box').css('display','flex');
				$('.b2bking_rule_label_minimum').css('display','block');

				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total'){
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
				// if select Category also have: category_product_quantity and category_product_value
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value  
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]').css('display','block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					$('.b2bking_dynamic_rule_condition_name option').css('display','block');
					$('#b2bking_rule_conditions_information_box_text').text(b2bking.conditions_multiselect);
				}

				$('#b2bking_container_rulepriority').css('display','block');


			} else if (selectedWhat === 'minimum_order' || selectedWhat === 'maximum_order' ) {
				// show Quantity/value
				$('#b2bking_container_quantity_value').css('display','inline-block');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');

				// Show discount everywhere checkbox
				$('.b2bking_dynamic_rule_minimum_all_checkbox_container, .b2bking_minimum_options_information_box').css('display','flex');
				$('.b2bking_rule_label_minimum').css('display','block');

				$('#b2bking_container_rulepriority').css('display','block');

			} else if (selectedWhat === 'tax_exemption' ) {
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				// show countries and requires
				$('#b2bking_container_countries, #b2bking_container_requires').css('display','inline-block');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
			} else if (selectedWhat === 'tax_exemption_user' ) {
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				// Applies does not apply - hide
				$('#b2bking_container_applies').css('display','none');
				// show countries and requires
				$('#b2bking_container_countries, #b2bking_container_requires, #b2bking_container_showtax').css('display','inline-block');
				if ($('#b2bking_rule_select_showtax').val() === 'display_only'){
					$('#b2bking_container_tax_shipping').css('display','inline-block');
					if ($('#b2bking_rule_select_tax_shipping').val() === 'yes'){
						$('#b2bking_container_tax_shipping_rate').css('display', 'inline-block');
					}
				}
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
			} else if (selectedWhat === 'add_tax_amount' || selectedWhat === 'add_tax_percentage' ) {
				// show one time
				$('#b2bking_one_time').css('display','inline-block');
				// show tax name
				$('#b2bking_container_taxname').css('display','inline-block');
				$('#b2bking_container_tax_taxable').css('display','inline-block');

				if (selectedApplies === 'one_time' && selectedWhat === 'add_tax_percentage'){
					$('#b2bking_container_tax_shipping').css('display','inline-block');
				}
				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total' || selectedApplies === 'one_time'){
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
				// if select Category also have: category_product_quantity and category_product_value
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value  
					$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]').css('display','block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					$('.b2bking_dynamic_rule_condition_name option').css('display','block');
					$('#b2bking_rule_conditions_information_box_text').text(b2bking.conditions_multiselect);
				}

				$('#b2bking_container_rulepriority').css('display','block');

			} else if (selectedWhat === 'replace_prices_quote'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch, #b2bking_container_applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
			} else if (selectedWhat === 'rename_purchase_order'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch, #b2bking_container_applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#b2bking_container_taxname').css('display','inline-block');

				$('#b2bking_container_paymentmethods').css('display','inline-block');

			} else if (selectedWhat === 'set_currency_symbol'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch, #b2bking_container_applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#b2bking_container_currency').css('display','inline-block');
			} else if (selectedWhat === 'payment_method_minmax_order'){
				// How much does not apply - hide
				$('#b2bking_container_applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#b2bking_container_paymentmethods, #b2bking_container_paymentmethods_minmax').css('display','inline-block');
			} else if (selectedWhat === 'payment_method_restriction'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#b2bking_container_paymentmethods').css('display','inline-block');

			} else if (selectedWhat === 'shipping_method_restriction'){
				// How much does not apply - hide
				$('#b2bking_container_howmuch').css('display','none');
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#b2bking_container_shippingmethods').css('display','inline-block');

			} else if (selectedWhat === 'payment_method_discount'){
				// How much does not apply - hide
				$('#b2bking_container_applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#b2bking_rule_select_conditions_container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#b2bking_container_paymentmethods, #b2bking_container_paymentmethods_percentamount').css('display','inline-block');
			}  else if (selectedWhat === 'bogo_discount'){
				$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]').css('display','block');
				$('.b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]').css('display','block');
				$('#b2bking_container_rulepriority').css('display','block');
			} else if (selectedWhat === 'raise_price'){
				$('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_quantity]').css('display','block');

				$('#b2bking_container_rulepriority').css('display','block');
			}

			if (selectedApplies === 'replace_ids' && selectedWhat !== 'tax_exemption_user'){
				$('#b2bking_rule_select_applies_replaced_container').css('display','block');
			}

			if (selectedWho === 'replace_ids'){
				$('#b2bking_rule_select_who_replaced_container').css('display','block');
			}

			// This complete-scope condition is valid for every rule type that supports conditions.
			if ($('#b2bking_rule_select_conditions_container').is(':visible')){
				$('.b2bking_dynamic_rule_condition_name option[value=selected_products_total_quantity]').css('display','block');
			}

			// Check all conditions. If selected condition what is display none, change to Cart Total Quantity (available for all)
			$(".b2bking_dynamic_rule_condition_name").each(function (i) {
				const selected = $(this).val();
				const selectedOption = $(this).find("option[value="+selected+"]");
				if (selectedOption.css('display')==='none'){
					$(this).val('cart_total_quantity');
				}
			});

			// Update Conditions
			updateConditionsHiddenField();
		}

		// On condition text change, update conditions hidden field
		addNativeDelegatedHandler('input', '.b2bking_dynamic_rule_condition_number, .b2bking_dynamic_rule_condition_operator, .b2bking_dynamic_rule_condition_name', function () {
			updateConditionsHiddenField();
		});

		function updateConditionsHiddenField(){
			// Clear condtions field
			$('#b2bking_rule_select_conditions').val('');
			// For each condition, if not empty, add to field
			let conditions = '';

			$(".b2bking_dynamic_rule_condition_name").each(function (i) {
				// get its current number
				let currentNumber;
				const classList = $(this).attr('class').split(/\s+/);
				$.each(classList, function(index, item) {
				    if (item.includes('identifier')) {
				    	const itemArray = item.split("_");
				    	currentNumber = parseInt(itemArray[3]);
				    }
				});

				let numberField = $(".b2bking_dynamic_rule_condition_number.b2bking_condition_identifier_"+currentNumber).val();
				if (numberField === undefined){
					numberField = '';
				}

				if (numberField.trim() !== ''){
					conditions+=$(this).val()+';';
					conditions+=$(".b2bking_dynamic_rule_condition_operator.b2bking_condition_identifier_"+currentNumber).val()+';';
					conditions+=$(".b2bking_dynamic_rule_condition_number.b2bking_condition_identifier_"+currentNumber).val()+'|';
				}
			});
			// remove last character
			conditions = conditions.substring(0, conditions.length - 1);
			$('#b2bking_rule_select_conditions').val(conditions);
		}

		/* Offers */

		if (b2bking.current_post_type === 'b2bking_offer' || $('#b2bking_offer_access_metabox').length){
			// On load, retrieve offers
			let offerItemsCounter = 1;
			offerRetrieveHiddenField();
			offerCalculateTotals();
			
			// Initialize modern product selectors after offer data is loaded
			scheduleAdminPageTimeout(function() {
				initializeOfferProductSelectors();
			}, 50);
		}

		// When click "add item" add new offer item
		addNativeDelegatedHandler('click', '.b2bking_offer_add_item_button', addNewOfferItem);
		
		// initialize offer select2
		$('.b2bking_offer_product_selector').select2();

		function addNewOfferItem(){
			// destroy select2
			$('.b2bking_offer_product_selector').select2();
			$('.b2bking_offer_product_selector').select2('destroy');

			const currentItem = offerItemsCounter;
			const nextItem = currentItem+1;
			offerItemsCounter++;
			
			// Clone the first row but remove the modern product selector
			const $clonedRow = $('#b2bking_offer_number_1').clone().attr('id', 'b2bking_offer_number_'+nextItem);
			
			// Remove the modern product selector from the cloned row
			$clonedRow.find('.b2bking_offer_product_selector_modern').remove();
			$clonedRow.find('.b2bking_offer_product_selector_container').remove();
			
			// Insert the cloned row
			$clonedRow.insertBefore('#b2bking_addbefore_offer_spacer');
			
			// Clear values from clone
			$('#b2bking_offer_number_'+nextItem+' .b2bking_offer_text_input').val('');
			$('#b2bking_offer_number_'+nextItem+' .b2bking_offer_product_selector').val('').trigger('change');
			
			if (parseInt(b2bking.offers_disable_ajax) === 0){
				// Add a fresh, empty modern product selector
				const $textInput = $('#b2bking_offer_number_'+nextItem+' .b2bking_offer_item_name');
				const $modernSelectorHtml = '<div class="b2bking_offer_product_selector_container"><select class="b2bking_offer_product_selector_modern" multiple="multiple" style="width: 100%;display:none"></select></div>';
				$textInput.after($modernSelectorHtml);
				
				// Add toggle button for new row
				const $container = $('#b2bking_offer_number_'+nextItem+' .b2bking_offer_product_selector_container');
				const $inputContainer = $container.closest('.b2bking_offer_input_container');
				const $toggleButton = $('<button type="button" class="b2bking-toggle-input" title="'+b2bking.switch_to_text+'" style="position: absolute; left: 210px; top: 9px; transform: translateY(-50%); background: none; border: none; color: #666; font-size: 12px; cursor: pointer; z-index: 10; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M18 10L21 7M21 7L18 4M21 7H7M6 14L3 17M3 17L6 20M3 17H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>');
				$inputContainer.append($toggleButton);
				
				// Toggle functionality for new row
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
			}

			$('#b2bking_offer_number_'+nextItem+' .b2bking_item_subtotal').text(b2bking.currency_symbol+'0');
			// add delete button to new item
			$('<button type="button" class="secondary-button button b2bking_offer_delete_item_button">'+b2bking.delete+'</button>').insertAfter('#b2bking_offer_number_'+nextItem+' .b2bking_offer_add_item_button');
			
			//reinitialize select2
			$('.b2bking_offer_product_selector').select2();
			
			if (parseInt(b2bking.offers_disable_ajax) === 0){
				// Initialize the new modern product selector
				scheduleAdminPageTimeout(function() {
					initializeOfferProductSelectors();
				}, 50);
			}
		}

		// on change item, set price per unit

		// Select2 publishes a jQuery change event; namespace the stable body delegation
		// so AJAX page reinitialization replaces, rather than duplicates, this handler.
		jQuery('body')
			.off('change.b2bkingOfferProductSelector', '.b2bking_offer_product_selector')
			.on('change.b2bkingOfferProductSelector', '.b2bking_offer_product_selector', function(){
				const price = jQuery(this).find('option:selected').data('price');
				if (price !== '' && price !== undefined){
					$(this).parent().parent().find('.b2bking_offer_item_price').val(price);
					$(this).parent().parent().find('.b2bking_offer_item_quantity').val(1); // set qty to 1 by default
					offerCalculateTotals();
				}
			});



		// On click "delete"
		addNativeDelegatedHandler('click', '.b2bking_offer_delete_item_button', function(){
			$(this).parent().parent().remove();
			offerCalculateTotals();
			offerSetHiddenField();
		});

		// On quantity or price change, calculate totals
		addNativeDelegatedHandler('input', '.b2bking_offer_item_quantity, .b2bking_offer_item_name, .b2bking_offer_item_price', function(){
			offerCalculateTotals();
			offerSetHiddenField();
		});
		
		function offerCalculateTotals(){
			let currency_symbol_used = b2bking.currency_symbol;
			if (currency_symbol_used === 'ر.س'){
				currency_symbol_used = b2bking.modified_currency_symbol;
			}
			let total = 0;
			// foreach item calculate subtotal
			$('.b2bking_offer_item_quantity').each(function(){
				const quantity = $(this).val();
				const price = $(this).parent().parent().find('.b2bking_offer_item_price').val();
				if (quantity !== undefined && price !== undefined){
					// set subtotal
					total+=price*quantity;
					$(this).parent().parent().find('.b2bking_item_subtotal').text(currency_symbol_used+Number((price*quantity).toFixed(4)));
				}
			});

			// finished, add up subtotals to get total
			$('#b2bking_offer_total_text_number').text(currency_symbol_used+Number((total).toFixed(4)));
		}

		function offerSetHiddenField(){
			let field = '';
			// clear textarea
			$('#b2bking_admin_offer_textarea').val('');
			// go through all items and list them IF they have PRICE AND QUANTITY
			$('.b2bking_offer_item_quantity').each(function(){
				const quantity = $(this).val();
				const price = $(this).parent().parent().find('.b2bking_offer_item_price').val();
				if (quantity !== undefined && price !== undefined && quantity !== null && price !== null && quantity !== '' && price !== ''){
					// Add it to string
					let name = $(this).parent().parent().find('.b2bking_offer_item_name').val();
					if (name === undefined || name === ''){
						name = '(no title)';
					}
					field+= name+';'+quantity+';'+price+'|';
				}
			});

			// at the end, remove last character
			field = field.substring(0, field.length - 1);
			$('#b2bking_admin_offer_textarea').val(field);
		}

		function offerRetrieveHiddenField(){
			// get field;
			const field = $('#b2bking_admin_offer_textarea').val();
			const itemsArray = field.split('|');
			// foreach condition, add condition, add new item
			itemsArray.forEach(function(item){
				const itemDetails = item.split(';');
				if (itemDetails[0] !== undefined && itemDetails[0] !== ''){
					$('#b2bking_offer_number_'+offerItemsCounter+' .b2bking_offer_item_name').val(itemDetails[0]);
					$('#b2bking_offer_number_'+offerItemsCounter+' .b2bking_offer_item_quantity').val(itemDetails[1]);
					$('#b2bking_offer_number_'+offerItemsCounter+' .b2bking_offer_item_price').val(itemDetails[2]);

					// fire: custom event 
					$('#b2bking_offer_number_'+offerItemsCounter+' .b2bking_offer_product_selector').trigger('b2bking_offer_item_initiated');
					addNewOfferItem();
				}
			});
			// at the end, remove the last Item added
			if (offerItemsCounter > 1){
				$('#b2bking_offer_number_'+offerItemsCounter).remove();
			}

		}

		/* USER SHIPPING AND PAYMENT METHODS PANEL */

		// On load, update 
		updateUserShippingPayment();
		// On change, update
		addNativeDelegatedHandler('change', '.b2bking_user_shipping_payment_methods_container_content_override_select', updateUserShippingPayment);

		function updateUserShippingPayment(){
			const selectedValue = $('.b2bking_user_shipping_payment_methods_container_content_override_select').val();
			if (selectedValue === 'default'){
				// hide shipping and payment methods
				$('.b2bking_user_payment_shipping_methods_container').css('display','none');
			} else if (selectedValue === 'manual'){
				// show shipping and payment methods
				$('.b2bking_user_payment_shipping_methods_container').css('display','flex');
			}
		}

		/* REGISTRATION FIELD */

		// On load, show hide user choices 
		showHideUserChoices();

		addNativeDelegatedHandler('change', '.b2bking_custom_field_settings_metabox_bottom_field_type_select', showHideUserChoices);

		function showHideUserChoices(){
			const selectedValue = $('.b2bking_custom_field_settings_metabox_bottom_field_type_select').val();
			if (selectedValue === 'select' || selectedValue === 'checkbox' || selectedValue === 'radio'){
				$('.b2bking_custom_field_settings_metabox_bottom_user_choices').css('display','block');
			} else {
				$('.b2bking_custom_field_settings_metabox_bottom_user_choices').css('display','none');
			}
		}

		/* USER REGISTRATION DATA - APPROVE REJECT */
		addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_approve', function(){

			if ($('.b2bking_user_registration_user_data_container_element_select_group').val() === ''){

				$('.b2bking_user_registration_user_data_container_element_select_group')[0].reportValidity();

			} else {

				Swal.fire({
				  title: b2bking.are_you_sure,
				  text: b2bking.are_you_sure_approve,
				  icon: 'warning',
				  showCancelButton: true,
				  confirmButtonColor: '#20d580',
				  cancelButtonColor: '#e85347',
				  confirmButtonText: b2bking.yes_confirm
				}).then((result) => {
				  if (result.isConfirmed) {
			  		const datavar = {
			            action: 'b2bkingapproveuser',
			            security: b2bking.security,
			            chosen_group: $('.b2bking_user_registration_user_data_container_element_select_group').val(),
			            credit: $('#b2bking_approval_credit_user').val(),
			            salesagent: $('#salesking_assign_sales_agent').val(),
			            user: $('#b2bking_user_registration_data_id').val(),
			        };

					$.post(ajaxurl, datavar, function(response){
						if (response === 'success') {
							window.location.reload();
						} else {
							showB2BKingAdminRequestError(
								'Registration approval',
								(response && response.data) || b2bking.error
							);
						}
					}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Registration approval', error || status);
			});
				  }
				});
			}
		});

		addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_reject', function(){

			Swal.fire({
			  title: b2bking.are_you_sure,
			  text: b2bking.are_you_sure_reject,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#3085d6',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: b2bking.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
  				const datavar = {
  		            action: 'b2bkingrejectuser',
  		            security: b2bking.security,
  		            user: $('#b2bking_user_registration_data_id').val(),
  		        };

  				$.post(ajaxurl, datavar, function(response){
						if (response === 'success') {
							window.location = b2bking.reject_redirection_url;
						} else {
							showB2BKingAdminRequestError(
								'Registration rejection',
								(response && response.data) || b2bking.error
							);
						}
					}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Registration rejection', error || status);
			});
			  }
			});

		});

		addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_deactivate', function(){

			Swal.fire({
			  title: b2bking.are_you_sure,
			  text: b2bking.are_you_sure_deactivate,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#3085d6',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: b2bking.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
					const datavar = {
			            action: 'b2bkingdeactivateuser',
			            security: b2bking.security,
			            user: $('#b2bking_user_registration_data_id').val(),
			        };

					$.post(ajaxurl, datavar, function(response){
						if (response === 'success') {
							window.location.reload();
						} else {
							showB2BKingAdminRequestError(
								'Registration deactivation',
								(response && response.data) || b2bking.error
							);
						}
					}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Registration deactivation', error || status);
			});
			  }
			});

		});

		// Download registration files
		addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_download', function(){
			const attachment = $(this).val();
			if (parseInt(b2bking.download_go_to_file) === 1){
				const datavar = {
		            action: 'b2bkinghandledownloadrequest',
		            security: b2bking.security,
		            attachment: attachment,
		        };

				$.post(ajaxurl, datavar, function(response){
					const responseUrl = typeof response === 'string' ? response.trim() : '';
					if (!responseUrl || (responseUrl.indexOf('http://') !== 0 && responseUrl.indexOf('https://') !== 0)) {
						showB2BKingAdminRequestError(
							'Registration attachment download',
							(response && response.data) || b2bking.error
						);
						return;
					}

					const url = responseUrl;
					const a = document.createElement('a');
					a.href = url;
					const fileName = url.split(/[?#]/)[0].split('/').pop() || 'attachment';
					a.download = fileName;
					document.body.appendChild(a);
					a.click();
					a.remove();
				}).fail(function(xhr, status, error) {
					showB2BKingAdminRequestError('Registration attachment download', error || status);
				});
			} else if (parseInt(b2bking.download_go_to_file) === 2){
				window.location = b2bking.adminurl+'upload.php?item='+attachment;
			} else {
				window.location = ajaxurl + '?action=b2bkinghandledownloadrequest&attachment='+attachment+'&security=' + b2bking.security;
			}


			
		});
		
		updateAddToBilling();
		addNativeDelegatedHandler('change', '#b2bking_custom_field_billing_connection_metabox_select', updateAddToBilling);
		// Billing field connection, show add to billing only if default connection is none
		function updateAddToBilling(){
			const billingConnectionSelected = $('#b2bking_custom_field_billing_connection_metabox_select').val();
			if (billingConnectionSelected === 'none' || billingConnectionSelected === 'billing_vat'){
				$('.b2bking_add_to_billing_container').css('display', '');
			} else {
				$('.b2bking_add_to_billing_container').css('display', 'none');
			}

			// Show VAT container only if selected billing connection is VAT
			if (billingConnectionSelected === 'billing_vat'){
				$('.b2bking_VAT_container').css('display', 'flex');
			} else {
				$('.b2bking_VAT_container').css('display', 'none');
			}

			if (billingConnectionSelected === 'custom_mapping'){
				$('.b2bking_custom_mapping_container').css('display', 'flex');
			}  else {
				$('.b2bking_custom_mapping_container').css('display', 'none');
			}
		}

		// show hide Registration Role Automatic Approval - show only if automatic approval is selected
		showHideAutomaticApprovalGroup();
		addNativeDelegatedHandler('change', '.b2bking_custom_role_settings_metabox_container_element_select', showHideAutomaticApprovalGroup);
		function showHideAutomaticApprovalGroup(){
			const selectedValue = $('.b2bking_custom_role_settings_metabox_container_element_select').val();
			if (selectedValue === 'automatic'){
				$('.b2bking_automatic_approval_customer_group_container').css('display','block');
			} else {
				$('.b2bking_automatic_approval_customer_group_container').css('display','none');
			}
		}

		// show hide multiple roles selector
		showHideMultipleRolesSelector();
		addNativeDelegatedHandler('change', '.b2bking_custom_field_settings_metabox_top_column_registration_role_select', showHideMultipleRolesSelector);
		function showHideMultipleRolesSelector(){
			const selectedValue = $('.b2bking_custom_field_settings_metabox_top_column_registration_role_select').val();
			if (selectedValue === 'multipleroles'){
				$('#b2bking_select_multiple_roles_selector').css('display','block');
			} else {
				$('#b2bking_select_multiple_roles_selector').css('display','none');
			}
		}

		// Tools
		addNativeDelegatedHandler('click', '.b2bking_price_import_batch_button', function() {
			const method = $(this).data('method');
			const page = $(this).closest('.b2bking_price_import_page');
			page.find('.b2bking_price_import_flow').each(function() {
				$(this).prop('hidden', $(this).data('method') !== method);
			});
			const flow = page.find('.b2bking_price_import_flow[data-method="'+method+'"]');
			flow.find('button').first()[0].focus({preventScroll: true});
			flow[0].scrollIntoView({block: 'nearest'});
		});

		// On clicking download price list
		addNativeDelegatedHandler('click', '#b2bking_download_products_button', function() {
		    window.location = ajaxurl + '?action=b2bkingdownloadpricelist&security=' + b2bking.security;
	    });
		addNativeDelegatedHandler('click', '#b2bking_download_products_woocommerce_button', function() {
		    window.location = ajaxurl + '?action=b2bkingdownloadpricelist&format=woocommerce&security=' + b2bking.security;
	    });

	    // Download troubleshooting file
	    addNativeDelegatedHandler('click', '#b2bking_download_troubleshooting_button', function() {
		    window.location = ajaxurl + '?action=b2bkingdownloadtroubleshooting&security=' + b2bking.security;
	    });

	    // On clicking set all users to group
	    addNativeDelegatedHandler('click', '#b2bking_set_users_in_group', function(){

			Swal.fire({
			  title: b2bking.are_you_sure,
			  text: b2bking.are_you_sure_set_users,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#20d580',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: b2bking.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {

		  			const datavar = {
		  	            action: 'b2bkingbulksetusers',
		  	            security: b2bking.security,
		  	            chosen_group: $('#b2bking_customergroup').val(),
		  	        };

		  						$.post(ajaxurl, datavar, function(response){
				if (response === 'success') {
					Swal.fire(
						b2bking.users_have_been_moved,
						"",
						"success"
					);
				} else {
					showB2BKingAdminRequestError(
						'Bulk user group assignment',
						(response && response.data) || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Bulk user group assignment', error || status);
			});
			  }
			});

	    });

        // On clicking set category in bulk
        addNativeDelegatedHandler('click', '#b2bking_set_category_in_bulk', function(){
        
    		Swal.fire({
    		  title: b2bking.are_you_sure,
    		  text: b2bking.are_you_sure_set_categories,
    		  icon: 'warning',
    		  showCancelButton: true,
    		  confirmButtonColor: '#20d580',
    		  cancelButtonColor: '#e85347',
    		  confirmButtonText: b2bking.yes_confirm
    		}).then((result) => {
    		  if (result.isConfirmed) {

  	    			const datavar = {
  	    	            action: 'b2bkingbulksetcategory',
  	    	            security: b2bking.security,
  	    	            chosen_option: $('#b2bking_categorybulk').val(),
  	    	        };

  	    						$.post(ajaxurl, datavar, function(response){
				if (response === 'success') {
					Swal.fire(
						b2bking.categories_have_been_set,
						"",
						"success"
					);
				} else {
					showB2BKingAdminRequestError(
						'Bulk category assignment',
						(response && response.data) || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Bulk category assignment', error || status);
			});
    		  }
    		});
        });

        // On clicking set accounts as subaccounts
        addNativeDelegatedHandler('click', '#b2bking_set_accounts_as_subaccounts', function(){

    		Swal.fire({
    		  title: b2bking.are_you_sure,
    		  text: b2bking.are_you_sure_set_subaccounts,
    		  icon: 'warning',
    		  showCancelButton: true,
    		  confirmButtonColor: '#20d580',
    		  cancelButtonColor: '#e85347',
    		  confirmButtonText: b2bking.yes_confirm
    		}).then((result) => {
    		  if (result.isConfirmed) {

		  			const datavar = {
		  	            action: 'b2bkingbulksetsubaccounts',
		  	            security: b2bking.security,
		  	            option_first: $('#b2bking_set_user_subaccounts_first').val(),
		  	            option_second: $('#b2bking_set_user_subaccounts_second').val(),
		  	        };

		  						$.post(ajaxurl, datavar, function(response){
				if (response === 'success') {
					Swal.fire(
						b2bking.subaccounts_have_been_set,
						"",
						"success"
					);
				} else {
					showB2BKingAdminRequestError(
						'Bulk subaccount assignment',
						(response && response.data) || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Bulk subaccount assignment', error || status);
			});
    		  }
    		});
        });

        // On clicking set accounts as regular accounts
        addNativeDelegatedHandler('click', '#b2bking_set_subaccounts_regular_button', function(){


    		Swal.fire({
    		  title: b2bking.are_you_sure,
    		  text: b2bking.are_you_sure_set_subaccounts_regular,
    		  icon: 'warning',
    		  showCancelButton: true,
    		  confirmButtonColor: '#20d580',
    		  cancelButtonColor: '#e85347',
    		  confirmButtonText: b2bking.yes_confirm
    		}).then((result) => {
    		  if (result.isConfirmed) {

		  			const datavar = {
		  	            action: 'b2bkingbulksetsubaccountsregular',
		  	            security: b2bking.security,
		  	            option_first: $('#b2bking_set_subaccounts_regular_input').val(),
		  	        };

		  						$.post(ajaxurl, datavar, function(response){
				if (response === 'success') {
					Swal.fire(
						b2bking.subaccounts_have_been_set,
						"",
						"success"
					);
				} else {
					showB2BKingAdminRequestError(
						'Bulk regular-account restoration',
						(response && response.data) || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Bulk regular-account restoration', error || status);
			});
    		  }
    		});
        });

        // On clicking transfer subaccounts
        addNativeDelegatedHandler('click', '#b2bking_transfer_subaccounts_button', function(){

    		Swal.fire({
    		  title: b2bking.are_you_sure,
    		  text: b2bking.are_you_sure_transfer_subaccounts,
    		  icon: 'warning',
    		  showCancelButton: true,
    		  confirmButtonColor: '#20d580',
    		  cancelButtonColor: '#e85347',
    		  confirmButtonText: b2bking.yes_confirm
    		}).then((result) => {
    		  if (result.isConfirmed) {

		  			const datavar = {
		  	            action: 'b2bkingtransfersubaccounts',
		  	            security: b2bking.security,
		  	            option_first: $('#b2bking_transfer_subaccounts_from').val(),
		  	            option_second: $('#b2bking_transfer_subaccounts_to').val(),
		  	        };

		  			$.post(ajaxurl, datavar, function(response){
		  				const message = response && response.data && response.data.message ? response.data.message : (response && typeof response.data === 'string' ? response.data : b2bking.error);
						Swal.fire(
				            response && response.success ? (message || b2bking.subaccounts_have_been_transferred) : message,
				            "",
				            response && response.success ? "success" : "error"
				        );
		  			}).fail(function(){
		  				Swal.fire(b2bking.ea_network_error || b2bking.error, "", "error");
		  			});
	    	  }
	    	});
        });

        // On clicking update b2bking user data (registration data)
        addNativeDelegatedHandler('click', '#b2bking_update_registration_data_button', function(){

			Swal.fire({
			  title: b2bking.are_you_sure,
			  text: b2bking.are_you_sure_update_user,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#20d580',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: b2bking.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
			  		const fields = $('#b2bking_admin_user_fields_string').val();
		    		const fieldsArray = fields.split(',');

					const datavar = {
			            action: 'b2bkingupdateuserdata',
			            security: b2bking.security,
			            userid: $('#b2bking_admin_user_id').val(),
			            field_strings: fields,
			            group: $('#b2bking_customergroup').val()
			        };

			        fieldsArray.forEach(myFunction);

			        function myFunction(item, index) {
			        	if (item.length !== 0) {
			        		const key = 'field_' + item;
			        		const checkboxInputs = $('input[name="b2bking_custom_field_' + item + '[]"]');
			        		if (checkboxInputs.length !== 0) {
			        			const values = {};
			        			checkboxInputs.each(function() {
			        				values[$(this).data('option-index')] = $(this).val();
			        			});
			        			datavar[key] = values;
			        			return;
			        		}

			        		let value;
			        		const input = $('input[name=b2bking_custom_field_' + item + ']');
			        		const textarea = $('textarea[name=b2bking_custom_field_' + item + ']');
			        		if (input.length !== 0) {
			        			value = input.val();
			        		} else if (textarea.length !== 0) {
			        			value = textarea.val();
			        		}
			        		if (typeof value !== 'undefined' && value !== null) {
			        			datavar[key] = value;
			        		}
			        	}
			        }


					$.post(ajaxurl, datavar, function(response){
						if (typeof response !== 'string') {
							showB2BKingAdminRequestError(
								'Registration data update',
								(response && response.data) || b2bking.error
							);
							return;
						}

						if (response.startsWith('vatfailed')) {
							let errordetails = response.length > 9 ? response.slice(9).slice(0, -7) : '';
							if (errordetails.trim().length > 1) {
								errordetails = 'Validation error: ' + errordetails;
							}
							Swal.fire(
								b2bking.issue_occurred,
								b2bking.user_has_been_updated_vat_failed + ' ' + errordetails,
								'warning'
							);
						} else if (response === 'success') {
							Swal.fire(
								b2bking.success,
								b2bking.user_has_been_updated,
								'success'
							);
						} else {
							showB2BKingAdminRequestError(
								'Registration data update',
								b2bking.error
							);
						}

					}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Registration data update', error || status);
			});
			  }
			});
        });

        // on clicking "add tier" in the product page
        addNativeDelegatedHandler('click', '.b2bking_product_add_tier', function(){
        	const groupid = $(this).parent().find('.b2bking_groupid').val();
        	$('<span class="wrap b2bking_product_wrap"><input name="b2bking_group_'+groupid+'_pricetiers_quantity[]" placeholder="'+b2bking.min_quantity_text+'" class="b2bking_tiered_pricing_element" type="number" step="any" min="0" /><input name="b2bking_group_'+groupid+'_pricetiers_price[]" placeholder="'+b2bking.final_price_text+'" class="b2bking_tiered_pricing_element short wc_input_price" type="text"  /></span>').insertBefore($(this).parent());
        });

        // on clicking "add row" in the product page
        addNativeDelegatedHandler('click', '.b2bking_product_add_row', function(){
        	const groupid = $(this).parent().find('.b2bking_groupid').val();
        	$('<span class="wrap b2bking_customrows_wrap"><input name="b2bking_group_'+groupid+'_customrows_label[]" placeholder="'+b2bking.label_text+'" class="b2bking_customrow_element" type="text" /><input name="b2bking_group_'+groupid+'_customrows_text[]" placeholder="'+b2bking.text_text+'" class="b2bking_customrow_element" type="text" /></span>').insertBefore($(this).parent());
        });

        // on clicking "add tier" in the product variation page
        addNativeDelegatedHandler('click', '.b2bking_product_add_tier_variation', function(event) {
        	const groupid = $(this).parent().find('.b2bking_groupid').val();
        	const variationid = $(this).parent().find('.b2bking_variationid').val();
            $('<span class="wrap b2bking_product_wrap_variation"><input name="b2bking_group_'+groupid+'_'+variationid+'_pricetiers_quantity[]" placeholder="'+b2bking.min_quantity_text+'" class="b2bking_tiered_pricing_element_variation" type="number" step="any" min="0" /><input name="b2bking_group_'+groupid+'_'+variationid+'_pricetiers_price[]" placeholder="'+b2bking.final_price_text+'" class="b2bking_tiered_pricing_element_variation short wc_input_price" type="text" /></span>').insertBefore($(this).parent());
        });

        $('#b2bking_b2b_pricing_variations').detach().insertAfter('option[value=delete_all]');
        // bulk edit variations
        addNativeDelegatedHandler('change', '.wc-metaboxes-wrapper #field_to_edit', function(){
        	const do_variation_action = $( 'select.variation_actions' ).val();
        	if (do_variation_action.startsWith('b2bking')){
        		const value = prompt(woocommerce_admin_meta_boxes_variations.i18n_enter_a_value);
        		const values = do_variation_action.split('_');

        		const regularsale = values[1];
        		const productid = values[4];
        		const groupid = values[6];

				const datavar = {
		            action: 'b2bkingbulksetvariationprices',
		            security: b2bking.security,
		            price: value,
		            regular_sale: regularsale,
		            product_id: productid,
		            group_id: groupid,
		        };

				$.post(ajaxurl, datavar, function(response){
					window.location.reload();
				}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Bulk variation price update', error || status);
			});
        	}
        });

        // print user registration data
        addNativeDelegatedHandler('click', '#b2bking_print_user_data', function(){
        	const printContents = document.getElementById('b2bking_registration_data_container').innerHTML;
			const originalContents = document.body.innerHTML;

			document.body.innerHTML = printContents;

			window.print();

			document.body.innerHTML = originalContents;
        });

 	
 		// on click Select all
 		addNativeDelegatedHandler('click', '.b2bking_select_all_products_backend', function(){
 		    $('select[name="b2bking_select_multiple_product_categories_selector_select[]"]').select2('destroy').find('optgroup:nth-child(3) option').prop('selected', 'selected').end().select2();
 		});

 		// all simple products
 		addNativeDelegatedHandler('click', '.b2bking_select_simple_products_backend', function(){
 		    $('.b2bking_select_multiple_product_categories_selector_select').select2('destroy').find('optgroup:nth-child(3) option[data-type="simple"]').prop('selected', 'selected').end().select2();
 		});

 		addNativeDelegatedHandler('click', '.b2bking_select_all_variations_backend', function(){
 		    $('.b2bking_select_multiple_product_categories_selector_select').select2('destroy').find('optgroup:nth-child(4) option').prop('selected', 'selected').end().select2();
 		});
 		addNativeDelegatedHandler('click', '.b2bking_select_all_categories_backend', function(){
 		    $('select[name="b2bking_select_multiple_product_categories_selector_select[]"]').select2('destroy').find('optgroup:nth-child(2) option').prop('selected', 'selected').end().select2();
 		});
 		addNativeDelegatedHandler('click', '.b2bking_unselect_all_products_backend', function(){
 		    $('select[name="b2bking_select_multiple_product_categories_selector_select[]"]').val(null).trigger("change");
 		});

 		// product and variation ID(s)
 		addNativeDelegatedHandler('click', '.b2bking_select_all_products_variations_backend', function(){
 		    $('#b2bking_rule_select_applies_replaced').val($('#b2bking_all_products_variations').val());
 		});
 		addNativeDelegatedHandler('click', '.b2bking_select_all_simple_products_variations_backend', function(){
 		    $('#b2bking_rule_select_applies_replaced').val($('#b2bking_all_simple_products_variations').val());
 		});
 		addNativeDelegatedHandler('click', '.b2bking_select_all_variations_variations_backend', function(){
 		    $('#b2bking_rule_select_applies_replaced').val($('#b2bking_all_variations_variations').val());
 		});
 		addNativeDelegatedHandler('click', '.b2bking_unselect_all_products_variations_backend', function(){
 		    $("#b2bking_rule_select_applies_replaced").val(null).trigger("change");
 		});

 		/* sort drag drop backend */

 		function enable_sortable_type(type){
 			jQuery('.post-type-b2bking_custom_field .wp-list-table tbody, .b2bking_page_b2bking_custom_field .wp-list-table tbody, .post-type-b2bking_quote_field .wp-list-table tbody,  .b2bking_page_b2bking_quote_field .wp-list-table tbody, .post-type-b2bking_custom_role .wp-list-table tbody,  .b2bking_page_b2bking_custom_role .wp-list-table tbody').sortable({
 			    placeholder: {
 			        element: function(currentItem) {
 			            const cols    =   jQuery(currentItem).children('td:visible').length + 1;
 			            return jQuery('<tr class="ui-sortable-placeholder"><td colspan="' + cols + '">&nbsp;</td></tr>')[0];
 			        },
 			        update: function(container, p) {
 			            return;
 			        }
 			    },

 			    'items': 'tr',
 			    'handle': ".b2bking_sort",
 			    'axis': 'y',
 			    'start': function() {
 					jQuery(this).data('b2bkingPreviousSortRows', jQuery(this).children('tr').toArray());
 			    },
 			    'update' : function(e, ui) {
 			       
 			        const post_type           =   type;
 				const $tbody = jQuery(this);
 			        const order               =   jQuery('#the-list').sortable('serialize');
 			        const queryString = { "action": "b2bking_update_sort_menu_order", "post_type" : post_type, "order" : order};
 			        //send the data through ajax
 			        jQuery.ajax({
 			          type: 'POST',
 			          url: ajaxurl,
 			          data: queryString,
 			          cache: false,
 			          dataType: "html",
 			          success: function(data){
 						$tbody.removeData('b2bkingPreviousSortRows');
 						const Toast = Swal.mixin({
		        		  toast: true,
		        		  position: 'bottom-end',
		        		  showConfirmButton: false,
		        		  timer: 1000,
		        		  timerProgressBar: false,
		        		  didOpen: (toast) => {
		        		    toast.addEventListener('mouseenter', Swal.stopTimer)
		        		    toast.addEventListener('mouseleave', Swal.resumeTimer)
		        		  }
		        		});
 						Toast.fire({
	        			  icon: 'success',
	        			  title: b2bking.settings_saved
	        			});
 			          },
 			          error: function(xhr, status, error){
 							const previousRows = $tbody.data('b2bkingPreviousSortRows') || [];
 							if (previousRows.length) {
 								previousRows.forEach(function(row) {
 									$tbody.append(row);
 								});
 								$tbody.removeData('b2bkingPreviousSortRows');
 							}
 							showB2BKingAdminRequestError('Admin list ordering save', error || status);
 			              }
 			        });
 			    }
 			});

 			if (typeof tippy === 'function') {

	 			tippy('.sort_order_tip', {
			       animation: 'shift-away',
			       theme: 'material',
			       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+b2bking.sort_order_help_tip+'</span>',
			       allowHTML: true,
			    });

	 			tippy('.user_choices_tip', {
			       animation: 'shift-away',
			       theme: 'material',
			       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+b2bking.user_choices_help_tip+'</span>',
			       allowHTML: true,
			    });

	 			tippy('.form_preview_help_tip', {
			       animation: 'shift-away',
			       theme: 'material',
			       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+b2bking.form_preview_help_tip+'</span>',
			       allowHTML: true,
			    });
			    

	 			tippy('.b2bking_edit_icon_hover_placeholder, .b2bking_edit_icon_hover_label, .b2bking_edit_icon_hover_role', {
			       animation: 'shift-away',
			       theme: 'material',
			       content: '<span style="text-align:center;line-height:15px;padding:0px;display:block;font-size:11px">'+b2bking.quick_edit+'</span>',
			       allowHTML: true,
			    });

	 			tippy('.b2bking_duplicate_icon_hover_label', {
			       animation: 'shift-away',
			       theme: 'material',
			       content: '<span style="text-align:center;line-height:15px;padding:0px;display:block;font-size:11px">'+b2bking.duplicate+'</span>',
			       allowHTML: true,
			    });

	 		}

 		}
 		if (parseInt(jQuery('.post-type-b2bking_custom_field').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_custom_field').length) !== 0){
 			enable_sortable_type('b2bking_custom_field');
 		}
 		if (parseInt(jQuery('.post-type-b2bking_quote_field').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_quote_field').length) !== 0){
 			enable_sortable_type('b2bking_quote_field');
 		}
 		if (parseInt(jQuery('.post-type-b2bking_custom_role').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_custom_role').length) !== 0){
 			enable_sortable_type('b2bking_custom_role');
 		}

 		if (typeof tippy === 'function') {

			tippy('.b2bking_icons_container', {
		       animation: 'shift-away',
		       theme: 'material',
		       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+b2bking.icons_text_message+'</span>',
		       allowHTML: true,
		    });
	 		// settings icons tippy
			tippy('.b2bking_lock_icon', {
		       animation: 'shift-away',
		       theme: 'material',
		       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">[lock]</span>',
		       allowHTML: true,
		    });
	    	tippy('.b2bking_login_icon', {
	           animation: 'shift-away',
	           theme: 'material',
	           content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">[login]</span>',
	           allowHTML: true,
	        });
			tippy('.b2bking_wholesale_icon', {
		       animation: 'shift-away',
		       theme: 'material',
		       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">[wholesale]</span>',
		       allowHTML: true,
		    });
	    	tippy('.b2bking_business_icon', {
	           animation: 'shift-away',
	           theme: 'material',
	           content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">[business]</span>',
	           allowHTML: true,
	        });

	    }

	 	/* registration fields opacity */
	 	function set_registration_fields_opacity(){
 		 	jQuery('tr.type-b2bking_custom_field, tr.type-b2bking_custom_role, tr.type-b2bking_offer, tr.type-b2bking_grule, tr.type-b2bking_rule, tr.type-b2bking_quote_field').each(function(){
 		 		const row = $(this);
 				const checkbox = $(this).find('.b2bking_status .b2bking_switch_input');
 				if (checkbox.is(':checked')){
 					row.css('opacity','1');
 				} else {
 					row.css('opacity','0.45');
 				}
 			});
	 	}
	 	
		addNativeDelegatedHandler('change', '.b2bking_switch_input', function(){
			set_registration_fields_opacity();

			// call ajax
			const datavar = {
	            action: 'b2bkingchangefield',
	            enabled: $(this).is(':checked'),
	            security: b2bking.security,
	            fieldid: $(this).attr('id').split('_')[3]
	        };

	        const checkbox = $(this);
			const previousEnabled = !datavar.enabled;

	        // for dynamic rules, show/hide "disabled / draft" status.
	        const poststate = $(this).parent().parent().parent().find('.type-b2bking_rule .post-state');
	        if (datavar.enabled){
	        	$(poststate).text(b2bking.enabled);
	        } else {
	        	$(poststate).text(b2bking.disabled);
	        }

	        	        
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					// if rules, delay further to also clear rule caches, clear cache only once
					if (jQuery('.type-b2bking_rule').length > 0){

						// rules page, must clear cache
						rules_in_queue--; // one less rule in queue

						// clear caches only if there are no more rules in queue
						if (rules_in_queue <= 0){
							rules_in_queue = 0;
							// call ajax
							const datavar = {
					            action: 'b2bking_clear_rules_caches',
					            security: b2bking.security,
					        };

					        $.post(ajaxurl, datavar, function(response){
					        	if (response === 'success'){

					        		// fire success
					        		const Toast = Swal.mixin({
					        		  toast: true,
					        		  position: 'bottom-end',
					        		  showConfirmButton: false,
					        		  timer: 1000,
					        		  timerProgressBar: false,
					        		  didOpen: (toast) => {
					        		    toast.addEventListener('mouseenter', Swal.stopTimer)
					        		    toast.addEventListener('mouseleave', Swal.resumeTimer)
					        		  }
					        		});

					        		// set delay so that if select all / enable disable is clicked, there's not a rapid fire of 20 toasts
					        		const current_time = Date.now(); // milliseconds
					        		// if 1000ms passed, you can fire it again
					        		if ((current_time - last_toast_success_fired_time) > 250) {
					        			Toast.fire({
					        			  icon: 'success',
					        			  title: b2bking.settings_saved
					        			});
					        			last_toast_success_fired_time = Date.now();
					        		}
					        	} else {
					        		showB2BKingAdminRequestError('Registration rules cache refresh', (response && response.data) || b2bking.error);
					        	}
					        }).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Registration rules cache refresh', error || status);
			});
						}

					} else {
						// fire success
						const Toast = Swal.mixin({
						  toast: true,
						  position: 'bottom-end',
						  showConfirmButton: false,
						  timer: 1000,
						  timerProgressBar: false,
						  didOpen: (toast) => {
						    toast.addEventListener('mouseenter', Swal.stopTimer)
						    toast.addEventListener('mouseleave', Swal.resumeTimer)
						  }
						})

						// set delay so that if select all / enable disable is clicked, there's not a rapid fire of 20 toasts
						const current_time = Date.now(); // milliseconds
						// if 1000ms passed, you can fire it again
						if ((current_time - last_toast_success_fired_time) > 250) {
							Toast.fire({
							  icon: 'success',
							  title: b2bking.settings_saved
							});
							last_toast_success_fired_time = Date.now();
						}
					}

					
					
				} else {
					checkbox.prop('checked', previousEnabled);
					set_registration_fields_opacity();
					poststate.text(previousEnabled ? b2bking.enabled : b2bking.disabled);
					showB2BKingAdminRequestError('Registration field status toggle', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				checkbox.prop('checked', previousEnabled);
				set_registration_fields_opacity();
				poststate.text(previousEnabled ? b2bking.enabled : b2bking.disabled);
				showB2BKingAdminRequestError('Registration field status toggle', error || status);
			});
		});

		addNativeDelegatedHandler('change', '.b2bking_switch_input_required', function(){

			// add or remove *
			// call ajax
			const datavar = {
	            action: 'b2bkingchangefieldrequired',
	            enabled: $(this).is(':checked'),
	            security: b2bking.security,
	            fieldid: $(this).attr('id').split('_')[4]
	        };

	        if (datavar.enabled){
	        	$(this).parent().parent().find('.b2bking_preview .required').css('display','inline-block');
	        } else {
	        	$(this).parent().parent().find('.b2bking_preview .required').css('display','none');
	        }

	        const checkbox = $(this);
			const previousRequired = !datavar.enabled;
	        	        
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					const Toast = Swal.mixin({
					  toast: true,
					  position: 'bottom-end',
					  showConfirmButton: false,
					  timer: 1000,
					  timerProgressBar: false,
					  didOpen: (toast) => {
					    toast.addEventListener('mouseenter', Swal.stopTimer)
					    toast.addEventListener('mouseleave', Swal.resumeTimer)
					  }
					})

					Toast.fire({
					  icon: 'success',
					  title: b2bking.settings_saved
					});
				} else {
					checkbox.prop('checked', previousRequired);
					checkbox.parent().parent().find('.b2bking_preview .required').css('display', previousRequired ? 'inline-block' : 'none');
					showB2BKingAdminRequestError('Required-field toggle', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				checkbox.prop('checked', previousRequired);
				checkbox.parent().parent().find('.b2bking_preview .required').css('display', previousRequired ? 'inline-block' : 'none');
				showB2BKingAdminRequestError('Required-field toggle', error || status);
			});
		});

		// on clicking Registration Form Shortcodes button
		addNativeDelegatedHandler('click', '#b2bking_registration_form_shortcode_button', function(){
			Swal.fire({
			  title: '<strong>Registration Form Shortcodes List</strong>',
			  width: 1000,
			  icon: 'question',
			  html: b2bking.registration_form_shortcodes_html,			    
			  showCloseButton: true,
			  showCancelButton: false,
			  showConfirmButton: false,
			  customClass: {
			    icon: 'b2bking_registration_shortcodes_icon',
			    title: 'b2bking_registration_shortcodes_title',
			    container: 'b2bking_registration_shortcodes_container',
			  }
			});

 			if (typeof tippy === 'function') {
 			    tippy('.b2bking_rshortcode_icon', {
 			        animation: 'shift-away',
 			        theme: 'material',
 			        content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">' + b2bking.click_to_copy + '</span>',
 			        allowHTML: true,
 			    });

 			    tippy('#b2bking_copied_rform', {
 			      // default
 			      trigger: 'click',
 			      content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+b2bking.copied+'</span>',
 			      allowHTML: true,
 			      arrow: false,
 			      placement:'right',
 			    });
 			}

		    

		    document.querySelectorAll('.b2bking_rshortcode_icon').forEach(function(icon) {
		    	icon.addEventListener('click', function(){

		    		// get current id
		    		const roleid = $(this).parent().parent().find('.roleid').val();
		    		const buildid = 'b2bking_rshortcode_form_'+roleid;

		    		const copyText = document.getElementById(buildid);
		    		copyText.select();
		    		copyText.setSelectionRange(0, 99999); /* For mobile devices */

		    		/* Copy the text inside the text field */
		    		document.execCommand("copy");
		    		$('#b2bking_copied_rform').click();

		    	});
		    });
		    document.querySelectorAll('.b2bking_rinclude_login_form').forEach(function(input) {
		    	input.addEventListener('change', function(){
		    		const shortcodeinput = $(this).parent().parent().find('.b2bking_rshortcode_form');
		    		let shortcode = shortcodeinput.val();

		    		if ($(this).is(':checked')){
		    			shortcode = shortcode.replace('b2bking_b2b_registration_only','b2bking_b2b_registration');
		    		} else {
		    			shortcode = shortcode.replace('b2bking_b2b_registration_only','b2bking_b2b_registration');
		    			shortcode = shortcode.replace('b2bking_b2b_registration','b2bking_b2b_registration_only');
		    		}

		    		shortcodeinput.val(shortcode);
		    	});
		    });
		});

		// on clicking BULK ORDER Form Shortcodes button
		addNativeDelegatedHandler('click', '#b2bking_bulkorder_form_shortcode_button', function(){
			Swal.fire({
			  title: '<strong>Order Form Shortcodes List</strong>',
			  width: 1000,
			  icon: 'question',
			  html: b2bking.bulkorder_form_shortcodes_html,			    
			  showCloseButton: true,
			  showCancelButton: false,
			  showConfirmButton: false,
			  customClass: {
			    icon: 'b2bking_registration_shortcodes_icon',
			    title: 'b2bking_registration_shortcodes_title',
			    container: 'b2bking_registration_shortcodes_container b2bking_bulkorder_shortcodes_container',
			  }
			});

			if (typeof tippy === 'function') {

	 			tippy('.b2bking_rshortcode_icon', {
			       animation: 'shift-away',
			       theme: 'material',
			       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+b2bking.click_to_copy+'</span>',
			       allowHTML: true,
			    });
			    tippy('#b2bking_copied_rform', {
			      // default
			      trigger: 'click',
			      content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+b2bking.copied+'</span>',
			      allowHTML: true,
			      arrow: false,
			      placement:'right',
			    });

			}

		    document.querySelectorAll('.b2bking_rshortcode_icon').forEach(function(icon) {
		    	icon.addEventListener('click', function(){

		    		// get current id
		    		const roleid = $(this).parent().parent().find('.roleid').val();
		    		const buildid = 'b2bking_rshortcode_form_'+roleid;

		    		const copyText = document.getElementById(buildid);
		    		copyText.select();
		    		copyText.setSelectionRange(0, 99999); /* For mobile devices */

		    		/* Copy the text inside the text field */
		    		document.execCommand("copy");
		    		$('#b2bking_copied_rform').click();

		    	});
		    });
		});

		/* registration fields on click quick edit PLACEHOLDER */
		addNativeDelegatedHandler('click', '.b2bking_edit_icon_hover_placeholder', function(){
			const row = $(this).parent();
			const startingtextfield = row.find('.b2bking_text');
			const edittextinput = row.find('.b2bking_edit_placeholder_input');
			const startingtext = startingtextfield.text();

			// hide field, show input edit
			startingtextfield.css('display','none');
			edittextinput.css('display','block');

			// copy text from starting to input 
			edittextinput.val(startingtext).focus().val(startingtext); // double needed for focus

			// hide edit icon, show confirm icon
			$(this).css('display','none');
			row.find('.b2bking_confirm_icon_hover').css('display','flex');
		});

		// save placeholder text on focusout, eand on enter
		addNativeDelegatedHandler('focusout', '.b2bking_edit_placeholder_input', function(){
			save_placeholder_text($(this));
		});

		addNativeDelegatedHandler('keypress', '.b2bking_edit_placeholder_input', function(e) {
		    const code = e.keyCode || e.which;
		    if(code==13){
		        $(this).blur();
		        e.preventDefault();
		        e.stopPropagation();
		    }
		});

		addNativeDelegatedHandler('input', '.b2bking_edit_placeholder_input', function(){
			const row = $(this).parent().parent();
			const newtext = $(this).val();
			const previewinput = row.find('.b2bking_field_preview input');
			previewinput.attr('placeholder',newtext);

		});

		function save_placeholder_text(element){
			const row = $(element).parent();
			const startingtextfield = row.find('.b2bking_text');
			const edittextinput = row.find('.b2bking_edit_placeholder_input');
			const startingtext = startingtextfield.text();
			const editedtext = edittextinput.val();

			// hide field, show input edit
			startingtextfield.css('display','block');
			edittextinput.css('display','none');

			// copy text from input to starting
			startingtextfield.text(editedtext);

			// hide edit icon, show confirm icon
			$(element).css('display','none');
			row.find('.b2bking_edit_icon_hover_placeholder').css('display','');

			// save and show "saved successfully"
			const datavar = {
	            action: 'b2bkingsavefieldplaceholder',
	            security: b2bking.security,
	            fieldid: $(element).parent().parent().attr('id').split('-')[1],
	            text: editedtext,
	        };
	       	
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					show_success_toast();
				} else {
					startingtextfield.text(startingtext).css('display', 'none');
					edittextinput.val(editedtext).css('display', 'block');
					row.find('.b2bking_field_preview input').attr('placeholder', startingtext);
					row.find('.b2bking_edit_icon_hover_placeholder').css('display', 'none');
					row.find('.b2bking_confirm_icon_hover').css('display', 'flex');
					showB2BKingAdminRequestError('Registration field placeholder save', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				startingtextfield.text(startingtext).css('display', 'none');
				edittextinput.val(editedtext).css('display', 'block');
				row.find('.b2bking_field_preview input').attr('placeholder', startingtext);
				row.find('.b2bking_edit_icon_hover_placeholder').css('display', 'none');
				row.find('.b2bking_confirm_icon_hover').css('display', 'flex');
				showB2BKingAdminRequestError('Registration field placeholder save', error || status);
			});
		}

		/* registration fields on click quick edit ROLE */
		addNativeDelegatedHandler('click', '.b2bking_edit_icon_hover_role', function(){
			const row = $(this).parent();
			const startingtextfield = row.find('.b2bking_text');
			const edittextinput = row.find('.b2bking_edit_role_input');

			// hide field, show input edit
			startingtextfield.css('display','none');
			edittextinput.css('display','block');
			edittextinput.focus(); // double needed for focus

			// hide edit icon, show confirm icon
			$(this).css('display','none');
		});
		// save label text on focusout, eand on enter
		addNativeDelegatedHandler('focusout', '.b2bking_edit_role_input', function(){
			// go back to standard
			const row = $(this).parent();
			const startingtextfield = row.find('.b2bking_text');
			const edittextinput = row.find('.b2bking_edit_role_input');

			// hide field, show input edit
			startingtextfield.css('display','block');
			edittextinput.css('display','none');
			row.find('.b2bking_edit_icon_hover_role').css('display','');

			show_success_toast();
		});
		
		addNativeDelegatedHandler('keypress', '.b2bking_edit_role_input', function(e) {
		    const code = e.keyCode || e.which;
		    if(code==13){
		        $(this).blur();
		        e.preventDefault();
		        e.stopPropagation();

		        show_success_toast();
		    }
		});
		
		addNativeDelegatedHandler('change', '.b2bking_edit_role_input', function(){
			// save
			const newrole = $(this).val();
			const newtext = $(this).find('option:selected').text();
			const previousRoleText = $(this).parent().find('.b2bking_text').text();
			const roleSelect = $(this);
			
			$(this).parent().find('.b2bking_text').text(newtext).css('display','block');
			$(this).css('display','none');

			// save and show "saved successfully"
			const datavar = {
		        action: 'b2bkingsavefieldrole',
		        security: b2bking.security,
		        fieldid: $(this).parent().parent().attr('id').split('-')[1],
		        role: newrole,
		    };

			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					show_success_toast();
				} else {
					const roleRow = roleSelect.parent();
					roleRow.find('.b2bking_text').text(previousRoleText).css('display', 'none');
					roleSelect.css('display', 'block');
					roleRow.find('.b2bking_edit_icon_hover_role').css('display', 'none');
					showB2BKingAdminRequestError('Registration field role save', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				const roleRow = roleSelect.parent();
				roleRow.find('.b2bking_text').text(previousRoleText).css('display', 'none');
				roleSelect.css('display', 'block');
				roleRow.find('.b2bking_edit_icon_hover_role').css('display', 'none');
				showB2BKingAdminRequestError('Registration field role save', error || status);
			});
			

		});

		/* registration fields on click quick edit LABEL */
		addNativeDelegatedHandler('click', '.b2bking_edit_icon_hover_label', function(){
			const row = $(this).parent();
			const startingtextfield = row.find('.b2bking_text');
			const edittextinput = row.find('.b2bking_edit_label_input');
			const startingtext = startingtextfield.text();

			// hide field, show input edit
			startingtextfield.css('display','none');
			edittextinput.css('display','block');

			// copy text from starting to input 
			edittextinput.val(startingtext).focus().val(startingtext); // double needed for focus

			// hide edit icon, show confirm icon
			$(this).css('display','none');
			$(this).parent().find('.b2bking_duplicate_icon_hover_label').css('display','none');
			row.find('.b2bking_confirm_icon_hover').css('display','flex');
		});


		// save label text on focusout, eand on enter
		addNativeDelegatedHandler('focusout', '.b2bking_edit_label_input', function(){
			save_label_text($(this));
		});

		addNativeDelegatedHandler('keypress', '.b2bking_edit_label_input', function(e) {
		    const code = e.keyCode || e.which;
		    if(code==13){
		        $(this).blur();
		        e.preventDefault();
		        e.stopPropagation();
		    }
		});

		addNativeDelegatedHandler('input', '.b2bking_edit_label_input', function(){
			const row = $(this).parent().parent();
			const newtext = $(this).val();
			const previewinput = row.find('.b2bking_field_preview .b2bking_label_text_preview');
			previewinput.text(newtext);

		});

		// on click duplicate
		addNativeDelegatedHandler('click', '.b2bking_duplicate_icon_hover_label', function(){
			Swal.fire({
			  title: b2bking.are_you_sure,
			  text: b2bking.confirm_duplicate,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#20d580',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: b2bking.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
			  	
		  		// show alert
				const datavar = {
			        action: 'b2bkingduplicatefield',
			        security: b2bking.security,
			        fieldid: $(this).parent().parent().attr('id').split('-')[1],
			    };

    			$.post(ajaxurl, datavar, function(response){
				if (response === 'success') {
					show_success_toast(b2bking.duplicated_finish);
					window.location.reload();
				} else {
					showB2BKingAdminRequestError(
						'Registration field duplication',
						(response && response.data) || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Registration field duplication', error || status);
			});
	    			
			  }
			});
		});

		function save_label_text(element){
			const row = $(element).parent();
			const startingtextfield = row.find('.b2bking_text');
			const edittextinput = row.find('.b2bking_edit_label_input');
			const startingtext = startingtextfield.text();
			const editedtext = edittextinput.val();

			// hide field, show input edit
			startingtextfield.css('display','block');
			edittextinput.css('display','none');

			// copy text from input to starting
			startingtextfield.text(editedtext);

			// hide edit icon, show confirm icon
			$(element).css('display','none');
			row.find('.b2bking_edit_icon_hover_label').css('display','');
			row.find('.b2bking_duplicate_icon_hover_label').css('display','');

			// save and show "saved successfully"
			const datavar = {
		        action: 'b2bkingsavefieldlabel',
		        security: b2bking.security,
		        fieldid: $(element).parent().parent().attr('id').split('-')[1],
		        text: editedtext,
		    };
		   	
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					show_success_toast();
				} else {
					startingtextfield.text(startingtext).css('display', 'none');
					edittextinput.val(editedtext).css('display', 'block');
					row.find('.b2bking_field_preview .b2bking_label_text_preview').text(startingtext);
					row.find('.b2bking_edit_icon_hover_label').css('display', 'none');
					row.find('.b2bking_duplicate_icon_hover_label').css('display', 'none');
					row.find('.b2bking_confirm_icon_hover').css('display', 'flex');
					showB2BKingAdminRequestError('Registration field label save', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				startingtextfield.text(startingtext).css('display', 'none');
				edittextinput.val(editedtext).css('display', 'block');
				row.find('.b2bking_field_preview .b2bking_label_text_preview').text(startingtext);
				row.find('.b2bking_edit_icon_hover_label').css('display', 'none');
				row.find('.b2bking_duplicate_icon_hover_label').css('display', 'none');
				row.find('.b2bking_confirm_icon_hover').css('display', 'flex');
				showB2BKingAdminRequestError('Registration field label save', error || status);
			});
		}

		function show_success_toast(text){
			if (text === '' || text === undefined){
				text = b2bking.settings_saved;
			}

			const Toast = Swal.mixin({
			  toast: true,
			  position: 'bottom-end',
			  showConfirmButton: false,
			  timer: 1000,
			  timerProgressBar: false,
			  didOpen: (toast) => {
			    toast.addEventListener('mouseenter', Swal.stopTimer)
			    toast.addEventListener('mouseleave', Swal.resumeTimer)
			  }
			})

			Toast.fire({
			  icon: 'success',
			  title: text
			});
		}

		// Toolbar actions
		addNativeDelegatedHandler('click', '.b2bking_toolbar_select.b2bking_select', function(){
			//$('.wp-list-table thead .check-column input').click();
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				$(this).prop('checked', true);
				this.dispatchEvent(new Event('change', { bubbles: true }));
			});
			set_button_unselect();
		});
		addNativeDelegatedHandler('click', '.b2bking_toolbar_select.b2bking_unselect', function(){
			//$('.wp-list-table thead .check-column input').click();
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				$(this).prop('checked', false);
				this.dispatchEvent(new Event('change', { bubbles: true }));
			});
			set_button_select();
		});


		addNativeDelegatedHandler('change', '.wp-list-table thead .check-column input, .wp-list-table tfoot .check-column input', function(){
			if ($(this).is(':checked')){
				set_button_unselect();
			} else {
				set_button_select();
			}
			// force change event on child checkboxes
			$(this).parent().parent().parent().parent().find('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				this.dispatchEvent(new Event('change', { bubbles: true }));
			});
		});

		// change row color when checkboxes are activated
		addNativeDelegatedHandler('change', '.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input', function(){
			if ($(this).is(':checked')){
				$(this).parent().parent().addClass('b2bking_row_selected')
			} else {
				$(this).parent().parent().removeClass('b2bking_row_selected')
			}

			const selectedcount = get_selected_count();
			if (selectedcount > 0) {
				// show X selected message
				$('.b2bking_toolbar_selected_count').removeClass('b2bking_toolbar_selected_inactive');
				// enable action buttons
				$('.b2bking_toolbar_enable_disable').removeClass('b2bking_toolbar_inactive');

				set_button_unselect();
			} else {
				// hide X selected message
				$('.b2bking_toolbar_selected_count').addClass('b2bking_toolbar_selected_inactive');
				// disable action buttons
				$('.b2bking_toolbar_enable_disable').addClass('b2bking_toolbar_inactive');
				set_button_select();
			}
			$('.b2bking_toolbar_selected_count_number').text(selectedcount);


		});

		addNativeDelegatedHandler('click', '.b2bking_toolbar_enable', function(){
			
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				if ($(this).is(':checked')){
					const status = $(this).parent().parent().find('.b2bking_status .b2bking_switch_input');
					if (!$(status).is(':checked')){
						// add rules in queue 
						if (jQuery('.type-b2bking_rule').length > 0){
							rules_in_queue++; // one less rule in queue
						}

						// check it
						status[0].click();
					}
				} 
			});
			clear_all_checkboxes();

		});
		addNativeDelegatedHandler('click', '.b2bking_toolbar_disable', function(){
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				if ($(this).is(':checked')){
					const status = $(this).parent().parent().find('.b2bking_status .b2bking_switch_input');
					if ($(status).is(':checked')){
						// add rules in queue 
						if (jQuery('.type-b2bking_rule').length > 0){
							rules_in_queue++; // one less rule in queue
						}
						// check it
						status[0].click();
					}
				} 
			});
			clear_all_checkboxes();
		});
		function clear_all_checkboxes(){
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				$(this).prop('checked', false);
				this.dispatchEvent(new Event('change', { bubbles: true }));
			});
			set_button_select();

		}
		function get_selected_count(){
			let selected = 0;
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				if ($(this).is(':checked')){
					selected++;
				} 
			});
			return selected;
		}
		function set_button_unselect(){
			$('.b2bking_toolbar_select .b2bking_toolbar_select_text').text(b2bking.unselect);
			$('.b2bking_toolbar_select').removeClass('b2bking_select').addClass('b2bking_unselect');
		}
		function set_button_select(){
			$('.b2bking_toolbar_select .b2bking_toolbar_select_text').text(b2bking.select_all);
			$('.b2bking_toolbar_select').addClass('b2bking_select').removeClass('b2bking_unselect');
		}

		// search bar searches real post
		addNativeDelegatedHandler('input', '.b2bking_searchbar_input', function(){
			const text = $(this).val();
			$('#post-search-input').val(text);
		});

		// toolbar settings open tab
		addNativeDelegatedHandler('click', '#b2bking_toolbar_settings', function(){
			// show settings tab if hidden
			if ($('#b2bking_toolbar_settings_tab').hasClass('b2bking_toolbar_settings_tab_inactive')){
				$('#b2bking_toolbar_settings').addClass('b2bking_toolbar_settings_button_active');
				$('#b2bking_toolbar_settings_tab').removeClass('b2bking_toolbar_settings_tab_inactive');
			} else {
				// hide it if visible
				$('#b2bking_toolbar_settings').removeClass('b2bking_toolbar_settings_button_active');
				$('#b2bking_toolbar_settings_tab').addClass('b2bking_toolbar_settings_tab_inactive');
			}
			
		});
		// Hide toolbar settings on outside click. This listener belongs to the current
		// initialize_elements() pass and is aborted when AJAX navigation reinitializes the page.
		document.addEventListener('click', function(event) {
			const target = event.target instanceof Element ? event.target : null;
			if (target && target.id !== 'b2bking_toolbar_settings_tab' && target.id !== 'b2bking_toolbar_settings') {
				$("#b2bking_toolbar_settings_tab").addClass('b2bking_toolbar_settings_tab_inactive');
				$('#b2bking_toolbar_settings').removeClass('b2bking_toolbar_settings_button_active');
			}
		}, { signal: b2bkingAdminEventsController.signal });
		// on click on number of posts per page
		addNativeDelegatedHandler('click', '.b2bking_show_per_page_number', function(){
			const value = parseInt($(this).text());
			// save and show "saved successfully"
			const datavar = {
		        action: 'b2bking_save_posts_per_page',
		        security: b2bking.security,
		        value: value,
		    };
		   	
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){
					window.location.reload();
				} else {
					showB2BKingAdminRequestError(
						'Posts-per-page preference save',
						(response && response.data) || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Posts-per-page preference save', error || status);
			});
		});
		// clear search button 
		addNativeDelegatedHandler('click', '.b2bking_post_searchbar_clear', function(){
			$('#post-search-input').val('');
			$('#search-submit').click();
		});

		// refresh dashboard data
		addNativeDelegatedHandler('click', '#b2bking_refresh_data_container', function(){
			const datavar = {
		        action: 'b2bking_refresh_dashboard_data',
		        security: b2bking.security,
		    };
		   	
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){
					window.location.reload();
				} else {
					showB2BKingAdminRequestError(
						'Dashboard data refresh',
						(response && response.data) || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Dashboard data refresh', error || status);
			});
		});

		// backend pricing save customer when searching in backend orders
		$('#customer_user.wc-customer-search').on('change', function(){
			const customer = $(this).val();
			const datavar = {
	            action: 'b2bkingsaveordercustomer',
	            security: b2bking.security,
	            customer: customer
	        };
			$.post(ajaxurl, datavar, function(response){
				if (response && response.success === false) {
					showB2BKingAdminRequestError(
						'Order customer save',
						response.data || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Order customer save', error || status);
			});
		});
		// on document load, also get and set the current customer (useful for editing existing orders)
		const customeruser = jQuery('#customer_user.wc-customer-search').val();
		if (customeruser !== undefined){
			const datavar = {
	            action: 'b2bkingsaveordercustomer',
	            security: b2bking.security,
	            customer: customeruser
	        };
			$.post(ajaxurl, datavar, function(response){
				if (response && response.success === false) {
					showB2BKingAdminRequestError(
						'Initial order customer synchronization',
						response.data || b2bking.error
					);
				}
			}).fail(function(xhr, status, error) {
				showB2BKingAdminRequestError('Initial order customer synchronization', error || status);
			});
		}
		
		// Initialize user selector with AJAX search
		if ($('#b2bking_user_selector').length) {
			// Hide the old "User ID(s) (comma-separated):" label and input
			$('#b2bking_rule_select_who_replaced_container .b2bking_rule_label:first-child').hide();
			$('#b2bking_rule_select_who_replaced').hide();
			
			$('#b2bking_user_selector').select2({
				ajax: {
					url: ajaxurl,
					dataType: 'json',
					delay: 300,
						transport: function(params, success, failure) {
							return b2bkingAdminSelect2Transport(params, success, failure, 'Dynamic Rules user selector search');
						},
					data: function (params) {
						return {
							action: 'b2bking_admin_user_search',
							security: b2bking.security,
							search: params.term
						};
					},
					processResults: function (data) {
						if (data.success) {
							return {
								results: data.data
							};
						}
						return { results: [] };
					},
					cache: true
				},
				minimumInputLength: 3,
				placeholder: 'Search for users...',
				allowClear: true,
				width: '100%'
			});

			// Update hidden input when selection changes
			$('#b2bking_user_selector').on('change', function() {
				const selectedIds = $(this).val();
				if (selectedIds && selectedIds.length > 0) {
					$('#b2bking_rule_select_who_replaced').val(selectedIds.join(','));
				} else {
					$('#b2bking_rule_select_who_replaced').val('');
				}
			});
		}
		
		// Initialize content selector with AJAX search (ajax backend rule search cs)
		if ($('#b2bking_content_selector').length) {
			// Hide the old content input initially
			$('#b2bking_rule_select_applies_replaced').hide();
			
			// Hide the old label text initially
			$('.b2bking_product_variation_ids_title').hide();
			
			// Add toggle button for switching between search selector and text input
			const $rulesContainer = $('#b2bking_rule_select_applies_replaced_container');
			const $toggleButton = $('<button type="button" class="b2bking-toggle-input b2bking-rules-toggle" title="'+b2bking.switch_to_text+'" style="position: absolute; right: 6px; top: 2px; background: none; border: none; color: #666; font-size: 12px; cursor: pointer; z-index: 10; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M18 10L21 7M21 7L18 4M21 7H7M6 14L3 17M3 17L6 20M3 17H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>');
			$rulesContainer.css('position', 'relative').prepend($toggleButton);
			
			// Toggle functionality for rules
			let isTextMode = false;
			$toggleButton[0].addEventListener('click', function(e) {
				e.preventDefault();
				e.stopPropagation();
				
				if (isTextMode) {
					// Switch to search selector mode
					$('#b2bking_rule_select_applies_replaced').hide();
					$('.b2bking_text_input_label').hide(); // Hide text input label
					$('#b2bking_content_selector_container').show();
					$('.b2bking_content_search_types').show();
					$('.b2bking_search_selector_label').show(); // Show "Search for products..." label
					$(this).attr('title', b2bking.switch_to_text || 'Switch to text input');
					isTextMode = false;
				} else {
					// Switch to text input mode
					$('#b2bking_content_selector_container').hide();
					$('.b2bking_content_search_types').hide();
					$('.b2bking_search_selector_label').hide(); // Hide "Search for products..." label
					$('#b2bking_rule_select_applies_replaced').show();
					$('.b2bking_text_input_label').show(); // Show text input label
					$(this).attr('title', b2bking.switch_to_search || 'Switch to search selector');
					isTextMode = true;
				}
			});
			
			$('#b2bking_content_selector').select2({
				ajax: {
					url: ajaxurl,
					dataType: 'json',
					delay: 300,
						transport: function(params, success, failure) {
							return b2bkingAdminSelect2Transport(params, success, failure, 'Dynamic Rules content selector search');
						},
					data: function (params) {
						// Get selected search types
						const searchTypes = [];
						if ($('#search_products').is(':checked')) searchTypes.push('products');
						if ($('#search_categories').is(':checked')) searchTypes.push('categories');
						if ($('#search_tags').is(':checked')) searchTypes.push('tags');
						if ($('#search_brands').is(':checked')) searchTypes.push('brands');
						
						return {
							action: 'b2bking_admin_content_search',
							security: b2bking.security,
							search: params.term,
							types: searchTypes
						};
					},
					processResults: function (data) {
						if (data.success) {
							return {
								results: data.data
							};
						}
						return { results: [] };
					},
					cache: true
				},
				minimumInputLength: 3,
				placeholder: 'Search for products, categories, or tags...',
				allowClear: true,
				width: '100%'
			});

			// Update hidden input when selection changes
			$('#b2bking_content_selector').on('change', function() {
				const selectedIds = $(this).val();
				if (selectedIds && selectedIds.length > 0) {
					$('#b2bking_rule_select_applies_replaced').val(selectedIds.join(','));
				} else {
					$('#b2bking_rule_select_applies_replaced').val('');
				}
			});
			
			// Handle mutual exclusivity between tags and brands
			addNativeDelegatedHandler('change', '#search_tags, #search_brands', function(event) {
				const $this = $(this);
				const $other = $this.attr('id') === 'search_tags' ? $('#search_brands') : $('#search_tags');
				const previousCurrentChecked = !$this.is(':checked');
				const previousOtherChecked = $other.is(':checked');
				function restoreBrandSettingCheckboxes() {
					$this.prop('checked', previousCurrentChecked);
					$other.prop('checked', previousOtherChecked);
				}
				
				if ($this.is(':checked')) {
					// If the other one is checked, we're switching - show warning
					if ($other.is(':checked')) {
						const message = $this.attr('id') === 'search_brands' 
							? 'Switch to Brands? All existing dynamic rules will be converted from Tags to Brands. This change affects your entire workspace.'
							: 'Switch to Tags? All existing dynamic rules will be converted from Brands to Tags. This change affects your entire workspace.';
						
						if (!confirm(message)) {
							$this.prop('checked', false);
							event.preventDefault();
							event.stopPropagation();
							return;
						}
						
						$other.prop('checked', false);
						$.post(ajaxurl, {
							action: 'b2bking_save_brands_setting',
							security: b2bking.security,
							use_brands: $this.attr('id') === 'search_brands' ? 1 : 0
						}).fail(function(xhr, status, error) {
							if (status !== 'abort' && $this[0].isConnected && $other[0] && $other[0].isConnected) {
								restoreBrandSettingCheckboxes();
								showB2BKingAdminRequestError('Brand setting save after confirmed switch', error || status);
							}
						});
					} else {
						// Just ensuring the other is off and saving state
						$other.prop('checked', false);
						$.post(ajaxurl, {
							action: 'b2bking_save_brands_setting',
							security: b2bking.security,
							use_brands: $this.attr('id') === 'search_brands' ? 1 : 0
						}).fail(function(xhr, status, error) {
							if (status !== 'abort' && $this[0].isConnected && $other[0] && $other[0].isConnected) {
								restoreBrandSettingCheckboxes();
								showB2BKingAdminRequestError('Brand setting save', error || status);
							}
						});
					}
				}
			});
			
			// Refresh search when checkboxes change
			addNativeDelegatedHandler('change', '.b2bking_content_search_types input[type="checkbox"]', function() {
				// Trigger a new search if there's a search term
				const searchInput = $('.select2-search__field');
				if (searchInput.length && searchInput.val().length >= 3) {
					$('#b2bking_content_selector').trigger('select2:open');
					searchInput.trigger('input');
				}
			});
		}
		
		// Function to initialize offer product selectors
		function initializeOfferProductSelectors() {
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
							return b2bkingAdminSelect2Transport(params, success, failure, 'Offer product selector search');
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
						offerCalculateTotals();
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
								showB2BKingAdminRequestError('Offer product prepopulation', error || status);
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
		}
		
		// Re-initialize selectors when offer rows are inserted (MutationObserver replaces deprecated DOMNodeInserted).
		if (b2bkingOfferProductSelectorObserver) {
			b2bkingOfferProductSelectorObserver.disconnect();
		}
		b2bkingOfferProductSelectorObserver = new MutationObserver(function(mutations) {
			let hasNewOfferRow = false;
			mutations.forEach(function(mutation) {
				mutation.addedNodes.forEach(function(node) {
					if (node.nodeType !== 1) {
						return;
					}
					if (node.matches('.b2bking_offer_line_number') || node.querySelector('.b2bking_offer_line_number')) {
						hasNewOfferRow = true;
					}
				});
			});
			if (hasNewOfferRow) {
				scheduleAdminPageTimeout(function() {
					initializeOfferProductSelectors();
				}, 100);
			}
		});
		b2bkingOfferProductSelectorObserver.observe(document.body, { childList: true, subtree: true });

		// Group price collapse show/hide toggles
		addNativeDelegatedHandler('click', '.b2bking-group-header, .b2bking-group-toggle', function(e) {
		    e.stopPropagation();
		    const $container = $(this).closest('.b2bking-group-pricing-container');
		    $container.toggleClass('collapsed').find('.b2bking-group-content').slideToggle(300);
		    setB2BKingAdminLocalStorageItem('b2bking_group_' + $container.data('group-id'), $container.hasClass('collapsed') ? 'collapsed' : 'expanded');
		});

		// Expand / Collapse all groups within the nearest scope
		function b2bkingGetScope($el) {
		    return $el.closest('.b2bking-groups-toolbar-variation').length
		        ? $el.closest('.woocommerce_variation')
		        : $el.closest('.options_group');
		}
		addNativeDelegatedHandler('click', '.b2bking-expand-all', function(e) {
		    e.preventDefault();
		    const $containers = b2bkingGetScope($(this)).find('.b2bking-group-pricing-container');
		    $containers.removeClass('collapsed').find('.b2bking-group-content').show();
		});
		addNativeDelegatedHandler('click', '.b2bking-collapse-all', function(e) {
		    e.preventDefault();
		    const $containers = b2bkingGetScope($(this)).find('.b2bking-group-pricing-container');
		    $containers.addClass('collapsed').find('.b2bking-group-content').hide();
		});

		// Restore saved states on load AND after WooCommerce loads variation panels
		function b2bkingRestoreGroupStates() {
		    $('.b2bking-group-pricing-container').each(function() {
		        if (getB2BKingAdminLocalStorageItem('b2bking_group_' + $(this).data('group-id')) === 'collapsed') {
		            $(this).addClass('collapsed').find('.b2bking-group-content').hide();
		        }
		    });
		}

		b2bkingRestoreGroupStates();
		// Keep WooCommerce's jQuery lifecycle event, but prevent duplicate subscriptions
		// when initialize_elements() runs again after AJAX navigation.
		$(document)
			.off('woocommerce_variations_loaded.b2bkingRestoreGroupStates')
			.on('woocommerce_variations_loaded.b2bkingRestoreGroupStates', b2bkingRestoreGroupStates);






	});

})(jQuery);
