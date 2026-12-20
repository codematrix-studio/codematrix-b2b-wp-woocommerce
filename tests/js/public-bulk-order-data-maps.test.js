'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/assets/js/public.js'),
  'utf8'
);

function extractBulkOrderMaps() {
  const startMarker = 'const prices = {};';
  const endMarker = 'let currentline;';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Bulk-order pricing maps must be declared');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Bulk-order map declarations must end before current-line state');
  return source.slice(start, end);
}

test('bulk-order price, stock and rule maps are separate plain objects', () => {
  const mapNames = ['prices', 'stock', 'pricetiers', 'urls', 'images', 'min', 'max', 'step', 'val'];
  const context = vm.createContext({});
  const exportMaps = 'globalThis.__bulkOrderMaps = {' +
    mapNames.map(name => name + ': ' + name).join(', ') +
    '};';

  vm.runInContext(extractBulkOrderMaps() + '\n' + exportMaps, context);

  const maps = context.__bulkOrderMaps;
  const values = mapNames.map(name => maps[name]);

  assert.equal(new Set(values).size, mapNames.length, 'Each data category must own its own map');
  assert.equal(
    vm.runInContext(
      'Object.values(__bulkOrderMaps).every(map => Object.getPrototypeOf(map) === Object.prototype)',
      context
    ),
    true,
    'Each map must be a plain object rather than the global Object constructor'
  );

  maps.prices['42B2KINGPRICE'] = 125.5;
  maps.stock['42B2KINGSTOCK'] = 8;
  maps.pricetiers['42B2BTIERPRICE'] = '5:120';

  assert.equal(Object.keys(maps.prices).join(','), '42B2KINGPRICE');
  assert.equal(Object.keys(maps.stock).join(','), '42B2KINGSTOCK');
  assert.equal(Object.keys(maps.pricetiers).join(','), '42B2BTIERPRICE');
  assert.equal(maps.prices['42B2KINGSTOCK'], undefined);
  assert.equal(maps.stock['42B2KINGPRICE'], undefined);
});
