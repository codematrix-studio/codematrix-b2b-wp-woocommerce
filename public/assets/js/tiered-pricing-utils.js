(function (root, factory) {
	if (typeof module === 'object' && module.exports) {
		module.exports = factory();
	} else {
		root.B2bkingTieredPricingUtils = factory();
	}
})(typeof window !== 'undefined' ? window : this, function () {
	'use strict';

	function parseQuantity(value, fallback) {
		var defaultValue = typeof fallback === 'number' && isFinite(fallback) ? fallback : 0;
		if (value === null || typeof value === 'undefined' || String(value).trim() === '') {
			return defaultValue;
		}
		var parsed = Number(String(value).trim().replace(',', '.'));
		return isFinite(parsed) ? parsed : defaultValue;
	}

	function sumQuantities() {
		var total = 0;
		for (var i = 0; i < arguments.length; i++) {
			total += parseQuantity(arguments[i], 0);
		}
		return Number(total.toFixed(8));
	}

	function matchesRange(quantity, rangeText) {
		var value = parseQuantity(quantity, 0);
		var normalized = String(rangeText).replace(' – ', ' - ').trim();
		var plusPosition = normalized.indexOf('+');
		if (plusPosition !== -1) {
			return value + 1e-8 >= parseQuantity(normalized.slice(0, plusPosition), 0);
		}
		var values = normalized.split(' - ');
		if (values.length === 2) {
			var lower = parseQuantity(values[0], 0);
			var upperText = values[1].trim();
			if (upperText.charAt(0) === '<') {
				return value + 1e-8 >= lower && value < parseQuantity(upperText.slice(1), 0);
			}
			return value + 1e-8 >= lower && value <= parseQuantity(upperText, 0) + 1e-8;
		}
		return Math.abs(value - parseQuantity(normalized, 0)) < 1e-8;
	}

	function alignQuantity(value, min, step, direction) {
		var quantity = parseQuantity(value, 0);
		var minimum = parseQuantity(min, 1);
		var increment = parseQuantity(step, 1);
		if (increment <= 0) {
			return quantity;
		}
		var offset = (quantity - minimum) / increment;
		var steps = direction === 'floor'
			? Math.floor(offset + 1e-8)
			: Math.ceil(offset - 1e-8);
		return Number((minimum + steps * increment).toFixed(8));
	}

	return {
		parseQuantity: parseQuantity,
		sumQuantities: sumQuantities,
		matchesRange: matchesRange,
		alignQuantity: alignQuantity
	};
});
