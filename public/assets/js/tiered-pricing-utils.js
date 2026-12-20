(function (root, factory) {
	if (typeof module === 'object' && module.exports) {
		module.exports = factory();
	} else {
		root.B2bkingTieredPricingUtils = factory();
	}
})(typeof window !== 'undefined' ? window : this, function () {
	'use strict';

	function parseQuantity(value, fallback) {
		const defaultValue = typeof fallback === 'number' && isFinite(fallback) ? fallback : 0;
		if (value === null || typeof value === 'undefined' || String(value).trim() === '') {
			return defaultValue;
		}
		const parsed = Number(String(value).trim().replace(',', '.'));
		return isFinite(parsed) ? parsed : defaultValue;
	}

	function sumQuantities() {
		let total = 0;
		for (let i = 0; i < arguments.length; i++) {
			total += parseQuantity(arguments[i], 0);
		}
		return Number(total.toFixed(8));
	}

	function resolveTieredPrice(basePrice, tierText, quantity) {
		const base = Number.parseFloat(String(basePrice).trim().replace(',', '.'));
		if (!Number.isFinite(base) || typeof tierText !== 'string' || tierText.trim() === '') {
			return base;
		}

		const totalQuantity = parseQuantity(quantity, 0);
		let selectedThreshold = -Infinity;
		let selectedPrice = base;

		tierText.split(';').forEach(function (entry) {
			const values = entry.split(':');
			if (values.length !== 2 || values[0].trim() === '' || values[1].trim() === '') {
				return;
			}

			const threshold = Number(values[0].trim().replace(',', '.'));
			const tierPrice = Number(values[1].trim().replace(',', '.'));
			if (!Number.isFinite(threshold) || !Number.isFinite(tierPrice) || threshold < 0) {
				return;
			}

			if (threshold <= totalQuantity && threshold >= selectedThreshold) {
				selectedThreshold = threshold;
				selectedPrice = tierPrice < base ? tierPrice : base;
			}
		});

		return selectedPrice;
	}

	function matchesRange(quantity, rangeText) {
		const value = parseQuantity(quantity, 0);
		const normalized = String(rangeText).replace(' – ', ' - ').trim();
		const plusPosition = normalized.indexOf('+');
		if (plusPosition !== -1) {
			return value + 1e-8 >= parseQuantity(normalized.slice(0, plusPosition), 0);
		}
		const values = normalized.split(' - ');
		if (values.length === 2) {
			const lower = parseQuantity(values[0], 0);
			const upperText = values[1].trim();
			if (upperText.charAt(0) === '<') {
				return value + 1e-8 >= lower && value < parseQuantity(upperText.slice(1), 0);
			}
			return value + 1e-8 >= lower && value <= parseQuantity(upperText, 0) + 1e-8;
		}
		return Math.abs(value - parseQuantity(normalized, 0)) < 1e-8;
	}

	function alignQuantity(value, min, step, direction) {
		const quantity = parseQuantity(value, 0);
		const minimum = parseQuantity(min, 1);
		const increment = parseQuantity(step, 1);
		if (increment <= 0) {
			return quantity;
		}
		const offset = (quantity - minimum) / increment;
		const steps = direction === 'floor'
			? Math.floor(offset + 1e-8)
			: Math.ceil(offset - 1e-8);
		return Number((minimum + steps * increment).toFixed(8));
	}

	return {
		parseQuantity: parseQuantity,
		sumQuantities: sumQuantities,
		matchesRange: matchesRange,
		alignQuantity: alignQuantity,
		resolveTieredPrice: resolveTieredPrice
	};
});
