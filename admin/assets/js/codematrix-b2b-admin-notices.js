/**
*
* JavaScript file that controls global admin notices (enables permanent dismissal)
*
*/
(function($){

	"use strict";

	$( document ).ready(function() {

		// Dismiss review notification permanent
		$('body').on('click', '.b2bking_review_notice_button_permanent', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_review_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

			$(this).parent().parent().remove();

		});

		/* Admin notice permanent dismissal */
		$('body').on('click', '.codematrix-b2b-activate-woocommerce-notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_activate_woocommerce_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

		$('body').on('click', '.b2bking_groupsrules_howto_notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_groupsrules_howto_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

		$('body').on('click', '.codematrix-b2b-quote-fields-howto-notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_quotefields_howto_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

		$('body').on('click', '.codematrix-b2b-groups-howto-notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_groups_howto_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

		$('body').on('click', '.codematrix-b2b-conversations-howto-notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_conversations_howto_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

		$('body').on('click', '.codematrix-b2b-offers-howto-notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_offers_howto_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

		$('body').on('click', '.codematrix-b2b-rules-howto-notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_rules_howto_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

		$('body').on('click', '.codematrix-b2b-roles-howto-notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_roles_howto_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

		$('body').on('click', '.codematrix-b2b-fields-howto-notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_fields_howto_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

		$('body').on('click', '.codematrix-b2b-customers-howto-notice button', function(){
			// Run ajax function that permanently dismisses notice
			var datavar = {
	            action: 'codematrix_b2b_dismiss_customers_howto_admin_notice',
	            security: codematrixB2BNotice.security,
	        };

			$.post(ajaxurl, datavar, function(response){
				// do nothing
			});

		});

	});

})(jQuery);