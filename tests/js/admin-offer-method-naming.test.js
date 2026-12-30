'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const adminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);

test('Offer Admin callbacks use CodeMatrix names and retain their registrations', () => {
  const mappings = [
    ['b2bking_offers_metaboxes', 'codematrix_b2b_offers_metaboxes'],
    ['b2bking_offer_send_metabox_content', 'codematrix_b2b_offer_send_metabox_content'],
    ['b2bking_save_offers_metaboxes', 'codematrix_b2b_save_offers_metaboxes'],
    ['b2bking_add_columns_offer_menu', 'codematrix_b2b_add_columns_offer_menu'],
    ['b2bking_columns_offer_data', 'codematrix_b2b_columns_offer_data']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.equal(adminSource.split(currentMethod).length - 1, 2);
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(!adminSource.includes("'" + legacyMethod + "'"));
  }
});
