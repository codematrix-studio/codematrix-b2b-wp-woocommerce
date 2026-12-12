/**
*
* JavaScript file that controls global admin notices (enables permanent dismissal)
*
*/
(function($){

	"use strict";

	function sendNoticeDismissal(action) {
		const data = new URLSearchParams({
			action: action,
			security: b2bking_notice.security
		});

		fetch(ajaxurl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
			body: data.toString()
		});
	}

	$( document ).ready(function() {
		// These delegated listeners are attached to the stable document.body and
		// remain valid when the admin AJAX loader replaces only the page content.
		// Do not register another set if this global script is evaluated again.
		if (window.b2bkingAdminNoticeHandlersBound) {
			return;
		}
		window.b2bkingAdminNoticeHandlersBound = true;

		/* Постоянное скрытие уведомлений о начале работы. */
		document.body.addEventListener('click', function(event) {
			const button = event.target.closest('.b2bking_dismiss_onboarding_notice button, #b2bking_dismiss_onboarding_link, #b2bking_save_settings_button, #b2bking-admin-submit');
			if (!button) {
				return;
			}

			const data = new URLSearchParams({
				action: 'b2bking_dismiss_onboarding_admin_notice',
				security: b2bking_notice.security
			});

			fetch(ajaxurl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
				body: data.toString()
			});
		});

		/* Временное скрытие уведомления с просьбой об отзыве. */
		document.body.addEventListener('click', function(event) {
			const button = event.target.closest('.b2bking_dismiss_review_notice button.button-secondary, .b2bking_dismiss_review_notice button.notice-dismiss');
			if (!button || button.classList.contains('b2bking_review_notice_button_permanent')) {
				return;
			}

			const data = new URLSearchParams({
				action: 'b2bking_dismiss_review_admin_notice_temporary',
				security: b2bking_notice.security
			});

			fetch(ajaxurl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
				body: data.toString()
			});

			button.parentElement.parentElement.remove();
		});

		/* Постоянное скрытие уведомления с просьбой об отзыве. */
		document.body.addEventListener('click', function(event) {
			const button = event.target.closest('.b2bking_review_notice_button_permanent');
			if (!button) {
				return;
			}

			const data = new URLSearchParams({
				action: 'b2bking_dismiss_review_admin_notice',
				security: b2bking_notice.security
			});

			fetch(ajaxurl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
				body: data.toString()
			});

			button.parentElement.parentElement.remove();
		});

		/* Постоянное скрытие уведомления об активации WooCommerce. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_activate_woocommerce_notice button')) {
				return;
			}

			const data = new URLSearchParams({
				action: 'b2bking_dismiss_activate_woocommerce_admin_notice',
				security: b2bking_notice.security
			});

			fetch(ajaxurl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
				body: data.toString()
			});
		});

		/* Постоянное скрытие подсказки по группам и правилам. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_groupsrules_howto_notice button')) {
				return;
			}

			const data = new URLSearchParams({
				action: 'b2bking_dismiss_groupsrules_howto_admin_notice',
				security: b2bking_notice.security
			});

			fetch(ajaxurl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
				body: data.toString()
			});
		});

		/* Постоянное скрытие подсказки по полям запроса цены. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_quotefields_howto_notice button')) {
				return;
			}
			sendNoticeDismissal('b2bking_dismiss_quotefields_howto_admin_notice');
		});

		/* Постоянное скрытие подсказки по группам. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_groups_howto_notice button')) {
				return;
			}
			sendNoticeDismissal('b2bking_dismiss_groups_howto_admin_notice');
		});

		/* Постоянное скрытие подсказки по перепискам. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_conversations_howto_notice button')) {
				return;
			}
			sendNoticeDismissal('b2bking_dismiss_conversations_howto_admin_notice');
		});

		/* Постоянное скрытие подсказки по предложениям. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_offers_howto_notice button')) {
				return;
			}
			sendNoticeDismissal('b2bking_dismiss_offers_howto_admin_notice');
		});

		/* Постоянное скрытие подсказки по правилам. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_rules_howto_notice button')) {
				return;
			}
			sendNoticeDismissal('b2bking_dismiss_rules_howto_admin_notice');
		});

		/* Постоянное скрытие подсказки по ролям. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_roles_howto_notice button')) {
				return;
			}
			sendNoticeDismissal('b2bking_dismiss_roles_howto_admin_notice');
		});

		/* Постоянное скрытие подсказки по полям регистрации. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_fields_howto_notice button')) {
				return;
			}
			sendNoticeDismissal('b2bking_dismiss_fields_howto_admin_notice');
		});

		/* Постоянное скрытие подсказки по клиентам. */
		document.body.addEventListener('click', function(event) {
			if (!event.target.closest('.b2bking_customers_howto_notice button')) {
				return;
			}
			sendNoticeDismissal('b2bking_dismiss_customers_howto_admin_notice');
		});

	});

})(jQuery);