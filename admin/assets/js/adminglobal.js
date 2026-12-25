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

		let b2bkingCrmHubAdminScriptPromise = null;

		function ensureB2BKingCrmHubScript() {
			if (typeof window.b2bkingInitializeCrmHubAdmin === 'function') {
				return Promise.resolve();
			}
			if (b2bkingCrmHubAdminScriptPromise) {
				return b2bkingCrmHubAdminScriptPromise;
			}
			if (!b2bking.crmhubadminscripturl) {
				return Promise.reject(new Error('CRM Hub admin script URL is unavailable.'));
			}
			b2bkingCrmHubAdminScriptPromise = loadB2BKingAdminScript(
				b2bking.crmhubadminscripturl,
				'b2bking-crm-hub-admin-ajax-js'
			).catch(function(error) {
				b2bkingCrmHubAdminScriptPromise = null;
				throw error;
			});
			return b2bkingCrmHubAdminScriptPromise;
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
		const b2bkingAdminMenu = document.querySelector('.toplevel_page_b2bking');
		if (b2bkingAdminMenu && b2bkingAdminMenu.classList.contains('wp-menu-open')) {
			const updateCount = b2bkingAdminMenu.querySelector('.wp-menu-name .update-plugins');
			if (updateCount) {
				updateCount.style.display = 'none';
			}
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
			document.querySelectorAll('#b2bking_admin_overlay, .b2bkingpreloader').forEach(function(element) {
				element.remove();
			});

			// 1. Replace current page content with loader
			// add overlay and loader
			const adminContent = document.getElementById('wpbody-content');
			if (adminContent) {
				const overlay = document.createElement('div');
				overlay.id = 'b2bking_admin_overlay';
				const loader = document.createElement('img');
				loader.className = 'b2bking_loader_icon_button';
				loader.src = b2bking.loaderurl;
				overlay.appendChild(loader);
				adminContent.prepend(overlay);
			}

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
				if (document.getElementById('b2bking_admin_overlay')) {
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
					const adminOverlay = document.getElementById('b2bking_admin_overlay');
					if (!adminOverlay) {
						return;
					}
					adminOverlay.innerHTML = errorHtml;
					
					// Native hover listeners for the temporary admin error overlay.
					const disableAjaxButton = document.getElementById('b2bking_disable_ajax_loading');
					if (disableAjaxButton) {
						disableAjaxButton.addEventListener('mouseenter', function() {
							this.style.transform = 'translateY(-2px)';
							this.style.boxShadow = '0 6px 16px rgba(144, 106, 29, 0.4)';
						});
						disableAjaxButton.addEventListener('mouseleave', function() {
							this.style.transform = 'translateY(0)';
							this.style.boxShadow = '0 4px 12px rgba(144, 106, 29, 0.3)';
						});
					}
					document.querySelectorAll('#b2bking_admin_overlay a').forEach(function(link) {
						link.addEventListener('mouseenter', function() {
							this.style.borderColor = '#906a1d';
							this.style.color = '#906a1d';
						});
						link.addEventListener('mouseleave', function() {
							this.style.borderColor = '#e9ecef';
							this.style.color = '#191821';
						});
					});
					
					if (disableAjaxButton) {
						disableAjaxButton.addEventListener('click', function() {
							const originalButtonText = this.textContent;
							this.textContent = 'Disabling...';
							this.disabled = true;
							jQuery.post(ajaxurl, {
								action: 'b2bking_disable_ajax_loading',
								security: b2bking.security
							}, function() {
								location.reload();
							}).fail(function(xhr, status, error) {
								disableAjaxButton.textContent = originalButtonText;
								disableAjaxButton.disabled = false;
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
					const currentOverlay = document.getElementById('b2bking_admin_overlay');
					if (currentOverlay) {
						currentOverlay.remove();
					}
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
					const adminContent = document.getElementById('wpbody-content');
					const customersPageTemplate = document.createElement('template');
					customersPageTemplate.innerHTML = preloaderhtml + '<div style="display:none">' + response + '</div>';
					adminContent.replaceChildren(customersPageTemplate.content.cloneNode(true));

					const renderCustomersAjaxPage = function() {
						if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
							return;
						}
						document.getElementById('b2bking_admin_overlay')?.remove();
						adminContent.querySelectorAll('div[style*="display:none"]').forEach(function(element) {
							element.removeAttribute('style');
						});
						jQuery(document).trigger('b2bking_ajax_page_loaded');
					};

					ensureB2BKingCrmHubStyle().then(ensureB2BKingCustomersTableStyle).then(ensureB2BKingCrmHubScript).then(renderCustomersAjaxPage).catch(function(error) {
						if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
							return;
						}
					// Keep the Customers page usable even if its optional stylesheet fails.
						renderCustomersAjaxPage();
						showB2BKingAdminRequestError('Customers table stylesheet loading', error.message);
					});
				} else if (switchto === 'dashboard' || switchto === 'reports'){
					const preloaderhtml = '<div class="b2bkingpreloader"><img class="b2bking_loader_icon_button" src="'+b2bking.loaderurl+'"></div>';
					const adminContent = document.getElementById('wpbody-content');
					const dashboardPreloaderTemplate = document.createElement('template');
					dashboardPreloaderTemplate.innerHTML = preloaderhtml;
					adminContent.replaceChildren(dashboardPreloaderTemplate.content.cloneNode(true));

					const renderAjaxAdminPage = function() {
						if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
							return;
						}
					b2bkingPageSwitchRenderTimer = setTimeout(function(){
						b2bkingPageSwitchRenderTimer = null;
						if (pageSwitchRequestId !== b2bkingPageSwitchRequestId) {
							return;
						}
						const dashboardPreloader = document.querySelector('.b2bkingpreloader');
						if (dashboardPreloader) {
							const dashboardPageTemplate = document.createElement('template');
							dashboardPageTemplate.innerHTML = response;
							dashboardPreloader.after(dashboardPageTemplate.content.cloneNode(true));
						}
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
						const adminContent = document.getElementById('wpbody-content');
						const pageTemplate = document.createElement('template');
						pageTemplate.innerHTML = '<div id="b2bking_admin_overlay"><img class="b2bking_loader_icon_button" src="' + b2bking.loaderurl + '"></div><div style="display:none">' + response + '</div>';
						adminContent.replaceChildren(pageTemplate.content.cloneNode(true));
						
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
								document.getElementById('b2bking_admin_overlay')?.remove();
								adminContent.querySelectorAll('div[style*="display:none"]').forEach(function(element) {
									element.removeAttribute('style');
								});
								// CSS is ready and the new page markup is visible; release the previous editor instance.
								jQuery(document).trigger('b2bking_ajax_page_loaded');
								
								// Scroll to top when opening rule editor
								if (switchto === 'dynamic_rule_pro_editor' || switchto === 'group_rule_pro_editor') {
									window.scrollTo({ top: 0, behavior: 'auto' });
								}
							} else {
								// CSS not ready, check again in 100ms
								b2bkingPageSwitchCssTimer = setTimeout(checkCSS, 100);
							}
						};
						checkCSS();
					} else {
						// no assets, show page directly
						const adminContent = document.getElementById('wpbody-content');
						const pageTemplate = document.createElement('template');
						pageTemplate.innerHTML = response;
						adminContent.replaceChildren(pageTemplate.content.cloneNode(true));
						jQuery(document).trigger('b2bking_ajax_page_loaded');
					}
				}

				// if pageslug contains user, remove it
				let slugtemp = page_slug.split('&user=')[0];			

				// remove current page slug and set new page slug
				document.body.classList.remove('admin_page_' + slugtemp);
				document.body.classList.remove('b2bking_page_' + slugtemp);
				document.body.classList.remove('toplevel_page_b2bking');

				if (b2bking.whitelabelname !== 'b2bking'){
					document.body.classList.remove(b2bking.whitelabelname + '_page_' + slugtemp);
				}

				const adminStyle = document.getElementById('b2bking_admin_style-css');
				if (adminStyle) adminStyle.disabled = true;
				const pluginStyle = document.getElementById('b2bking_style-css');
				if (pluginStyle) pluginStyle.disabled = true;
				const semanticStyle = document.getElementById('semantic-css');
				if (semanticStyle) semanticStyle.disabled = true;


				// remove post php because page switch can never switch to a single post yet
				document.body.classList.remove('post-php');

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
				document.body.classList.add('b2bking_page_' + slugtemp);

				document.body.classList.remove('b2bking_page_initial');
				document.body.classList.add('b2bking_page_not_initial');

				if (b2bking.whitelabelname !== 'b2bking'){
					document.body.classList.add(b2bking.whitelabelname + '_page_' + slugtemp);
				}

				// expand b2bking menu if not already open (expanded)
				document.querySelectorAll('.toplevel_page_b2bking').forEach(function(menuItem) {
					menuItem.classList.remove('wp-not-current-submenu');
				});
				document.querySelectorAll('.toplevel_page_b2bking').forEach(function(menuItem) {
					menuItem.classList.add('wp-has-current-submenu', 'wp-menu-open');
				});

				
				// initialize JS
				initialize_elements();

				initialize_on_b2bking_page_load();

				// Scroll to top when opening rule editor
				if (switchto === 'dynamic_rule_pro_editor' || switchto === 'group_rule_pro_editor') {
					window.scrollTo({ top: 0, behavior: 'auto' });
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
				document.querySelectorAll('#b2bking_admin_overlay, .b2bkingpreloader').forEach(function(element) {
				element.remove();
			});
				showB2BKingAdminRequestError('admin page navigation', error || status);
			});

			b2bkingPageSwitchRequest = pageSwitchRequest;
		};

		if (window.location.href.indexOf("b2bking") > -1) {
			document.body.classList.add('b2bking_page_initial');
		}

		initialize_elements();

		function insertAdminBackLink(selector, href, className) {
			document.querySelectorAll(selector).forEach(function(target) {
				const nextElement = target.nextElementSibling;
				if (nextElement && nextElement.classList.contains(className)) {
					return;
				}
				const link = document.createElement('a');
				link.href = href;
				link.className = 'page-title-action ' + className;
				link.textContent = b2bking.goback_text;
				target.insertAdjacentElement('afterend', link);
			});
		}

		// Делегированная нативная обработка переходов между разделами админки.
		document.body.addEventListener('click', function(event) {
			const navigationActions = [
				{ selector: '.b2bking_admin_groups_main_container_main_row_right_box_first', page: 'b2c_users' },
				{ selector: '.b2bking_admin_groups_main_container_main_row_right_box_second', page: 'logged_out_users' },
				{ selector: '.b2bking_above_top_title_button_right_button, .b2bking_go_groups', page: 'groups' },
				{ selector: '.b2bking_go_edit_grules', page: 'edit_b2bking_grule', after: function() { insertAdminBackLink('.post-php.post-type-b2bking_grule .page-title-action', b2bking.group_rules_link, 'b2bking_go_edit_grules'); } },
				{ selector: '.b2bking_go_edit_conversations', page: 'edit_b2bking_conversation', after: function() { insertAdminBackLink('.post-php.post-type-b2bking_conversation .page-title-action', b2bking.conversations_link, 'b2bking_go_edit_conversations'); } },
				{ selector: '.b2bking_go_edit_offers', page: 'edit_b2bking_offer', after: function() { insertAdminBackLink('.post-php.post-type-b2bking_offer .page-title-action', b2bking.offers_link, 'b2bking_go_edit_offers'); } },
				{ selector: '.b2bking_go_edit_rules', page: 'edit_b2bking_rule', after: function() { insertAdminBackLink('.post-php.post-type-b2bking_rule .page-title-action', b2bking.dynamic_rules_link, 'b2bking_go_edit_rules'); } },
				{ selector: '.b2bking_go_edit_roles', page: 'edit_b2bking_custom_role', after: function() { insertAdminBackLink('.post-php.post-type-b2bking_custom_role .page-title-action', b2bking.roles_link, 'b2bking_go_edit_roles'); } },
				{ selector: '.b2bking_go_edit_fields', page: 'edit_b2bking_custom_field', after: function() { insertAdminBackLink('.post-php.post-type-b2bking_custom_field .page-title-action', b2bking.roles_link, 'b2bking_go_edit_fields'); } },
				{ selector: '.b2bking_admin_groups_main_container_main_row_left_box, .b2bking_go_edit_groups', page: 'edit_b2bking_group', after: function() {
					setTimeout(function() { insertAdminBackLink('.page-title-action', b2bking.groupspage, 'b2bking_go_groups'); }, 650);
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

		setTimeout(function() {
			insertAdminBackLink('.edit-php.post-type-b2bking_group .page-title-action', b2bking.groupspage, 'b2bking_go_groups');
			insertAdminBackLink('.post-php.post-type-b2bking_group .page-title-action', b2bking.b2bgroups_link, 'b2bking_go_edit_groups');
			insertAdminBackLink('.post-php.post-type-b2bking_grule .page-title-action', b2bking.group_rules_link, 'b2bking_go_edit_grules');
			insertAdminBackLink('.post-php.post-type-b2bking_conversation .page-title-action', b2bking.conversations_link, 'b2bking_go_edit_conversations');
			insertAdminBackLink('.post-php.post-type-b2bking_offer .page-title-action', b2bking.offers_link, 'b2bking_go_edit_offers');
			insertAdminBackLink('.post-php.post-type-b2bking_rule .page-title-action', b2bking.dynamic_rules_link, 'b2bking_go_edit_rules');
			insertAdminBackLink('.post-php.post-type-b2bking_custom_role .page-title-action', b2bking.roles_link, 'b2bking_go_edit_roles');
			insertAdminBackLink('.post-php.post-type-b2bking_custom_field .page-title-action', b2bking.roles_link, 'b2bking_go_edit_fields');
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
			if (typeof window.b2bkingInitializeCrmHubAdmin === 'function') {
				window.b2bkingInitializeCrmHubAdmin(showB2BKingAdminRequestError);
			}

			// Move header to top of page
			const adminHeaderBar = document.getElementById('b2bking_admin_header_bar');
			const wpBodyContent = document.getElementById('wpbody-content');
			if (adminHeaderBar && wpBodyContent) {
				wpBodyContent.prepend(adminHeaderBar);
			}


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
				const customersTableElement = document.getElementById('b2bking_admin_customers_table');
				if (customersTableElement) {
					const customersTable = $('#b2bking_admin_customers_table').DataTable();

					// Clear any saved search state on page load
					customersTable.search('').draw();
					const customerSearchInput = document.getElementById('b2bking_dt_search_input');
					if (customerSearchInput) {
						customerSearchInput.value = '';
					}

					// Replace empty-table message with image on each draw;
					// also re-inject the length wrapper inside dataTables_info (DT overwrites it on draw)
					const noProductsImg = customersTableElement.getAttribute('data-noproducts-img') || '';
					// Keep one namespaced draw handler when AJAX navigation reuses the DataTable instance.
					customersTable.off('draw.dt.b2bkingCustomers');
					customersTable.on('draw.dt.b2bkingCustomers', function() {
						const emptyCell = customersTableElement.querySelector('tbody td.dataTables_empty');
						if (emptyCell) {
							emptyCell.replaceChildren();
							const emptyImage = document.createElement('img');
							emptyImage.src = noProductsImg;
							emptyImage.className = 'b2bking-dt-noresults-img';
							emptyImage.alt = '';
							const emptyText = document.createElement('span');
							emptyText.className = 'b2bking-dt-noresults-text';
							emptyText.textContent = b2bking.no_customers_found;
							emptyCell.append(emptyImage, emptyText);
						}
						// Re-prepend the length wrapper if DT wiped it.
						const customersTableInfo = document.getElementById('b2bking_admin_customers_table_info');
						if (customersTableInfo && lengthWrapper.parentElement !== customersTableInfo) {
							customersTableInfo.prepend(lengthWrapper);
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
					const lengthSelect = document.createElement('select');
					lengthSelect.id = 'b2bking_dt_length_select';
					lengthSelect.className = 'b2bking-dt-toolbar-select';
					[10, 25, 50, 100].forEach(function(length) {
						const option = document.createElement('option');
						option.value = String(length);
						option.textContent = String(length);
						lengthSelect.append(option);
					});
					const lengthWrapper = document.createElement('div');
					lengthWrapper.id = 'b2bking_dt_length_wrapper';
					lengthWrapper.className = 'b2bking-dt-length-wrapper';
					const lengthLabel = document.createElement('span');
					lengthLabel.className = 'b2bking-dt-length-label';
					lengthLabel.textContent = 'Rows:';
					lengthWrapper.append(lengthLabel, lengthSelect);
					// DataTables emits init.dt through jQuery; retain its event API, not jQuery DOM operations.
					jQuery(customersTableElement).one('init.dt', function() {
						lengthSelect.value = String(customersTable.page.len());
						const customersTableInfo = document.getElementById('b2bking_admin_customers_table_info');
						if (customersTableInfo) {
							customersTableInfo.prepend(lengthWrapper);
						}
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
						const menu = document.getElementById('b2bking_dt_colvis_menu');
						if (!menu) {
							return;
						}
						menu.replaceChildren();
						customersTable.columns().every(function() {
							const col = this;
							const title = col.header().textContent.trim();
							const item = document.createElement('button');
							item.type = 'button';
							item.className = 'b2bking-dt-dropdown-item b2bking-dt-colvis-item';
							item.classList.toggle('b2bking-dt-colvis-active', col.visible());
							item.textContent = title;
							item.addEventListener('click', function(event) {
								event.stopPropagation();
								col.visible(!col.visible());
								this.classList.toggle('b2bking-dt-colvis-active', col.visible());
							});
							menu.append(item);
						});
					}
				}
			}

			// Dashboard / Reports may also be injected through the B2BKing AJAX page switch.
			if (document.querySelector('.b2bkingpreloader')){
				const dashboardPageGeneration = b2bkingAdminPageGeneration;

				ensureB2BKingChartistAssets().then(function(){
					if (dashboardPageGeneration !== b2bkingAdminPageGeneration) {
						return;
					}

					let dashboardStylesheet = document.getElementById('b2bking_admin_dashboard-css');
					if (!dashboardStylesheet) {
						const chartistStylesheet = document.getElementById('chartist-css');
						if (chartistStylesheet) {
							dashboardStylesheet = document.createElement('link');
							dashboardStylesheet.id = 'b2bking_admin_dashboard-css';
							dashboardStylesheet.rel = 'stylesheet';
							dashboardStylesheet.href = b2bking.dashboardstyleurl;
							dashboardStylesheet.media = 'all';
							chartistStylesheet.insertAdjacentElement('afterend', dashboardStylesheet);
						}
					}
					if (dashboardStylesheet) {
						dashboardStylesheet.disabled = false;
					}

					scheduleAdminPageTimeout(function(){
						document.querySelectorAll('.b2bkingpreloader').forEach(function(preloader) {
							preloader.style.display = 'none';
						});
						document.querySelectorAll('.b2bking_dashboard_page_wrapper').forEach(function(wrapper) {
							wrapper.style.display = 'block';
						});

						if (!document.body.classList.contains('b2bking_page_b2bking_reports')){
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
					document.querySelectorAll('.b2bkingpreloader').forEach(function(preloader) { preloader.style.display = 'none'; });
					document.querySelectorAll('.b2bking_dashboard_page_wrapper').forEach(function(wrapper) { wrapper.style.display = 'block'; });
					showB2BKingAdminRequestError('Dashboard chart library loading', error);
				});
			} else {
				const dashboardStylesheet = document.getElementById('b2bking_admin_dashboard-css');
				if (dashboardStylesheet) { dashboardStylesheet.disabled = true; }
			}

			// Reports data requests can start as soon as the chart library and tooltip plugin are ready.
			const reportsPageGeneration = b2bkingAdminPageGeneration;
			scheduleAdminPageTimeout(function(){
				if (!document.querySelector('.b2bking_reports_page_wrapper')) {
					return;
				}
				ensureB2BKingChartistAssets().then(function(){
					if (reportsPageGeneration !== b2bkingAdminPageGeneration ||
						!document.querySelector('.b2bking_reports_page_wrapper')) {
						return;
					}
					document.getElementById('b2bking_reports_link_thismonth')?.click();
				}).catch(function(error){
					if (reportsPageGeneration === b2bkingAdminPageGeneration) {
						showB2BKingAdminRequestError('Reports chart library loading', error);
					}
				});
			}, 150);

			set_registration_fields_opacity();

			// Insert server-rendered admin fragments without depending on jQuery DOM manipulation.
			function insertAdminMarkup(selector, markup, position) {
				if (!markup) {
					return;
				}
				const template = document.createElement('template');
				template.innerHTML = markup;
				document.querySelectorAll(selector).forEach(function(target) {
					const fragment = template.content.cloneNode(true);
					if (position === 'after') {
						target.parentNode.insertBefore(fragment, target.nextSibling);
					} else {
						target.parentNode.insertBefore(fragment, target);
					}
				});
			}

			// toolbar
			const toolbarhtml = b2bking.toolbarhtml;
			const bodyClasses = document.body.classList;
			if (
				(bodyClasses.contains('post-type-b2bking_rule') && bodyClasses.contains('b2bking_page_initial')) ||
				bodyClasses.contains('b2bking_page_b2bking_rule') ||
				(bodyClasses.contains('post-type-b2bking_grule') && bodyClasses.contains('b2bking_page_initial')) ||
				bodyClasses.contains('b2bking_page_b2bking_grule') ||
				(bodyClasses.contains('post-type-b2bking_offer') && bodyClasses.contains('b2bking_page_initial')) ||
				bodyClasses.contains('b2bking_page_b2bking_offer') ||
				(bodyClasses.contains('post-type-b2bking_quote_field') && bodyClasses.contains('b2bking_page_initial')) ||
				bodyClasses.contains('b2bking_page_b2bking_quote_field')
			) {
				insertAdminMarkup('.tablenav.top .tablenav-pages', toolbarhtml, 'before');
			}

			// searchbar
			const searchbarhtml = b2bking.searchbarhtml;
			if (
				(bodyClasses.contains('post-type-b2bking_offer') && bodyClasses.contains('b2bking_page_initial')) ||
				bodyClasses.contains('b2bking_page_b2bking_offer') ||
				(bodyClasses.contains('post-type-b2bking_conversation') && bodyClasses.contains('b2bking_page_initial')) ||
				bodyClasses.contains('b2bking_page_b2bking_conversation') ||
				(bodyClasses.contains('post-type-b2bking_rule') && bodyClasses.contains('b2bking_page_initial')) ||
				bodyClasses.contains('b2bking_page_b2bking_rule')
			) {
				insertAdminMarkup('.tablenav.top .tablenav-pages', searchbarhtml, 'before');
			}

			const regformsvg = '<svg fill="#fff" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" enable-background="new 0 0 52 52" xml:space="preserve"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M31.4,15.3h8.2c0.6,0,1.1-0.5,1.1-1.1l0,0c0-0.3-0.1-0.5-0.3-0.8L30.2,3.3C29.9,3.1,29.7,3,29.4,3l0,0 c-0.6,0-1.1,0.5-1.1,1.1v8.1C28.3,13.9,29.7,15.3,31.4,15.3z"></path> <path d="M49.5,25.7l-0.9-0.9c-0.6-0.6-1.5-0.6-2.2,0L34.5,36.7c-0.1,0.1,0,0.2,0,0.3v2.5c0,0.2,0,0.4,0.2,0.4h2.6 c0.1,0,0.2-0.1,0.3-0.1L49.5,28C50.2,27.2,50.2,26.3,49.5,25.7z"></path> <path d="M39.9,44.4h-1.8h-3.6h-1.7c-1.6,0-2.9-1.3-2.9-2.9v-5.4c0-0.8,0.2-1.6,0.9-2.1l9.5-9.5 c0.3-0.3,0.5-0.7,0.5-1.1v-2c0-0.8-0.7-1.5-1.5-1.5H28.3c-2.6,0-4.6-2.1-4.6-4.6V4.5C23.7,3.7,23,3,22.1,3H6.6C4.1,3,2,5.1,2,7.6 v36.8C2,46.9,4.1,49,6.6,49h29.4c2.2,0,4.2-1.6,4.6-3.7C40.7,44.9,40.3,44.4,39.9,44.4z M8.2,16.8c0-0.8,0.7-1.5,1.5-1.5h6.2 c0.9,0,1.5,0.7,1.5,1.5v1.5c0,0.8-0.7,1.5-1.5,1.5H9.7c-0.9,0-1.5-0.7-1.5-1.5V16.8z M23.7,36.7c0,0.8-0.7,1.5-1.5,1.5H9.7 c-0.9,0-1.5-0.7-1.5-1.5v-1.5c0-0.8,0.7-1.5,1.5-1.5h12.4c0.9,0,1.5,0.7,1.5,1.5V36.7z M26.8,27.5c0,0.8-0.7,1.5-1.5,1.5H9.7 c-0.9,0-1.5-0.7-1.5-1.5V26c0-0.8,0.7-1.5,1.5-1.5h15.5c0.9,0,1.5,0.7,1.5,1.5V27.5z"></path> </g> </g></svg>';

			// add registration form shortcodes button
			const registrationButton = '<button id="b2bking_registration_form_shortcode_button" type="button"><span class="dashicons">' + regformsvg + '</span> &nbsp;&nbsp;' + b2bking.registration_form_shortcodes_text + '</button>';
			const isCustomFieldInitial = bodyClasses.contains('post-type-b2bking_custom_field') && bodyClasses.contains('b2bking_page_initial');
			const isCustomFieldAjax = bodyClasses.contains('b2bking_page_b2bking_custom_field') && bodyClasses.contains('b2bking_page_not_initial');
			const isCustomRoleInitial = bodyClasses.contains('post-type-b2bking_custom_role') && bodyClasses.contains('b2bking_page_initial');
			const isCustomRoleAjax = bodyClasses.contains('b2bking_page_b2bking_custom_role') && bodyClasses.contains('b2bking_page_not_initial');

			if (isCustomFieldInitial || isCustomFieldAjax || isCustomRoleInitial || isCustomRoleAjax) {
				insertAdminMarkup('.tablenav.top .tablenav-pages', registrationButton, 'before');
				document.querySelectorAll('.top .tablenav-pages').forEach(function(element) {
					element.style.display = 'none';
				});
			}
			insertAdminMarkup('.b2bking_registrationsettings_tab h2.block.header .content', registrationButton, 'after');
			insertAdminMarkup(
				'.b2bking_bulkordersettings_tab h2.block.header .content',
				'<button id="b2bking_bulkorder_form_shortcode_button" type="button"><span class="dashicons">' + regformsvg + '</span> &nbsp;&nbsp;' + b2bking.bulkorder_form_shortcodes_text + '</button>',
				'after'
			);

			// init group rules pro module
			if (document.querySelectorAll('#b2bking_group_rules_pro_main_container').length === 1){
				initB2BKingGroupRulesPro();
			}

			// init group rules pro editor module
			if (document.querySelectorAll('#b2bking_group_rule_pro_editor_main_container').length === 1){
				initB2BKingGroupRuleProEditor();
			}

			// init group rules pro log module
			if (document.querySelectorAll('#b2bking_group_rules_pro_log_main_container').length === 1){
				initB2BKingGroupRulesProLog();
			}

			// init dynamic rules pro module
			if (document.querySelectorAll('#b2bking_dynamic_rules_pro_main_container').length === 1){
				initB2BKingDynamicRulesPro();
			}

			// init dynamic rules pro editor module
			if (document.querySelectorAll('#b2bking_dynamic_rule_pro_editor_main_container').length === 1){
				initB2BKingDynamicRuleProEditor();
			}

			// init early access module
			if (document.querySelectorAll('.b2bking-early-access-container').length === 1){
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
	 		if (document.querySelector('.post-type-b2bking_custom_field, .b2bking_page_b2bking_custom_field')){
	 			enable_sortable_type('b2bking_custom_field');
	 		}

	 		if (document.querySelector('.post-type-b2bking_custom_role, .b2bking_page_b2bking_custom_role')){
	 			enable_sortable_type('b2bking_custom_role');
	 		}

	 		if (document.querySelector('.post-type-b2bking_quote_field, .b2bking_page_b2bking_quote_field')){
	 			enable_sortable_type('b2bking_quote_field');
	 		}

		}

		function dashboard_failsafe(){
			const dashboardWrapper = document.querySelector('.b2bking_dashboard_page_wrapper');
			if (dashboardWrapper && window.getComputedStyle(dashboardWrapper).display !== 'block'){

				if (document.body.classList.contains('b2bking_page_b2bking_reports')){
					// reports
					scheduleAdminPageTimeout(function(){
						dashboardWrapper.style.display = 'block';

					}, 50);	
				} else {
					// dashboard
					scheduleAdminPageTimeout(function(){
						dashboardWrapper.style.display = 'block';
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
			if (!document.getElementById('b2bking_group_rules_pro_main_container')) {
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
					if (document.getElementById('b2bking_group_rules_pro_main_container')) {
						showB2BKingAdminRequestError('Group Rules Pro script loading', error || status);
					}
				}
			});
		}

		function initB2BKingGroupRuleProEditor(){
			// Always check if container exists
			if (!document.getElementById('b2bking_group_rule_pro_editor_main_container')) {
				return;
			}
			
			// Extract rule ID from URL
			let ruleId = 0;
			const urlParams = new URLSearchParams(window.location.search);
			ruleId = parseInt(urlParams.get('rule_id'), 10) || 0;
			
			// Add rule ID to form if it exists and form doesn't already have it
			if (ruleId && ruleId !== '0') {
				const existingRuleIdInput = document.querySelector('input[name="rule_id"]');
				if (!existingRuleIdInput) {
					// Add hidden input field for rule ID
					const ruleIdInput = document.createElement('input');
					ruleIdInput.type = 'hidden';
					ruleIdInput.name = 'rule_id';
					ruleIdInput.value = ruleId;
					document.getElementById('b2bking_group_rule_pro_editor_form')?.appendChild(ruleIdInput);
				} else {
					// Update existing input value
					existingRuleIdInput.value = ruleId;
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
					if (typeof initGruleIndividualEditor !== 'undefined' && document.getElementById('b2bking_group_rule_pro_editor_main_container')) {
						initGruleIndividualEditor();
					}
				},
				error: function(xhr, status, error) {
					if (document.getElementById('b2bking_group_rule_pro_editor_main_container')) {
						showB2BKingAdminRequestError('Group Rule Pro editor script loading', error || status);
					}
				}
			});
		}

		function initB2BKingDynamicRulesPro(){
			if (!document.getElementById('b2bking_dynamic_rules_pro_main_container')) {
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
					if (document.getElementById('b2bking_dynamic_rules_pro_main_container')) {
						showB2BKingAdminRequestError('Dynamic Rules Pro script loading', error || status);
					}
				}
			});
		}

		function initB2BKingDynamicRuleProEditor(){
			// Always check if container exists
			if (!document.getElementById('b2bking_dynamic_rule_pro_editor_main_container')) {
				return;
			}
			
			// Extract rule ID from URL
			let ruleId = 0;
			const urlParams = new URLSearchParams(window.location.search);
			ruleId = parseInt(urlParams.get('rule_id'), 10) || 0;
			
			// Add rule ID to form if it exists and form doesn't already have it
			if (ruleId && ruleId !== '0') {
				const existingRuleIdInput = document.querySelector('input[name="rule_id"]');
				if (!existingRuleIdInput) {
					// Add hidden input field for rule ID
					const ruleIdInput = document.createElement('input');
					ruleIdInput.type = 'hidden';
					ruleIdInput.name = 'rule_id';
					ruleIdInput.value = ruleId;
					document.getElementById('b2bking_dynamic_rule_pro_editor_form')?.appendChild(ruleIdInput);
				} else {
					// Update existing input value
					existingRuleIdInput.value = ruleId;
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
					if (typeof initRuleIndividualEditor !== 'undefined' && document.getElementById('b2bking_dynamic_rule_pro_editor_main_container')) {
						initRuleIndividualEditor();
					}
				},
				error: function(xhr, status, error) {
					if (document.getElementById('b2bking_dynamic_rule_pro_editor_main_container')) {
						showB2BKingAdminRequestError('Dynamic Rule Pro editor script loading', error || status);
					}
				}
			});
		}

		function initB2BKingEarlyAccess(){
			if (!document.querySelector('.b2bking-early-access-container')) {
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
					if (document.querySelector('.b2bking-early-access-container')) {
						showB2BKingAdminRequestError('Early Access script loading', error || status);
					}
				}
			});
		}

		function initB2BKingGroupRulesProLog(){
			// Always check if container exists
			if (!document.getElementById('b2bking_group_rules_pro_log_main_container')) {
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
				document.querySelectorAll('.b2bking_reports_icon_loader').forEach(function(element) { element.style.display = 'none'; });
				document.querySelectorAll('.ct-charts, #b2bking_reports_first_row, #b2bking_reports_second_row').forEach(function(element) { element.style.opacity = '1'; });
				showB2BKingAdminRequestError('Reports data request', error || b2bking.error);
			};

			if (preload === 'yes'){
				show_reports_preloader();
			}

			const customers = document.getElementById('b2bking_reports_days_select')?.value;
			const firstday = document.querySelector('.b2bking_reports_date_input_from')?.value || '';
			const lastday = document.querySelector('.b2bking_reports_date_input_to')?.value || '';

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

					document.querySelectorAll('.b2bking_reports_gross_sales, .b2bking_total_b2b_sales_today').forEach((element) => { element.innerHTML = gross_sales_wc; });
					document.querySelectorAll('.b2bking_reports_net_sales').forEach((element) => { element.innerHTML = net_total_wc; });
					document.querySelectorAll('.b2bking_reports_number_orders, .b2bking_number_orders_today').forEach((element) => { element.innerHTML = order_number; });
					document.querySelectorAll('.b2bking_reports_items_purchased').forEach((element) => { element.innerHTML = items_purchased; });
					document.querySelectorAll('.b2bking_reports_average_order_value').forEach((element) => { element.innerHTML = average_order_value; });
					document.querySelectorAll('.b2bking_reports_refund_amount').forEach((element) => { element.innerHTML = refund_amount; });
					document.querySelectorAll('.b2bking_reports_coupons_amount').forEach((element) => { element.innerHTML = coupons_amount; });
					document.querySelectorAll('.b2bking_reports_shipping_charges').forEach((element) => { element.innerHTML = shipping_charges; });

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
			const exportTable = document.getElementById('b2bking_admin_reports_export_table');
			if (exportTable) {
				exportTable.style.display = '';
			}

			// clear existing table info 
			const exportTableBody = document.querySelector('#b2bking_admin_reports_export_table tbody');
			if (exportTableBody) {
				exportTableBody.replaceChildren();
			}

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

				if (exportTableBody) {
					exportTableBody.insertAdjacentHTML('beforeend', row);
				}
			});

			// make table into datatables
			const reportFromDate = document.querySelector('.b2bking_reports_date_input_from')?.value || '';
			const reportToDate = document.querySelector('.b2bking_reports_date_input_to')?.value || '';
			const filen = 'report-'+reportFromDate+'-to-'+reportToDate;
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
				document.querySelector('.buttons-csv')?.click();
			}
			if (format === 'pdf'){
				document.querySelector('.buttons-pdf')?.click();
			}

			

			reportstable.destroy();

			// hide table again
			if (exportTable) {
				exportTable.style.display = 'none';
			}

		}

		addNativeDelegatedHandler('click', '.b2bking_reports_link', function(){
		   	const quicklink = this.hreflang;

		   	let firstDay;
		   	let lastDay;

		   	if (quicklink === 'thismonth'){
		   		const date = new Date(), y = date.getFullYear(), m = date.getMonth();
		   		firstDay = new Date(y, m, 1);
		   		lastDay = new Date(y, m + 1, 0);

		   	}

		   	if (quicklink === 'lastmonth'){
		   		const date = new Date(), y = date.getFullYear(), m = date.getMonth()-1;

		   		firstDay = new Date(y, m, 1);
		   		lastDay = new Date(y, m + 1, 0);
		   	}

		   	if (quicklink === 'thisyear'){
		   		const date = new Date(), y = date.getFullYear();
		   		firstDay = new Date(y, 0, 1);
		   		lastDay = new Date(y, 11, 31);

		   	}
		   	if (quicklink === 'lastyear'){
		   		const date = new Date(), y = date.getFullYear()-1;
		   		firstDay = new Date(y, 0, 1);
		   		lastDay = new Date(y, 11, 31);
		   	}

		   	let day = firstDay.getDate();
		   	if (day<10) { day="0"+day;}

		   	let month = firstDay.getMonth()+1;
		   	if (month<10) { month="0"+month;}

		   	const fromDateInput = document.querySelector('.b2bking_reports_date_input_from');
			if (fromDateInput) {
				fromDateInput.value = firstDay.getFullYear()+'-'+month+'-'+day;
			}

		   	day = lastDay.getDate();
		   	if (day<10) { day="0"+day;}

		   	month = lastDay.getMonth()+1;
		   	if (month<10) { month="0"+month;}

		   	const toDateInput = document.querySelector('.b2bking_reports_date_input_to');
			if (toDateInput) {
				toDateInput.value = lastDay.getFullYear()+'-'+month+'-'+day;
			}

		   	reports_set_chart();
		   
		});

		addNativeDelegatedHandler('change', '.b2bking_reports_date_input', function(){
			reports_set_chart();
		});
		addNativeDelegatedHandler('change', '#b2bking_reports_days_select', function(){
			reports_set_chart();
		});

		function show_reports_preloader(){
			document.querySelectorAll('.b2bking_reports_icon_loader').forEach(function(element) { element.style.display = ''; });
			document.querySelectorAll('.ct-charts, #b2bking_reports_first_row, #b2bking_reports_second_row').forEach(function(element) { element.style.opacity = '0.12'; });
			// minimum time between show / hide, otherwise looks wrong
			last_reports_loading_time = Date.now();
		}
		function drawReportsSalesChart(labelsdraw, salestotal, ordernumbers, commissiontotal){

			// hide preloader only if minimum 250 ms for good effect
			if (last_reports_loading_time === 0 || (Date.now()-last_reports_loading_time) > 250 ){

				// First, hide preloader
				document.querySelectorAll('.b2bking_reports_icon_loader').forEach(function(element) { element.style.display = 'none'; });
				document.querySelectorAll('.ct-charts, #b2bking_reports_first_row, #b2bking_reports_second_row').forEach(function(element) { element.style.opacity = '1'; });

				// Second draw chart
				if (document.querySelector('.b2bking_reports_page_wrapper')) {

				    const reportsDaysSelect = document.getElementById('b2bking_reports_days_select');
					const reportsDaysButton = document.getElementById('b2bking_dashboard_blue_button');
					if (reportsDaysSelect && reportsDaysButton && reportsDaysSelect.selectedOptions.length) {
						reportsDaysButton.textContent = reportsDaysSelect.selectedOptions[0].textContent;
					}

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
		    const dashboardDaysSelect = document.getElementById('b2bking_dashboard_days_select');
		    const selectValue = parseInt(dashboardDaysSelect ? dashboardDaysSelect.value : '', 10);
		    let labelsdraw;
		    let seriesdrawb2b;
		    let seriesdrawb2c;
		    const dashboardDaysButton = document.getElementById('b2bking_dashboard_blue_button');
		    if (dashboardDaysSelect && dashboardDaysButton && dashboardDaysSelect.selectedOptions.length) {
		        dashboardDaysButton.textContent = dashboardDaysSelect.selectedOptions[0].textContent;
		    }

		    if (selectValue === 0){
		        document.querySelectorAll('.b2bking_total_b2b_sales_seven_days,.b2bking_total_b2b_sales_thirtyone_days, .b2bking_number_orders_seven, .b2bking_number_orders_thirtyone, .b2bking_number_customers_seven, .b2bking_number_customers_thirtyone, .b2bking_net_earnings_seven, .b2bking_net_earnings_thirtyone').forEach(function(element) { element.style.display = 'none'; });
		        document.querySelectorAll('.b2bking_total_b2b_sales_today, .b2bking_number_orders_today, .b2bking_number_customers_today, .b2bking_net_earnings_today').forEach(function(element) { element.style.display = 'block'; });
		    } else if (selectValue === 1){
		        document.querySelectorAll('.b2bking_total_b2b_sales_today,.b2bking_total_b2b_sales_thirtyone_days, .b2bking_number_orders_today, .b2bking_number_orders_thirtyone, .b2bking_number_customers_today, .b2bking_number_customers_thirtyone, .b2bking_net_earnings_today, .b2bking_net_earnings_thirtyone').forEach(function(element) { element.style.display = 'none'; });
		        document.querySelectorAll('.b2bking_total_b2b_sales_seven_days, .b2bking_number_orders_seven, .b2bking_number_customers_seven, .b2bking_net_earnings_seven').forEach(function(element) { element.style.display = 'block'; });
		    } else if (selectValue === 2){
		        document.querySelectorAll('.b2bking_total_b2b_sales_today,.b2bking_total_b2b_sales_seven_days, .b2bking_number_orders_today, .b2bking_number_orders_seven, .b2bking_number_customers_today, .b2bking_number_customers_seven, .b2bking_net_earnings_today, .b2bking_net_earnings_seven').forEach(function(element) { element.style.display = 'none'; });
		        document.querySelectorAll('.b2bking_total_b2b_sales_thirtyone_days, .b2bking_number_orders_thirtyone, .b2bking_number_customers_thirtyone, .b2bking_net_earnings_thirtyone').forEach(function(element) { element.style.display = 'block'; });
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
			
			const val = this.value;
			const id = this.id || '';
			const fieldnr = id.split('_')[3];

			if (!fieldnr) {
				return;
			}

			const stockFields = document.querySelectorAll('.variable_stock_b2b_' + fieldnr + '_field');
			if (val === 'yes'){
				stockFields.forEach(function(element) {
					element.style.display = 'block';
					element.classList.remove('b2bking_hidden_wrapper');
				});
			} else if (val === 'no'){
				stockFields.forEach(function(element) {
					element.style.display = 'none';
				});
			}

		}

		// separate stock simple
		quantityseparatestocksimple();
		addNativeDelegatedHandler('change', '#_separate_stock_quantities_b2b', quantityseparatestocksimple);
		addNativeDelegatedHandler('click', '.inventory_tab', quantityseparatestocksimple);

		function quantityseparatestocksimple(){
			
			const stockSelect = document.getElementById('_separate_stock_quantities_b2b');
			const val = stockSelect ? stockSelect.value : '';
			if (val === 'yes'){
				document.querySelectorAll('._stock_b2b_field').forEach(function(element) {
					element.style.display = 'block';
				});
			} else if (val === 'no'){
				document.querySelectorAll('._stock_b2b_field').forEach(function(element) {
					element.style.display = 'none';
				});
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
		document.querySelectorAll('body.post-type-b2bking_quote_field .wrap a.page-title-action').forEach(function(target) {
			if (target.nextElementSibling && target.nextElementSibling.classList.contains('b2bking_view_quote_fields_link')) {
				return;
			}
			const link = document.createElement('a');
			link.href = b2bking.quote_fields_link;
			link.className = 'page-title-action b2bking_view_quote_fields_link';
			link.textContent = b2bking.view_quote_fields;
			target.insertAdjacentElement('afterend', link);
		});

		// In admin emails, modify email path for theme folder.
		const isB2BKingEmailSettingsScreen = [
			'woocommerce_b2bking_new_customer_email_enabled',
			'woocommerce_b2bking_your_account_approved_email_enabled',
			'woocommerce_b2bking_new_customer_requires_approval_email_enabled',
			'woocommerce_b2bking_new_message_email_enabled'
		].some(function(id) {
			return document.getElementById(id) !== null;
		});
		const emailTemplateHtml = document.querySelector('.template_html');
		if (isB2BKingEmailSettingsScreen && emailTemplateHtml) {
			emailTemplateHtml.innerHTML = emailTemplateHtml.innerHTML.replace("/woocommerce/", "/");
			emailTemplateHtml.querySelectorAll('p a:nth-child(2), a').forEach(function(link) {
				link.remove();
			});
		}

		/* Special Groups: B2C Users and Guests - Payment and Shipping Methods */
		addNativeDelegatedHandler('click', '.b2bking_b2c_special_group_container_save_settings_button', function(){
			const datavar = {
	            action: 'b2bking_b2c_special_group_save_settings',
	            security: b2bking.security,
	        };

    		document.querySelectorAll('input[type="checkbox"]').forEach(function(checkbox) {
				const name = checkbox.getAttribute('name') || undefined;
				datavar[name] = checkbox.checked ? 1 : 0;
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

			document.querySelectorAll('.b2bking_settings_button').forEach(function(button) {
				button.classList.remove('active');
				button.textContent = 'Save Settings';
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
				showB2BKingAdminRequestError('B2C special-group settings save', error || status);
			});
		})

		// settings have changed, you should save them
		const b2bkingSettingsNativeControls = '.toplevel_page_b2bking #b2bking_admin_wrapper input[type="checkbox"], .toplevel_page_b2bking #b2bking_admin_wrapper input[type="radio"], .toplevel_page_b2bking #b2bking_admin_wrapper input[type="color"], .toplevel_page_b2bking #b2bking_admin_wrapper input[type="text"], .toplevel_page_b2bking #b2bking_admin_wrapper textarea';
		function markB2bkingSettingsAsChanged() {
			const submitButton = document.getElementById('b2bking-admin-submit');
			if (submitButton) {
				submitButton.classList.add('active');
				submitButton.value = b2bking.click_to_save_settings;
			}
			document.querySelectorAll('.b2bking_email_send_test').forEach(function(button) {
				button.disabled = true;
				button.textContent = b2bking.save_settings_first;
			});
		}
		addNativeDelegatedHandler('change', b2bkingSettingsNativeControls, markB2bkingSettingsAsChanged);
		addNativeDelegatedHandler('input', b2bkingSettingsNativeControls, markB2bkingSettingsAsChanged);

		// Keep Select2-backed and other select controls on jQuery change/input notifications.
		jQuery('.toplevel_page_b2bking #b2bking_admin_wrapper select').on('change input', markB2bkingSettingsAsChanged);

		addNativeDelegatedHandler('change', '.b2bking_group_payment_shipping_methods_container_element_method_checkbox', function(){
			document.querySelectorAll('.b2bking_settings_button').forEach(function(button) {
				button.classList.add('active');
				button.textContent = b2bking.click_to_save_settings;
			});
		});

		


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
					const attachPdf = document.getElementById('b2bking_email_offer_attach_pdf')?.checked || false;
					const datavar = {
			            action: 'b2bkingemailoffer',
			            security: b2bking.security,
			            offerid: document.getElementById('post_ID')?.value || '',
			            offerlink: b2bking.offers_endpoint_link,
			            attach_pdf: attachPdf ? '1' : '0'
			        };

					if (attachPdf) {
						// Generate PDF and attach
						const docDefinition = window.b2bkingGenerateOfferPdfDefinition();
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
			
			const postId = document.getElementById('post_ID')?.value || '';
			window.location = b2bking.new_offer_link+'&quote='+postId;

		});
		

		// download offer
		addNativeDelegatedHandler('click', '.b2bking_download_offer_button', function(){
			const docDefinition = window.b2bkingGenerateOfferPdfDefinition();
			pdfMake.createPdf(docDefinition).download(b2bking.offer_file_name + '.pdf');
		});

		function ajax_page_reload(){
			// 1. Replace current page content with loader
			// add overlay and loader
			const adminContent = document.getElementById('wpbody-content');
			const overlayTemplate = document.createElement('template');
			overlayTemplate.innerHTML = '<div id="b2bking_admin_overlay"><img class="b2bking_loader_icon_button" src="' + b2bking.loaderurl + '"></div>';
			adminContent.prepend(overlayTemplate.content.cloneNode(true));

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
					document.getElementById('b2bking_admin_overlay')?.remove();
					showB2BKingAdminRequestError(
						'Admin page content reload',
						(response && response.data) || b2bking.error
					);
					return;
				}

				// response is the HTML content of the page
				const pageTemplate = document.createElement('template');
				pageTemplate.innerHTML = response;
				adminContent.replaceChildren(pageTemplate.content.cloneNode(true));
				jQuery(document).trigger('b2bking_ajax_page_loaded');

				// initialize JS
				initialize_elements();

				initialize_on_b2bking_page_load();
			}).fail(function(xhr, status, error) {
				document.getElementById('b2bking_admin_overlay')?.remove();
				showB2BKingAdminRequestError('Admin page content reload', error || status);
			});
		}
	
		addNativeDelegatedHandler('click', '.b2bking_logged_out_special_group_container_save_settings_button', function(){
			const datavar = {
	            action: 'b2bking_logged_out_special_group_save_settings',
	            security: b2bking.security,
	        };

    		document.querySelectorAll('input[type="checkbox"]').forEach(function(checkbox) {
				const name = checkbox.getAttribute('name') || undefined;
				datavar[name] = checkbox.checked ? 1 : 0;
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

           document.querySelectorAll('.b2bking_settings_button').forEach(function(button) {
               button.classList.remove('active');
               button.textContent = 'Save Settings';
           });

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
		const conversationMessagesContainer = document.getElementById('b2bking_conversation_messages_container');
		if (conversationMessagesContainer) {
			conversationMessagesContainer.scrollTop = conversationMessagesContainer.scrollHeight;
		}

		/* Product Category Visibility */
		// Initialize Select2 for all user search dropdowns (AJAX search)
		const selectedUserLogins = new WeakMap();

		function initializeUserSearchDropdown(selectElement, placeholder) {
			if (selectElement && !selectElement.classList.contains('select2-hidden-accessible')) {
				const $select = jQuery(selectElement);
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
						selectedUserLogins.set(selectElement, data.user_login);
					}
				});
				
				// Clear stored user_login when selection is cleared
				$select.on('select2:clear', function () {
					selectedUserLogins.delete(selectElement);
				});
			}
		}
		
		// Initialize Select2 for all instances of b2bking_all_users_dropdown
		document.querySelectorAll('#b2bking_all_users_dropdown').forEach(function(selectElement) {
			initializeUserSearchDropdown(selectElement);
		});
		initializeUserSearchDropdown(document.getElementById('b2bking_transfer_subaccounts_from'), b2bking.transfer_subaccounts_from_placeholder);
		initializeUserSearchDropdown(document.getElementById('b2bking_transfer_subaccounts_to'), b2bking.transfer_subaccounts_to_placeholder);

		// On clicking the "Add user button in the Product Category User Visibility table"
		addNativeDelegatedHandler('click', '#b2bking_category_add_user', function(){
			// Find the closest dropdown relative to this button
			const categoryUsersContainer = this.closest('.b2bking_category_users_textarea_buttons_container');
			const categoryUsersSelect = categoryUsersContainer ? categoryUsersContainer.querySelector('#b2bking_all_users_dropdown') : null;
						
			// Get username
			let username = "";
			
			// Check if Select2 is initialized (all instances now use Select2)
			if (categoryUsersSelect && categoryUsersSelect.classList.contains('select2-hidden-accessible')) {
				// Use the WeakMap value captured from the Select2 selection event
				username = selectedUserLogins.get(categoryUsersSelect) || '';
				if (!username && categoryUsersSelect) {
					// Fallback: try to get from Select2 data
					const selectedData = jQuery(categoryUsersSelect).select2('data');
					if (selectedData && selectedData.length > 0 && selectedData[0].user_login) {
						username = selectedData[0].user_login;
					}
				}
			} else {
				// Fallback for non-Select2 selects (shouldn't happen now, but keeping for safety)
				if (document.getElementById('b2bking_offer_access_metabox')){
					// we are on offers page - use value
					username = categoryUsersSelect ? categoryUsersSelect.value : '';
				} else {
					// Other pages - use text
					username = categoryUsersSelect && categoryUsersSelect.selectedOptions.length ? categoryUsersSelect.selectedOptions[0].textContent : '';
				}
			}

			if (!username || username === '') {
				return;
			}

			// Get content and check if username already exists
			const categoryUsersTextarea = document.getElementById('b2bking_category_users_textarea');
			let content = categoryUsersTextarea ? categoryUsersTextarea.value : '';
			const usersarray = content.split(',');
			let exists = 0;

			usersarray.forEach(function(val) {
				if (val.trim() === username){
					exists = 1;
				}
			});

			if (exists === 1){
				// Show "Username already in the list" for 3 seconds
				this.textContent = b2bking.username_already_list;
				const addUserButton = this;
				scheduleAdminPageTimeout(function(){
					addUserButton.textContent = b2bking.add_user;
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
				if (categoryUsersTextarea) {
					categoryUsersTextarea.value = content;
				}
				// Clear the select after adding (for all Select2 instances)
				if (categoryUsersSelect && categoryUsersSelect.classList.contains('select2-hidden-accessible')) {
					jQuery(categoryUsersSelect).val(null).trigger('change');
					selectedUserLogins.delete(categoryUsersSelect);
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
			const visibilitySelect = document.getElementById('b2bking_product_visibility_override');
			const selectedValue = visibilitySelect ? visibilitySelect.value : '';
			const categoriesWrapper = document.getElementById('b2bking_metabox_product_categories_wrapper');
			const visibilityOptionsWrapper = document.getElementById('b2bking_product_visibility_override_options_wrapper');
			if(selectedValue === "manual") {
		      	if (categoriesWrapper) {
					categoriesWrapper.style.display = 'none';
				}
		      	if (visibilityOptionsWrapper) {
					visibilityOptionsWrapper.style.display = 'block';
				}
		   	} else if (selectedValue === "default"){
				if (visibilityOptionsWrapper) {
					visibilityOptionsWrapper.style.display = 'none';
				}
				if (categoriesWrapper) {
					categoriesWrapper.style.display = 'block';
				}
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
			const agentsWhoSelect = document.getElementById('b2bking_rule_select_agents_who');
			const multipleAgentsSelector = document.getElementById('b2bking_select_multiple_agents_selector');
			if (!agentsWhoSelect || !multipleAgentsSelector) return;
			multipleAgentsSelector.style.display = agentsWhoSelect.value === 'multiple_options' ? 'block' : 'none';
		}

		// Value Condition Error - show discount everywhere
		addNativeDelegatedHandler('click', '#publish', function(e){
			const ruleWhatSelect = document.getElementById('b2bking_rule_select_what');
			const showEverywhereCheckbox = document.getElementById('b2bking_dynamic_rule_discount_show_everywhere_checkbox_input');
			const selectedWhat = ruleWhatSelect ? ruleWhatSelect.value : '';
			if (selectedWhat !== 'discount_amount' && selectedWhat !== 'discount_percentage') return;
			if (!showEverywhereCheckbox || !showEverywhereCheckbox.checked) return;

			let have_value_conditions = 'no';
			document.querySelectorAll('.b2bking_rule_condition_container').forEach(function(conditionContainer) {
				const valueInput = conditionContainer.querySelector('.b2bking_dynamic_rule_condition_number');
				if (valueInput && valueInput.value !== '') {
					const conditionName = conditionContainer.querySelector('.b2bking_dynamic_rule_condition_name');
					const conditionValue = conditionName ? conditionName.value : '';
					if (['cart_total_value', 'category_product_value', 'product_value'].includes(conditionValue)) {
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
		});

		// initialize multiple products / categories selector as Select2
		$('.b2bking_select_multiple_product_categories_selector_select, .b2bking_select_multiple_users_selector_select').select2({'width':'100%', 'theme':'classic'});
		// show hide multiple products categories selector
		showHideMultipleProductsCategoriesSelector();
		addNativeDelegatedHandler('change', '#b2bking_rule_select_what', showHideMultipleProductsCategoriesSelector);
		// #b2bking_rule_select_applies is initialized with Select2; retain its jQuery change event.
		$('#b2bking_rule_select_applies').on('change', showHideMultipleProductsCategoriesSelector);
		function showHideMultipleProductsCategoriesSelector(){
			const appliesSelect = document.getElementById('b2bking_rule_select_applies');
			const whatSelect = document.getElementById('b2bking_rule_select_what');
			const multipleProductsCategoriesSelector = document.getElementById('b2bking_select_multiple_product_categories_selector');
			const selectedValue = appliesSelect ? appliesSelect.value : '';
			const hiddenwhat = ['replace_prices_quote','set_currency_symbol','payment_method_minmax_order','payment_method_discount','rename_purchase_order'];
			const selectedWhat = whatSelect ? whatSelect.value : '';
			if (!multipleProductsCategoriesSelector) return;
			const shouldShowSelector = (selectedValue === 'multiple_options' || selectedValue === 'excluding_multiple_options') && selectedWhat !== 'tax_exemption_user' && !hiddenwhat.includes(selectedWhat);
			multipleProductsCategoriesSelector.style.display = shouldShowSelector ? 'block' : 'none';
		}

		showHideMultipleUsersSelector();
		// Keep the jQuery change binding for the Select2-enhanced selector.
		$('#b2bking_rule_select_who').change(showHideMultipleUsersSelector);
		function showHideMultipleUsersSelector(){
			const usersWhoSelect = document.getElementById('b2bking_rule_select_who');
			const multipleUsersSelector = document.getElementById('b2bking_select_multiple_users_selector');
			if (!usersWhoSelect || !multipleUsersSelector) return;
			multipleUsersSelector.style.display = usersWhoSelect.value === 'multiple_options' ? 'block' : 'none';
		}

		function setUpConditionsFromHidden(){
			// get all conditions
			const conditionsInput = document.getElementById('b2bking_rule_select_conditions');
			let conditions = conditionsInput ? conditionsInput.value : '';

			if(conditions.trim() !== ''){  
				const conditionsArray = conditions.split('|');
				let i=1;
				// foreach condition, create selectors
				conditionsArray.forEach(function(item){
					const conditionDetails = item.split(';');
					// if condition not empty
					if (conditionDetails[0] !== ''){
						const conditionClass = '.b2bking_condition_identifier_' + i;
						const conditionName = document.querySelector('.b2bking_dynamic_rule_condition_name' + conditionClass);
					const conditionOperator = document.querySelector('.b2bking_dynamic_rule_condition_operator' + conditionClass);
					const conditionNumber = document.querySelector('.b2bking_dynamic_rule_condition_number' + conditionClass);
					if (conditionName) conditionName.value = conditionDetails[0];
					if (conditionOperator) conditionOperator.value = conditionDetails[1];
					if (conditionNumber) conditionNumber.value = conditionDetails[2];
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
				const addButton = document.querySelector('.b2bking_dynamic_rule_condition_add_button');
				const identifierClass = addButton ? Array.from(addButton.classList).find(function(item) {
					return item.includes('identifier');
				}) : null;
				if (!identifierClass) return;
				const itemArray = identifierClass.split("_");
				currentNumber = parseInt(itemArray[3], 10);
				// set next number
				nextNumber = (currentNumber+1);
			} else {
				// If condition was added at page load automatically
				currentNumber = buttonNumber;
				nextNumber = currentNumber+1;
			}

			const currentClass = 'b2bking_condition_identifier_' + currentNumber;
			const currentAddButton = document.querySelector('.b2bking_dynamic_rule_condition_add_button.' + currentClass);
			const currentContainer = document.getElementById('b2bking_condition_number_' + currentNumber);
			if (!currentAddButton || !currentContainer) return;

			// add delete button same condition
			const deleteButton = document.createElement('button');
			deleteButton.type = 'button';
			deleteButton.className = 'b2bking_dynamic_rule_condition_delete_button ' + currentClass;
			deleteButton.textContent = b2bking.delete;
			currentAddButton.after(deleteButton);

			// add next condition
			const nextClass = 'b2bking_condition_identifier_' + nextNumber;
			const nextContainer = document.createElement('div');
			nextContainer.id = 'b2bking_condition_number_' + nextNumber;
			nextContainer.className = 'b2bking_rule_condition_container';

			const conditionName = document.createElement('select');
			conditionName.className = 'b2bking_dynamic_rule_condition_name ' + nextClass;
			[
				['cart_total_quantity', b2bking.cart_total_quantity],
				['selected_products_total_quantity', b2bking.applicable_products_total_quantity],
				['cart_total_value', b2bking.cart_total_value],
				['category_product_quantity', b2bking.category_product_quantity],
				['category_product_value', b2bking.category_product_value],
				['product_quantity', b2bking.product_quantity],
				['product_value', b2bking.product_value]
			].forEach(function(item, index) {
				const option = document.createElement('option');
				option.value = item[0];
				option.textContent = item[1];
				option.selected = index === 0;
				conditionName.append(option);
			});
			nextContainer.append(conditionName);

			const conditionOperator = document.createElement('select');
			conditionOperator.className = 'b2bking_dynamic_rule_condition_operator ' + nextClass;
			[['greater', b2bking.greater], ['equal', b2bking.equal], ['smaller', b2bking.smaller]].forEach(function(item) {
				const option = document.createElement('option');
				option.value = item[0];
				option.textContent = item[1];
				conditionOperator.append(option);
			});
			nextContainer.append(conditionOperator);

			const conditionValue = document.createElement('input');
			conditionValue.type = 'number';
			conditionValue.step = '0.00001';
			conditionValue.className = 'b2bking_dynamic_rule_condition_number ' + nextClass;
			conditionValue.placeholder = b2bking.enter_quantity_value;
			nextContainer.append(conditionValue);

			const nextAddButton = document.createElement('button');
			nextAddButton.type = 'button';
			nextAddButton.className = 'b2bking_dynamic_rule_condition_add_button ' + nextClass;
			nextAddButton.textContent = b2bking.add_condition;
			nextContainer.append(nextAddButton);

			currentContainer.after(nextContainer);

			// remove self
			currentAddButton.remove();

			// update available options
			updateDynamicRulesOptionsConditions();
		}

		// On clicking "delete condition" in Dynamic rule
		addNativeDelegatedHandler('click', '.b2bking_dynamic_rule_condition_delete_button', function () {
			const identifierClass = Array.from(this.classList).find(function(item) {
				return item.includes('identifier');
			});
			if (!identifierClass) return;
			const itemArray = identifierClass.split("_");
			const currentNumber = parseInt(itemArray[3], 10);
			const conditionContainer = document.getElementById('b2bking_condition_number_' + currentNumber);
			if (conditionContainer) conditionContainer.remove();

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
			const selectedWhat = document.getElementById('b2bking_rule_select_what')?.value;
			const oneTimeOption = document.getElementById('b2bking_one_time');
			const taxOptgroup = document.getElementById('b2bking_tax_options_optgroup');
			const cartOptgroup = document.getElementById('b2bking_cart_total_optgroup');

			// Check if it's a tax rule.
			if (selectedWhat === 'add_tax_percentage' || selectedWhat === 'add_tax_amount') {
				if (!oneTimeOption && !taxOptgroup && cartOptgroup) {
					const taxOptgroupElement = document.createElement('optgroup');
					taxOptgroupElement.id = 'b2bking_tax_options_optgroup';
					taxOptgroupElement.label = 'Tax Options';

					const oneTimeOptionElement = document.createElement('option');
					oneTimeOptionElement.id = 'b2bking_one_time';
					oneTimeOptionElement.value = 'one_time';
					oneTimeOptionElement.textContent = 'One Time Fee / Tax';

					taxOptgroupElement.appendChild(oneTimeOptionElement);
					cartOptgroup.insertAdjacentElement('afterend', taxOptgroupElement);
				}
			} else if (taxOptgroup) {
				taxOptgroup.remove();
			}
		}

		function updateAllProductsExceptVisibility() {
			const selectedWhat = document.getElementById('b2bking_rule_select_what')?.value;
			const appliesSelect = document.getElementById('b2bking_rule_select_applies');
			const allProductsExceptOption = document.getElementById('b2bking_excluding_multiple_options');
			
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
				// If currently selected option is 'all products except', switch to cart_total.
				if (appliesSelect && appliesSelect.value === 'excluding_multiple_options') {
					appliesSelect.value = 'cart_total';
					// Keep the jQuery change event for Select2 and existing integrations.
					jQuery(appliesSelect).trigger('change');
				}

				if (allProductsExceptOption) {
					allProductsExceptOption.hidden = true;
					allProductsExceptOption.classList.add('b2bking-hide-except-option');
				}
			} else if (allProductsExceptOption) {
				allProductsExceptOption.hidden = false;
				allProductsExceptOption.classList.remove('b2bking-hide-except-option');
			}
		}

		// Add Select2 event handler to filter out the "All products except..." option
		$('#b2bking_rule_select_applies').on('select2:open', function() {
			const whatSelect = document.getElementById('b2bking_rule_select_what');
			const selectedWhat = whatSelect ? whatSelect.value : '';
			const hideForRuleTypes = [
				'minimum_order', 'maximum_order', 'free_shipping', 
				'required_multiple', 'tax_exemption'
			];
			
			if (hideForRuleTypes.indexOf(selectedWhat) !== -1) {
				// Hide the Select2 option after a short delay to ensure it's rendered
				scheduleAdminPageTimeout(function() {
						document.querySelectorAll('.select2-results__option[data-select2-id*="excluding_multiple_options"]').forEach(function(option) {
						option.style.display = 'none';
					});
				}, 10);
			}
		});

		function updateDynamicRulesOptionsConditions(){
			const setDynamicRuleDisplay = function(selector, display){
				document.querySelectorAll(selector).forEach(function(element){
					element.style.display = display;
				});
			};
			const setDynamicRuleText = function(id, value){
				const element = document.getElementById(id);
				if (element){
					element.textContent = value;
				}
			};
			const getDynamicRuleValue = function(id){
				const element = document.getElementById(id);
				return element ? element.value : undefined;
			};
			const isDynamicRuleElementVisible = function(element){
				return Boolean(element && element.getClientRects().length && window.getComputedStyle(element).visibility !== 'hidden');
			};

			setDynamicRuleDisplay('#b2bking_rule_select_applies_replaced_container, #b2bking_rule_select_who_replaced_container', 'none');
			// Hide all condition options
			setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option', 'none');
			// Hide quantity/value
			setDynamicRuleDisplay('#b2bking_container_quantity_value', 'none');
			// Hide currency
			setDynamicRuleDisplay('#b2bking_container_currency', 'none');
			// Hide payment methods
			setDynamicRuleDisplay('#b2bking_container_shippingmethods, #b2bking_container_paymentmethods, #b2bking_container_paymentmethods_minmax, #b2bking_container_paymentmethods_percentamount', 'none');
			// Hide countries and requires
			setDynamicRuleDisplay('#b2bking_container_countries, #b2bking_container_requires, #b2bking_container_showtax', 'none');
			// Hide tax name
			setDynamicRuleDisplay('#b2bking_container_taxname, #b2bking_container_tax_taxable, #b2bking_container_tax_shipping, #b2bking_container_tax_shipping_rate, #b2bking_container_tiered_price, #b2bking_container_info_table, #b2bking_container_rulepriority', 'none');
			// Hide discount checkbox
			setDynamicRuleDisplay('.b2bking_dynamic_rule_minimum_all_checkbox_container, .b2bking_dynamic_rule_discount_show_everywhere_checkbox_container, .b2bking_dynamic_rule_quotes_checkbox_container, .b2bking_discount_options_information_box, .b2bking_minimum_options_information_box', 'none');
			setDynamicRuleDisplay('#b2bking_container_discountname', 'none');
			setDynamicRuleDisplay('.b2bking_rule_label_discount, .b2bking_rule_label_minimum, .b2bking_rule_label_quotes', 'none');

			// conditions box text
			setDynamicRuleText('b2bking_rule_conditions_information_box_text', b2bking.conditions_apply_cumulatively);

			// Show all options
			setDynamicRuleDisplay('#b2bking_container_howmuch', 'inline-block');
			setDynamicRuleDisplay('#b2bking_container_applies', 'inline-block');
			// Show conditions + conditions info box
			setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'inline-block');
			setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'flex');

			const selectedWhat = getDynamicRuleValue('b2bking_rule_select_what');
			const selectedWho = getDynamicRuleValue('b2bking_rule_select_who');
			const selectedApplies = getDynamicRuleValue('b2bking_rule_select_applies');
			// Select Discount Amount or Percentage
			if (selectedWhat === 'discount_amount' || selectedWhat === 'discount_percentage'){
				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]', 'block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
				// if select Category also have: category_product_quantity and category_product_value
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]', 'block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value  
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]', 'block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'excluding_multiple_options' || selectedApplies === 'replace_ids'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option', 'block');
					// conditions box text
					setDynamicRuleText('b2bking_rule_conditions_information_box_text', b2bking.conditions_multiselect);
				}
				// Show discount everywhere checkbox
				setDynamicRuleDisplay('.b2bking_dynamic_rule_discount_show_everywhere_checkbox_container, .b2bking_discount_options_information_box', 'flex');
				setDynamicRuleDisplay('.b2bking_rule_label_discount', 'block');
				setDynamicRuleDisplay('#b2bking_container_discountname', 'inline-block');

				setDynamicRuleDisplay('#b2bking_container_rulepriority', 'block');

			} else if (selectedWhat === 'fixed_price'){
				if (selectedApplies === 'cart_total'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]', 'block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity]', 'block');
				} else if (selectedApplies.startsWith("product")){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=product_quantity]', 'block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_quantity]', 'block');
					setDynamicRuleText('b2bking_rule_conditions_information_box_text', b2bking.conditions_multiselect);
				}

				setDynamicRuleDisplay('#b2bking_container_rulepriority', 'block');

			} else if (selectedWhat === 'free_shipping'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]', 'block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
				// if select Category also have: category_product_quantity and category_product_value
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]', 'block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value 
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]', 'block'); 
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option', 'block');
					setDynamicRuleText('b2bking_rule_conditions_information_box_text', b2bking.conditions_multiselect);
				}
			} else if (selectedWhat === 'tiered_price'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				setDynamicRuleDisplay('#b2bking_container_tiered_price', 'block');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');


			} else if (selectedWhat === 'info_table'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				setDynamicRuleDisplay('#b2bking_container_info_table', 'block');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');


			} else if (selectedWhat === 'hidden_price'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');

			} else if (selectedWhat === 'quotes_products'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');

				setDynamicRuleDisplay('.b2bking_dynamic_rule_quotes_checkbox_container, .b2bking_quotes_options_information_box', 'flex');
				setDynamicRuleDisplay('.b2bking_rule_label_quotes', 'block');

			} else if (selectedWhat === 'unpurchasable'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');

			} else if (selectedWhat === 'required_multiple'){

				// Show discount everywhere checkbox
				setDynamicRuleDisplay('.b2bking_dynamic_rule_minimum_all_checkbox_container, .b2bking_minimum_options_information_box', 'flex');
				setDynamicRuleDisplay('.b2bking_rule_label_minimum', 'block');

				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]', 'block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
				// if select Category also have: category_product_quantity and category_product_value
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]', 'block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value  
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]', 'block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option', 'block');
					setDynamicRuleText('b2bking_rule_conditions_information_box_text', b2bking.conditions_multiselect);
				}

				setDynamicRuleDisplay('#b2bking_container_rulepriority', 'block');


			} else if (selectedWhat === 'minimum_order' || selectedWhat === 'maximum_order' ) {
				// show Quantity/value
				setDynamicRuleDisplay('#b2bking_container_quantity_value', 'inline-block');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');

				// Show discount everywhere checkbox
				setDynamicRuleDisplay('.b2bking_dynamic_rule_minimum_all_checkbox_container, .b2bking_minimum_options_information_box', 'flex');
				setDynamicRuleDisplay('.b2bking_rule_label_minimum', 'block');

				setDynamicRuleDisplay('#b2bking_container_rulepriority', 'block');

			} else if (selectedWhat === 'tax_exemption' ) {
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				// show countries and requires
				setDynamicRuleDisplay('#b2bking_container_countries, #b2bking_container_requires', 'inline-block');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');
			} else if (selectedWhat === 'tax_exemption_user' ) {
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				// Applies does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_applies', 'none');
				// show countries and requires
				setDynamicRuleDisplay('#b2bking_container_countries, #b2bking_container_requires, #b2bking_container_showtax', 'inline-block');
				if (getDynamicRuleValue('b2bking_rule_select_showtax') === 'display_only'){
					setDynamicRuleDisplay('#b2bking_container_tax_shipping', 'inline-block');
					if (getDynamicRuleValue('b2bking_rule_select_tax_shipping') === 'yes'){
						setDynamicRuleDisplay('#b2bking_container_tax_shipping_rate', 'inline-block');
					}
				}
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');
			} else if (selectedWhat === 'add_tax_amount' || selectedWhat === 'add_tax_percentage' ) {
				// show one time
				setDynamicRuleDisplay('#b2bking_one_time', 'inline-block');
				// show tax name
				setDynamicRuleDisplay('#b2bking_container_taxname', 'inline-block');
				setDynamicRuleDisplay('#b2bking_container_tax_taxable', 'inline-block');

				if (selectedApplies === 'one_time' && selectedWhat === 'add_tax_percentage'){
					setDynamicRuleDisplay('#b2bking_container_tax_shipping', 'inline-block');
				}
				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total' || selectedApplies === 'one_time'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value]', 'block');
				} else if (selectedApplies.startsWith("category") || selectedApplies.startsWith("tag")){
				// if select Category also have: category_product_quantity and category_product_value
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]', 'block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value  
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]', 'block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option', 'block');
					setDynamicRuleText('b2bking_rule_conditions_information_box_text', b2bking.conditions_multiselect);
				}

				setDynamicRuleDisplay('#b2bking_container_rulepriority', 'block');

			} else if (selectedWhat === 'replace_prices_quote'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch, #b2bking_container_applies', 'none');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');
			} else if (selectedWhat === 'rename_purchase_order'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch, #b2bking_container_applies', 'none');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');
				setDynamicRuleDisplay('#b2bking_container_taxname', 'inline-block');

				setDynamicRuleDisplay('#b2bking_container_paymentmethods', 'inline-block');

			} else if (selectedWhat === 'set_currency_symbol'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch, #b2bking_container_applies', 'none');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');
				setDynamicRuleDisplay('#b2bking_container_currency', 'inline-block');
			} else if (selectedWhat === 'payment_method_minmax_order'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_applies', 'none');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');
				setDynamicRuleDisplay('#b2bking_container_paymentmethods, #b2bking_container_paymentmethods_minmax', 'inline-block');
			} else if (selectedWhat === 'payment_method_restriction'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');
				setDynamicRuleDisplay('#b2bking_container_paymentmethods', 'inline-block');

			} else if (selectedWhat === 'shipping_method_restriction'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_howmuch', 'none');
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');
				setDynamicRuleDisplay('#b2bking_container_shippingmethods', 'inline-block');

			} else if (selectedWhat === 'payment_method_discount'){
				// How much does not apply - hide
				setDynamicRuleDisplay('#b2bking_container_applies', 'none');
				// hide Conditions input and available conditions text
				setDynamicRuleDisplay('#b2bking_rule_select_conditions_container', 'none');
				setDynamicRuleDisplay('.b2bking_rule_conditions_information_box', 'none');
				setDynamicRuleDisplay('#b2bking_container_paymentmethods, #b2bking_container_paymentmethods_percentamount', 'inline-block');
			}  else if (selectedWhat === 'bogo_discount'){
				setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=cart_total_value], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_value]', 'block');
				setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_value]', 'block');
				setDynamicRuleDisplay('#b2bking_container_rulepriority', 'block');
			} else if (selectedWhat === 'raise_price'){
				setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=cart_total_quantity], .b2bking_dynamic_rule_condition_name option[value=category_product_quantity], .b2bking_dynamic_rule_condition_name option[value=product_quantity]', 'block');

				setDynamicRuleDisplay('#b2bking_container_rulepriority', 'block');
			}

			if (selectedApplies === 'replace_ids' && selectedWhat !== 'tax_exemption_user'){
				setDynamicRuleDisplay('#b2bking_rule_select_applies_replaced_container', 'block');
			}

			if (selectedWho === 'replace_ids'){
				setDynamicRuleDisplay('#b2bking_rule_select_who_replaced_container', 'block');
			}

			// This complete-scope condition is valid for every rule type that supports conditions.
			if (isDynamicRuleElementVisible(document.getElementById('b2bking_rule_select_conditions_container'))){
				setDynamicRuleDisplay('.b2bking_dynamic_rule_condition_name option[value=selected_products_total_quantity]', 'block');
			}

			// Check all conditions. If selected condition what is display none, change to Cart Total Quantity (available for all)
			document.querySelectorAll('.b2bking_dynamic_rule_condition_name').forEach(function(select){
				const selected = select.value;
				const selectedOption = Array.from(select.options).find(function(option){
					return option.value === selected;
				});
				if (selectedOption && selectedOption.style.display === 'none'){
					select.value = 'cart_total_quantity';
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
			// Clear conditions field
			const conditionsField = document.getElementById('b2bking_rule_select_conditions');
			if (conditionsField) {
				conditionsField.value = '';
			}
			// For each condition, if not empty, add to field
			let conditions = '';

			document.querySelectorAll('.b2bking_dynamic_rule_condition_name').forEach(function(nameField) {
				const identifierClass = Array.from(nameField.classList).find(function(className) {
					return className.indexOf('b2bking_condition_identifier_') === 0;
				});
				if (!identifierClass) {
					return;
				}

				const numberField = Array.from(document.querySelectorAll('.b2bking_dynamic_rule_condition_number')).find(function(field) {
					return field.classList.contains(identifierClass);
				});
				if (!numberField || numberField.value.trim() === '') {
					return;
				}

				const operatorField = Array.from(document.querySelectorAll('.b2bking_dynamic_rule_condition_operator')).find(function(field) {
					return field.classList.contains(identifierClass);
				});
				conditions += nameField.value + ';';
				conditions += (operatorField ? operatorField.value : '') + ';';
				conditions += numberField.value + '|';
			});
			// remove last character
			conditions = conditions.substring(0, conditions.length - 1);
			if (conditionsField) {
				conditionsField.value = conditions;
			}
		}

		/* Offers */

		if (b2bking.current_post_type === 'b2bking_offer' || document.getElementById('b2bking_offer_access_metabox')){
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
			
			// Clone the first row but remove the modern product selector
			const sourceRow = document.getElementById('b2bking_offer_number_1');
			const clonedRow = sourceRow ? sourceRow.cloneNode(true) : null;
			if (!clonedRow){
				return;
			}
			offerItemsCounter++;
			clonedRow.id = 'b2bking_offer_number_' + nextItem;
			
			// Remove the modern product selector from the cloned row
			clonedRow.querySelectorAll('.b2bking_offer_product_selector_modern').forEach(function(selector){ selector.remove(); });
			clonedRow.querySelectorAll('.b2bking_offer_product_selector_container').forEach(function(container){ container.remove(); });
			
			// Insert the cloned row
			const offerSpacer = document.getElementById('b2bking_addbefore_offer_spacer');
			if (offerSpacer && offerSpacer.parentNode){
				offerSpacer.parentNode.insertBefore(clonedRow, offerSpacer);
			}
			
			// Clear values from clone
			clonedRow.querySelectorAll('.b2bking_offer_text_input').forEach(function(input){ input.value = ''; });
			$('#b2bking_offer_number_'+nextItem+' .b2bking_offer_product_selector').val('').trigger('change');
			
			if (parseInt(b2bking.offers_disable_ajax) === 0){
				// Add a fresh, empty modern product selector
				const textInput = clonedRow.querySelector('.b2bking_offer_item_name');
				if (textInput){
					textInput.insertAdjacentHTML('afterend', '<div class="b2bking_offer_product_selector_container"><select class="b2bking_offer_product_selector_modern" multiple="multiple" style="width: 100%;display:none"></select></div>');
				}
				
				// Add toggle button for new row
				const container = clonedRow.querySelector('.b2bking_offer_product_selector_container');
				const inputContainer = container ? container.closest('.b2bking_offer_input_container') : null;
				if (inputContainer){
					const toggleButton = document.createElement('button');
					toggleButton.type = 'button';
					toggleButton.className = 'b2bking-toggle-input';
					toggleButton.title = b2bking.switch_to_text;
					toggleButton.style.cssText = 'position: absolute; left: 210px; top: 9px; transform: translateY(-50%); background: none; border: none; color: #666; font-size: 12px; cursor: pointer; z-index: 10; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;';
					toggleButton.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M18 10L21 7M21 7L18 4M21 7H7M6 14L3 17M3 17L6 20M3 17H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></g></svg>';
					inputContainer.appendChild(toggleButton);
					
					// Toggle functionality for new row
					let isTextMode = false;
					toggleButton.addEventListener('click', function(e) {
						e.preventDefault();
						e.stopPropagation();
						const modernSelector = container.querySelector('.b2bking_offer_product_selector_modern');
						const select2Containers = container.querySelectorAll('.select2-container');
						if (isTextMode) {
							// Switch to dropdown mode
							if (textInput){ textInput.style.display = 'none'; }
							if (modernSelector){ modernSelector.style.display = ''; }
							select2Containers.forEach(function(select2Container){ select2Container.style.display = ''; });
							isTextMode = false;
						} else {
							// Switch to text mode
							if (modernSelector){ modernSelector.style.display = 'none'; }
							select2Containers.forEach(function(select2Container){ select2Container.style.display = 'none'; });
							if (textInput){ textInput.style.display = ''; }
							isTextMode = true;
						}
					});
				}
			}

			const subtotal = clonedRow.querySelector('.b2bking_item_subtotal');
			if (subtotal){
				subtotal.textContent = b2bking.currency_symbol + '0';
			}
			// add delete button to new item
			const addItemButton = clonedRow.querySelector('.b2bking_offer_add_item_button');
			if (addItemButton && addItemButton.parentNode){
				const deleteButton = document.createElement('button');
				deleteButton.type = 'button';
				deleteButton.className = 'secondary-button button b2bking_offer_delete_item_button';
				deleteButton.textContent = b2bking.delete;
				addItemButton.parentNode.insertBefore(deleteButton, addItemButton.nextSibling);
			}
			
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
				const selectedOption = this.selectedOptions && this.selectedOptions[0];
				const price = selectedOption ? selectedOption.dataset.price : undefined;
				if (price !== '' && price !== undefined){
					const row = this.parentElement && this.parentElement.parentElement;
					if (row){
						const priceInput = row.querySelector('.b2bking_offer_item_price');
						const quantityInput = row.querySelector('.b2bking_offer_item_quantity');
						if (priceInput){ priceInput.value = price; }
						if (quantityInput){ quantityInput.value = 1; } // set qty to 1 by default
					}
					offerCalculateTotals();
				}
			});



		// On click "delete"
		addNativeDelegatedHandler('click', '.b2bking_offer_delete_item_button', function(){
			const row = this.parentElement && this.parentElement.parentElement;
			if (row){
				jQuery(row).remove(); // Preserve Select2 cleanup for row descendants.
			}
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
			document.querySelectorAll('.b2bking_offer_item_quantity').forEach(function(quantityInput){
				const quantity = quantityInput.value;
				const row = quantityInput.parentElement && quantityInput.parentElement.parentElement;
				const priceInput = row ? row.querySelector('.b2bking_offer_item_price') : null;
				const price = priceInput ? priceInput.value : undefined;
				if (quantity !== undefined && price !== undefined){
					// set subtotal
					total += price * quantity;
					const subtotal = row.querySelector('.b2bking_item_subtotal');
					if (subtotal){
						subtotal.textContent = currency_symbol_used + Number((price * quantity).toFixed(4));
					}
				}
			});

			// finished, add up subtotals to get total
			const totalElement = document.getElementById('b2bking_offer_total_text_number');
			if (totalElement){
				totalElement.textContent = currency_symbol_used + Number(total.toFixed(4));
			}
		}

		function offerSetHiddenField(){
			let field = '';
			// clear textarea
			const textarea = document.getElementById('b2bking_admin_offer_textarea');
			if (textarea){
				textarea.value = '';
			}
			// go through all items and list them IF they have PRICE AND QUANTITY
			document.querySelectorAll('.b2bking_offer_item_quantity').forEach(function(quantityInput){
				const quantity = quantityInput.value;
				const row = quantityInput.parentElement && quantityInput.parentElement.parentElement;
				const priceInput = row ? row.querySelector('.b2bking_offer_item_price') : null;
				const price = priceInput ? priceInput.value : undefined;
				if (quantity !== undefined && price !== undefined && quantity !== null && price !== null && quantity !== '' && price !== ''){
					// Add it to string
					const nameInput = row.querySelector('.b2bking_offer_item_name');
					let name = nameInput ? nameInput.value : undefined;
					if (name === undefined || name === ''){
						name = '(no title)';
					}
					field += name + ';' + quantity + ';' + price + '|';
				}
			});

			// at the end, remove last character
			field = field.substring(0, field.length - 1);
			if (textarea){
				textarea.value = field;
			}
		}

		function offerRetrieveHiddenField(){
			// get field;
			const fieldElement = document.getElementById('b2bking_admin_offer_textarea');
			const field = fieldElement ? fieldElement.value : '';
			const itemsArray = field.split('|');
			// foreach condition, add condition, add new item
			itemsArray.forEach(function(item){
				const itemDetails = item.split(';');
				if (itemDetails[0] !== undefined && itemDetails[0] !== ''){
					const offerRow = document.getElementById('b2bking_offer_number_' + offerItemsCounter);
					if (offerRow){
						const nameInput = offerRow.querySelector('.b2bking_offer_item_name');
						const quantityInput = offerRow.querySelector('.b2bking_offer_item_quantity');
						const priceInput = offerRow.querySelector('.b2bking_offer_item_price');
						if (nameInput){ nameInput.value = itemDetails[0]; }
						if (quantityInput){ quantityInput.value = itemDetails[1]; }
						if (priceInput){ priceInput.value = itemDetails[2]; }
					}

					// Keep the jQuery custom event: external integrations may listen for it.
					jQuery('#b2bking_offer_number_' + offerItemsCounter + ' .b2bking_offer_product_selector').trigger('b2bking_offer_item_initiated');
					addNewOfferItem();
				}
			});
			// at the end, remove the last Item added
			if (offerItemsCounter > 1){
				const lastOfferRow = document.getElementById('b2bking_offer_number_' + offerItemsCounter);
				if (lastOfferRow){
					jQuery(lastOfferRow).remove(); // Preserve jQuery cleanup for Select2 data and handlers.
				}
			}
		}
		/* USER SHIPPING AND PAYMENT METHODS PANEL */

		// On load, update 
		updateUserShippingPayment();
		// On change, update
		addNativeDelegatedHandler('change', '.b2bking_user_shipping_payment_methods_container_content_override_select', updateUserShippingPayment);

		function updateUserShippingPayment(){
			const select = document.querySelector('.b2bking_user_shipping_payment_methods_container_content_override_select');
			const selectedValue = select ? select.value : '';
			const containers = document.querySelectorAll('.b2bking_user_payment_shipping_methods_container');
			if (selectedValue === 'default'){
				// hide shipping and payment methods
				containers.forEach(function(container) {
					container.style.display = 'none';
				});
			} else if (selectedValue === 'manual'){
				// show shipping and payment methods
				containers.forEach(function(container) {
					container.style.display = 'flex';
				});
			}
		}

		/* REGISTRATION FIELD */

		// On load, show hide user choices 
		showHideUserChoices();

		addNativeDelegatedHandler('change', '.b2bking_custom_field_settings_metabox_bottom_field_type_select', showHideUserChoices);

		function showHideUserChoices(){
			const select = document.querySelector('.b2bking_custom_field_settings_metabox_bottom_field_type_select');
			const selectedValue = select ? select.value : '';
			const display = selectedValue === 'select' || selectedValue === 'checkbox' || selectedValue === 'radio' ? 'block' : 'none';
			document.querySelectorAll('.b2bking_custom_field_settings_metabox_bottom_user_choices').forEach(function(container) {
				container.style.display = display;
			});
		}

		/* USER REGISTRATION DATA - APPROVE REJECT */
		addNativeDelegatedHandler('click', '.b2bking_user_registration_user_data_container_element_approval_button_approve', function(){

			const groupSelect = document.querySelector('.b2bking_user_registration_user_data_container_element_select_group');

			if (!groupSelect || groupSelect.value === ''){

				if (groupSelect) groupSelect.reportValidity();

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
			            chosen_group: document.querySelector('.b2bking_user_registration_user_data_container_element_select_group')?.value || '',
			            credit: document.getElementById('b2bking_approval_credit_user')?.value || '',
			            salesagent: document.getElementById('salesking_assign_sales_agent')?.value || '',
			            user: document.getElementById('b2bking_user_registration_data_id')?.value || '',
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
  		            user: document.getElementById('b2bking_user_registration_data_id')?.value || '',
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
			            user: document.getElementById('b2bking_user_registration_data_id')?.value || '',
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
			const attachment = this.value;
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
			const select = document.getElementById('b2bking_custom_field_billing_connection_metabox_select');
			const billingConnectionSelected = select ? select.value : '';
			document.querySelectorAll('.b2bking_add_to_billing_container').forEach(function(container) {
				container.style.display = billingConnectionSelected === 'none' || billingConnectionSelected === 'billing_vat' ? '' : 'none';
			});

			// Show VAT container only if selected billing connection is VAT
			document.querySelectorAll('.b2bking_VAT_container').forEach(function(container) {
				container.style.display = billingConnectionSelected === 'billing_vat' ? 'flex' : 'none';
			});

			document.querySelectorAll('.b2bking_custom_mapping_container').forEach(function(container) {
				container.style.display = billingConnectionSelected === 'custom_mapping' ? 'flex' : 'none';
			});
		}

		// show hide Registration Role Automatic Approval - show only if automatic approval is selected
		showHideAutomaticApprovalGroup();
		addNativeDelegatedHandler('change', '.b2bking_custom_role_settings_metabox_container_element_select', showHideAutomaticApprovalGroup);
		function showHideAutomaticApprovalGroup(){
			const select = document.querySelector('.b2bking_custom_role_settings_metabox_container_element_select');
			const display = select && select.value === 'automatic' ? 'block' : 'none';
			document.querySelectorAll('.b2bking_automatic_approval_customer_group_container').forEach(function(container) {
				container.style.display = display;
			});
		}

		// show hide multiple roles selector
		showHideMultipleRolesSelector();
		addNativeDelegatedHandler('change', '.b2bking_custom_field_settings_metabox_top_column_registration_role_select', showHideMultipleRolesSelector);
		function showHideMultipleRolesSelector(){
			const select = document.querySelector('.b2bking_custom_field_settings_metabox_top_column_registration_role_select');
			const container = document.getElementById('b2bking_select_multiple_roles_selector');
			if (container) {
				container.style.display = select && select.value === 'multipleroles' ? 'block' : 'none';
			}
		}

		// Tools
		addNativeDelegatedHandler('click', '.b2bking_price_import_batch_button', function() {
			const method = this.dataset.method;
			const page = this.closest('.b2bking_price_import_page');
			if (!page) return;

			const flows = Array.from(page.querySelectorAll('.b2bking_price_import_flow'));
			const flow = flows.find(function(item) {
				return item.dataset.method === method;
			});

			flows.forEach(function(item) {
				item.hidden = item.dataset.method !== method;
			});

			const firstButton = flow ? flow.querySelector('button') : null;
			if (firstButton) firstButton.focus({preventScroll: true});
			if (flow) flow.scrollIntoView({block: 'nearest'});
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
		  	            chosen_group: document.getElementById('b2bking_customergroup')?.value || '',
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
  	    	            chosen_option: document.getElementById('b2bking_categorybulk')?.value || '',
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
		  	            option_first: document.getElementById('b2bking_set_user_subaccounts_first')?.value || '',
		  	            option_second: document.getElementById('b2bking_set_user_subaccounts_second')?.value || '',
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
		  	            option_first: document.getElementById('b2bking_set_subaccounts_regular_input')?.value || '',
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
		  	            option_first: document.getElementById('b2bking_transfer_subaccounts_from')?.value || '',
		  	            option_second: document.getElementById('b2bking_transfer_subaccounts_to')?.value || '',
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
			  		const fields = document.getElementById('b2bking_admin_user_fields_string')?.value || '';
		    		const fieldsArray = fields.split(',');

					const datavar = {
			            action: 'b2bkingupdateuserdata',
			            security: b2bking.security,
			            userid: document.getElementById('b2bking_admin_user_id')?.value || '',
			            field_strings: fields,
			            group: document.getElementById('b2bking_customergroup')?.value || ''
			        };

			        fieldsArray.forEach(myFunction);

			        function myFunction(item, index) {
			        	if (item.length !== 0) {
			        		const key = 'field_' + item;
			        		const checkboxInputs = document.querySelectorAll('input[name="b2bking_custom_field_' + item + '[]"]');
			        		if (checkboxInputs.length !== 0) {
			        			const values = {};
			        			checkboxInputs.forEach(function(input) {
			        				values[input.dataset.optionIndex] = input.value;
			        			});
			        			datavar[key] = values;
			        			return;
			        		}

			        		let value;
			        		const input = document.querySelector('input[name="b2bking_custom_field_' + item + '"]');
			        		const textarea = document.querySelector('textarea[name="b2bking_custom_field_' + item + '"]');
			        		if (input) {
			        			value = input.value;
			        		} else if (textarea) {
			        			value = textarea.value;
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

        // Product pricing rows use native DOM; keep Select2 and WooCommerce integrations separate.
        function insertB2BKingProductFieldRow(wrapperClass, fields, button) {
            const parent = button.parentElement;
            if (!parent) {
                return;
            }
            const wrapper = document.createElement('span');
            wrapper.className = 'wrap ' + wrapperClass;
            fields.forEach(function(field) {
                const input = document.createElement('input');
                input.name = field.name;
                input.placeholder = field.placeholder;
                input.className = field.className;
                input.type = field.type;
                if (field.step !== undefined) {
                    input.step = field.step;
                }
                if (field.min !== undefined) {
                    input.min = field.min;
                }
                wrapper.append(input);
            });
            parent.before(wrapper);
        }

        // on clicking "add tier" in the product page
        addNativeDelegatedHandler('click', '.b2bking_product_add_tier', function(){
            const parent = this.parentElement;
            const groupIdInput = parent ? parent.querySelector('.b2bking_groupid') : null;
            if (!groupIdInput) {
                return;
            }
            const groupId = groupIdInput.value;
            insertB2BKingProductFieldRow('b2bking_product_wrap', [
                { name: 'b2bking_group_' + groupId + '_pricetiers_quantity[]', placeholder: b2bking.min_quantity_text, className: 'b2bking_tiered_pricing_element', type: 'number', step: 'any', min: '0' },
                { name: 'b2bking_group_' + groupId + '_pricetiers_price[]', placeholder: b2bking.final_price_text, className: 'b2bking_tiered_pricing_element short wc_input_price', type: 'text' }
            ], this);
        });

        // on clicking "add row" in the product page
        addNativeDelegatedHandler('click', '.b2bking_product_add_row', function(){
            const parent = this.parentElement;
            const groupIdInput = parent ? parent.querySelector('.b2bking_groupid') : null;
            if (!groupIdInput) {
                return;
            }
            const groupId = groupIdInput.value;
            insertB2BKingProductFieldRow('b2bking_customrows_wrap', [
                { name: 'b2bking_group_' + groupId + '_customrows_label[]', placeholder: b2bking.label_text, className: 'b2bking_customrow_element', type: 'text' },
                { name: 'b2bking_group_' + groupId + '_customrows_text[]', placeholder: b2bking.text_text, className: 'b2bking_customrow_element', type: 'text' }
            ], this);
        });

        // on clicking "add tier" in the product variation page
        addNativeDelegatedHandler('click', '.b2bking_product_add_tier_variation', function() {
            const parent = this.parentElement;
            const groupIdInput = parent ? parent.querySelector('.b2bking_groupid') : null;
            const variationIdInput = parent ? parent.querySelector('.b2bking_variationid') : null;
            if (!groupIdInput || !variationIdInput) {
                return;
            }
            const groupId = groupIdInput.value;
            const variationId = variationIdInput.value;
            insertB2BKingProductFieldRow('b2bking_product_wrap_variation', [
                { name: 'b2bking_group_' + groupId + '_' + variationId + '_pricetiers_quantity[]', placeholder: b2bking.min_quantity_text, className: 'b2bking_tiered_pricing_element_variation', type: 'number', step: 'any', min: '0' },
                { name: 'b2bking_group_' + groupId + '_' + variationId + '_pricetiers_price[]', placeholder: b2bking.final_price_text, className: 'b2bking_tiered_pricing_element_variation short wc_input_price', type: 'text' }
            ], this);
        });

        const b2bPricingVariations = document.getElementById('b2bking_b2b_pricing_variations');
        const deleteAllOption = document.querySelector('option[value="delete_all"]');
        if (b2bPricingVariations && deleteAllOption) {
            deleteAllOption.after(b2bPricingVariations);
        }
        // bulk edit variations
        addNativeDelegatedHandler('change', '.wc-metaboxes-wrapper #field_to_edit', function(){
        	const do_variation_action = document.querySelector('select.variation_actions')?.value || '';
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
 		    document.querySelectorAll('select[name="b2bking_select_multiple_product_categories_selector_select[]"]').forEach(function(select) {
                jQuery(select).select2('destroy');
                select.querySelectorAll('optgroup:nth-child(3) option').forEach(function(option) { option.selected = true; });
                jQuery(select).select2();
            });
 		});

 		// all simple products
 		addNativeDelegatedHandler('click', '.b2bking_select_simple_products_backend', function(){
 		    document.querySelectorAll('.b2bking_select_multiple_product_categories_selector_select').forEach(function(select) {
                jQuery(select).select2('destroy');
                select.querySelectorAll('optgroup:nth-child(3) option[data-type="simple"]').forEach(function(option) { option.selected = true; });
                jQuery(select).select2();
            });
 		});

 		addNativeDelegatedHandler('click', '.b2bking_select_all_variations_backend', function(){
 		    document.querySelectorAll('.b2bking_select_multiple_product_categories_selector_select').forEach(function(select) {
                jQuery(select).select2('destroy');
                select.querySelectorAll('optgroup:nth-child(4) option').forEach(function(option) { option.selected = true; });
                jQuery(select).select2();
            });
 		});
 		addNativeDelegatedHandler('click', '.b2bking_select_all_categories_backend', function(){
 		    document.querySelectorAll('select[name="b2bking_select_multiple_product_categories_selector_select[]"]').forEach(function(select) {
                jQuery(select).select2('destroy');
                select.querySelectorAll('optgroup:nth-child(2) option').forEach(function(option) { option.selected = true; });
                jQuery(select).select2();
            });
 		});
 		addNativeDelegatedHandler('click', '.b2bking_unselect_all_products_backend', function(){
 		    $('select[name="b2bking_select_multiple_product_categories_selector_select[]"]').val(null).trigger("change");
 		});

 		// product and variation ID(s)
 		addNativeDelegatedHandler('click', '.b2bking_select_all_products_variations_backend', function(){
 		    document.getElementById('b2bking_rule_select_applies_replaced').value = document.getElementById('b2bking_all_products_variations').value;
 		});
 		addNativeDelegatedHandler('click', '.b2bking_select_all_simple_products_variations_backend', function(){
 		    document.getElementById('b2bking_rule_select_applies_replaced').value = document.getElementById('b2bking_all_simple_products_variations').value;
 		});
 		addNativeDelegatedHandler('click', '.b2bking_select_all_variations_variations_backend', function(){
 		    document.getElementById('b2bking_rule_select_applies_replaced').value = document.getElementById('b2bking_all_variations_variations').value;
 		});
 		addNativeDelegatedHandler('click', '.b2bking_unselect_all_products_variations_backend', function(){
 		    $("#b2bking_rule_select_applies_replaced").val(null).trigger("change");
 		});

 		/* sort drag drop backend */

 		const previousSortRowsByTbody = new WeakMap();

 		function enable_sortable_type(type){
 			jQuery('.post-type-b2bking_custom_field .wp-list-table tbody, .b2bking_page_b2bking_custom_field .wp-list-table tbody, .post-type-b2bking_quote_field .wp-list-table tbody,  .b2bking_page_b2bking_quote_field .wp-list-table tbody, .post-type-b2bking_custom_role .wp-list-table tbody,  .b2bking_page_b2bking_custom_role .wp-list-table tbody').sortable({
 			    placeholder: {
 			        element: function(currentItem) {
 			            const cols    =   jQuery(currentItem).children('td:visible').length + 1;
 			            const placeholderRow = document.createElement('tr');
							const placeholderCell = document.createElement('td');
							placeholderRow.className = 'ui-sortable-placeholder';
							placeholderCell.colSpan = cols;
							placeholderCell.textContent = '\u00a0';
							placeholderRow.appendChild(placeholderCell);
							return placeholderRow;
 			        },
 			        update: function(container, p) {
 			            return;
 			        }
 			    },

 			    'items': 'tr',
 			    'handle': ".b2bking_sort",
 			    'axis': 'y',
 			    'start': function() {
 					previousSortRowsByTbody.set(this, Array.from(this.children).filter(function(row) {
 						return row.matches('tr');
 					}));
 			    },
 			    'update' : function(e, ui) {
 			       
 			        const post_type           =   type;
 				const tbodyElement = this;
 			        const order               =   jQuery('#the-list').sortable('serialize');
 			        const queryString = { "action": "b2bking_update_sort_menu_order", "security": b2bking.security, "post_type" : post_type, "order" : order};
 			        //send the data through ajax
 			        jQuery.ajax({
 			          type: 'POST',
 			          url: ajaxurl,
 			          data: queryString,
 			          cache: false,
 			          dataType: "html",
 			          success: function(data){
 						previousSortRowsByTbody.delete(tbodyElement);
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
 							const previousRows = previousSortRowsByTbody.get(tbodyElement) || [];
 							if (previousRows.length) {
 								const rowsFragment = document.createDocumentFragment();
 								previousRows.forEach(function(row) {
 									rowsFragment.appendChild(row);
 								});
 								tbodyElement.appendChild(rowsFragment);
 							}
 							previousSortRowsByTbody.delete(tbodyElement);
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
 		if (document.querySelector('.post-type-b2bking_custom_field, .b2bking_page_b2bking_custom_field')){
 			enable_sortable_type('b2bking_custom_field');
 		}
 		if (document.querySelector('.post-type-b2bking_quote_field, .b2bking_page_b2bking_quote_field')){
 			enable_sortable_type('b2bking_quote_field');
 		}
 		if (document.querySelector('.post-type-b2bking_custom_role, .b2bking_page_b2bking_custom_role')){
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
			 document.querySelectorAll('tr.type-b2bking_custom_field, tr.type-b2bking_custom_role, tr.type-b2bking_offer, tr.type-b2bking_grule, tr.type-b2bking_rule, tr.type-b2bking_quote_field').forEach(function(row) {
				 const checkbox = row.querySelector('.b2bking_status .b2bking_switch_input');
				 row.style.opacity = checkbox && checkbox.checked ? '1' : '0.45';
			 });
		 }
	 	
		addNativeDelegatedHandler('change', '.b2bking_switch_input', function(){
			set_registration_fields_opacity();

			// call ajax
			const datavar = {
	            action: 'b2bkingchangefield',
	            enabled: this.checked,
	            security: b2bking.security,
	            fieldid: this.id.split('_')[3]
	        };

	        const checkbox = this;
			const previousEnabled = !datavar.enabled;

	        // for dynamic rules, show/hide "disabled / draft" status.
	        const poststate = this.parentElement?.parentElement?.parentElement?.querySelector('.type-b2bking_rule .post-state');
	        if (datavar.enabled){
	        	if (poststate) { poststate.textContent = b2bking.enabled; }
	        } else {
	        	if (poststate) { poststate.textContent = b2bking.disabled; }
	        }

	        	        
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					// if rules, delay further to also clear rule caches, clear cache only once
					if (document.querySelector('.type-b2bking_rule')){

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
					checkbox.checked = previousEnabled;
					set_registration_fields_opacity();
					if (poststate) { poststate.textContent = previousEnabled ? b2bking.enabled : b2bking.disabled; }
					showB2BKingAdminRequestError('Registration field status toggle', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				checkbox.checked = previousEnabled;
				set_registration_fields_opacity();
				if (poststate) { poststate.textContent = previousEnabled ? b2bking.enabled : b2bking.disabled; }
				showB2BKingAdminRequestError('Registration field status toggle', error || status);
			});
		});

		addNativeDelegatedHandler('change', '.b2bking_switch_input_required', function(){

			// add or remove *
			// call ajax
			const datavar = {
	            action: 'b2bkingchangefieldrequired',
	            enabled: this.checked,
	            security: b2bking.security,
	            fieldid: this.id.split('_')[4]
	        };

	        if (datavar.enabled){
	        	this.parentElement?.parentElement?.querySelector('.b2bking_preview .required')?.style.setProperty('display', 'inline-block');
	        } else {
	        	this.parentElement?.parentElement?.querySelector('.b2bking_preview .required')?.style.setProperty('display', 'none');
	        }

	        const checkbox = this;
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
					checkbox.checked = previousRequired;
					checkbox.parentElement?.parentElement?.querySelector('.b2bking_preview .required')?.style.setProperty('display', previousRequired ? 'inline-block' : 'none');
					showB2BKingAdminRequestError('Required-field toggle', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				checkbox.checked = previousRequired;
				checkbox.parentElement?.parentElement?.querySelector('.b2bking_preview .required')?.style.setProperty('display', previousRequired ? 'inline-block' : 'none');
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
		    		const shortcodeRow = this.closest('li');
		    		const roleIdInput = shortcodeRow ? shortcodeRow.querySelector('.roleid') : null;
		    		if (!roleIdInput) {
		    			return;
		    		}
		    		const buildId = 'b2bking_rshortcode_form_' + roleIdInput.value;
		    		const copyText = document.getElementById(buildId);
		    		if (!copyText) {
		    			return;
		    		}
		    		copyText.select();
		    		copyText.setSelectionRange(0, 99999); /* For mobile devices */

		    		/* Copy the text inside the text field */
		    		document.execCommand("copy");
		    		document.getElementById('b2bking_copied_rform')?.click();

		    	});
		    });
		    document.querySelectorAll('.b2bking_rinclude_login_form').forEach(function(input) {
		    	input.addEventListener('change', function(){
		    		const shortcodeRow = this.closest('li');
		    		const shortcodeInput = shortcodeRow ? shortcodeRow.querySelector('.b2bking_rshortcode_form') : null;
		    		if (!shortcodeInput) {
		    			return;
		    		}
		    		let shortcode = shortcodeInput.value;

		    		if (this.checked){
		    			shortcode = shortcode.replace('b2bking_b2b_registration_only','b2bking_b2b_registration');
		    		} else {
		    			shortcode = shortcode.replace('b2bking_b2b_registration_only','b2bking_b2b_registration');
		    			shortcode = shortcode.replace('b2bking_b2b_registration','b2bking_b2b_registration_only');
		    		}

		    		shortcodeInput.value = shortcode;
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
		    		const shortcodeRow = this.closest('li');
		    		const roleIdInput = shortcodeRow ? shortcodeRow.querySelector('.roleid') : null;
		    		if (!roleIdInput) {
		    			return;
		    		}
		    		const buildId = 'b2bking_rshortcode_form_' + roleIdInput.value;
		    		const copyText = document.getElementById(buildId);
		    		if (!copyText) {
		    			return;
		    		}
		    		copyText.select();
		    		copyText.setSelectionRange(0, 99999); /* For mobile devices */

		    		/* Copy the text inside the text field */
		    		document.execCommand("copy");
		    		document.getElementById('b2bking_copied_rform')?.click();

		    	});
		    });
		});

		/* registration fields on click quick edit PLACEHOLDER */
		addNativeDelegatedHandler('click', '.b2bking_edit_icon_hover_placeholder', function(){
			const row = this.parentElement;
			const startingtextfield = row.querySelector('.b2bking_text');
			const edittextinput = row.querySelector('.b2bking_edit_placeholder_input');
			const startingtext = startingtextfield.textContent;

			// hide field, show input edit
			startingtextfield.style.display = 'none';
			edittextinput.style.display = 'block';

			// copy text from starting to input
			edittextinput.value = startingtext;
			edittextinput.focus();
			edittextinput.value = startingtext;

			// hide edit icon, show confirm icon
			this.style.display = 'none';
			row.querySelector('.b2bking_confirm_icon_hover').style.display = 'flex';
		});

		// save placeholder text on focusout, and on enter
		addNativeDelegatedHandler('focusout', '.b2bking_edit_placeholder_input', function(){
			save_placeholder_text(this);
		});

		addNativeDelegatedHandler('keypress', '.b2bking_edit_placeholder_input', function(e) {
		    const code = e.keyCode || e.which;
		    if(code==13){
		        this.blur();
		        e.preventDefault();
		        e.stopPropagation();
		    }
		});

		addNativeDelegatedHandler('input', '.b2bking_edit_placeholder_input', function(){
			const row = this.parentElement.parentElement;
			const previewinput = row.querySelector('.b2bking_field_preview input');
			previewinput.placeholder = this.value;
		});

		function save_placeholder_text(element){
			const row = element.parentElement;
			const startingtextfield = row.querySelector('.b2bking_text');
			const edittextinput = row.querySelector('.b2bking_edit_placeholder_input');
			const startingtext = startingtextfield.textContent;
			const editedtext = edittextinput.value;

			// hide field, show input edit
			startingtextfield.style.display = 'block';
			edittextinput.style.display = 'none';

			// copy text from input to starting
			startingtextfield.textContent = editedtext;

			// hide edit icon, show confirm icon
			element.style.display = 'none';
			row.querySelector('.b2bking_edit_icon_hover_placeholder').style.display = '';

			// save and show "saved successfully"
			const datavar = {
	            action: 'b2bkingsavefieldplaceholder',
	            security: b2bking.security,
	            fieldid: row.parentElement.id.split('-')[1],
	            text: editedtext,
	        };
	       
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					show_success_toast();
				} else {
					startingtextfield.textContent = startingtext;
					startingtextfield.style.display = 'none';
					edittextinput.value = editedtext;
					edittextinput.style.display = 'block';
					row.querySelector('.b2bking_field_preview input').placeholder = startingtext;
					row.querySelector('.b2bking_edit_icon_hover_placeholder').style.display = 'none';
					row.querySelector('.b2bking_confirm_icon_hover').style.display = 'flex';
					showB2BKingAdminRequestError('Registration field placeholder save', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				startingtextfield.textContent = startingtext;
				startingtextfield.style.display = 'none';
				edittextinput.value = editedtext;
				edittextinput.style.display = 'block';
				row.querySelector('.b2bking_field_preview input').placeholder = startingtext;
				row.querySelector('.b2bking_edit_icon_hover_placeholder').style.display = 'none';
				row.querySelector('.b2bking_confirm_icon_hover').style.display = 'flex';
				showB2BKingAdminRequestError('Registration field placeholder save', error || status);
			});
		}

		/* registration fields on click quick edit ROLE */
		addNativeDelegatedHandler('click', '.b2bking_edit_icon_hover_role', function(){
			const row = this.parentElement;
			const startingtextfield = row.querySelector('.b2bking_text');
			const edittextinput = row.querySelector('.b2bking_edit_role_input');

			// hide field, show input edit
			if (startingtextfield) startingtextfield.style.display = 'none';
			if (edittextinput) {
				edittextinput.style.display = 'block';
				edittextinput.focus(); // double needed for focus
			}

			// hide edit icon, show confirm icon
			this.style.display = 'none';
		});
		// save label text on focusout, eand on enter
		addNativeDelegatedHandler('focusout', '.b2bking_edit_role_input', function(){
			// go back to standard
			const row = this.parentElement;
			const startingtextfield = row.querySelector('.b2bking_text');
			const edittextinput = row.querySelector('.b2bking_edit_role_input');
			const editIcon = row.querySelector('.b2bking_edit_icon_hover_role');

			// hide field, show input edit
			if (startingtextfield) startingtextfield.style.display = 'block';
			if (edittextinput) edittextinput.style.display = 'none';
			if (editIcon) editIcon.style.display = '';

			show_success_toast();
		});
		
		addNativeDelegatedHandler('keypress', '.b2bking_edit_role_input', function(e) {
		    const code = e.keyCode || e.which;
		    if(code==13){
		        this.blur();
		        e.preventDefault();
		        e.stopPropagation();

		        show_success_toast();
		    }
		});
		
		addNativeDelegatedHandler('change', '.b2bking_edit_role_input', function(){
			// save
			const roleSelect = this;
			const roleRow = roleSelect.parentElement;
			const roleText = roleRow.querySelector('.b2bking_text');
			const editIcon = roleRow.querySelector('.b2bking_edit_icon_hover_role');
			const newrole = roleSelect.value;
			const selectedOption = roleSelect.options[roleSelect.selectedIndex];
			const newtext = selectedOption ? selectedOption.textContent : '';
			const previousRoleText = roleText ? roleText.textContent : '';
			
			if (roleText) {
				roleText.textContent = newtext;
				roleText.style.display = 'block';
			}
			roleSelect.style.display = 'none';

			// save and show "saved successfully"
			const datavar = {
		        action: 'b2bkingsavefieldrole',
		        security: b2bking.security,
		        fieldid: roleRow.parentElement.id.split('-')[1],
		        role: newrole,
		    };

			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					show_success_toast();
				} else {
					if (roleText) {
						roleText.textContent = previousRoleText;
						roleText.style.display = 'none';
					}
					roleSelect.style.display = 'block';
					if (editIcon) editIcon.style.display = 'none';
					showB2BKingAdminRequestError('Registration field role save', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				if (roleText) {
					roleText.textContent = previousRoleText;
					roleText.style.display = 'none';
				}
				roleSelect.style.display = 'block';
				if (editIcon) editIcon.style.display = 'none';
				showB2BKingAdminRequestError('Registration field role save', error || status);
			});
			

		});

		/* registration fields on click quick edit LABEL */
		addNativeDelegatedHandler('click', '.b2bking_edit_icon_hover_label', function(){
			const row = this.parentElement;
			const startingtextfield = row.querySelector('.b2bking_text');
			const edittextinput = row.querySelector('.b2bking_edit_label_input');
			const startingtext = startingtextfield.textContent;

			// hide field, show input edit
			startingtextfield.style.display = 'none';
			edittextinput.style.display = 'block';

			// copy text from starting to input
			edittextinput.value = startingtext;
			edittextinput.focus();
			edittextinput.value = startingtext;

			// hide edit icon, show confirm icon
			this.style.display = 'none';
			row.querySelector('.b2bking_duplicate_icon_hover_label').style.display = 'none';
			row.querySelector('.b2bking_confirm_icon_hover').style.display = 'flex';
		});


		// save label text on focusout, and on enter
		addNativeDelegatedHandler('focusout', '.b2bking_edit_label_input', function(){
			save_label_text(this);
		});

		addNativeDelegatedHandler('keypress', '.b2bking_edit_label_input', function(e) {
		    const code = e.keyCode || e.which;
		    if(code==13){
		        this.blur();
		        e.preventDefault();
		        e.stopPropagation();
		    }
		});

		addNativeDelegatedHandler('input', '.b2bking_edit_label_input', function(){
			const row = this.parentElement.parentElement;
			const previewinput = row.querySelector('.b2bking_field_preview .b2bking_label_text_preview');
			previewinput.textContent = this.value;
		});

		// on click duplicate
		addNativeDelegatedHandler('click', '.b2bking_duplicate_icon_hover_label', function(){
			const duplicateFieldRow = this.parentElement && this.parentElement.parentElement;
			const duplicateFieldId = duplicateFieldRow ? duplicateFieldRow.id.split('-')[1] : '';
			if (!duplicateFieldId) return;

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
			        fieldid: duplicateFieldId,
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
			const row = element.parentElement;
			const startingtextfield = row.querySelector('.b2bking_text');
			const edittextinput = row.querySelector('.b2bking_edit_label_input');
			const startingtext = startingtextfield.textContent;
			const editedtext = edittextinput.value;

			// hide field, show input edit
			startingtextfield.style.display = 'block';
			edittextinput.style.display = 'none';

			// copy text from input to starting
			startingtextfield.textContent = editedtext;

			// hide edit icon, show confirm icon
			element.style.display = 'none';
			row.querySelector('.b2bking_edit_icon_hover_label').style.display = '';
			row.querySelector('.b2bking_duplicate_icon_hover_label').style.display = '';

			// save and show "saved successfully"
			const datavar = {
		        action: 'b2bkingsavefieldlabel',
		        security: b2bking.security,
		        fieldid: row.parentElement.id.split('-')[1],
		        text: editedtext,
		    };
		   
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					show_success_toast();
				} else {
					startingtextfield.textContent = startingtext;
					startingtextfield.style.display = 'none';
					edittextinput.value = editedtext;
					edittextinput.style.display = 'block';
					row.querySelector('.b2bking_field_preview .b2bking_label_text_preview').textContent = startingtext;
					row.querySelector('.b2bking_edit_icon_hover_label').style.display = 'none';
					row.querySelector('.b2bking_duplicate_icon_hover_label').style.display = 'none';
					row.querySelector('.b2bking_confirm_icon_hover').style.display = 'flex';
					showB2BKingAdminRequestError('Registration field label save', (response && response.data) || b2bking.error);
				}
			}).fail(function(xhr, status, error) {
				startingtextfield.textContent = startingtext;
				startingtextfield.style.display = 'none';
				edittextinput.value = editedtext;
				edittextinput.style.display = 'block';
				row.querySelector('.b2bking_field_preview .b2bking_label_text_preview').textContent = startingtext;
				row.querySelector('.b2bking_edit_icon_hover_label').style.display = 'none';
				row.querySelector('.b2bking_duplicate_icon_hover_label').style.display = 'none';
				row.querySelector('.b2bking_confirm_icon_hover').style.display = 'flex';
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
			document.querySelectorAll(b2bkingToolbarRowCheckboxSelector).forEach(function(checkbox) {
				checkbox.checked = true;
				checkbox.dispatchEvent(new Event('change', { bubbles: true }));
			});
			set_button_unselect();
		});
		addNativeDelegatedHandler('click', '.b2bking_toolbar_select.b2bking_unselect', function(){
			//$('.wp-list-table thead .check-column input').click();
			document.querySelectorAll(b2bkingToolbarRowCheckboxSelector).forEach(function(checkbox) {
				checkbox.checked = false;
				checkbox.dispatchEvent(new Event('change', { bubbles: true }));
			});
			set_button_select();
		});


		const b2bkingToolbarRowCheckboxSelector = '.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input';

		// Keep the bulk-selection controls synchronized with WordPress table checkboxes.
		addNativeDelegatedHandler('change', '.wp-list-table thead .check-column input, .wp-list-table tfoot .check-column input', function(){
			if (this.checked) {
				set_button_unselect();
			} else {
				set_button_select();
			}
			const table = this.closest('.wp-list-table');
			if (table) {
				table.querySelectorAll(b2bkingToolbarRowCheckboxSelector).forEach(function(checkbox) {
					checkbox.dispatchEvent(new Event('change', { bubbles: true }));
				});
			}
		});

		// Change row color when checkboxes are activated.
		addNativeDelegatedHandler('change', b2bkingToolbarRowCheckboxSelector, function(){
			const row = this.closest('tr');
			if (row) {
				row.classList.toggle('b2bking_row_selected', this.checked);
			}
			const selectedcount = get_selected_count();
			const selectedCountContainer = document.querySelector('.b2bking_toolbar_selected_count');
			const enableDisableButtons = document.querySelectorAll('.b2bking_toolbar_enable_disable');
			if (selectedcount > 0) {
				if (selectedCountContainer) {
					selectedCountContainer.classList.remove('b2bking_toolbar_selected_inactive');
				}
				enableDisableButtons.forEach(function(button) {
					button.classList.remove('b2bking_toolbar_inactive');
				});
				set_button_unselect();
			} else {
				if (selectedCountContainer) {
					selectedCountContainer.classList.add('b2bking_toolbar_selected_inactive');
				}
				enableDisableButtons.forEach(function(button) {
					button.classList.add('b2bking_toolbar_inactive');
				});
				set_button_select();
			}
			document.querySelectorAll('.b2bking_toolbar_selected_count_number').forEach(function(element) {
				element.textContent = String(selectedcount);
			});
		});

		addNativeDelegatedHandler('click', '.b2bking_toolbar_enable', function(){
			document.querySelectorAll(b2bkingToolbarRowCheckboxSelector).forEach(function(checkbox) {
				if (!checkbox.checked) {
					return;
				}
				const row = checkbox.closest('tr');
				const status = row ? row.querySelector('.b2bking_status .b2bking_switch_input') : null;
				if (status && !status.checked) {
					if (document.querySelector('.type-b2bking_rule')) {
						rules_in_queue++;
					}
					status.click();
				}
			});
			clear_all_checkboxes();
		});

		addNativeDelegatedHandler('click', '.b2bking_toolbar_disable', function(){
			document.querySelectorAll(b2bkingToolbarRowCheckboxSelector).forEach(function(checkbox) {
				if (!checkbox.checked) {
					return;
				}
				const row = checkbox.closest('tr');
				const status = row ? row.querySelector('.b2bking_status .b2bking_switch_input') : null;
				if (status && status.checked) {
					if (document.querySelector('.type-b2bking_rule')) {
						rules_in_queue++;
					}
					status.click();
				}
			});
			clear_all_checkboxes();
		});

		function clear_all_checkboxes(){
			document.querySelectorAll(b2bkingToolbarRowCheckboxSelector).forEach(function(checkbox) {
				checkbox.checked = false;
				checkbox.dispatchEvent(new Event('change', { bubbles: true }));
			});
			set_button_select();
		}

		function get_selected_count(){
			return document.querySelectorAll(b2bkingToolbarRowCheckboxSelector + ':checked').length;
		}

		function set_button_unselect(){
			document.querySelectorAll('.b2bking_toolbar_select .b2bking_toolbar_select_text').forEach(function(element) {
				element.textContent = b2bking.unselect;
			});
			document.querySelectorAll('.b2bking_toolbar_select').forEach(function(element) {
				element.classList.remove('b2bking_select');
				element.classList.add('b2bking_unselect');
			});
		}

		function set_button_select(){
			document.querySelectorAll('.b2bking_toolbar_select .b2bking_toolbar_select_text').forEach(function(element) {
				element.textContent = b2bking.select_all;
			});
			document.querySelectorAll('.b2bking_toolbar_select').forEach(function(element) {
				element.classList.add('b2bking_select');
				element.classList.remove('b2bking_unselect');
			});
		}

		// Search bar searches the real post list.
		addNativeDelegatedHandler('input', '.b2bking_searchbar_input', function(){
			const searchInput = document.getElementById('post-search-input');
			if (searchInput) {
				searchInput.value = this.value;
			}
		});

		// Toolbar settings open tab.
		addNativeDelegatedHandler('click', '#b2bking_toolbar_settings', function(){
			const settingsTab = document.getElementById('b2bking_toolbar_settings_tab');
			if (!settingsTab) {
				return;
			}
			if (settingsTab.classList.contains('b2bking_toolbar_settings_tab_inactive')) {
				this.classList.add('b2bking_toolbar_settings_button_active');
				settingsTab.classList.remove('b2bking_toolbar_settings_tab_inactive');
			} else {
				this.classList.remove('b2bking_toolbar_settings_button_active');
				settingsTab.classList.add('b2bking_toolbar_settings_tab_inactive');
			}
		});

		// Hide toolbar settings on outside click.
		document.addEventListener('click', function(event) {
			const target = event.target instanceof Element ? event.target : null;
			if (target && target.id !== 'b2bking_toolbar_settings_tab' && target.id !== 'b2bking_toolbar_settings') {
				const settingsTab = document.getElementById('b2bking_toolbar_settings_tab');
				const settingsButton = document.getElementById('b2bking_toolbar_settings');
				if (settingsTab) {
					settingsTab.classList.add('b2bking_toolbar_settings_tab_inactive');
				}
				if (settingsButton) {
					settingsButton.classList.remove('b2bking_toolbar_settings_button_active');
				}
			}
		}, { signal: b2bkingAdminEventsController.signal });

		// On click on number of posts per page.
		addNativeDelegatedHandler('click', '.b2bking_show_per_page_number', function(){
			const value = parseInt(this.textContent, 10);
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

		// Clear search button.
		addNativeDelegatedHandler('click', '.b2bking_post_searchbar_clear', function(){
			const searchInput = document.getElementById('post-search-input');
			if (searchInput) {
				searchInput.value = '';
			}
			const searchSubmit = document.getElementById('search-submit');
			if (searchSubmit) {
				searchSubmit.click();
			}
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
		const customerUserSelect = document.getElementById('customer_user');
		if (customerUserSelect && customerUserSelect.classList.contains('wc-customer-search')) {
			customerUserSelect.addEventListener('change', function(){
				const customer = this.value;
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
		}
		// on document load, also get and set the current customer (useful for editing existing orders)
		const customeruser = customerUserSelect && customerUserSelect.classList.contains('wc-customer-search')
			? customerUserSelect.value
			: undefined;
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
		
		function setDynamicRuleElementsVisibility(selector, isVisible) {
			document.querySelectorAll(selector).forEach(function(element) {
				element.style.display = isVisible ? '' : 'none';
			});
		}

		// Initialize user selector with AJAX search
		const userSelector = document.getElementById('b2bking_user_selector');
		if (userSelector) {
			// Hide the old "User ID(s) (comma-separated):" label and input
			setDynamicRuleElementsVisibility('#b2bking_rule_select_who_replaced_container .b2bking_rule_label:first-child', false);
			setDynamicRuleElementsVisibility('#b2bking_rule_select_who_replaced', false);
			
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
			userSelector.addEventListener('change', function() {
				const selectedIds = Array.from(this.selectedOptions, function(option) {
					return option.value;
				});
				const hiddenUserIds = document.getElementById('b2bking_rule_select_who_replaced');
				if (hiddenUserIds) {
					hiddenUserIds.value = selectedIds.join(',');
				}
			});
		}
		
		// Initialize content selector with AJAX search (ajax backend rule search cs)
		const contentSelector = document.getElementById('b2bking_content_selector');
		if (contentSelector) {
			// Hide the old content input initially
			setDynamicRuleElementsVisibility('#b2bking_rule_select_applies_replaced', false);
			
			// Hide the old label text initially
			setDynamicRuleElementsVisibility('.b2bking_product_variation_ids_title', false);
			
			// Add toggle button for switching between search selector and text input
			const rulesContainer = document.getElementById('b2bking_rule_select_applies_replaced_container');
			const toggleButton = document.createElement('button');
			toggleButton.type = 'button';
			toggleButton.className = 'b2bking-toggle-input b2bking-rules-toggle';
			toggleButton.setAttribute('title', b2bking.switch_to_text);
			toggleButton.style.cssText = 'position: absolute; right: 6px; top: 2px; background: none; border: none; color: #666; font-size: 12px; cursor: pointer; z-index: 10; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;';
			toggleButton.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M18 10L21 7M21 7L18 4M21 7H7M6 14L3 17M3 17L6 20M3 17H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>';
			if (rulesContainer) {
				rulesContainer.style.position = 'relative';
				rulesContainer.prepend(toggleButton);
			}
			
			// Toggle functionality for rules
			let isTextMode = false;
			toggleButton.addEventListener('click', function(e) {
				e.preventDefault();
				e.stopPropagation();
				
				if (isTextMode) {
					// Switch to search selector mode
					setDynamicRuleElementsVisibility('#b2bking_rule_select_applies_replaced', false);
					setDynamicRuleElementsVisibility('.b2bking_text_input_label', false); // Hide text input label
					setDynamicRuleElementsVisibility('#b2bking_content_selector_container', true);
					setDynamicRuleElementsVisibility('.b2bking_content_search_types', true);
					setDynamicRuleElementsVisibility('.b2bking_search_selector_label', true); // Show "Search for products..." label
					this.setAttribute('title', b2bking.switch_to_text || 'Switch to text input');
					isTextMode = false;
				} else {
					// Switch to text input mode
					setDynamicRuleElementsVisibility('#b2bking_content_selector_container', false);
					setDynamicRuleElementsVisibility('.b2bking_content_search_types', false);
					setDynamicRuleElementsVisibility('.b2bking_search_selector_label', false); // Hide "Search for products..." label
					setDynamicRuleElementsVisibility('#b2bking_rule_select_applies_replaced', true);
					setDynamicRuleElementsVisibility('.b2bking_text_input_label', true); // Show text input label
					this.setAttribute('title', b2bking.switch_to_search || 'Switch to search selector');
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
						if (document.getElementById('search_products')?.checked) searchTypes.push('products');
						if (document.getElementById('search_categories')?.checked) searchTypes.push('categories');
						if (document.getElementById('search_tags')?.checked) searchTypes.push('tags');
						if (document.getElementById('search_brands')?.checked) searchTypes.push('brands');
						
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
			contentSelector.addEventListener('change', function() {
				const selectedIds = Array.from(this.selectedOptions, function(option) {
					return option.value;
				});
				const hiddenContentIds = document.getElementById('b2bking_rule_select_applies_replaced');
				if (hiddenContentIds) {
					hiddenContentIds.value = selectedIds.join(',');
				}
			});
			
			// Handle mutual exclusivity between tags and brands
			addNativeDelegatedHandler('change', '#search_tags, #search_brands', function(event) {
				const currentCheckbox = this;
				const otherCheckbox = document.getElementById(
					currentCheckbox.id === 'search_tags' ? 'search_brands' : 'search_tags'
				);
				const previousCurrentChecked = !currentCheckbox.checked;
				const previousOtherChecked = otherCheckbox ? otherCheckbox.checked : false;
				function restoreBrandSettingCheckboxes() {
					currentCheckbox.checked = previousCurrentChecked;
					if (otherCheckbox) {
						otherCheckbox.checked = previousOtherChecked;
					}
				}
				
				if (currentCheckbox.checked) {
					// If the other one is checked, we're switching - show warning
					if (otherCheckbox && otherCheckbox.checked) {
						const message = currentCheckbox.id === 'search_brands'
							? 'Switch to Brands? All existing dynamic rules will be converted from Tags to Brands. This change affects your entire workspace.'
							: 'Switch to Tags? All existing dynamic rules will be converted from Brands to Tags. This change affects your entire workspace.';
						
						if (!confirm(message)) {
							currentCheckbox.checked = false;
							event.preventDefault();
							event.stopPropagation();
							return;
						}
						
						otherCheckbox.checked = false;
						$.post(ajaxurl, {
							action: 'b2bking_save_brands_setting',
							security: b2bking.security,
							use_brands: currentCheckbox.id === 'search_brands' ? 1 : 0
						}).fail(function(xhr, status, error) {
							if (status !== 'abort' && currentCheckbox.isConnected && otherCheckbox.isConnected) {
								restoreBrandSettingCheckboxes();
								showB2BKingAdminRequestError('Brand setting save after confirmed switch', error || status);
							}
						});
					} else {
						// Just ensuring the other is off and saving state
						if (otherCheckbox) {
							otherCheckbox.checked = false;
						}
						$.post(ajaxurl, {
							action: 'b2bking_save_brands_setting',
							security: b2bking.security,
							use_brands: currentCheckbox.id === 'search_brands' ? 1 : 0
						}).fail(function(xhr, status, error) {
							if (status !== 'abort' && currentCheckbox.isConnected && otherCheckbox && otherCheckbox.isConnected) {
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
			if (typeof window.b2bkingInitializeOfferProductSelectors !== 'function') {
				return;
			}
			window.b2bkingInitializeOfferProductSelectors({
				requestTransport: b2bkingAdminSelect2Transport,
				showRequestError: showB2BKingAdminRequestError,
				calculateTotals: offerCalculateTotals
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
		    const container = this.closest('.b2bking-group-pricing-container');
		    if (!container) {
		        return;
		    }
		    container.classList.toggle('collapsed');
		    const content = container.querySelector('.b2bking-group-content');
		    if (content) {
		        // Keep jQuery only for the existing slide animation.
		        jQuery(content).slideToggle(300);
		    }
		    setB2BKingAdminLocalStorageItem('b2bking_group_' + container.dataset.groupId, container.classList.contains('collapsed') ? 'collapsed' : 'expanded');
		});

		// Expand / Collapse all groups within the nearest scope
		function b2bkingGetScope(element) {
		    const isVariationToolbar = element.closest('.b2bking-groups-toolbar-variation');
		    return isVariationToolbar
		        ? element.closest('.woocommerce_variation')
		        : element.closest('.options_group');
		}
		addNativeDelegatedHandler('click', '.b2bking-expand-all', function(e) {
		    e.preventDefault();
		    const scope = b2bkingGetScope(this);
		    if (!scope) {
		        return;
		    }
		    scope.querySelectorAll('.b2bking-group-pricing-container').forEach(function(container) {
		        container.classList.remove('collapsed');
		        const content = container.querySelector('.b2bking-group-content');
		        if (content) {
		            content.style.display = '';
		        }
		    });
		});
		addNativeDelegatedHandler('click', '.b2bking-collapse-all', function(e) {
		    e.preventDefault();
		    const scope = b2bkingGetScope(this);
		    if (!scope) {
		        return;
		    }
		    scope.querySelectorAll('.b2bking-group-pricing-container').forEach(function(container) {
		        container.classList.add('collapsed');
		        const content = container.querySelector('.b2bking-group-content');
		        if (content) {
		            content.style.display = 'none';
		        }
		    });
		});

		// Restore saved states on load AND after WooCommerce loads variation panels
		function b2bkingRestoreGroupStates() {
		    document.querySelectorAll('.b2bking-group-pricing-container').forEach(function(container) {
		        if (getB2BKingAdminLocalStorageItem('b2bking_group_' + container.dataset.groupId) === 'collapsed') {
		            container.classList.add('collapsed');
		            const content = container.querySelector('.b2bking-group-content');
		            if (content) {
		                content.style.display = 'none';
		            }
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
