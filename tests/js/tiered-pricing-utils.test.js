'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const utils = require('../../public/assets/js/tiered-pricing-utils.js');

test('tier quantity parsing preserves fractional and localized decimal values', () => {
	assert.equal(utils.parseQuantity('0.5', 0), 0.5);
	assert.equal(utils.parseQuantity('1,5', 0), 1.5);
	assert.equal(utils.parseQuantity('', 7), 7);
});

test('fractional cart, form and variation quantities are summed without truncation', () => {
	assert.equal(utils.sumQuantities('0.5', '0.25', '0.25'), 1);
	assert.equal(utils.sumQuantities('1,5', '0,25', '0.25'), 2);
	const totalQuantity = utils.sumQuantities('0.5', '0.5');
	assert.equal(totalQuantity, 1);
	assert.equal(utils.matchesRange(totalQuantity, '1'), true);
	assert.equal(utils.matchesRange(1.5, '1 - 4'), true);
	assert.equal(utils.matchesRange(4.5, '1 - 4'), false);
	assert.equal(utils.matchesRange(4.5, '1 - 4.5'), true);
	assert.equal(utils.matchesRange(4.5, '1 - < 5'), true);
	assert.equal(utils.matchesRange(5, '1 - < 5'), false);
	assert.equal(utils.matchesRange(4.5, '4+'), true);
});

test('clickable tier ranges align to the product minimum and fractional step', () => {
	assert.equal(utils.alignQuantity(4, 1.2, 0.5, 'floor'), 3.7);
	assert.equal(utils.alignQuantity(5, 1.2, 0.5, 'ceil'), 5.2);
	assert.equal(utils.alignQuantity(4, 1, 0.3, 'floor'), 4);
});

test('tiered pricing utility uses block-scoped local declarations', () => {
	const root = path.resolve(__dirname, '../..');
	const source = fs.readFileSync(path.join(root, 'public/assets/js/tiered-pricing-utils.js'), 'utf8');
	assert.doesNotMatch(source, /\\bvar\\s+[A-Za-z_$][\\w$]*/);
	assert.match(source, /let total = 0/);
	assert.match(source, /for \\(let i = 0/);
});

test('development and production storefront scripts use the shared tier helpers', () => {
	const root = path.resolve(__dirname, '../..');
	const source = fs.readFileSync(path.join(root, 'public/assets/js/public.js'), 'utf8');
	const minified = fs.readFileSync(path.join(root, 'public/assets/js/public.min.js'), 'utf8');
	assert.match(source, /B2bkingTieredPricingUtils\.matchesRange/);
	assert.match(source, /B2bkingTieredPricingUtils\.parseQuantity/);
	assert.match(minified, /B2bkingTieredPricingUtils\.matchesRange/);
	assert.match(minified, /B2bkingTieredPricingUtils\.parseQuantity/);
	const publicPhp = fs.readFileSync(path.join(root, 'public/class-b2bking-public.php'), 'utf8');
	assert.match(publicPhp, /b2bking_get_tiered_quantity_grid\(\s*\$product\s*\)/);
	assert.match(publicPhp, /b2bking_get_tiered_quantity_grid\(\s*\$variation\s*\)/);
});
