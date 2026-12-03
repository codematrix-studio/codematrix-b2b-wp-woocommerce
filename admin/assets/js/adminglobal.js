/**
*
* JavaScript file that has global action in the admin menu
*
*/
(function($){

	"use strict";

	$( document ).ready(function() {

		var buttonclass = 'codematrix-b2b-btn-gray';
		var lastReportsLoadingTime = 0;
		var latestReportsData = '';
		var reportstable;
		var rulesInQueue = 0;
		var lastToastSuccessFiredTime = Date.now();
		var pageSlug = codematrixB2B.pageslug;
		var oldPageSlug = 'none';
		var availablepages = ['groups', 'b2c_users', 'logged_out_users', 'customers', 'dashboard', 'reports', 'orderform', 'tieredpricing', 'businessregistration' ,'profeatures'];
		var availablepagesb2bking = ['b2bking_groups', 'b2bking_b2c_users', 'b2bking_logged_out_users', 'b2bking_customers', 'b2bking_dashboard', 'b2bking_reports', 'b2bking_orderform', 'b2bking_tieredpricing', 'b2bking_businessregistration', 'b2bking_profeatures'];
		var availableposts = ['b2bking_conversation', 'b2bking_offer', 'b2bking_rule', 'b2bking_custom_role', 'b2bking_custom_field','b2bking_group','b2bking_grule'];

		// if current menu open is b2bking, hide the update count
		if (jQuery('.toplevel_page_b2bkingcore').hasClass('wp-menu-open')){
			// remove
			jQuery('.toplevel_page_b2bkingcore').find('.wp-menu-name .update-plugins').css('display','none');
		}

		function pageSwitch(switchto, userid = 0){

			// 1. Replace current page content with loader
			// add overlay and loader
			jQuery('#wpbody-content').prepend('<div id="codematrix-b2b-admin-overlay"><img class="codematrix-b2b-loader-icon" src="'+codematrixB2B.loaderurl+'">');

			// 2. Get page content
			var datavar = {
		        action: 'b2bking_get_page_content',
		        security: codematrixB2B.security,
		        page: switchto,
		        userid: userid
		    };

			// Timeout mechanism for loading issues
			var loadingTimeout = setTimeout(function(){
				if (jQuery('#codematrix-b2b-admin-overlay').length > 0) {
					var errorHtml = '<div style="' +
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
						'">&#128161; <strong>Quick Solution:</strong> Click the button below to disable AJAX loading and use standard page navigation.</p>' +
						'</div>' +
						'<div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">' +
						'<button type="button" id="codematrix-b2b-disable-ajax-loading-button" style="' +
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
					jQuery('#codematrix-b2b-admin-overlay').html(errorHtml);
					
					// Add hover effects
					jQuery('#codematrix-b2b-disable-ajax-loading-button').hover(
						function(){ jQuery(this).css('transform', 'translateY(-2px)').css('box-shadow', '0 6px 16px rgba(144, 106, 29, 0.4)'); },
						function(){ jQuery(this).css('transform', 'translateY(0)').css('box-shadow', '0 4px 12px rgba(144, 106, 29, 0.3)'); }
					);
					
					jQuery('#codematrix-b2b-admin-overlay a').hover(
						function(){ jQuery(this).css('border-color', '#906a1d').css('color', '#906a1d'); },
						function(){ jQuery(this).css('border-color', '#e9ecef').css('color', '#191821'); }
					);
					
					jQuery('#codematrix-b2b-disable-ajax-loading-button').on('click', function(){
						jQuery(this).text('Disabling...').prop('disabled', true);
						jQuery.post(ajaxurl, {
							action: 'b2bking_disable_ajax_loading',
							security: codematrixB2B.security
						}, function(){
							location.reload();
						});
					});
				}
			}, 7000);

			jQuery.post(ajaxurl, datavar, function(response){

				// Clear timeout if request completes successfully
				clearTimeout(loadingTimeout);

				// the current one becomes the old one
				oldPageSlug = pageSlug;

				// response is the HTML content of the page
				// if page is dashboard, drop preloader first
				let preloaderhtml = '<div class="codematrix-b2b-preloader"><img class="codematrix-b2b-loader-icon" src="'+codematrixB2B.loaderurl+'"></div>';
				if (switchto === 'dashboard' || switchto === 'reports'){
					jQuery('#wpbody-content').html(preloaderhtml);
					setTimeout(function(){
						jQuery('.codematrix-b2b-preloader').after(response);

					}, 10);

				} else {
					jQuery('#wpbody-content').html(response);

				}

				// if pageslug contains user, remove it
				let slugtemp = pageSlug.split('&user=')[0];			

				// remove current page slug and set new page slug
				jQuery('body').removeClass('admin_page_'+slugtemp);
				jQuery('body').removeClass('b2bking_page_'+slugtemp);
				jQuery('body').removeClass('toplevel_page_b2bkingcore');

				if (codematrixB2B.whitelabelname !== 'b2bking'){
					jQuery('body').removeClass(codematrixB2B.whitelabelname+'_page_'+slugtemp);
				}

				jQuery('#codematrix-b2b-admin-style-css').prop('disabled', true);
				jQuery('#b2bking_style-css').prop('disabled', true);
				jQuery('#semantic-css').prop('disabled', true);


				// remove post php because page switch can never switch to a single post yet
				jQuery('body').removeClass('post-php');

				let newPageSlug = 'b2bking_'+switchto;

				// if post type, remove 'b2bking_edit'
				if (newPageSlug.startsWith('b2bking_edit')){
					newPageSlug = newPageSlug.split('b2bking_edit_')[1];	
				}

				if (userid!== 0){
					newPageSlug = newPageSlug+'&user='+userid;
				}

				// link difference between pages and posts
				let newlocation = window.location.href.replace('='+pageSlug,'='+newPageSlug);

				// removed paged
				newlocation = newlocation.split('&paged=')[0];
				newlocation = newlocation.split('&action=edit')[0];

				if (newlocation.includes('admin.php?page=') && availableposts.includes(newPageSlug)){
					newlocation = newlocation.replace('admin.php?page=','edit.php?post_type=');
				}

				if (newlocation.includes('edit.php?post_type=') && ( availablepages.includes(newPageSlug) || availablepagesb2bking.includes(newPageSlug)) ){
					newlocation = newlocation.replace('edit.php?post_type=','admin.php?page=');
				}

				if (newlocation.includes('post.php?post=') && ( availablepages.includes(newPageSlug) || availablepagesb2bking.includes(newPageSlug)) ){
					newlocation = newlocation.replace('post.php?post=','admin.php?page=');
				}

				if (newlocation.includes('post.php?post=') && availableposts.includes(newPageSlug)){
					newlocation = newlocation.replace('post.php?post=','edit.php?post_type=');
				}

				// set page url
				window.history.pushState('b2bking_'+switchto, '', newlocation);

				pageSlug = newPageSlug;

				// if pageslug contains user, remove it
				slugtemp = pageSlug.split('&user=')[0];
				jQuery('body').addClass('b2bking_page_'+slugtemp);

				jQuery('body').removeClass('b2bking_page_initial');
				jQuery('body').addClass('b2bking_page_not_initial');

				if (codematrixB2B.whitelabelname !== 'b2bking'){
					jQuery('body').addClass(codematrixB2B.whitelabelname+'_page_'+slugtemp);
				}

				// expand b2bking menu if not already open (expanded)
				$('.toplevel_page_b2bkingcore').removeClass('wp-not-current-submenu');
				$('.toplevel_page_b2bkingcore').addClass('wp-has-current-submenu wp-menu-open');

				
				// initialize JS
				initializeElements();

				initializeOnB2BKingCorePageLoad();

				$('#codematrix-b2b-admin-submit, #footer-thankyou, #footer-upgrade').remove();

				// remove browser 'Leave Page?' warning
				jQuery(window).off('beforeunload');



			});

		}

		if (window.location.href.indexOf("b2bking") > -1) {
			jQuery('body').addClass('b2bking_page_initial');
		}

		initializeElements();

		$('body').on('click','.codematrix-b2b-groups-overview-consumer-card-b2c', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('b2c_users');
			}
		});

		$('body').on('click','.codematrix-b2b-groups-overview-consumer-card-guest', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('logged_out_users');
			}
		});

		$('body').on('click','.codematrix-b2b-above-top-title-button-right-button, .codematrix-b2b-go-groups', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('groups');
			}
		});

		function insertBackButton(targetSelector, linkHtml, className){
			var target = jQuery(targetSelector).first();
			if (!target.length) {
				return;
			}
			if (targetSelector.indexOf('post-php.post-type-b2bking_group') !== -1) {
				jQuery('a.codematrix-b2b-go-edit-groups, a.codematrix-b2b-go-groups').remove();
			} else {
				jQuery('a.' + className).remove();
			}
			target.after(linkHtml);
		}

		var linkstext = '<a href="'+codematrixB2B.groupspage+'" class="page-title-action codematrix-b2b-go-groups">'+codematrixB2B.goback_text+'</a>';
		setTimeout(function(){
				insertBackButton('.edit-php.post-type-b2bking_group .page-title-action', linkstext, 'codematrix-b2b-go-groups');
		}, 650);

		var linkstext3 = '<a href="'+codematrixB2B.b2bgroups_link+'" class="page-title-action codematrix-b2b-go-edit-groups">'+codematrixB2B.goback_text+'</a>';
		setTimeout(function(){
				insertBackButton('.post-php.post-type-b2bking_group .page-title-action', linkstext3, 'codematrix-b2b-go-edit-groups');
		}, 650);

		// GROUP RULES BACK BUTTON
		var linkstext4 = '<a href="'+codematrixB2B.group_rules_link+'" class="page-title-action codematrix-b2b-go-edit-grules">'+codematrixB2B.goback_text+'</a>';
		setTimeout(function(){
				insertBackButton('.post-php.post-type-b2bking_grule .page-title-action', linkstext4, 'codematrix-b2b-go-edit-grules');
		}, 650);

		$('body').on('click','.codematrix-b2b-go-edit-grules', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('edit_b2bking_grule');

				setTimeout(function(){
					insertBackButton('.post-php.post-type-b2bking_grule .page-title-action', linkstext4, 'codematrix-b2b-go-edit-grules');
				}, 650);
			}
		});

		// settings have changed, you should save them
		jQuery('.toplevel_page_b2bkingcore #codematrix-b2b-admin-wrapper input[type="checkbox"], .toplevel_page_b2bkingcore #codematrix-b2b-admin-wrapper input[type="radio"], .toplevel_page_b2bkingcore #codematrix-b2b-admin-wrapper input[type="color"], .toplevel_page_b2bkingcore #codematrix-b2b-admin-wrapper input[type="text"], .toplevel_page_b2bkingcore #codematrix-b2b-admin-wrapper select').on('change input', function(){
			jQuery('#codematrix-b2b-admin-submit').addClass('active');
			jQuery('#codematrix-b2b-admin-submit').val('Click to Save Settings');
		});

		jQuery('body').on('change', '.codematrix-b2b-group-payment-shipping-methods-container-element-method-checkbox', function(){
			jQuery('.codematrix-b2b-settings-button').addClass('active');
			jQuery('.codematrix-b2b-settings-button').text('Click to Save Settings');
		});

		// whitelabel
		var field = document.querySelector('[name="b2bking_whitelabel_pluginname_setting"]');
		if (field !== null && field !== undefined){
			field.addEventListener('keypress', function ( event ) {  
			   var key = event.keyCode;
			    if (key === 32) {
			      event.preventDefault();
			    }
			});
		}
		

		// CONVERSATION BACK BUTTON
		var linkstext5 = '<a href="'+codematrixB2B.conversations_link+'" class="page-title-action codematrix-b2b-go-edit-conversations">'+codematrixB2B.goback_text+'</a>';
		setTimeout(function(){
				insertBackButton('.post-php.post-type-b2bking_conversation .page-title-action', linkstext5, 'codematrix-b2b-go-edit-conversations');
		}, 650);

		$('body').on('click','.codematrix-b2b-go-edit-conversations', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('edit_b2bking_conversation');

				setTimeout(function(){
					insertBackButton('.post-php.post-type-b2bking_conversation .page-title-action', linkstext5, 'codematrix-b2b-go-edit-conversations');
				}, 650);
			}
		});

		// OFFER BACK BUTTON
		var linkstext6 = '<a href="'+codematrixB2B.offers_link+'" class="page-title-action codematrix-b2b-go-edit-offers">'+codematrixB2B.goback_text+'</a>';
		setTimeout(function(){
				insertBackButton('.post-php.post-type-b2bking_offer .page-title-action', linkstext6, 'codematrix-b2b-go-edit-offers');
		}, 650);

		$('body').on('click','.codematrix-b2b-go-edit-offers', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('edit_b2bking_offer');

				setTimeout(function(){
					insertBackButton('.post-php.post-type-b2bking_offer .page-title-action', linkstext6, 'codematrix-b2b-go-edit-offers');
				}, 650);
			}
		});

		// DYNAMIC RULES BACK BUTTON
		var linkstext7 = '<a href="'+codematrixB2B.dynamic_rules_link+'" class="page-title-action codematrix-b2b-go-edit-rules">'+codematrixB2B.goback_text+'</a>';
		setTimeout(function(){
				insertBackButton('.post-php.post-type-b2bking_rule .page-title-action', linkstext7, 'codematrix-b2b-go-edit-rules');
		}, 650);

		$('body').on('click','.codematrix-b2b-go-edit-rules', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('edit_b2bking_rule');

				setTimeout(function(){
					insertBackButton('.post-php.post-type-b2bking_rule .page-title-action', linkstext7, 'codematrix-b2b-go-edit-rules');
				}, 650);
			}
		});

		// REGISTRATION ROLES BACK BUTTON
		var linkstext8 = '<a href="'+codematrixB2B.roles_link+'" class="page-title-action codematrix-b2b-go-edit-roles">'+codematrixB2B.goback_text+'</a>';
		setTimeout(function(){
				insertBackButton('.post-php.post-type-b2bking_custom_role .page-title-action', linkstext8, 'codematrix-b2b-go-edit-roles');
		}, 650);

		$('body').on('click','.codematrix-b2b-go-edit-roles', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('edit_b2bking_custom_role');

				setTimeout(function(){
					insertBackButton('.post-php.post-type-b2bking_custom_role .page-title-action', linkstext8, 'codematrix-b2b-go-edit-roles');
				}, 650);
			}
		});

		// REGISTRATION FIELDS BACK BUTTON
		var linkstext9 = '<a href="'+codematrixB2B.roles_link+'" class="page-title-action codematrix-b2b-go-edit-fields">'+codematrixB2B.goback_text+'</a>';
		setTimeout(function(){
				insertBackButton('.post-php.post-type-b2bking_custom_field .page-title-action', linkstext9, 'codematrix-b2b-go-edit-fields');
		}, 650);

		$('body').on('click','.codematrix-b2b-go-edit-fields', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('edit_b2bking_custom_field');

				setTimeout(function(){
					insertBackButton('.post-php.post-type-b2bking_custom_field .page-title-action', linkstext9, 'codematrix-b2b-go-edit-fields');
				}, 650);
			}
		});

		$('body').on('click','.codematrix-b2b-groups-overview-business-card, .codematrix-b2b-go-edit-groups', function(e){
			if (codematrixB2B.ajax_pages_load === 'enabled'){
				e.preventDefault();
				pageSwitch('edit_b2bking_group');
				var linkstext2 = '<a href="'+codematrixB2B.groupspage+'" class="page-title-action codematrix-b2b-go-groups">'+codematrixB2B.goback_text+'</a>';

				setTimeout(function(){
					insertBackButton('.post-php.post-type-b2bking_group .page-title-action', linkstext2, 'codematrix-b2b-go-groups');
				}, 650);
			}
		});

		

		

		function initializeElements(){

			// Move header to top of page
			jQuery('#wpbody-content').prepend(jQuery('#codematrix-b2b-admin-header-bar').detach());

			/* Customers */
			//initialize admin customers table if function exists (we are in the Customers panel)
			if (typeof $('#codematrix-b2b-customers-table').DataTable === "function") { 
				if (parseInt(codematrixB2B.b2bking_customers_panel_ajax_setting) !== 1){
					$('#codematrix-b2b-customers-table').DataTable({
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
			                "url": codematrixB2B.datatables_folder+codematrixB2B.purchase_lists_language_option+'.json'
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
	                                    if(codematrixB2B.pdf_download_font !== 'standard'){
	                                        pdfMake.fonts = {
	                                            Customfont: {
	                                                normal: codematrixB2B.pdf_download_font,
	                                                bold: codematrixB2B.pdf_download_font,
	                                                italics: codematrixB2B.pdf_download_font,
	                                                bolditalics: codematrixB2B.pdf_download_font
	                                            }
	                                        };
	                                        doc.defaultStyle = {
	                                            font: 'Customfont'
	                                        };
	                                    }
	                                }
	                            },
	                            { extend: 'print', className: buttonclass, text: codematrixB2B.print, exportOptions: { columns: ":visible" } },
			                    { extend: 'colvis', className: buttonclass, text: codematrixB2B.edit_columns },
			                ]
			            },
			        });

			        
				} else {
		       		$('#codematrix-b2b-customers-table').DataTable({
		       			"retrieve": true,
		       			"language": {
		       			    "url": codematrixB2B.datatables_folder+codematrixB2B.purchase_lists_language_option+'.json'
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
		       		   			security: codematrixB2B.security,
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
                                        if(codematrixB2B.pdf_download_font !== 'standard'){
                                            pdfMake.fonts = {
                                                Customfont: {
                                                    normal: codematrixB2B.pdf_download_font,
                                                    bold: codematrixB2B.pdf_download_font,
                                                    italics: codematrixB2B.pdf_download_font,
                                                    bolditalics: codematrixB2B.pdf_download_font
                                                }
                                            };
                                            doc.defaultStyle = {
                                                font: 'Customfont'
                                            };
                                        }
                                    }
                                },
                                { extend: 'print', className: buttonclass, text: codematrixB2B.print, exportOptions: { columns: ":visible" } },
			                    { extend: 'colvis', className: buttonclass, text: codematrixB2B.edit_columns },
			                ]
			            },

		            });
				}

				// Custom toolbar bindings for customers table
				if ($('#codematrix-b2b-customers-table').length) {
					var customersTable = $('#codematrix-b2b-customers-table').DataTable();

					// Clear any saved search state on page load
					customersTable.search('').draw();
					$('#codematrix-b2b-customers-search-input').val('');

					// Replace empty-table message with image on each draw;
					// also re-inject the length wrapper inside dataTables_info (DT overwrites it on draw)
					var noProductsImg = $('#codematrix-b2b-customers-table').data('noproducts-img');
					customersTable.on('draw', function() {
						var $empty = $('#codematrix-b2b-customers-table tbody td.dataTables_empty');
						if ($empty.length) {
							$empty.html('<img src="' + noProductsImg + '" class="codematrix-b2b-customers-noresults-image" alt=""><span class="codematrix-b2b-customers-noresults-text">' + codematrixB2B.no_customers_found + '</span>');
						}
						// Re-prepend the length wrapper if DT wiped it
						if (!$('#codematrix-b2b-customers-length-wrapper').parent().is('#codematrix-b2b-customers-table_info')) {
							$('#codematrix-b2b-customers-table_info').prepend($lengthWrapper);
						}
					});

					// Clicking a pending approval badge navigates to the registration data section
					$(document).on('click', '#codematrix-b2b-customers-table .codematrix-b2b-approval-badge.codematrix-b2b-approval-badge--pending', function(e) {
						if ($(e.target).closest('a').length) { return; } // let the inner <a> handle it naturally
						var href = $(this).find('a').attr('href');
						if (href) { window.location.href = href; }
					});

					// CRM Hub icons — open CRM panel modal via AJAX
					$(document).on('click', '#codematrix-b2b-customers-table .codematrix-b2b-crm-icon', function(e) {
						e.stopPropagation();
						var tab = $(this).data('tab') || 'overview';
						var userId = $(this).data('user-id');
						Swal.fire({
							width: 700,
							padding: 0,
							backdrop: 'rgba(15,17,23,0.25)',
							showCloseButton: true,
							showConfirmButton: false,
							customClass: { popup: 'codematrix-b2b-crm-swal-popup', closeButton: 'codematrix-b2b-crm-close-btn' },
							showClass: { popup: 'codematrix-b2b-crm-swal-enter', backdrop: 'swal2-backdrop-show' },
							hideClass: { popup: 'codematrix-b2b-crm-swal-exit', backdrop: 'swal2-backdrop-hide' },
							didOpen: function() {
								Swal.showLoading();
								$.post(ajaxurl, { action: 'b2bking_crm_panel', security: codematrixB2B.security, user_id: userId, tab: tab }, function(response) {
									Swal.update({ html: response, showCloseButton: true, showConfirmButton: false });
									Swal.hideLoading();
								});
							}
						});
					});


					// Search toggle
					$('#codematrix-b2b-customers-search-toggle').on('click', function() {
						$('#codematrix-b2b-customers-search-input').toggleClass('codematrix-b2b-customers-search-collapsed');
						if (!$('#codematrix-b2b-customers-search-input').hasClass('codematrix-b2b-customers-search-collapsed')) {
							$('#codematrix-b2b-customers-search-input').focus();
						}
					});

					$('#codematrix-b2b-customers-search-input').on('keyup', function() {
						customersTable.search(this.value).draw();
					});

					// Length select — injected before the info text once DataTables signals fully ready
					var $lengthSelect = $('<select id="codematrix-b2b-customers-length-select" class="codematrix-b2b-customers-toolbar-select"><option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option></select>');
					// Use delegation — direct binding gets wiped by jQuery cleanData when DT rewrites the info div
					$(document).on('change', '#codematrix-b2b-customers-length-select', function() {
						customersTable.page.len($(this).val()).draw();
					});
					var $lengthWrapper = $('<div id="codematrix-b2b-customers-length-wrapper" class="codematrix-b2b-customers-length-wrapper"></div>')
						.append($('<span class="codematrix-b2b-customers-length-label">Rows:</span>'))
						.append($lengthSelect);
					$('#codematrix-b2b-customers-table').one('init.dt', function() {
						$lengthSelect.val(customersTable.page.len());
						$('#codematrix-b2b-customers-table_info').prepend($lengthWrapper);
					});
					// Export dropdown
					$('#codematrix-b2b-customers-export-toggle').on('click', function(e) {
						e.stopPropagation();
						$('#codematrix-b2b-customers-export-menu').toggle();
					});
					$('.codematrix-b2b-customers-dropdown-item').on('click', function() {
						customersTable.button('.buttons-' + $(this).data('export')).trigger();
						$('#codematrix-b2b-customers-export-menu').hide();
					});
					$(document).on('click.codematrix_b2b_customers_export_close', function(e) {
						if (!$(e.target).closest('#codematrix-b2b-customers-export-toggle, #codematrix-b2b-customers-export-menu').length) {
							$('#codematrix-b2b-customers-export-menu').hide();
						}
					});

					// Column visibility — custom dropdown using DataTables column API
					function codematrixB2BBuildCustomersColumnVisibilityMenu() {
						var $menu = $('#codematrix-b2b-customers-column-visibility-menu').empty();
						customersTable.columns().every(function() {
							var col = this;
							var title = $(col.header()).text().trim();
							$('<button class="codematrix-b2b-customers-dropdown-item codematrix-b2b-customers-column-visibility-item">')
								.toggleClass('codematrix-b2b-customers-column-visibility-active', col.visible())
								.text(title)
								.on('click', function(e) {
									e.stopPropagation();
									col.visible(!col.visible());
									$(this).toggleClass('codematrix-b2b-customers-column-visibility-active', col.visible());
								})
								.appendTo($menu);
						});
					}

					$('#codematrix-b2b-customers-column-visibility-toggle').on('click', function(e) {
						e.stopPropagation();
						codematrixB2BBuildCustomersColumnVisibilityMenu();
						$('#codematrix-b2b-customers-column-visibility-menu').toggle();
					});

					$(document).on('click.codematrix_b2b_customers_colvis_close', function(e) {
						if (!$(e.target).closest('#codematrix-b2b-customers-column-visibility-toggle, #codematrix-b2b-customers-column-visibility-menu').length) {
							$('#codematrix-b2b-customers-column-visibility-menu').hide();
						}
					});
				}
			}

			// CRM Panel tab switching
			$(document).off('click.codematrix_b2b_crm_tab').on('click.codematrix_b2b_crm_tab', '.codematrix-b2b-crm-tab-btn', function() {
				var $btn = $(this);
				var $panel = $(this).closest('.codematrix-b2b-crm-panel');
				$panel.find('.codematrix-b2b-crm-tab-btn').removeClass('active');
				$btn.addClass('active');
				$panel.find('.codematrix-b2b-crm-tab-pane').removeClass('active');
				$panel.find('.codematrix-b2b-crm-tab-pane[data-tab="'+$btn.data('tab')+'"]').addClass('active');
			});

			// CRM Notes save
			$(document).off('click.codematrix_b2b_crm_notes').on('click.codematrix_b2b_crm_notes', '.codematrix-b2b-crm-save-notes', function() {
				var $btn = $(this);
				var userId = $btn.data('user-id');
				var notes = $btn.closest('.codematrix-b2b-crm-notes-wrap').find('.codematrix-b2b-crm-notes-textarea').val();
				var $status = $btn.siblings('.codematrix-b2b-crm-notes-status');
				$btn.prop('disabled', true);
				$.post(ajaxurl, { action: 'b2bking_crm_save_notes', security: codematrixB2B.security, user_id: userId, notes: notes }, function(response) {
					$btn.prop('disabled', false);
					$status.text(response.success ? codematrixB2B.saved : codematrixB2B.error).fadeIn().delay(2000).fadeOut();
				});
			});

			// CRM Files: download registration file
			$(document).off('click.codematrix_b2b_crm_download_registration').on('click.codematrix_b2b_crm_download_registration', '.codematrix-b2b-crm-file-dl-reg', function() {
				var att = $(this).data('attachment');
				if (parseInt(codematrixB2B.download_go_to_file) === 1) {
					$.post(ajaxurl, { action: 'b2bkinghandledownloadrequest', security: codematrixB2B.security, attachment: att }, function(url) {
						var a = document.createElement('a'); a.href = url; a.download = url.split('/').pop(); document.body.appendChild(a); a.click(); a.remove();
					});
				} else if (parseInt(codematrixB2B.download_go_to_file) === 2) {
					window.open(codematrixB2B.adminurl + 'upload.php?item=' + att, '_blank');
				} else {
					var a = document.createElement('a'); a.href = codematrixB2B.ajaxurl + '?action=b2bkinghandledownloadrequest&security=' + codematrixB2B.security + '&attachment=' + att; a.download = ''; document.body.appendChild(a); a.click(); a.remove();
				}
			});

			// CRM Files: download uploaded CRM file
			$(document).off('click.codematrix_b2b_crm_download_file').on('click.codematrix_b2b_crm_download_file', '.codematrix-b2b-crm-file-dl', function() {
				var att = $(this).data('attachment');
				var uid = $(this).data('user-id');
				$.post(ajaxurl, { action: 'b2bking_crm_download_file', security: codematrixB2B.security, attachment_id: att, user_id: uid }, function(response) {
					if (response.success && response.data.url) {
						var a = document.createElement('a'); a.href = response.data.url; a.download = response.data.url.split('/').pop(); document.body.appendChild(a); a.click(); a.remove();
					}
				});
			});


			// CRM Files: view file in new tab (no forced download)
			$(document).off('click.codematrix_b2b_crm_view_file').on('click.codematrix_b2b_crm_view_file', '.codematrix-b2b-crm-file-view', function() {
				var att = $(this).data('attachment');
				var uid = $(this).data('user-id');
				$.post(ajaxurl, { action: 'b2bking_crm_download_file', security: codematrixB2B.security, attachment_id: att, user_id: uid }, function(response) {
					if (response.success && response.data.url) {
						window.open(response.data.url, '_blank');
					}
				});
			});

			// CRM Files: remove file association
			$(document).off('click.codematrix_b2b_crm_remove_file').on('click.codematrix_b2b_crm_remove_file', '.codematrix-b2b-crm-file-del', function() {
				var att = $(this).data('attachment');
				var uid = $(this).data('user-id');
				var $row = $(this).closest('.codematrix-b2b-crm-file-row');
				$.post(ajaxurl, { action: 'b2bking_crm_remove_file', security: codematrixB2B.security, attachment_id: att, user_id: uid }, function(response) {
					if (response.success) { $row.fadeOut(150, function() { $row.remove(); }); }
				});
			});

			// CRM Files: upload via WP Media Library
			$(document).off('click.codematrix_b2b_crm_upload_file').on('click.codematrix_b2b_crm_upload_file', '.codematrix-b2b-crm-upload-btn', function(e) {
				e.preventDefault();
				var $btn = $(this);
				var uid = $btn.data('user-id');
				if (typeof wp === 'undefined' || !wp.media) { return; }
				var frame = wp.media({ title: codematrixB2B.select_file, button: { text: codematrixB2B.use_file }, multiple: false });
				frame.on('select', function() {
					var att = frame.state().get('selection').first().toJSON();
					$.post(ajaxurl, { action: 'b2bking_crm_upload_file', security: codematrixB2B.security, attachment_id: att.id, user_id: uid }, function(response) {
						if (response.success) {
							if (typeof Swal !== 'undefined' && Swal.isVisible()) {
								Swal.showLoading();
								$.post(ajaxurl, { action: 'b2bking_crm_panel', security: codematrixB2B.security, user_id: uid, tab: 'files' }, function(html) {
									Swal.update({ html: html, showCloseButton: true, showConfirmButton: false });
									Swal.hideLoading();
								});
							} else {
								jQuery(window).off('beforeunload');
								window.location.reload();
							}
						}
					});
				});
				frame.open();
			});

			// Dashboard
			if ($(".codematrix-b2b-preloader").val()!== undefined){
				if (jQuery('#b2bking_admin_dashboard-css').val() === undefined){
					// add it to page
					jQuery('#chartist-css').after('<link rel="stylesheet" id="b2bking_admin_dashboard-css" href="'+codematrixB2B.dashboardstyleurl+'" media="all">');
				}
				jQuery('#b2bking_admin_dashboard-css').prop('disabled', false);

				setTimeout(function(){
					// hide preloader and show page
					$(".codematrix-b2b-preloader").fadeOut();
					$(".codematrix-b2b-dashboard-page-wrapper").show();

					if (jQuery('body').hasClass('b2bking_page_b2bking_reports')){
						// reports
					} else {
						// dashboard
						// draw chart
						drawDashboardSalesChart();
						$('#codematrix-b2b-dashboard-days-select').change(drawDashboardSalesChart);
					}
					
					//failsafe in case the page did not show, try again in 50 ms
					setTimeout(function(){
						dashboardFailsafe();
					}, 60);	
					setTimeout(function(){
						dashboardFailsafe();
					}, 110);
					setTimeout(function(){
						dashboardFailsafe();
					}, 150);
					setTimeout(function(){
						dashboardFailsafe();
					}, 350);		
					
				}, 35);
				
			} else {
				jQuery('#b2bking_admin_dashboard-css').prop('disabled', true);
			}

			// reports
			// load first chart in reports
			setTimeout(function(){
				$('#codematrix-b2b-reports-quick-link-this-month').click();
			}, 150);

			setRegistrationFieldsOpacity();

			// toolbar
			let toolbarhtml = codematrixB2B.toolbarhtml;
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
			let searchbarhtml = codematrixB2B.searchbarhtml;
			if ( ($('body').hasClass('post-type-b2bking_offer') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_offer') ){
				jQuery(searchbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			if ( ($('body').hasClass('post-type-b2bking_conversation') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_conversation') ){
				jQuery(searchbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			if ( ($('body').hasClass('post-type-b2bking_rule') && $('body').hasClass('b2bking_page_initial')) || $('body').hasClass('b2bking_page_b2bking_rule') ){
				jQuery(searchbarhtml).insertBefore('.tablenav.top .tablenav-pages');
			}
			/*
			// add registration form shortcodes button
			if ($('body').hasClass('post-type-b2bking_custom_field') && $('body').hasClass('b2bking_page_initial')){
				jQuery('<button id="codematrix-b2b-registration-form-shortcode-button" type="button"><span class="dashicons dashicons-id-alt"></span></span> &nbsp;&nbsp;'+codematrixB2B.registration_form_shortcodes_text+'</button>').insertBefore('.tablenav.top .tablenav-pages');
				jQuery('.tablenav-pages').css('display','none');
			} else {
				if ($('body').hasClass('b2bking_page_b2bking_custom_field') && $('body').hasClass('b2bking_page_not_initial')){
					jQuery('<button id="codematrix-b2b-registration-form-shortcode-button" type="button"><span class="dashicons dashicons-id-alt"></span> &nbsp;&nbsp;'+codematrixB2B.registration_form_shortcodes_text+'</button>').insertBefore('.tablenav.top .tablenav-pages');
					jQuery('.tablenav-pages').css('display','none');
				}
			}
			if ($('body').hasClass('post-type-b2bking_custom_role') && $('body').hasClass('b2bking_page_initial')){
				jQuery('<button id="codematrix-b2b-registration-form-shortcode-button" type="button"><span class="dashicons dashicons-id-alt"></span></span> &nbsp;&nbsp;'+codematrixB2B.registration_form_shortcodes_text+'</button>').insertBefore('.tablenav.top .tablenav-pages');
				jQuery('.tablenav-pages').css('display','none');
			} else {
				if ($('body').hasClass('b2bking_page_b2bking_custom_role') && $('body').hasClass('b2bking_page_not_initial')){
					jQuery('<button id="codematrix-b2b-registration-form-shortcode-button" type="button"><span class="dashicons dashicons-id-alt"></span> &nbsp;&nbsp;'+codematrixB2B.registration_form_shortcodes_text+'</button>').insertBefore('.tablenav.top .tablenav-pages');
					jQuery('.tablenav-pages').css('display','none');
				}
			}
			jQuery('<button id="codematrix-b2b-registration-form-shortcode-button" type="button"><span class="dashicons dashicons-id-alt"></span></span> &nbsp;&nbsp;'+codematrixB2B.registration_form_shortcodes_text+'</button>').insertAfter('.codematrix-b2b-registration-settings-tab h2.block.header .content');
			jQuery('<button id="b2bking_bulkorder_form_shortcode_button" type="button"><span class="dashicons dashicons-id-alt"></span></span> &nbsp;&nbsp;'+codematrixB2B.bulkorder_form_shortcodes_text+'</button>').insertAfter('.b2bking_bulkordersettings_tab h2.block.header .content');
			*/
		}

		function initializeOnB2BKingCorePageLoad(){
			// run default WP ADMIN JS FILES
			$.ajax({ url: codematrixB2B.inlineeditpostjsurl, dataType: "script", });
			$.ajax({ url: codematrixB2B.commonjsurl, dataType: "script", });

			/* sort drag drop backend */
	 		if (parseInt(jQuery('.post-type-b2bking_custom_field').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_custom_field').length) !== 0){
	 			enableSortableType('b2bking_custom_field');
	 		}

	 		if (parseInt(jQuery('.post-type-b2bking_custom_role').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_custom_role').length) !== 0){
	 			enableSortableType('b2bking_custom_role');
	 		}

	 		if (parseInt(jQuery('.post-type-b2bking_quote_field').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_quote_field').length) !== 0){
	 			enableSortableType('b2bking_quote_field');
	 		}

		}

		function dashboardFailsafe(){
			if ($(".codematrix-b2b-dashboard-page-wrapper").css('display') !== 'block'){

				if (jQuery('body').hasClass('b2bking_page_b2bking_reports')){
					// reports
					setTimeout(function(){
						$(".codematrix-b2b-dashboard-page-wrapper").show();

					}, 50);	
				} else {
					// dashboard
					setTimeout(function(){
						$(".codematrix-b2b-dashboard-page-wrapper").show();
						drawDashboardSalesChart();
					}, 50);	
				}

			}
		}


		function reportsSetChart(preload = 'yes'){

			if (preload === 'yes'){
				showReportsPreloader();
			}

			let customers = jQuery('#codematrix-b2b-reports-customer-filter').val();
			let firstday = jQuery('.codematrix-b2b-reports-date-from').val();
			let lastday = jQuery('.codematrix-b2b-reports-date-to').val();

			// if dates are set
			if (firstday !== '' && lastday !== ''){

				// get data
				var datavar = {
		            action: 'b2bking_reports_get_data',
		            security: codematrixB2B.security,
		            customers: customers,
		            firstday: firstday,
		            lastday: lastday,
		        };

				$.post(ajaxurl, datavar, function(response){

					let data = response.split('*');

					let labels = JSON.parse(data[0]);
					let grosssalestotal = JSON.parse(data[1]);
					let netsalestotal = JSON.parse(data[2]);
					let ordernumbers = JSON.parse(data[3]);

					let grossSalesWc = data[4];
					let netTotalWc = data[5];
					let orderNumber = data[6];
					let itemsPurchased = data[7];
					let averageOrderValue = data[8];
					let refundAmount = data[9];
					let couponsAmount = data[10];
					let shippingCharges = data[11];
					

					$('.codematrix-b2b-reports-gross-sales, .codematrix-b2b-dashboard-total-sales-today').html(grossSalesWc);
					$('.codematrix-b2b-reports-net-sales').html(netTotalWc);
					$('.codematrix-b2b-reports-orders-count, .codematrix-b2b-dashboard-orders-today').html(orderNumber);
					$('.codematrix-b2b-reports-items-purchased').html(itemsPurchased);

					$('.codematrix-b2b-reports-average-order-value').html(averageOrderValue);
					$('.codematrix-b2b-reports-refund-amount').html(refundAmount);
					$('.codematrix-b2b-reports-coupons-amount').html(couponsAmount);
					$('.codematrix-b2b-reports-shipping-charges').html(shippingCharges);

					drawReportsSalesChart(labels, netsalestotal, ordernumbers, grosssalestotal);

					// save data for CSV export
					latestReportsData = data;

				});
			}
		}

		function triggerUpdateModal(){
			Swal.fire({
			  title: '<strong>-</strong>',
			  width: 534,
			  html: codematrixB2B.upgradehtml,			    
			  showCloseButton: true,
			  showCancelButton: false,
			  showConfirmButton: false,
			  customClass: {
			    icon: 'codematrix-b2b-registration-shortcodes-icon',
			    title: 'codematrix-b2b-upgrade-modal-title',
			    container: 'codematrix-b2b-upgrade-modal',
			  }
			});
		}

		// add target blank to b2bking upgrade
		$('.codematrix-b2b-upgrade-to-premium').attr('target','_blank');

		$('body').on('click', '.codematrix-b2b-upgrade-modal-trigger', function(){
			triggerUpdateModal();
		});
		
		$('body').on('click', '#codematrix-b2b-reports-export-button', function(){
			triggerUpdateModal();
		});

		function createDownloadReport(format){
			let data = latestReportsData;

			let labels = JSON.parse(data[0]);
			let grosssalestotal = JSON.parse(data[1]);
			let netsalestotal = JSON.parse(data[2]);
			let ordernumbers = JSON.parse(data[3]);

			let itemnumbers = JSON.parse(data[12]);
			let refunds = JSON.parse(data[13]);
			let coupons = JSON.parse(data[14]);
			let shipping = JSON.parse(data[15]);

			// show table temporarily
			jQuery('#codematrix-b2b-reports-export-table').css('display','');

			// clear existing table info 
			jQuery('#codematrix-b2b-reports-export-table tbody tr').remove();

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

				jQuery('#codematrix-b2b-reports-export-table tbody').append(row);
			});

			// make table into datatables
			let filen = 'report-'+jQuery('.codematrix-b2b-reports-date-from').val()+'-to-'+jQuery('.codematrix-b2b-reports-date-to').val();
			var reportstable = jQuery('#codematrix-b2b-reports-export-table').DataTable({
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
			jQuery('#codematrix-b2b-reports-export-table').css('display','none');

		}

		$('body').on('click', '.codematrix-b2b-reports-quick-link' ,function(){
		   	let quicklink = jQuery(this).prop('hreflang');

		   	if (quicklink === 'thismonth'){
		   		var date = new Date(), y = date.getFullYear(), m = date.getMonth();
		   		var firstDay = new Date(y, m, 1);
		   		var lastDay = new Date(y, m + 1, 0);

		   	}

		   	if (quicklink === 'lastmonth'){
		   		var date = new Date(), y = date.getFullYear(), m = date.getMonth()-1;

		   		var firstDay = new Date(y, m, 1);
		   		var lastDay = new Date(y, m + 1, 0);
		   	}

		   	if (quicklink === 'thisyear'){
		   		var date = new Date(), y = date.getFullYear();
		   		var firstDay = new Date(y, 0, 1);
		   		var lastDay = new Date(y, 11, 31);

		   	}
		   	if (quicklink === 'lastyear'){
		   		var date = new Date(), y = date.getFullYear()-1;
		   		var firstDay = new Date(y, 0, 1);
		   		var lastDay = new Date(y, 11, 31);
		   	}

		   	var day = firstDay.getDate();
		   	if (day<10) { day="0"+day;}

		   	var month = firstDay.getMonth()+1;
		   	if (month<10) { month="0"+month;}

		   	jQuery('.codematrix-b2b-reports-date-from').val(firstDay.getFullYear()+'-'+month+'-'+day);

		   	var day = lastDay.getDate();
		   	if (day<10) { day="0"+day;}

		   	var month = lastDay.getMonth()+1;
		   	if (month<10) { month="0"+month;}

		   	jQuery('.codematrix-b2b-reports-date-to').val(lastDay.getFullYear()+'-'+month+'-'+day);

		   	reportsSetChart();
		   
		});

		$('body').on('change', '.codematrix-b2b-reports-date-input', function(){
			reportsSetChart();
		});
		$('body').on('change', '#codematrix-b2b-reports-customer-filter', function(){
			reportsSetChart();
		});

		function showReportsPreloader(){
			$('.codematrix-b2b-reports-loader').show();
			$('.ct-charts, #codematrix-b2b-reports-metrics-row-primary, #codematrix-b2b-reports-metrics-row-secondary').css('opacity', 0.12);
			// minimum time between show / hide, otherwise looks wrong
			lastReportsLoadingTime = Date.now();
		}
		function drawReportsSalesChart(labelsdraw, salestotal, ordernumbers, commissiontotal){

			// hide preloader only if minimum 250 ms for good effect
			if (lastReportsLoadingTime === 0 || (Date.now()-lastReportsLoadingTime) > 250 ){

				// First, hide preloader
				$('.codematrix-b2b-reports-loader').hide();
				$('.ct-charts, #codematrix-b2b-reports-metrics-row-primary, #codematrix-b2b-reports-metrics-row-secondary').css('opacity', 1);

				// Second draw chart
				if ($(".codematrix-b2b-reports-page-wrapper").val()!== undefined ){

				    $('#codematrix-b2b-dashboard-period-button').text($('#codematrix-b2b-reports-customer-filter option:selected').text());

				    var chart = new Chartist.Line('.campaign', {
				        labels: labelsdraw,
				        series: [
				            salestotal,commissiontotal
				        ]
				    }, {
				        low: 0,
				        high: Math.max(commissiontotal,salestotal),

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
				                return codematrixB2BDashboard.currency_symbol + (value / 1);
				            }
				        },
				    });

				    var chart = new Chartist.Line('.campaign2', {
				        labels: labelsdraw,
				        series: [
				            [],ordernumbers
				        ]
				    }, {
				        low: 0,
				        high: Math.max(ordernumbers),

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
				        var defs = ctx.svg.elem('defs');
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

				    var chart = [chart];

				}
		   	
		   	} else {

				// try again later
				setTimeout(function(){
					drawReportsSalesChart(labelsdraw, salestotal, ordernumbers, commissiontotal);
				}, 100);
			}

		}

		function drawDashboardSalesChart(){
		    var selectValue = parseInt($('#codematrix-b2b-dashboard-days-select').val());
		    $('#codematrix-b2b-dashboard-period-button').text($('#codematrix-b2b-dashboard-days-select option:selected').text());

		    if (selectValue === 0){
		        $('.codematrix-b2b-dashboard-total-sales-seven-days,.codematrix-b2b-dashboard-total-sales-thirtyone-days, .codematrix-b2b-dashboard-orders-seven-days, .codematrix-b2b-dashboard-orders-thirtyone-days, .codematrix-b2b-dashboard-customers-seven-days, .codematrix-b2b-dashboard-customers-thirtyone-days, .codematrix-b2b-dashboard-net-earnings-seven-days, .codematrix-b2b-dashboard-net-earnings-thirtyone-days').css('display', 'none');
		        $('.codematrix-b2b-dashboard-total-sales-today, .codematrix-b2b-dashboard-orders-today, .codematrix-b2b-dashboard-customers-today, .codematrix-b2b-dashboard-net-earnings-today').css('display', 'block');
		    } else if (selectValue === 1){
		        $('.codematrix-b2b-dashboard-total-sales-today,.codematrix-b2b-dashboard-total-sales-thirtyone-days, .codematrix-b2b-dashboard-orders-today, .codematrix-b2b-dashboard-orders-thirtyone-days, .codematrix-b2b-dashboard-customers-today, .codematrix-b2b-dashboard-customers-thirtyone-days, .codematrix-b2b-dashboard-net-earnings-today, .codematrix-b2b-dashboard-net-earnings-thirtyone-days').css('display', 'none');
		        $('.codematrix-b2b-dashboard-total-sales-seven-days, .codematrix-b2b-dashboard-orders-seven-days, .codematrix-b2b-dashboard-customers-seven-days, .codematrix-b2b-dashboard-net-earnings-seven-days').css('display', 'block');
		    } else if (selectValue === 2){
		        $('.codematrix-b2b-dashboard-total-sales-today,.codematrix-b2b-dashboard-total-sales-seven-days, .codematrix-b2b-dashboard-orders-today, .codematrix-b2b-dashboard-orders-seven-days, .codematrix-b2b-dashboard-customers-today, .codematrix-b2b-dashboard-customers-seven-days, .codematrix-b2b-dashboard-net-earnings-today, .codematrix-b2b-dashboard-net-earnings-seven-days').css('display', 'none');
		        $('.codematrix-b2b-dashboard-total-sales-thirtyone-days, .codematrix-b2b-dashboard-orders-thirtyone-days, .codematrix-b2b-dashboard-customers-thirtyone-days, .codematrix-b2b-dashboard-net-earnings-thirtyone-days').css('display', 'block');
		    }

		    if (selectValue === 0){
		        // set label
		        var labelsdraw = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'];
		        // set series
		        var seriesdrawb2b = codematrixB2BDashboard.hours_sales_b2b.concat();
		        var seriesdrawb2c = codematrixB2BDashboard.hours_sales_b2c.concat();

		    } else if (selectValue === 1){
		        // set label
		        var date = new Date();
		        var d = date.getDate();
		        var labelsdraw = [d-6, d-5, d-4, d-3, d-2, d-1, d];
		        labelsdraw.forEach(myFunction);
		        function myFunction(item, index) {
		          if (parseInt(item)<=0){
		            let last = new Date();
		            let month = last.getMonth()-1;
		            let year = last.getFullYear();
		            let lastMonthDays = new Date(year, month, 0).getDate();
		            labelsdraw[index] = lastMonthDays+item;
		          }
		        }
		        // set series
		        var seriesdrawb2b = codematrixB2BDashboard.days_sales_b2b.concat();
		        var seriesdrawb2c = codematrixB2BDashboard.days_sales_b2c.concat();
		        seriesdrawb2b.splice(7,24);
		        seriesdrawb2c.splice(7,24);
		        seriesdrawb2b.reverse();
		        seriesdrawb2c.reverse();
		    } else if (selectValue === 2){
		        // set label
		        var labelsdraw = [];
		        let i = 0;
		        while (i<32){
		            let now = new Date();
		            let pastDate = new Date(now.setDate(now.getDate() - i));
		            let day = pastDate.getDate();
		            labelsdraw.unshift(day);
		            i++;
		        }
		        // set series
		        var seriesdrawb2b = codematrixB2BDashboard.days_sales_b2b.concat();
		        var seriesdrawb2c = codematrixB2BDashboard.days_sales_b2c.concat();
		        seriesdrawb2b.reverse();
		        seriesdrawb2c.reverse();
		    }

		    if (parseInt(codematrixB2BDashboard.b2bking_demo) === 1){
		    	labelsdraw = [1, 2, 3, 4, 5, 6, 7, 8];
		    	seriesdrawb2b = [0, 5, 6, 8, 25, 9, 8, 24];
		    	seriesdrawb2c = [0, 3, 1, 2, 8, 1, 5, 1];
		    }

		    var chart = new Chartist.Line('.campaign', {
		        labels: labelsdraw,
		        series: [
		            seriesdrawb2b,
		            seriesdrawb2c
		        ]
		    }, {
		        low: 0,
		        high: Math.max(seriesdrawb2c, seriesdrawb2b),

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
		                return codematrixB2BDashboard.currency_symbol + (value / 1);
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
		        var defs = ctx.svg.elem('defs');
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

		    var chart = [chart];
		}

		$('#toplevel_page_b2bkingcore a').on('click', function(e){
			// check list of pages with ajax switch. If page is in list, prevent default and load via ajax
			// make sure current page is a b2bking page but not settings

			if (codematrixB2B.ajax_pages_load === 'enabled'){
				let location = $(this).prop('href');
				let page = location.split('page=b2bking_');
				let switchto = page[1];


				if (availablepages.includes(switchto) && (pageSlug.startsWith('b2bking') || codematrixB2B.current_post_type.startsWith('b2bking') )){
					// prevent link click
					e.preventDefault();
					pageSwitch(switchto);

					// change link classes
					$('#adminmenu #toplevel_page_b2bkingcore').find('.current').each(function(i){
						$(this).removeClass('current');
					});
					$(this).addClass('current');
					$(this).parent().addClass('current');
					$(this).blur();
				}

				// edit post type
				page = location.split('post_type=');
				switchto = page[1];

				if (availableposts.includes(switchto) && (pageSlug.startsWith('b2bking') || codematrixB2B.current_post_type.startsWith('b2bking') ) ){
					// prevent link click
					e.preventDefault();
					pageSwitch('edit_'+switchto);

					// change link classes
					$('#adminmenu #toplevel_page_b2bkingcore').find('.current').each(function(i){
						$(this).removeClass('current');
					});
					$(this).addClass('current');
					$(this).parent().addClass('current');
					$(this).blur();
				}
			}
		});

		// separate stock variable
		$('body').on('change', '.b2bking_separate_stock select', quantityseparatestockvariable);

		function quantityseparatestockvariable(){
			
			let val = $(this).val();
			let id = $(this).attr('id');
			let fieldnr = id.split('_')[3];

			if (val === 'yes'){
				$('.variable_stock_b2b_'+fieldnr+'_field').css('display','block');
				$('.variable_stock_b2b_'+fieldnr+'_field').removeClass('b2bking_hidden_wrapper');

			} else if (val === 'no'){
				$('.variable_stock_b2b_'+fieldnr+'_field').css('display','none');
			}

		}

		// separate stock simple
		quantityseparatestocksimple();
		$('#_separate_stock_quantities_b2b').on('change', quantityseparatestocksimple);
		$('.inventory_tab').on('click', quantityseparatestocksimple);

		function quantityseparatestocksimple(){
			
			let val = $('#_separate_stock_quantities_b2b').val();
			if (val === 'yes'){
				$('._stock_b2b_field').css('display','block');
			} else if (val === 'no'){
				$('._stock_b2b_field').css('display','none');
			}

		}


		// activate plugin
		$('#b2bking-activate-license').on('click', function(){
			var datavar = {
	            action: 'b2bkingactivatelicense',
	            email: $('input[name="b2bking_license_email_setting"]').val(),
	            key: $('input[name="b2bking_license_key_setting"]').val(),
	            security: codematrixB2B.security,
	        };
	        
	        const toast = Swal.mixin({
	          toast: true,
	          position: 'center',
	          showConfirmButton: false,
	          timerProgressBar: true,
	          didOpen: (toast) => {
	            toast.addEventListener('mouseenter', Swal.stopTimer)
	            toast.addEventListener('mouseleave', Swal.resumeTimer)
	          }
	        })

	        toast.fire({
	          icon: 'info',
	          title: codematrixB2B.sending_request
	        });

			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){
					$('#codematrix-b2b-admin-submit').click();
				} else {

					Swal.fire(
	    	            codematrixB2B.issue_occurred, 
	    	            response, 
	    	            "warning"
	    	        );
				}
			});
		});


		$('#b2bking_clear_caches_button').on('click', function(){
			var datavar = {
	            action: 'b2bkingclearcaches',
	            security: codematrixB2B.security,
	        };

			const toast = Swal.mixin({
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

			toast.fire({
			  icon: 'info',
			  title: codematrixB2B.caches_are_clearing
			});
			      
			$.post(ajaxurl, datavar, function(response){
				Swal.fire(
    	            codematrixB2B.caches_have_cleared, 
    	            "", 
    	            "success"
    	        );
			});

		});

		// Quote fields
		$("body.post-type-b2bking_quote_field .wrap a.page-title-action").after('&nbsp;<a href="'+codematrixB2B.quote_fields_link+'" class="page-title-action">'+codematrixB2B.view_quote_fields+'</a>');

		// In admin emails, modify email path for theme folder.
		if (($('#woocommerce_b2bking_new_customer_email_enabled').val() !== undefined)||($('#woocommerce_b2bking_your_account_approved_email_enabled').val() !== undefined)||($('#woocommerce_b2bking_new_customer_requires_approval_email_enabled').val() !== undefined)||($('#woocommerce_b2bking_new_message_email_enabled').val() !== undefined)){
			var text = $('.template_html').html();
			var newtext = text.replace("/woocommerce/", "/");
			$('.template_html').html(newtext);
			$('.template_html p a:nth-child(2)').remove();
			$('.template_html a').remove();
		}

		/* Special Groups: B2C Users and Guests - Payment and Shipping Methods */
		$('body').on('click', '.codematrix-b2b-b2c-special-group-container-save-settings-button', function(){
			var datavar = {
	            action: 'b2bking_b2c_special_group_save_settings',
	            security: codematrixB2B.security,
	        };

    		$("input:checkbox").each(function(){
    			let name = $(this).attr('name');
    			if ($(this).is(':checked')){
    				datavar[name] = 1;
    			} else {
    				datavar[name] = 0;
    			}
            });

			const toast = Swal.mixin({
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

			toast.fire({
			  icon: 'info',
			  title: codematrixB2B.saving
			});

			jQuery('.codematrix-b2b-settings-button').removeClass('active');
			jQuery('.codematrix-b2b-settings-button').text('Save Settings');
	        
			$.post(ajaxurl, datavar, function(response){
				const toast = Swal.mixin({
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

				toast.fire({
				  icon: 'success',
				  title: codematrixB2B.settings_saved
				});
			});

		})

		$('.b2bking_email_offer_button').on('click', function(){

			Swal.fire({
			  title: codematrixB2B.are_you_sure,
			  text: codematrixB2B.email_offer_confirm,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#20d580',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: codematrixB2B.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
			  		// show alert
	    			var datavar = {
	    	            action: 'b2bkingemailoffer',
	    	            security: codematrixB2B.security,
	    	            offerid: $('#post_ID').val(),
	    	            offerlink: codematrixB2B.offers_endpoint_link,
	    	        };

	    			$.post(ajaxurl, datavar, function(response){
	    				Swal.fire(
	        	            codematrixB2B.email_has_been_sent, 
	        	            "", 
	        	            "success"
	        	        );
	    			});
			  }
			});
			
		});

		$('.b2bking_make_offer').on('click', function(){
			
			window.location = codematrixB2B.new_offer_link+'&quote='+$('#post_ID').val();

		});
		

		// download offer
		$('.b2bking_download_offer_button').on('click', function(){

			var logoimg = codematrixB2B.offers_logo;

			var imgToExport = document.getElementById('b2bking_img_logo');
			var canvas = document.createElement('canvas');
	        canvas.width = imgToExport.width; 
	        canvas.height = imgToExport.height; 
	        canvas.getContext('2d').drawImage(imgToExport, 0, 0);
	  		var dataURL = canvas.toDataURL("image/png"); 

	  		// get all thumbnails 
	  		var thumbnails = [];
	  		var thumbnr = 0;
	  		if (parseInt(codematrixB2B.offers_images_setting) === 1){
		  		// get field;
		  		let field = $('#b2bking_offers_thumbnails_str').val();
		  		let itemsArray = field.split('|');
		  		// foreach condition, add condition, add new item
		  		itemsArray.forEach(function(item){
		  			if (item !== 'no'){
		  				var idimg = 'b2bking_img_logo'+thumbnr;
  						var imgToExport = document.getElementById(idimg);
  						var canvas = document.createElement('canvas');
  				        canvas.width = imgToExport.width; 
  				        canvas.height = imgToExport.height; 
  				        canvas.getContext('2d').drawImage(imgToExport, 0, 0);
  				  		let datau = canvas.toDataURL("image/png"); 
  				  		thumbnr++;
  				  		thumbnails.push(datau);
		  			} else {
		  				thumbnails.push('no');
		  			}
		  		});
		  	}

		  	var names = $('#b2bking_offers_names_str').val();
		  	let namesArray = names.split('*|||*');
		  	var namenr=0;

		  	thumbnr = 0;
			var customtext = jQuery('#codematrix-b2b-offer-customtext-textarea').val();
			var customtexttitle = codematrixB2B.offer_custom_text;
			if (customtext.length === 0){
				customtexttitle = '';
			}

			var bodyarray = [];
			bodyarray.push([{ text: codematrixB2B.item_name, style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: codematrixB2B.item_quantity, style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: codematrixB2B.unit_price, style: 'tableHeader', margin: [7, 7, 7, 7] }, { text: codematrixB2B.item_subtotal, style: 'tableHeader', margin: [7, 7, 7, 7] }]);

			// get values
			jQuery('.codematrix-b2b-offer-line-number').each(function(i){
				let tempvalues = [];

				// let namevalue = jQuery(this).find('.codematrix-b2b-offer-item-name option:selected').text();
				let namevalue = namesArray[namenr];
				namenr++;

				if (parseInt(codematrixB2B.offers_images_setting) === 1){
					if (thumbnails[thumbnr] !== 'no'){
						// add name + images
						tempvalues.push([{ text: namevalue, margin: [7, 7, 7, 7] },{
								image: thumbnails[thumbnr],
								width: 40,
								margin: [15, 5, 5, 5]
							}]);
					} else {
						// add name only
						tempvalues.push({ text: namevalue, margin: [7, 7, 7, 7] });
					}
					thumbnr++;
				} else {
					// add name only
					tempvalues.push({ text: namevalue, margin: [7, 7, 7, 7] });
				}




				tempvalues.push({ text: jQuery(this).find('.codematrix-b2b-offer-item-quantity').val(), margin: [7, 7, 7, 7] });
				tempvalues.push({ text: jQuery(this).find('.codematrix-b2b-offer-item-price').val(), margin: [7, 7, 7, 7] });
				tempvalues.push({ text: jQuery(this).find('.codematrix-b2b-item-subtotal').text(), margin: [7, 7, 7, 7] });
				bodyarray.push(tempvalues);

				console.log(tempvalues);
			});

			console.log(bodyarray);


			bodyarray.push(['','',{ text: codematrixB2B.offer_total+': ', margin: [7, 7, 7, 7], bold: true },{ text: jQuery('#codematrix-b2b-offer-total-text-number').text(), margin: [7, 7, 7, 7], bold: true }]);

			let imgobj = {
						image: dataURL,
						width: 150,
						margin: [0, 0, 0, 30],
					};


			var contentarray =[
					{ text: codematrixB2B.offer_details, fontSize: 14, bold: true, margin: [0, 20, 0, 20] },
					{
						style: 'tableExample',
						table: {
							headerRows: 1,
							widths: ['*', '*', '*', '*'],
							body: bodyarray,
						},
						layout: 'lightHorizontalLines'
					},
					{ text: codematrixB2B.offer_go_to, link: codematrixB2B.offers_endpoint_link, decoration: 'underline', fontSize: 13, bold: true, margin: [0, 20, 40, 8], alignment:'right' },
					{ text: customtexttitle, fontSize: 14, bold: true, margin: [0, 50, 0, 8] },
					{ text: customtext, fontSize: 12, bold: false, margin: [0, 8, 0, 8] },

					
				];

			if (logoimg.length !== 0){
				contentarray.unshift(imgobj);
			}

			var customContentCenter1 = codematrixB2B.custom_content_center_1;
			var customContentCenter2 = codematrixB2B.custom_content_center_2;
			var customContentLeft1 = codematrixB2B.custom_content_left_1;
			var customContentLeft2 = codematrixB2B.custom_content_left_2;
			if (customContentCenter1.length !== 0){
				let customContent = { text: customContentCenter1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(customContent);
			}
			if (customContentCenter2.length !== 0){
				let customContent = { text: customContentCenter2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'center' };
				contentarray.unshift(customContent);
			}
			if (customContentLeft1.length !== 0){
				let customContent = { text: customContentLeft1, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(customContent);
			}
			if (customContentLeft2.length !== 0){
				let customContent = { text: customContentLeft2, fontSize: 12, bold: true, margin: [0, 12, 0, 12], alignment:'left' };
				contentarray.unshift(customContent);
			}

			var docDefinition = {
				content: contentarray
			};

			if(codematrixB2B.pdf_download_lang === 'thai'){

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


			pdfMake.createPdf(docDefinition).download('offer.pdf');

		});

		function ajaxPageReload(){
			// 1. Replace current page content with loader
			// add overlay and loader
			jQuery('#wpbody-content').prepend('<div id="codematrix-b2b-admin-overlay"><img class="codematrix-b2b-loader-icon" src="'+codematrixB2B.loaderurl+'">');

			// if pageslug contains user, remove it
			let slugsplit = window.location.href.split('&user=');
			let switchto = slugsplit[0].split('b2bking_')[1];
			let userid = 0;
			if (slugsplit[1] !== undefined){
				userid = slugsplit[1];
			}

			// 2. Get page content
			var datavar = {
	            action: 'b2bking_get_page_content',
	            security: codematrixB2B.security,
	            page: switchto,
	            userid: userid
	        };

			jQuery.post(ajaxurl, datavar, function(response){

				// response is the HTML content of the page
				jQuery('#wpbody-content').html(response);

				// initialize JS
				initializeElements();

				initializeOnB2BKingCorePageLoad();
			});
		}
	
		$('body').on('click', '.codematrix-b2b-logged-out-special-group-container-save-settings-button', function(){
			var datavar = {
	            action: 'b2bking_logged_out_special_group_save_settings',
	            security: codematrixB2B.security,
	        };

    		$("input:checkbox").each(function(){
    			let name = $(this).attr('name');
    			if ($(this).is(':checked')){
    				datavar[name] = 1;
    			} else {
    				datavar[name] = 0;
    			}
            });

           const toast = Swal.mixin({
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

           jQuery('.codematrix-b2b-settings-button').removeClass('active');
           jQuery('.codematrix-b2b-settings-button').text('Save Settings');

           toast.fire({
             icon: 'info',
             title: codematrixB2B.saving
           });
                 
           $.post(ajaxurl, datavar, function(response){
	           	const toast = Swal.mixin({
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

	           	toast.fire({
	           	  icon: 'success',
	           	  title: codematrixB2B.settings_saved
	           	});
           });

		});

		/* Conversations */
		// On load conversation, scroll to conversation end
		// if conversation exists
		if ($('#codematrix-b2b-conversation-messages-container').length){
			$("#codematrix-b2b-conversation-messages-container").scrollTop($("#codematrix-b2b-conversation-messages-container")[0].scrollHeight);
		}

		/* Product Category Visibility */
		// On clicking the "Add user button in the Product Category User Visibility table"
		$("#codematrix-b2b-category-add-user").on("click",function(){
			// Get username
			let username = $("#codematrix-b2b-all-users-dropdown").children("option:selected").text();
			// Get content and check if username already exists
			let content = $("#codematrix-b2b-category-users-textarea").val();
			let usersarray = content.split(',');
			let exists = 0;

			$.each( usersarray, function( i, val ) {
				if (val.trim() === username){
					exists = 1;
				}
			});

			if (exists === 1){
				// Show "Username already in the list" for 3 seconds
				$("#codematrix-b2b-category-add-user").text(codematrixB2B.username_already_list);
				setTimeout(function(){
					$("#codematrix-b2b-category-add-user").text(codematrixB2B.add_user);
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
				$("#codematrix-b2b-category-users-textarea").val(content);
			}
		});

		/* Product Visibility */
		// On page load, update product visibility options
		updateProductVisibilityOptions();

		// On Product Visibility option change, update product visibility options 
		$('#b2bking_product_visibility_override').change(function() {
			updateProductVisibilityOptions();
		});

		// Checks the selected Product Visibility option and hides or shows Automatic / Manual visibility options
		function updateProductVisibilityOptions(){
			let selectedValue = $("#b2bking_product_visibility_override").children("option:selected").val();
			if(selectedValue === "manual") {
		      	$("#codematrix-b2b-metabox-product-categories-wrapper").css("display","none");
		      	$("#b2bking_product_visibility_override_options_wrapper").css("display","block");
		   	} else if (selectedValue === "default"){
				$("#b2bking_product_visibility_override_options_wrapper").css("display","none");
				$("#codematrix-b2b-metabox-product-categories-wrapper").css("display","block");
			}
		}


		/* Dynamic Rules */
		// On page load, before everything, set up conditions from hidden field to selectors
		setUpConditionsFromHidden();
		// update dynamic pricing rules
		updateDynamicRulesOptionsConditions();

		// Initialize Select2s
		$('.post-type-b2bking_rule #codematrix-b2b-rule-select-who').select2();
		$('.post-type-b2bking_rule #codematrix-b2b-rule-select-applies').select2();

		showHideMultipleAgentsSelector();
		$('#b2bking_rule_select_agents_who').change(showHideMultipleAgentsSelector);
		function showHideMultipleAgentsSelector(){
			let selectedValue = $('#b2bking_rule_select_agents_who').val();
			if (selectedValue === 'multiple_options'){
				$('#b2bking_select_multiple_agents_selector').css('display','block');
			} else {
				$('#b2bking_select_multiple_agents_selector').css('display','none');
			}
		}

		// Value Condition Error - show discount everywhere
		jQuery('#publish').on('click', function(e){
			
			if (jQuery('#codematrix-b2b-dynamic-rule-discount-show-everywhere').is(':checked')){
			// check for value conditions

				let haveValueConditions = 'no';
				jQuery('.codematrix-b2b-rules-condition').each(function(){
					let value = jQuery(this).find('.codematrix-b2b-rules-condition-number').val();
					if(value !== ''){
						// check if condition is value condition
						let cond = jQuery(this).find('.codematrix-b2b-rules-condition-name').val();
						if (cond === 'cart_total_value'){
							haveValueConditions = 'yes';
						} 
						if (cond === 'category_product_value'){
							haveValueConditions = 'yes';
						} 
						if (cond === 'product_value'){
							haveValueConditions = 'yes';
						} 
					}
				});
				if (haveValueConditions === 'yes'){
					e.preventDefault();

	    				Swal.fire(
	        	            codematrixB2B.issue_occurred, 
	        	            codematrixB2B.value_conditions_error, 
	        	            "warning"
	        	        );
				}
				// if any value conditions, show error
			}
		});
		

		// initialize multiple products / categories selector as Select2
		$('.codematrix-b2b-select-multiple-product-categories-selector-select, .b2bking_select_multiple_users_selector_select').select2({'width':'100%', 'theme':'classic'});
		// show hide multiple products categories selector
		showHideMultipleProductsCategoriesSelector();
		$('#codematrix-b2b-rule-select-what').change(showHideMultipleProductsCategoriesSelector);
		$('#codematrix-b2b-rule-select-applies').change(showHideMultipleProductsCategoriesSelector);
		function showHideMultipleProductsCategoriesSelector(){
			let selectedValue = $('#codematrix-b2b-rule-select-applies').val();
			let hiddenwhat = ['replace_prices_quote','set_currency_symbol','payment_method_minmax_order','payment_method_discount','rename_purchase_order'];
			let selectedWhat = $('#codematrix-b2b-rule-select-what').val();
			if ( (selectedValue === 'multiple_options' && selectedWhat !== 'tax_exemption_user') || (selectedValue === 'excluding_multiple_options' && selectedWhat !== 'tax_exemption_user')){
				$('#codematrix-b2b-select-multiple-product-categories-selector').css('display','block');
			} else {
				$('#codematrix-b2b-select-multiple-product-categories-selector').css('display','none');
			}

			if (hiddenwhat.includes(selectedWhat)){
				$('#codematrix-b2b-select-multiple-product-categories-selector').css('display','none');
			}
		}

		showHideMultipleUsersSelector();
		$('#codematrix-b2b-rule-select-who').change(showHideMultipleUsersSelector);
		function showHideMultipleUsersSelector(){
			let selectedValue = $('#codematrix-b2b-rule-select-who').val();
			if (selectedValue === 'multiple_options'){
				$('#codematrix-b2b-select-multiple-users-selector').css('display','block');
			} else {
				$('#codematrix-b2b-select-multiple-users-selector').css('display','none');
			}
		}

		function setUpConditionsFromHidden(){
			// get all conditions
			let conditions = $('#codematrix-b2b-rule-select-conditions').val();
			if (conditions === undefined) {
				conditions = '';
			}

			if(conditions.trim() !== ''){  
				let conditionsArray = conditions.split('|');
				let i=1;
				// foreach condition, create selectors
				conditionsArray.forEach(function(item){
					let conditionDetails = item.split(';');
					// if condition not empty
					if (conditionDetails[0] !== ''){
						$('.codematrix-b2b-rules-condition-name.codematrix-b2b-condition-identifier_'+i).val(conditionDetails[0]);
						$('.codematrix-b2b-rules-condition-operator.codematrix-b2b-condition-identifier_'+i).val(conditionDetails[1]);
						$('.codematrix-b2b-rules-condition-number.codematrix-b2b-condition-identifier_'+i).val(conditionDetails[2]);
						addNewCondition(i, 'programatically');
						i++;
					}
				});
			}
		}

		// Read the numeric suffix from a condition identifier class.
		// Example: codematrix-b2b-condition-identifier_2 -> 2.
		function getConditionNumber(element){
			if (!element || !element.className) {
				return null;
			}

			const classNames = element.className.toString().split(/\s+/);
			const identifierClass = classNames.find(function(className) {
				return /^codematrix-b2b-condition-identifier_\d+$/.test(className);
			});

			if (!identifierClass) {
				return null;
			}

			const match = identifierClass.match(/_(\d+)$/);
			return match ? parseInt(match[1], 10) : null;
		}

		// On clicking "add condition" in Dynamic rule
		$('body').on('click', '.codematrix-b2b-rules-condition-add', function(event) {
			event.preventDefault();

			const currentNumber = getConditionNumber(this);
			if (currentNumber === null) {
				return;
			}

			addNewCondition(currentNumber);
		});

		function addNewCondition(currentNumber = 1){
			const nextNumber = currentNumber + 1;
			const currentAddButton = '.codematrix-b2b-rules-condition-add.codematrix-b2b-condition-identifier_' + currentNumber;

			// Add a delete button to the current condition.
			$(currentAddButton).after('<button type="button" class="codematrix-b2b-dynamic-rule-condition-delete-button codematrix-b2b-condition-identifier_' + currentNumber + '">' + codematrixB2B.delete + '</button>');

			// Add the next condition using the same classes as the initial row.
			$('#codematrix-b2b-rules-condition-number-' + currentNumber).after(
				'<div id="codematrix-b2b-rules-condition-number-' + nextNumber + '" class="codematrix-b2b-rules-condition">' +
					'<select class="codematrix-b2b-rules-condition-name codematrix-b2b-condition-identifier_' + nextNumber + '">' +
						'<option value="cart_total_quantity" selected="selected">' + codematrixB2B.cart_total_quantity + '</option>' +
						'<option value="cart_total_value">' + codematrixB2B.cart_total_value + '</option>' +
						'<option value="category_product_quantity">' + codematrixB2B.category_product_quantity + '</option>' +
						'<option value="category_product_value">' + codematrixB2B.category_product_value + '</option>' +
						'<option value="product_quantity">' + codematrixB2B.product_quantity + '</option>' +
						'<option value="product_value">' + codematrixB2B.product_value + '</option>' +
					'</select>' +
					'<select class="codematrix-b2b-rules-condition-operator codematrix-b2b-condition-identifier_' + nextNumber + '">' +
						'<option value="greater">' + codematrixB2B.greater + '</option>' +
						'<option value="equal">' + codematrixB2B.equal + '</option>' +
						'<option value="smaller">' + codematrixB2B.smaller + '</option>' +
					'</select>' +
					'<input type="number" step="0.00001" class="codematrix-b2b-rules-condition-number codematrix-b2b-condition-identifier_' + nextNumber + '" placeholder="' + codematrixB2B.enter_quantity_value + '">' +
					'<button type="button" class="codematrix-b2b-rules-condition-add codematrix-b2b-condition-identifier_' + nextNumber + '">' + codematrixB2B.add_condition + '</button>' +
				'</div>'
			);

			// Remove the previous add button: only the final row gets one.
			$(currentAddButton).remove();

			// Refresh available options and the serialized hidden field.
			updateDynamicRulesOptionsConditions();
		}

		// On clicking "delete condition" in Dynamic rule
		$('body').on('click', '.codematrix-b2b-dynamic-rule-condition-delete-button', function(event) {
			event.preventDefault();

			const currentNumber = getConditionNumber(this);
			if (currentNumber === null) {
				return;
			}

			$('#codematrix-b2b-rules-condition-number-' + currentNumber).remove();
			updateConditionsHiddenField();
		});

		// On Rule selector change, update dynamic rule conditions
		$('#codematrix-b2b-rule-select-what, #codematrix-b2b-rule-select-who, #codematrix-b2b-rule-select-applies, #b2bking_rule_select, #codematrix-b2b-rule-select-showtax, #codematrix-b2b-rules-container-tax-shipping').change(function() {
			updateDynamicRulesOptionsConditions();
		});

		function updateDynamicRulesOptionsConditions(){
			$('#codematrix-b2b-rules-applies-replaced-container, #b2bking_rule_select_who_replaced_container').css('display','none');
			// Hide one-time fee
			$('#codematrix-b2b-rules-one-time-option').css('display','none');
			// Hide all condition options
			$('.codematrix-b2b-rules-condition-name option').css('display','none');
			// Hide quantity/value
			$('#codematrix-b2b-rules-container-quantity-value').css('display','none');
			// Hide currency
			$('#codematrix-b2b-rules-container-currency').css('display','none');
			// Hide payment methods
			$('#codematrix-b2b-rules-container-payment-methods, #codematrix-b2b-rules-container-payment-methods_minmax, #codematrix-b2b-rules-container-payment-methods_percentamount').css('display','none');
			// Hide countries and requires
			$('#codematrix-b2b-rules-container-countries, #codematrix-b2b-rules-container-requires, #codematrix-b2b-rules-container-show-tax').css('display','none');
			// Hide tax name
			$('#codematrix-b2b-rules-container-tax-name, #b2bking_container_tax_taxable, #codematrix-b2b-rules-container-tax-shipping, #codematrix-b2b-rules-container-tax-shipping-rate, #b2bking_container_tiered_price, #b2bking_container_rulepriority').css('display','none');
			// Hide discount checkbox
			$('.b2bking_dynamic_rule_minimum_all_checkbox_container, .codematrix-b2b-rules-discount-checkbox, .b2bking_dynamic_rule_quotes_checkbox_container, .codematrix-b2b-rules-discount-info, .b2bking_minimum_options_information_box').css('display','none');
			$('#codematrix-b2b-rules-container-discount-name').css('display','none');
			$('.codematrix-b2b-rules-discount-label, .codematrix-b2b-rules-label_minimum, .codematrix-b2b-rules-label_quotes').css('display','none');

			// conditions box text
			$('#b2bking_rule_conditions_information_box_text').text(codematrixB2B.conditions_apply_cumulatively);

			// Show all options
			$("#codematrix-b2b-rules-container-amount").css('display','inline-block');
			$('#codematrix-b2b-rules-container-applies').css('display','inline-block');
			// Show conditions + conditions info box
			$('#codematrix-b2b-rules-conditions-container').css('display','inline-block');
			$('.b2bking_rule_conditions_information_box').css('display','flex');

			let selectedWhat = $("#codematrix-b2b-rule-select-what").val();
			let selectedWho = $("#codematrix-b2b-rule-select-who").val();
			let selectedApplies = $("#codematrix-b2b-rule-select-applies").val();
			// Select Discount Amount or Percentage
			if (selectedWhat === 'discount_amount' || selectedWhat === 'discount_percentage'){
				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total'){
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category")){
				// if select Category also have: category_product_quantity and category_product_value
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value], .codematrix-b2b-rules-condition-name option[value=category_product_quantity], .codematrix-b2b-rules-condition-name option[value=category_product_value]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value  
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value], .codematrix-b2b-rules-condition-name option[value=product_quantity], .codematrix-b2b-rules-condition-name option[value=product_value]').css('display','block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'excluding_multiple_options' || selectedApplies === 'replace_ids'){
					$('.codematrix-b2b-rules-condition-name option').css('display','block');
					// conditions box text
					$('#b2bking_rule_conditions_information_box_text').text(codematrixB2B.conditions_multiselect);
				}
				// Show discount everywhere checkbox
				$('.codematrix-b2b-rules-discount-checkbox, .codematrix-b2b-rules-discount-info').css('display','flex');
				$('.codematrix-b2b-rules-discount-label').css('display','block');
				$('#codematrix-b2b-rules-container-discount-name').css('display','inline-block');

				$('#b2bking_container_rulepriority').css('display','block');

			} else if (selectedWhat === 'fixed_price'){
				if (selectedApplies === 'cart_total'){
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category")){
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=category_product_quantity]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=product_quantity]').css('display','block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=category_product_quantity], .codematrix-b2b-rules-condition-name option[value=product_quantity]').css('display','block');
					$('#b2bking_rule_conditions_information_box_text').text(codematrixB2B.conditions_multiselect);
				}

				$('#b2bking_container_rulepriority').css('display','block');

			} else if (selectedWhat === 'free_shipping'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount').css('display','none');
				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total'){
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category")){
				// if select Category also have: category_product_quantity and category_product_value
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value], .codematrix-b2b-rules-condition-name option[value=category_product_quantity], .codematrix-b2b-rules-condition-name option[value=category_product_value]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value 
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value], .codematrix-b2b-rules-condition-name option[value=product_quantity], .codematrix-b2b-rules-condition-name option[value=product_value]').css('display','block'); 
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					$('.codematrix-b2b-rules-condition-name option').css('display','block');
					$('#b2bking_rule_conditions_information_box_text').text(codematrixB2B.conditions_multiselect);
				}
			} else if (selectedWhat === 'tiered_price'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount').css('display','none');
				$('#b2bking_container_tiered_price').css('display','block');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');


			} else if (selectedWhat === 'hidden_price'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount').css('display','none');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');

			} else if (selectedWhat === 'quotes_products'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount').css('display','none');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');

				$('.b2bking_dynamic_rule_quotes_checkbox_container, .b2bking_quotes_options_information_box').css('display','flex');
				$('.codematrix-b2b-rules-label_quotes').css('display','block');

			} else if (selectedWhat === 'unpurchasable'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount').css('display','none');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');

			} else if (selectedWhat === 'required_multiple'){

				// Show discount everywhere checkbox
				$('.b2bking_dynamic_rule_minimum_all_checkbox_container, .b2bking_minimum_options_information_box').css('display','flex');
				$('.codematrix-b2b-rules-label_minimum').css('display','block');

				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total'){
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category")){
				// if select Category also have: category_product_quantity and category_product_value
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value], .codematrix-b2b-rules-condition-name option[value=category_product_quantity], .codematrix-b2b-rules-condition-name option[value=category_product_value]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value  
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value], .codematrix-b2b-rules-condition-name option[value=product_quantity], .codematrix-b2b-rules-condition-name option[value=product_value]').css('display','block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					$('.codematrix-b2b-rules-condition-name option').css('display','block');
					$('#b2bking_rule_conditions_information_box_text').text(codematrixB2B.conditions_multiselect);
				}

				$('#b2bking_container_rulepriority').css('display','block');


			} else if (selectedWhat === 'minimum_order' || selectedWhat === 'maximum_order' ) {
				// show Quantity/value
				$('#codematrix-b2b-rules-container-quantity-value').css('display','inline-block');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');

				// Show discount everywhere checkbox
				$('.b2bking_dynamic_rule_minimum_all_checkbox_container, .b2bking_minimum_options_information_box').css('display','flex');
				$('.codematrix-b2b-rules-label_minimum').css('display','block');

				$('#b2bking_container_rulepriority').css('display','block');

			} else if (selectedWhat === 'tax_exemption' ) {
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount').css('display','none');
				// show countries and requires
				$('#codematrix-b2b-rules-container-countries, #codematrix-b2b-rules-container-requires').css('display','inline-block');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
			} else if (selectedWhat === 'tax_exemption_user' ) {
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount').css('display','none');
				// Applies does not apply - hide
				$('#codematrix-b2b-rules-container-applies').css('display','none');
				// show countries and requires
				$('#codematrix-b2b-rules-container-countries, #codematrix-b2b-rules-container-requires, #codematrix-b2b-rules-container-show-tax').css('display','inline-block');
				if ($('#codematrix-b2b-rule-select-showtax').val() === 'display_only'){
					$('#codematrix-b2b-rules-container-tax-shipping').css('display','inline-block');
					if ($('#codematrix-b2b-rule-select-tax-shipping').val() === 'yes'){
						$('#codematrix-b2b-rules-container-tax-shipping-rate').css('display', 'inline-block');
					}
				}
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
			} else if (selectedWhat === 'add_tax_amount' || selectedWhat === 'add_tax_percentage' ) {
				// show one time
				$('#codematrix-b2b-rules-one-time-option').css('display','inline-block');
				// show tax name
				$('#codematrix-b2b-rules-container-tax-name').css('display','inline-block');
				$('#b2bking_container_tax_taxable').css('display','inline-block');

				if (selectedApplies === 'one_time' && selectedWhat === 'add_tax_percentage'){
					$('#codematrix-b2b-rules-container-tax-shipping').css('display','inline-block');
				}
				// if select Cart: cart_total_quantity and cart_total_value
				if (selectedApplies === 'cart_total' || selectedApplies === 'one_time'){
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value]').css('display','block');
				} else if (selectedApplies.startsWith("category")){
				// if select Category also have: category_product_quantity and category_product_value
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value], .codematrix-b2b-rules-condition-name option[value=category_product_quantity], .codematrix-b2b-rules-condition-name option[value=category_product_value]').css('display','block');
				} else if (selectedApplies.startsWith("product")){
				// if select Product also have: product_quantity and product_value  
					$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value], .codematrix-b2b-rules-condition-name option[value=product_quantity], .codematrix-b2b-rules-condition-name option[value=product_value]').css('display','block');
				} else if (selectedApplies === 'multiple_options' || selectedApplies === 'replace_ids'){
					$('.codematrix-b2b-rules-condition-name option').css('display','block');
					$('#b2bking_rule_conditions_information_box_text').text(codematrixB2B.conditions_multiselect);
				}

				$('#b2bking_container_rulepriority').css('display','block');

			} else if (selectedWhat === 'replace_prices_quote'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount, #codematrix-b2b-rules-container-applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
			} else if (selectedWhat === 'rename_purchase_order'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount, #codematrix-b2b-rules-container-applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#codematrix-b2b-rules-container-tax-name').css('display','inline-block');

				$('#codematrix-b2b-rules-container-payment-methods').css('display','inline-block');

			} else if (selectedWhat === 'set_currency_symbol'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-amount, #codematrix-b2b-rules-container-applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#codematrix-b2b-rules-container-currency').css('display','inline-block');
			} else if (selectedWhat === 'payment_method_minmax_order'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#codematrix-b2b-rules-container-payment-methods, #codematrix-b2b-rules-container-payment-methods_minmax').css('display','inline-block');
			}  else if (selectedWhat === 'payment_method_discount'){
				// How much does not apply - hide
				$('#codematrix-b2b-rules-container-applies').css('display','none');
				// hide Conditions input and available conditions text
				$('#codematrix-b2b-rules-conditions-container').css('display','none');
				$('.b2bking_rule_conditions_information_box').css('display','none');
				$('#codematrix-b2b-rules-container-payment-methods, #codematrix-b2b-rules-container-payment-methods_percentamount').css('display','inline-block');
			}  else if (selectedWhat === 'bogo_discount'){
				$('.codematrix-b2b-rules-condition-name option[value=cart_total_quantity], .codematrix-b2b-rules-condition-name option[value=cart_total_value], .codematrix-b2b-rules-condition-name option[value=category_product_quantity], .codematrix-b2b-rules-condition-name option[value=category_product_value]').css('display','block');
				$('.codematrix-b2b-rules-condition-name option[value=product_quantity], .codematrix-b2b-rules-condition-name option[value=product_value]').css('display','block');
				$('#b2bking_container_rulepriority').css('display','block');

			}

			if (selectedApplies === 'replace_ids' && selectedWhat !== 'tax_exemption_user'){
				$('#codematrix-b2b-rules-applies-replaced-container, #b2bking_rule_select_who_replaced_container').css('display','block');
			}

			if (selectedWho === 'replace_ids'){
				$('#codematrix-b2b-rules-applies-replaced-container').css('display','block');
			}

			// Check all conditions. If selected condition what is display none, change to Cart Total Quantity (available for all)
			$(".codematrix-b2b-rules-condition-name").each(function (i) {
				let selected = $(this).val();
				let selectedOption = $(this).find("option[value="+selected+"]");
				if (selectedOption.css('display')==='none'){
					$(this).val('cart_total_quantity');
				}
			});

			// Update Conditions
			updateConditionsHiddenField();
		}

		// On condition text change, update conditions hidden field
		$('body').on('input', '.codematrix-b2b-rules-condition-number, .codematrix-b2b-rules-condition-operator, .codematrix-b2b-rules-condition-name', function () {
			updateConditionsHiddenField();
		});

		function updateConditionsHiddenField(){
			// Clear condtions field
			$('#codematrix-b2b-rule-select-conditions').val('');
			// For each condition, if not empty, add to field
			let conditions = '';

			$(".codematrix-b2b-rules-condition-name").each(function (i) {
				const currentNumber = getConditionNumber(this);
				if (currentNumber === null) {
					return;
				}

				let numberField = $(".codematrix-b2b-rules-condition-number.codematrix-b2b-condition-identifier_" + currentNumber).val();
				if (numberField === undefined){
					numberField = '';
				}

				if (numberField.trim() !== ''){
					conditions+=$(this).val()+';';
					conditions+=$(".codematrix-b2b-rules-condition-operator.codematrix-b2b-condition-identifier_" + currentNumber).val()+';';
					conditions+=$(".codematrix-b2b-rules-condition-number.codematrix-b2b-condition-identifier_" + currentNumber).val()+'|';
				}
			});
			// remove last character
			conditions = conditions.substring(0, conditions.length - 1);
			$('#codematrix-b2b-rule-select-conditions').val(conditions);
		}

		/* Offers */

		if (codematrixB2B.current_post_type === 'b2bking_offer' || $('#b2bking_offer_access_metabox').length){
			// On load, retrieve offers
			var offerItemsCounter = 1;
			offerRetrieveHiddenField();
			offerCalculateTotals();
		}

		// When click "add item" add new offer item
		$('body').on('click', '.codematrix-b2b-offer-add-item-button', addNewOfferItem);
		
		// initialize offer select2
		$('.codematrix-b2b-offer-product-selector').select2();

		function addNewOfferItem(){
			// destroy select2
			$('.codematrix-b2b-offer-product-selector').select2();
			$('.codematrix-b2b-offer-product-selector').select2('destroy');

			let currentItem = offerItemsCounter;
			let nextItem = currentItem+1;
			offerItemsCounter++;
			$('#codematrix-b2b-offer-number-1').clone().attr('id', 'codematrix-b2b-offer-number-'+nextItem).insertBefore('#b2bking_addbefore_offer_spacer');
			// clear values from clone
			$('#codematrix-b2b-offer-number-'+nextItem+' .codematrix-b2b-offer-text-input').val('');
			$('#codematrix-b2b-offer-number-'+nextItem+' .codematrix-b2b-offer-product-selector').val('').trigger('change');

			$('#codematrix-b2b-offer-number-'+nextItem+' .codematrix-b2b-item-subtotal').text(codematrixB2B.currency_symbol+'0');
			// add delete button to new item
			$('<button type="button" class="secondary-button button codematrix-b2b-offer-delete-item-button">'+codematrixB2B.delete+'</button>').insertAfter('#codematrix-b2b-offer-number-'+nextItem+' .codematrix-b2b-offer-add-item-button');
			
			//reinitialize select2
			$('.codematrix-b2b-offer-product-selector').select2();
		}

		// on change item, set price per unit

		jQuery('body').on('change', '.codematrix-b2b-offer-product-selector', function($ab){
			let price = jQuery(this).find('option:selected').data('price');
			if (price !== '' && price !== undefined){
				$(this).parent().parent().find('.codematrix-b2b-offer-item-price').val(price);
				offerCalculateTotals();
			}
		});



		// On click "delete"
		$('body').on('click', '.codematrix-b2b-offer-delete-item-button', function(){
			$(this).parent().parent().remove();
			offerCalculateTotals();
			offerSetHiddenField();
		});

		// On quantity or price change, calculate totals
		$('body').on('input', '.codematrix-b2b-offer-item-quantity, .codematrix-b2b-offer-item-name, .codematrix-b2b-offer-item-price', function(){
			offerCalculateTotals();
			offerSetHiddenField();
		});
		
		function offerCalculateTotals(){
			var currencySymbolUsed = codematrixB2B.currency_symbol;
			if (currencySymbolUsed === 'ر.س'){
				currencySymbolUsed = codematrixB2B.modified_currency_symbol;
			}
			let total = 0;
			// foreach item calculate subtotal
			$('.codematrix-b2b-offer-item-quantity').each(function(){
				let quantity = $(this).val();
				let price = $(this).parent().parent().find('.codematrix-b2b-offer-item-price').val();
				if (quantity !== undefined && price !== undefined){
					// set subtotal
					total+=price*quantity;
					$(this).parent().parent().find('.codematrix-b2b-item-subtotal').text(currencySymbolUsed+Number((price*quantity).toFixed(4)));
				}
			});

			// finished, add up subtotals to get total
			$('#codematrix-b2b-offer-total-text-number').text(currencySymbolUsed+Number((total).toFixed(4)));
		}

		function offerSetHiddenField(){
			let field = '';
			// clear textarea
			$('#codematrix-b2b-admin-offer-textarea').val('');
			// go through all items and list them IF they have PRICE AND QUANTITY
			$('.codematrix-b2b-offer-item-quantity').each(function(){
				let quantity = $(this).val();
				let price = $(this).parent().parent().find('.codematrix-b2b-offer-item-price').val();
				if (quantity !== undefined && price !== undefined && quantity !== null && price !== null && quantity !== '' && price !== ''){
					// Add it to string
					let name = $(this).parent().parent().find('.codematrix-b2b-offer-item-name').val();
					if (name === undefined || name === ''){
						name = '(no title)';
					}
					field+= name+';'+quantity+';'+price+'|';
				}
			});

			// at the end, remove last character
			field = field.substring(0, field.length - 1);
			$('#codematrix-b2b-admin-offer-textarea').val(field);
		}

		function offerRetrieveHiddenField(){
			// get field;
			let field = $('#codematrix-b2b-admin-offer-textarea').val();
			let itemsArray = field.split('|');
			// foreach condition, add condition, add new item
			itemsArray.forEach(function(item){
				let itemDetails = item.split(';');
				if (itemDetails[0] !== undefined && itemDetails[0] !== ''){
					$('#codematrix-b2b-offer-number-'+offerItemsCounter+' .codematrix-b2b-offer-item-name').val(itemDetails[0]);
					$('#codematrix-b2b-offer-number-'+offerItemsCounter+' .codematrix-b2b-offer-item-quantity').val(itemDetails[1]);
					$('#codematrix-b2b-offer-number-'+offerItemsCounter+' .codematrix-b2b-offer-item-price').val(itemDetails[2]);
					addNewOfferItem();
				}
			});
			// at the end, remove the last Item added
			if (offerItemsCounter > 1){
				$('#codematrix-b2b-offer-number-'+offerItemsCounter).remove();
			}

		}

		/* USER SHIPPING AND PAYMENT METHODS PANEL */

		// On load, update 
		updateUserShippingPayment();
		// On change, update
		$('.codematrix-b2b-user-shipping-payment-methods-container-content-override-select').change(updateUserShippingPayment);

		function updateUserShippingPayment(){
			let selectedValue = $('.codematrix-b2b-user-shipping-payment-methods-container-content-override-select').val();
			if (selectedValue === 'default'){
				// hide shipping and payment methods
				$('.codematrix-b2b-user-payment-shipping-methods-container').css('display','none');
			} else if (selectedValue === 'manual'){
				// show shipping and payment methods
				$('.codematrix-b2b-user-payment-shipping-methods-container').css('display','flex');
			}
		}

		/* REGISTRATION FIELD */

		// On load, show hide user choices 
		showHideUserChoices();

		$('.codematrix-b2b-registration-field-bottom-field-type-select').change(showHideUserChoices);

		function showHideUserChoices(){
			let selectedValue = $('.codematrix-b2b-registration-field-bottom-field-type-select').val();
			if (selectedValue === 'select' || selectedValue === 'checkbox' || selectedValue === 'radio'){
				$('.codematrix-b2b-registration-field-bottom-user-choices').css('display','block');
			} else {
				$('.codematrix-b2b-registration-field-bottom-user-choices').css('display','none');
			}
		}

		/* USER REGISTRATION DATA - APPROVE REJECT */
		$('.codematrix-b2b-user-registration-user-data-container-element-approval_button_approve').on('click', function(){

			Swal.fire({
			  title: codematrixB2B.are_you_sure,
			  text: codematrixB2B.are_you_sure_approve,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#20d580',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: codematrixB2B.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
			  		var datavar = {
				            action: 'b2bkingapproveuser',
				            security: codematrixB2B.security,
				            chosen_group: $('.codematrix-b2b-user-registration-user-data-container-element_select_group').val(),
				            credit: $('#b2bking_approval_credit_user').val(),
				            salesagent: $('#salesking_assign_sales_agent').val(),
				            user: $('#codematrix-b2b-user-registration-data-id').val(),
				        };

						$.post(ajaxurl, datavar, function(response){
							location.reload();
						});
			  }
			});
		});

		$('.codematrix-b2b-user-registration-user-data-container-element-approval_button_reject').on('click', function(){

			Swal.fire({
			  title: codematrixB2B.are_you_sure,
			  text: codematrixB2B.are_you_sure_reject,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#3085d6',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: codematrixB2B.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
	  				var datavar = {
	  		            action: 'b2bkingrejectuser',
	  		            security: codematrixB2B.security,
	  		            user: $('#codematrix-b2b-user-registration-data-id').val(),
	  		        };

	  				$.post(ajaxurl, datavar, function(response){
	  					window.location = codematrixB2B.admin_url+'/users.php';
	  				});
			  }
			});

		});

		$('.codematrix-b2b-user-registration-user-data-container-element-approval_button_deactivate').on('click', function(){

			Swal.fire({
			  title: codematrixB2B.are_you_sure,
			  text: codematrixB2B.are_you_sure_deactivate,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#3085d6',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: codematrixB2B.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
					var datavar = {
			            action: 'b2bkingdeactivateuser',
			            security: codematrixB2B.security,
			            user: $('#codematrix-b2b-user-registration-data-id').val(),
			        };

					$.post(ajaxurl, datavar, function(response){
						location.reload();
					});
			  }
			});

		});

		// Download registration files
		$('.codematrix-b2b-user-registration-user-data-container-element-download').on('click', function(){
			let attachment = $(this).val();
			if (parseInt(codematrixB2B.download_go_to_file) === 1){
				var datavar = {
		            action: 'b2bkinghandledownloadrequest',
		            security: codematrixB2B.security,
		            attachment: attachment,
		        };

				$.post(ajaxurl, datavar, function(response){

					let url = response;
					var a = document.createElement("a");
					a.href = url;
					let fileName = url.split("/").pop();
					a.download = fileName;
					document.body.appendChild(a);
					a.click();
					window.URL.revokeObjectURL(url);
					a.remove();

				});
			} else if (parseInt(codematrixB2B.download_go_to_file) === 2){
				window.location = codematrixB2B.adminurl+'upload.php?item='+attachment;
			} else {
				window.location = ajaxurl + '?action=b2bkinghandledownloadrequest&attachment='+attachment+'&security=' + codematrixB2B.security;
			}


			
		});
		
		updateAddToBilling();
		$('#codematrix-b2b-custom-field-billing-connection-metabox-select').change(updateAddToBilling);
		// Billing field connection, show add to billing only if default connection is none
		function updateAddToBilling(){
			let billingConnectionSelected = $('#codematrix-b2b-custom-field-billing-connection-metabox-select').val();
			if (billingConnectionSelected === 'none' || billingConnectionSelected === 'billing_vat'){
				$('.codematrix-b2b-add-to-billing-container').css('display', '');
			} else {
				$('.codematrix-b2b-add-to-billing-container').css('display', 'none');
			}

			// Show VAT container only if selected billing connection is VAT
			if (billingConnectionSelected === 'billing_vat'){
				$('.codematrix-b2b-vat-container').css('display', 'flex');
			} else {
				$('.codematrix-b2b-vat-container').css('display', 'none');
			}

			if (billingConnectionSelected === 'custom_mapping'){
				$('.codematrix-b2b-custom-mapping-container').css('display', 'flex');
			}  else {
				$('.codematrix-b2b-custom-mapping-container').css('display', 'none');
			}
		}

		// show hide Registration Role Automatic Approval - show only if automatic approval is selected
		showHideAutomaticApprovalGroup();
		$('.codematrix-b2b-registration-role-element-select').change(showHideAutomaticApprovalGroup);
		function showHideAutomaticApprovalGroup(){
			let selectedValue = $('.codematrix-b2b-registration-role-element-select').val();
			if (selectedValue === 'automatic'){
				$('.codematrix-b2b-registration-role-automatic-approval-group-container').css('display','block');
			} else {
				$('.codematrix-b2b-registration-role-automatic-approval-group-container').css('display','none');
			}
		}

		// show hide multiple roles selector
		showHideMultipleRolesSelector();
		$('.codematrix-b2b-registration-field-top-column-registration-role-select').change(showHideMultipleRolesSelector);
		function showHideMultipleRolesSelector(){
			let selectedValue = $('.codematrix-b2b-registration-field-top-column-registration-role-select').val();
			if (selectedValue === 'multipleroles'){
				$('#codematrix-b2b-select-multiple-roles-selector').css('display','block');
			} else {
				$('#codematrix-b2b-select-multiple-roles-selector').css('display','none');
			}
		}

		// Tools
		// On clicking download price list
		$('#codematrix-b2b-download-products-button').on('click', function() {
		    window.location = ajaxurl + '?action=b2bkingdownloadpricelist&security=' + codematrixB2B.security;
	    });

	    // Download troubleshooting file
	    $('#b2bking_download_troubleshooting_button').on('click', function() {
		    window.location = ajaxurl + '?action=b2bkingdownloadtroubleshooting&security=' + codematrixB2B.security;
	    });

	    // On clicking set all users to group
	    $('#codematrix-b2b-set-users-in-group').on('click', function(){

			Swal.fire({
			  title: codematrixB2B.are_you_sure,
			  text: codematrixB2B.are_you_sure_set_users,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#20d580',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: codematrixB2B.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {

		  			var datavar = {
		  	            action: 'b2bkingbulksetusers',
		  	            security: codematrixB2B.security,
		  	            chosen_group: $('#codematrix-b2b-customer-group').val(),
		  	        };

		  			$.post(ajaxurl, datavar, function(response){
						Swal.fire(
		    	            codematrixB2B.users_have_been_moved, 
		    	            "", 
		    	            "success"
		    	        );
		  			});
			  }
			});

	    });

        // On clicking set category in bulk
        $('#codematrix-b2b-set-category-in-bulk').on('click', function(){
        
    		Swal.fire({
    		  title: codematrixB2B.are_you_sure,
    		  text: codematrixB2B.are_you_sure_set_categories,
    		  icon: 'warning',
    		  showCancelButton: true,
    		  confirmButtonColor: '#20d580',
    		  cancelButtonColor: '#e85347',
    		  confirmButtonText: codematrixB2B.yes_confirm
    		}).then((result) => {
    		  if (result.isConfirmed) {

  	    			var datavar = {
  	    	            action: 'b2bkingbulksetcategory',
  	    	            security: codematrixB2B.security,
  	    	            chosen_option: $('#b2bking_categorybulk').val(),
  	    	        };

  	    			$.post(ajaxurl, datavar, function(response){

						Swal.fire(
		    	            codematrixB2B.categories_have_been_set, 
		    	            "", 
		    	            "success"
		    	        );
  		        	});
    		  }
    		});
        });

        // On clicking set accounts as subaccounts
        $('#b2bking_set_accounts_as_subaccounts').on('click', function(){

    		Swal.fire({
    		  title: codematrixB2B.are_you_sure,
    		  text: codematrixB2B.are_you_sure_set_subaccounts,
    		  icon: 'warning',
    		  showCancelButton: true,
    		  confirmButtonColor: '#20d580',
    		  cancelButtonColor: '#e85347',
    		  confirmButtonText: codematrixB2B.yes_confirm
    		}).then((result) => {
    		  if (result.isConfirmed) {

		  			var datavar = {
		  	            action: 'b2bkingbulksetsubaccounts',
		  	            security: codematrixB2B.security,
		  	            option_first: $('#b2bking_set_user_subaccounts_first').val(),
		  	            option_second: $('#b2bking_set_user_subaccounts_second').val(),
		  	        };

		  			$.post(ajaxurl, datavar, function(response){
						Swal.fire(
		    	            codematrixB2B.subaccounts_have_been_set, 
		    	            "", 
		    	            "success"
		    	        );
		  			});
    		  }
    		});
        });

        // On clicking set accounts as regular accounts
        $('#b2bking_set_subaccounts_regular_button').on('click', function(){


    		Swal.fire({
    		  title: codematrixB2B.are_you_sure,
    		  text: codematrixB2B.are_you_sure_set_subaccounts_regular,
    		  icon: 'warning',
    		  showCancelButton: true,
    		  confirmButtonColor: '#20d580',
    		  cancelButtonColor: '#e85347',
    		  confirmButtonText: codematrixB2B.yes_confirm
    		}).then((result) => {
    		  if (result.isConfirmed) {

		  			var datavar = {
		  	            action: 'b2bkingbulksetsubaccountsregular',
		  	            security: codematrixB2B.security,
		  	            option_first: $('#b2bking_set_subaccounts_regular_input').val(),
		  	        };

		  			$.post(ajaxurl, datavar, function(response){
							Swal.fire(
			    	            codematrixB2B.subaccounts_have_been_set, 
			    	            "", 
			    	            "success"
			    	        );
		  			});
    		  }
    		});
        });

        // On clicking update b2bking user data (registration data)
        $('#b2bking_update_registration_data_button').on('click', function(){

			Swal.fire({
			  title: codematrixB2B.are_you_sure,
			  text: codematrixB2B.are_you_sure_update_user,
			  icon: 'warning',
			  showCancelButton: true,
			  confirmButtonColor: '#20d580',
			  cancelButtonColor: '#e85347',
			  confirmButtonText: codematrixB2B.yes_confirm
			}).then((result) => {
			  if (result.isConfirmed) {
			  		var fields = $('#codematrix-b2b-admin-user-fields-string').val();
		    		var fieldsArray = fields.split(',');

					var datavar = {
			            action: 'b2bkingupdateuserdata',
			            security: codematrixB2B.security,
			            userid: $('#codematrix-b2b-admin-user-id').val(),
			            field_strings: fields,
			        };

			        fieldsArray.forEach(myFunction);

			        function myFunction(item, index) {
			        	if (parseInt(item.length) !== 0){
			        		let value = $('input[name=b2bking_custom_field_'+item+']').val();
			        		if (value !== null){
			        			let key = 'field_'+item;
			        			datavar[key] = value;
			        		}
			        	}
			        }

					$.post(ajaxurl, datavar, function(response){
						if (response.startsWith('vatfailed')){

							Swal.fire(
			    	            codematrixB2B.issue_occurred, 
			    	            codematrixB2B.user_has_been_updated_vat_failed, 
			    	            "warning"
			    	        );

						} else {

							Swal.fire(
			    	            codematrixB2B.success, 
			    	            codematrixB2B.user_has_been_updated, 
			    	            "success"
			    	        );
						}

						
					});
			  }
			});
        });

        // on clicking "add tier" in the product page
        $('.b2bking_product_add_tier').on('click', function(){
        	var groupid = $(this).parent().find('.b2bking_groupid').val();
        	$('<span class="wrap codematrix-b2b-product-wrap"><input name="b2bking_group_'+groupid+'_pricetiers_quantity[]" placeholder="'+codematrixB2B.min_quantity_text+'" class="codematrix-b2b-tiered-pricing-element" type="number" step="any" min="0" /><input name="b2bking_group_'+groupid+'_pricetiers_price[]" placeholder="'+codematrixB2B.final_price_text+'" class="codematrix-b2b-tiered-pricing-element short wc_input_price" type="text"  /></span>').insertBefore($(this).parent());
        });

        // on clicking "add row" in the product page
        $('.b2bking_product_add_row').on('click', function(){
        	var groupid = $(this).parent().find('.b2bking_groupid').val();
        	$('<span class="wrap codematrix-b2b-custom-rows-wrap"><input name="b2bking_group_'+groupid+'_customrows_label[]" placeholder="'+codematrixB2B.label_text+'" class="codematrix-b2b-custom-row-element" type="text" /><input name="b2bking_group_'+groupid+'_customrows_text[]" placeholder="'+codematrixB2B.text_text+'" class="codematrix-b2b-custom-row-element" type="text" /></span>').insertBefore($(this).parent());
        });

        // on clicking "add tier" in the product variation page
        $('body').on('click', '.b2bking_product_add_tier_variation', function(event) {
        	var groupid = $(this).parent().find('.b2bking_groupid').val();
        	var variationid = $(this).parent().find('.b2bking_variationid').val();
            $('<span class="wrap codematrix-b2b-product-wrap-variation"><input name="b2bking_group_'+groupid+'_'+variationid+'_pricetiers_quantity[]" placeholder="'+codematrixB2B.min_quantity_text+'" class="codematrix-b2b-tiered-pricing-element-variation" type="number" step="any" min="0" /><input name="b2bking_group_'+groupid+'_'+variationid+'_pricetiers_price[]" placeholder="'+codematrixB2B.final_price_text+'" class="codematrix-b2b-tiered-pricing-element-variation short wc_input_price" type="text" /></span>').insertBefore($(this).parent());
        });

        $('#b2bking_b2b_pricing_variations').detach().insertAfter('option[value=delete_all]');
        // bulk edit variations
        $( '.wc-metaboxes-wrapper' ).on('change', '#field_to_edit', function(){
        	var doVariationAction = $( 'select.variation_actions' ).val();
        	if (doVariationAction.startsWith('b2bking')){
        		var value = prompt(woocommerce_admin_meta_boxes_variations.i18n_enter_a_value);
        		var values = doVariationAction.split('_');

        		var regularsale = values[1];
        		var productid = values[4];
        		var groupid = values[6];

				var datavar = {
		            action: 'b2bkingbulksetvariationprices',
		            security: codematrixB2B.security,
		            price: value,
		            regular_sale: regularsale,
		            product_id: productid,
		            group_id: groupid,
		        };

				$.post(ajaxurl, datavar, function(response){
					location.reload();
				});
        	}
        });

        // print user registration data
        $('#b2bking_print_user_data').on('click', function(){
        	var printContents = document.getElementById('codematrix-b2b-registration-data-container').innerHTML;
			var originalContents = document.body.innerHTML;

			document.body.innerHTML = printContents;

			window.print();

			document.body.innerHTML = originalContents;
        });

 	
 		// on click Select all
 		$('.b2bking_select_all_products_backend').on('click', function(){
 		    $('.codematrix-b2b-select-multiple-product-categories-selector-select').select2('destroy').find('optgroup:nth-child(2) option').prop('selected', 'selected').end().select2();
 		});
 		$('.b2bking_select_all_variations_backend').on('click', function(){
 		    $('.codematrix-b2b-select-multiple-product-categories-selector-select').select2('destroy').find('optgroup:nth-child(3) option').prop('selected', 'selected').end().select2();
 		});
 		$('.b2bking_select_all_categories_backend').on('click', function(){
 		    $('.codematrix-b2b-select-multiple-product-categories-selector-select').select2('destroy').find('optgroup:nth-child(1) option').prop('selected', 'selected').end().select2();
 		});
 		$('.codematrix-b2b-unselect_all_products_backend').on('click', function(){
 		    $(".codematrix-b2b-select-multiple-product-categories-selector-select").val(null).trigger("change");
 		});

 		// product and variation ID(s)
 		$('.b2bking_select_all_products_variations_backend').on('click', function(){
 		    $('#codematrix-b2b-rule-select-applies-replaced').val($('#b2bking_all_products_variations').val());
 		});
 		$('.b2bking_select_all_variations_variations_backend').on('click', function(){
 		    $('#codematrix-b2b-rule-select-applies-replaced').val($('#b2bking_all_variations_variations').val());
 		});
 		$('.codematrix-b2b-unselect_all_products_variations_backend').on('click', function(){
 		    $("#codematrix-b2b-rule-select-applies-replaced").val(null).trigger("change");
 		});

 		/* sort drag drop backend */

 		function enableSortableType(type){
 			jQuery('.post-type-b2bking_custom_field .wp-list-table tbody, .b2bking_page_b2bking_custom_field .wp-list-table tbody, .post-type-b2bking_quote_field .wp-list-table tbody,  .b2bking_page_b2bking_quote_field .wp-list-table tbody, .post-type-b2bking_custom_role .wp-list-table tbody,  .b2bking_page_b2bking_custom_role .wp-list-table tbody').sortable({
 			    placeholder: {
 			        element: function(currentItem) {
 			            var cols    =   jQuery(currentItem).children('td:visible').length + 1;
 			            return jQuery('<tr class="ui-sortable-placeholder"><td colspan="' + cols + '">&nbsp;</td></tr>')[0];
 			        },
 			        update: function(container, p) {
 			            return;
 			        }
 			    },

 			    'items': 'tr',
 			    'handle': ".codematrix-b2b-sort",
 			    'axis': 'y',
 			    'update' : function(e, ui) {
 			       
 			        var postType           =   type;
 			        var order               =   jQuery('#the-list').sortable('serialize');
 			        var queryString = { "action": "b2bking_update_sort_menu_order", "post_type" : postType, "order" : order};
 			        //send the data through ajax
 			        jQuery.ajax({
 			          type: 'POST',
 			          url: ajaxurl,
 			          data: queryString,
 			          cache: false,
 			          dataType: "html",
 			          success: function(data){
 						const toast = Swal.mixin({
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
 						toast.fire({
	        			  icon: 'success',
	        			  title: codematrixB2B.settings_saved
	        			});
 			          },
 			          error: function(html){

 			              }
 			        });
 			    }
 			});

 			tippy('.sort_order_tip', {
		       animation: 'shift-away',
		       theme: 'material',
		       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+codematrixB2B.sort_order_help_tip+'</span>',
		       allowHTML: true,
		    });

 			tippy('.form_preview_help_tip', {
		       animation: 'shift-away',
		       theme: 'material',
		       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+codematrixB2B.form_preview_help_tip+'</span>',
		       allowHTML: true,
		    });
		    

 			tippy('.b2bking_edit_icon_hover_placeholder, .b2bking_edit_icon_hover_label', {
		       animation: 'shift-away',
		       theme: 'material',
		       content: '<span style="text-align:center;line-height:15px;padding:0px;display:block;font-size:11px">'+codematrixB2B.quick_edit+'</span>',
		       allowHTML: true,
		    });

 		}
 		if (parseInt(jQuery('.post-type-b2bking_custom_field').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_custom_field').length) !== 0){
 			enableSortableType('b2bking_custom_field');
 		}
 		if (parseInt(jQuery('.post-type-b2bking_quote_field').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_quote_field').length) !== 0){
 			enableSortableType('b2bking_quote_field');
 		}
 		if (parseInt(jQuery('.post-type-b2bking_custom_role').length) !== 0 || parseInt(jQuery('.b2bking_page_b2bking_custom_role').length) !== 0){
 			enableSortableType('b2bking_custom_role');
 		}

	 	/* registration fields opacity */
	 	function setRegistrationFieldsOpacity(){
 		 	jQuery('tr.type-b2bking_custom_field, tr.type-b2bking_custom_role, tr.type-b2bking_offer, tr.type-b2bking_grule, tr.type-b2bking_rule, tr.type-b2bking_quote_field').each(function(){
 		 		let row = $(this);
 				let checkbox = $(this).find('.codematrix-b2b-status .codematrix-b2b-switch-input');
 				if (checkbox.is(':checked')){
 					row.css('opacity','1');
 				} else {
 					row.css('opacity','0.45');
 				}
 			});
	 	}
	 	
		jQuery('body').on('change', '.codematrix-b2b-switch-input', function(){
			setRegistrationFieldsOpacity();

			// call ajax
			var datavar = {
	            action: 'b2bkingchangefield',
	            enabled: $(this).is(':checked'),
	            security: codematrixB2B.security,
	            fieldid: $(this).attr('id').split('_')[3]
	        };

	        var checkbox = $(this);

	        // for dynamic rules, show/hide "disabled / draft" status.
	        let poststate = $(this).parent().parent().parent().find('.type-b2bking_rule .post-state');
	        if (datavar.enabled){
	        	$(poststate).text(codematrixB2B.enabled);
	        } else {
	        	$(poststate).text(codematrixB2B.disabled);
	        }

	        	        
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					// if rules, delay further to also clear rule caches, clear cache only once
					if (jQuery('.type-b2bking_rule').length > 0){

						// rules page, must clear cache
						rulesInQueue--; // one less rule in queue

						// clear caches only if there are no more rules in queue
						if (rulesInQueue <= 0){
							rulesInQueue = 0;
							// call ajax
							var datavar = {
					            action: 'b2bking_clear_rules_caches',
					            security: codematrixB2B.security,
					        };

					        $.post(ajaxurl, datavar, function(response){
					        	if (response === 'success'){

					        		// fire success
					        		const toast = Swal.mixin({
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
					        		let currentTime = Date.now(); // milliseconds
					        		// if 1000ms passed, you can fire it again
					        		if ((currentTime - lastToastSuccessFiredTime) > 250) {
					        			toast.fire({
					        			  icon: 'success',
					        			  title: codematrixB2B.settings_saved
					        			});
					        			lastToastSuccessFiredTime = Date.now();
					        		}
					        	}
					        });
						}

					} else {
						// fire success
						const toast = Swal.mixin({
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
						let currentTime = Date.now(); // milliseconds
						// if 1000ms passed, you can fire it again
						if ((currentTime - lastToastSuccessFiredTime) > 250) {
							toast.fire({
							  icon: 'success',
							  title: codematrixB2B.settings_saved
							});
							lastToastSuccessFiredTime = Date.now();
						}
					}

					
					
				}
			});
		});

		jQuery('body').on('change', '.b2bking_switch_input_required', function(){

			// add or remove *
			// call ajax
			var datavar = {
	            action: 'b2bkingchangefieldrequired',
	            enabled: $(this).is(':checked'),
	            security: codematrixB2B.security,
	            fieldid: $(this).attr('id').split('_')[4]
	        };

	        if (datavar.enabled){
	        	$(this).parent().parent().find('.codematrix-b2b-preview .required').css('display','inline-block');
	        } else {
	        	$(this).parent().parent().find('.codematrix-b2b-preview .required').css('display','none');
	        }

	        var checkbox = $(this);
	        	        
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					const toast = Swal.mixin({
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

					toast.fire({
					  icon: 'success',
					  title: codematrixB2B.settings_saved
					});
				}
			});
		});

		// on clicking Registration Form Shortcodes button
		$('body').on('click','#codematrix-b2b-registration-form-shortcode-button', function(){
			Swal.fire({
			  title: '<strong>Registration Form Shortcodes List</strong>',
			  width: 1000,
			  icon: 'question',
			  html: codematrixB2B.registration_form_shortcodes_html,			    
			  showCloseButton: true,
			  showCancelButton: false,
			  showConfirmButton: false,
			  customClass: {
			    icon: 'codematrix-b2b-registration-shortcodes-icon',
			    title: 'codematrix-b2b-registration-shortcodes-title',
			    container: 'codematrix-b2b-registration-shortcodes-container',
			  }
			});

 			tippy('.b2bking_rshortcode_icon', {
		       animation: 'shift-away',
		       theme: 'material',
		       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+codematrixB2B.click_to_copy+'</span>',
		       allowHTML: true,
		    });
		    tippy('#b2bking_copied_rform', {
		      // default
		      trigger: 'click',
		      content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+codematrixB2B.copied+'</span>',
		      allowHTML: true,
		      arrow: false,
		      placement:'right',
		    });

		    $('.b2bking_rshortcode_icon').on('click', function(){

		    	// get current id
		    	let roleid = $(this).parent().parent().find('.roleid').val();
		    	let buildid = 'b2bking_rshortcode_form_'+roleid;

		    	var copyText = document.getElementById(buildid);
		    	copyText.select();
		    	copyText.setSelectionRange(0, 99999); /* For mobile devices */

		    	/* Copy the text inside the text field */
		    	document.execCommand("copy");
		    	$('#b2bking_copied_rform').click();

		    });
		    $('.b2bking_rinclude_login_form').on('change', function(){
		    	let shortcodeinput = $(this).parent().parent().find('.b2bking_rshortcode_form');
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

		// on clicking BULK ORDER Form Shortcodes button
		$('body').on('click','#b2bking_bulkorder_form_shortcode_button', function(){
			Swal.fire({
			  title: '<strong>Order Form Shortcodes List</strong>',
			  width: 1000,
			  icon: 'question',
			  html: codematrixB2B.bulkorder_form_shortcodes_html,			    
			  showCloseButton: true,
			  showCancelButton: false,
			  showConfirmButton: false,
			  customClass: {
			    icon: 'codematrix-b2b-registration-shortcodes-icon',
			    title: 'codematrix-b2b-registration-shortcodes-title',
			    container: 'codematrix-b2b-registration-shortcodes-container codematrix-b2b-bulkorder-shortcodes-container',
			  }
			});

 			tippy('.b2bking_rshortcode_icon', {
		       animation: 'shift-away',
		       theme: 'material',
		       content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+codematrixB2B.click_to_copy+'</span>',
		       allowHTML: true,
		    });
		    tippy('#b2bking_copied_rform', {
		      // default
		      trigger: 'click',
		      content: '<span style="text-align:center;line-height:25px;padding:5px;display:block">'+codematrixB2B.copied+'</span>',
		      allowHTML: true,
		      arrow: false,
		      placement:'right',
		    });

		    $('.b2bking_rshortcode_icon').on('click', function(){

		    	// get current id
		    	let roleid = $(this).parent().parent().find('.roleid').val();
		    	let buildid = 'b2bking_rshortcode_form_'+roleid;

		    	var copyText = document.getElementById(buildid);
		    	copyText.select();
		    	copyText.setSelectionRange(0, 99999); /* For mobile devices */

		    	/* Copy the text inside the text field */
		    	document.execCommand("copy");
		    	$('#b2bking_copied_rform').click();

		    });
		});

		/* registration fields on click quick edit PLACEHOLDER */
		$('body').on('click', '.b2bking_edit_icon_hover_placeholder', function(){
			let row = $(this).parent();
			let startingtextfield = row.find('.b2bking_text');
			let edittextinput = row.find('.b2bking_edit_placeholder_input');
			let startingtext = startingtextfield.text();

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
		$('body').on('focusout', '.b2bking_edit_placeholder_input', function(){
			savePlaceholderText($(this));
		});

		$('body').on('keypress', '.b2bking_edit_placeholder_input', function(e) {
		    var code = e.keyCode || e.which;
		    if(code==13){
		        $(this).blur();
		        e.preventDefault();
		        e.stopPropagation();
		    }
		});

		$('body').on('input', '.b2bking_edit_placeholder_input', function(){
			let row = $(this).parent().parent();
			let newtext = $(this).val();
			let previewinput = row.find('.b2bking_field_preview input');
			previewinput.attr('placeholder',newtext);

		});

		function savePlaceholderText(element){
			let row = $(element).parent();
			let startingtextfield = row.find('.b2bking_text');
			let edittextinput = row.find('.b2bking_edit_placeholder_input');
			let startingtext = startingtextfield.text();
			let editedtext = edittextinput.val();

			// hide field, show input edit
			startingtextfield.css('display','block');
			edittextinput.css('display','none');

			// copy text from input to starting
			startingtextfield.text(editedtext);

			// hide edit icon, show confirm icon
			$(element).css('display','none');
			row.find('.b2bking_edit_icon_hover_placeholder').css('display','');

			// save and show "saved successfully"
			var datavar = {
	            action: 'b2bkingsavefieldplaceholder',
	            security: codematrixB2B.security,
	            fieldid: $(element).parent().parent().attr('id').split('-')[1],
	            text: editedtext,
	        };
	       	
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					const toast = Swal.mixin({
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

					toast.fire({
					  icon: 'success',
					  title: codematrixB2B.settings_saved
					});
				}
			});
		}

		/* registration fields on click quick edit LABEL */
		$('body').on('click', '.b2bking_edit_icon_hover_label', function(){
			let row = $(this).parent();
			let startingtextfield = row.find('.b2bking_text');
			let edittextinput = row.find('.b2bking_edit_label_input');
			let startingtext = startingtextfield.text();

			// hide field, show input edit
			startingtextfield.css('display','none');
			edittextinput.css('display','block');

			// copy text from starting to input 
			edittextinput.val(startingtext).focus().val(startingtext); // double needed for focus

			// hide edit icon, show confirm icon
			$(this).css('display','none');
			row.find('.b2bking_confirm_icon_hover').css('display','flex');
		});

		// save label text on focusout, eand on enter
		$('body').on('focusout', '.b2bking_edit_label_input', function(){
			saveLabelText($(this));
		});

		$('body').on('keypress', '.b2bking_edit_label_input', function(e) {
		    var code = e.keyCode || e.which;
		    if(code==13){
		        $(this).blur();
		        e.preventDefault();
		        e.stopPropagation();
		    }
		});

		$('body').on('input', '.b2bking_edit_label_input', function(){
			let row = $(this).parent().parent();
			let newtext = $(this).val();
			let previewinput = row.find('.b2bking_field_preview .b2bking_label_text_preview');
			previewinput.text(newtext);

		});

		function saveLabelText(element){
			let row = $(element).parent();
			let startingtextfield = row.find('.b2bking_text');
			let edittextinput = row.find('.b2bking_edit_label_input');
			let startingtext = startingtextfield.text();
			let editedtext = edittextinput.val();

			// hide field, show input edit
			startingtextfield.css('display','block');
			edittextinput.css('display','none');

			// copy text from input to starting
			startingtextfield.text(editedtext);

			// hide edit icon, show confirm icon
			$(element).css('display','none');
			row.find('.b2bking_edit_icon_hover_label').css('display','');

			// save and show "saved successfully"
			var datavar = {
		        action: 'b2bkingsavefieldlabel',
		        security: codematrixB2B.security,
		        fieldid: $(element).parent().parent().attr('id').split('-')[1],
		        text: editedtext,
		    };
		   	
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){

					const toast = Swal.mixin({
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

					toast.fire({
					  icon: 'success',
					  title: codematrixB2B.settings_saved
					});
				}
			});
		}

		// Toolbar actions
		$('body').on('click','.codematrix-b2b-toolbar-select.codematrix-b2b-toolbar-select-active', function(){
			//$('.wp-list-table thead .check-column input').click();
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				$(this).prop('checked', true);
				$(this).change();
			});
			setButtonUnselect();
		});
		$('body').on('click','.codematrix-b2b-toolbar-select.codematrix-b2b-unselect', function(){
			//$('.wp-list-table thead .check-column input').click();
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				$(this).prop('checked', false);
				$(this).change();
			});
			setButtonSelect();
		});


		$('body').on('change','.wp-list-table thead .check-column input, .wp-list-table tfoot .check-column input', function(){
			if ($(this).is(':checked')){
				setButtonUnselect();
			} else {
				setButtonSelect();
			}
			// force change event on child checkboxes
			$(this).parent().parent().parent().parent().find('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				$(this).change();
			});
		});

		// change row color when checkboxes are activated
		$('body').on('change','.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input', function(){
			if ($(this).is(':checked')){
				$(this).parent().parent().addClass('codematrix-b2b-row-selected')
			} else {
				$(this).parent().parent().removeClass('codematrix-b2b-row-selected')
			}

			let selectedcount = getSelectedCount();
			if (selectedcount > 0) {
				// show X selected message
				$('.codematrix-b2b-toolbar-selected-count').removeClass('codematrix-b2b-toolbar-selected-inactive');
				// enable action buttons
				$('.codematrix-b2b-toolbar-enable-disable').removeClass('codematrix-b2b-toolbar-inactive');

				setButtonUnselect();
			} else {
				// hide X selected message
				$('.codematrix-b2b-toolbar-selected-count').addClass('codematrix-b2b-toolbar-selected-inactive');
				// disable action buttons
				$('.codematrix-b2b-toolbar-enable-disable').addClass('codematrix-b2b-toolbar-inactive');
				setButtonSelect();
			}
			$('.codematrix-b2b-toolbar-selected-count-number').text(selectedcount);


		});

		$('body').on('click','.codematrix-b2b-toolbar-enable', function(){
			
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				if ($(this).is(':checked')){
					let status = $(this).parent().parent().find('.codematrix-b2b-status .codematrix-b2b-switch-input');
					if (!$(status).is(':checked')){
						// add rules in queue 
						if (jQuery('.type-b2bking_rule').length > 0){
							rulesInQueue++; // one less rule in queue
						}

						// check it
						$(status).click();
					}
				} 
			});
			clearAllCheckboxes();

		});
		$('body').on('click','.codematrix-b2b-toolbar-disable', function(){
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				if ($(this).is(':checked')){
					let status = $(this).parent().parent().find('.codematrix-b2b-status .codematrix-b2b-switch-input');
					if ($(status).is(':checked')){
						// add rules in queue 
						if (jQuery('.type-b2bking_rule').length > 0){
							rulesInQueue++; // one less rule in queue
						}
						// check it
						$(status).click();
					}
				} 
			});
			clearAllCheckboxes();
		});
		function clearAllCheckboxes(){
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				$(this).prop('checked', false);
				$(this).change();
			});
			setButtonSelect();

		}
		function getSelectedCount(){
			let selected = 0;
			$('.type-b2bking_rule .check-column input, .type-b2bking_grule .check-column input, .type-b2bking_offer .check-column input, .type-b2bking_custom_role .check-column input, .type-b2bking_custom_field .check-column input, .type-b2bking_quote_field .check-column input').each(function(i){
				if ($(this).is(':checked')){
					selected++;
				} 
			});
			return selected;
		}
		function setButtonUnselect(){
			$('.codematrix-b2b-toolbar-select .codematrix-b2b-toolbar-select-text').text(codematrixB2B.unselect);
			$('.codematrix-b2b-toolbar-select').removeClass('codematrix-b2b-toolbar-select-active').addClass('codematrix-b2b-unselect');
		}
		function setButtonSelect(){
			$('.codematrix-b2b-toolbar-select .codematrix-b2b-toolbar-select-text').text(codematrixB2B.select_all);
			$('.codematrix-b2b-toolbar-select').addClass('codematrix-b2b-toolbar-select-active').removeClass('codematrix-b2b-unselect');
		}

		// search bar searches real post
		$('body').on('input','.codematrix-b2b-searchbar-input', function(){
			let text = $(this).val();
			$('#post-search-input').val(text);
		});

		// toolbar settings open tab
		$('body').on('click', '#codematrix-b2b-toolbar-settings', function(){
			// show settings tab if hidden
			if ($('#codematrix-b2b-toolbar-settings-tab').hasClass('codematrix-b2b-toolbar-settings-tab-inactive')){
				$('#codematrix-b2b-toolbar-settings').addClass('codematrix-b2b-toolbar-settings-button-active');
				$('#codematrix-b2b-toolbar-settings-tab').removeClass('codematrix-b2b-toolbar-settings-tab-inactive');
			} else {
				// hide it if visible
				$('#codematrix-b2b-toolbar-settings').removeClass('codematrix-b2b-toolbar-settings-button-active');
				$('#codematrix-b2b-toolbar-settings-tab').addClass('codematrix-b2b-toolbar-settings-tab-inactive');
			}
			
		});
		// hide toolbar settings on click outside
		$(document).on('click', function(e) {
			if( e.target.id != 'codematrix-b2b-toolbar-settings-tab' && e.target.id != 'codematrix-b2b-toolbar-settings') {
				$("#codematrix-b2b-toolbar-settings-tab").addClass('codematrix-b2b-toolbar-settings-tab-inactive');
				$('#codematrix-b2b-toolbar-settings').removeClass('codematrix-b2b-toolbar-settings-button-active');
			}
		});
		// on click on number of posts per page
		$('body').on('click', '.codematrix-b2b-show-per-page-number', function(){
			let value = parseInt($(this).text());
			// save and show "saved successfully"
			var datavar = {
		        action: 'b2bking_save_posts_per_page',
		        security: codematrixB2B.security,
		        value: value,
		    };
		   	
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){
					location.reload();
				}
			});
		});
		// clear search button 
		$('body').on('click', '.codematrix-b2b-post-searchbar-clear', function(){
			$('#post-search-input').val('');
			$('#search-submit').click();
		});

		// refresh dashboard data
		$('body').on('click', '#codematrix-b2b-dashboard-refresh-data', function(){
			var datavar = {
		        action: 'b2bking_refresh_dashboard_data',
		        security: codematrixB2B.security,
		    };
		   	
			$.post(ajaxurl, datavar, function(response){
				if (response === 'success'){
					location.reload();
				}
			});
		});

		// backend pricing save customer when searching in backend orders
		$('#customer_user.wc-customer-search').on('change', function(){
			let customer = $(this).val();
			var datavar = {
	            action: 'b2bkingsaveordercustomer',
	            security: codematrixB2B.security,
	            customer: customer
	        };
			$.post(ajaxurl, datavar, function(response){
				
			});
		});

		
		
		


	});


    // Group pricing container toggle
    $(document).on('click', '.codematrix-b2b-product-group-pricing-header, .codematrix-b2b-product-group-pricing-toggle', function(e) {
        e.stopPropagation();
        var $container = $(this).closest('.codematrix-b2b-product-group-pricing-container');
        $container.toggleClass('collapsed').find('.codematrix-b2b-product-group-pricing-content').slideToggle(300);
        localStorage.setItem('b2bking_group_' + $container.data('group-id'), $container.hasClass('collapsed') ? 'collapsed' : 'expanded');
    });

    // Expand / Collapse all groups within the nearest scope
    function b2bkingGetScope($el) {
        return $el.closest('.codematrix-b2b-product-group-pricing-toolbar-variation').length
            ? $el.closest('.woocommerce_variation')
            : $el.closest('.options_group');
    }
    $(document).on('click', '.codematrix-b2b-product-group-pricing-expand-all', function(e) {
        e.preventDefault();
        var $containers = b2bkingGetScope($(this)).find('.codematrix-b2b-product-group-pricing-container');
        $containers.removeClass('collapsed').find('.codematrix-b2b-product-group-pricing-content').show();
    });
    $(document).on('click', '.codematrix-b2b-product-group-pricing-collapse-all', function(e) {
        e.preventDefault();
        var $containers = b2bkingGetScope($(this)).find('.codematrix-b2b-product-group-pricing-container');
        $containers.addClass('collapsed').find('.codematrix-b2b-product-group-pricing-content').hide();
    });

    // Restore saved states on load AND after WooCommerce loads variation panels
    function b2bkingRestoreGroupStates() {
        $('.codematrix-b2b-product-group-pricing-container').each(function() {
            if (localStorage.getItem('b2bking_group_' + $(this).data('group-id')) === 'collapsed') {
                $(this).addClass('collapsed').find('.codematrix-b2b-product-group-pricing-content').hide();
            }
        });
    }

    b2bkingRestoreGroupStates();
    $(document).on('woocommerce_variations_loaded', b2bkingRestoreGroupStates);

})(jQuery);