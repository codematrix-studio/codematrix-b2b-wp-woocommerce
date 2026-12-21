/**
 * Compact oversized classic WooCommerce product forms before PHP applies max_input_vars.
 */
(function() {
	"use strict";

	function initializeProductFormTransport() {
		const productForm = document.querySelector('form#post');
		const productPostType = productForm ? productForm.querySelector('[name="post_type"]') : null;
		const maxInputVars = parseInt(window.b2bking_product_form?.max_input_vars, 10);
		if (!productForm || !productPostType || productPostType.value !== 'product' ||
			window.b2bking_product_form?.enabled !== 'yes' || !Number.isFinite(maxInputVars) || maxInputVars <= 0 ||
			typeof window.FormData === 'undefined' || typeof window.TextEncoder === 'undefined') {
			return;
		}

		productForm.addEventListener('formdata', function(event) {
			const formData = event.formData;
			const originalEntries = Array.from(formData.entries());
			if (originalEntries.length < maxInputVars) {
				return;
			}

			const compactEntries = [];
			const compactNames = {};
			originalEntries.forEach(function(entry) {
				const name = entry[0];
				const value = entry[1];
				if (/^b2bking_[A-Za-z0-9_]+(?:\[\])?$/.test(name) &&
					name !== 'b2bking_product_form_transport' &&
					name !== 'b2bking_product_form_payload' && typeof value === 'string') {
					compactEntries.push([name, value]);
					compactNames[name] = true;
				}
			});

			const json = JSON.stringify({v: 1, entries: compactEntries});
			const bytes = new TextEncoder().encode(json);
			let binary = '';
			for (let offset = 0; offset < bytes.length; offset += 32768) {
				binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + 32768));
			}
			const payload = window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

			Object.keys(compactNames).forEach(function(name) {
				formData.delete(name);
			});

			productForm.querySelectorAll('#postcustomstuff tr').forEach(function(row) {
				const keyField = row.querySelector('[name^="meta["][name$="[key]"]');
				const valueField = row.querySelector('[name^="meta["][name$="[value]"]');
				if (keyField && valueField && keyField.value.indexOf('b2bking_') === 0 &&
					keyField.value === keyField.defaultValue && valueField.value === valueField.defaultValue) {
					formData.delete(keyField.name);
					formData.delete(valueField.name);
				}
			});

			const ajaxNonces = originalEntries.filter(function(entry) { return entry[0] === '_ajax_nonce'; });
			if (ajaxNonces.length > 1) {
				formData.set('_ajax_nonce', ajaxNonces[ajaxNonces.length - 1][1]);
			}

			// Both placeholders were rendered near the start of the form; set() keeps that position.
			formData.set('b2bking_product_form_transport', 'compact-v1');
			formData.set('b2bking_product_form_payload', payload);
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initializeProductFormTransport, { once: true });
	} else {
		initializeProductFormTransport();
	}
})();
