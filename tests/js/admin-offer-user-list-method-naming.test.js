'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const read = (relativePath) => fs.readFileSync(
  path.resolve(__dirname, relativePath),
  'utf8'
);

const adminSource = read('../../admin/class-b2bking-admin.php');
const publicSource = read('../../public/class-b2bking-public.php');

test('offer and user-list callbacks use CodeMatrix names and preserve platform hooks', () => {
  const adminMappings = [
    ['b2bking_hide_offer_post', 'codematrix_b2b_hide_offer_post'],
    ['b2bking_system_product_row_notice', 'codematrix_b2b_system_product_row_notice'],
    ['b2bking_conversation_search_where', 'codematrix_b2b_conversation_search_where'],
    ['b2bking_add_columns_user_table_sortable', 'codematrix_b2b_add_columns_user_table_sortable'],
    ['b2bking_users_sortable_orderby', 'codematrix_b2b_users_sortable_orderby']
  ];

  for (const [legacyMethod, currentMethod] of adminMappings) {
    assert.match(adminSource, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.doesNotMatch(adminSource, new RegExp('function\\s+' + legacyMethod + '\\s*\\('));
    assert.ok(adminSource.includes(currentMethod));
  }

  assert.match(publicSource, /function\s+codematrix_b2b_hide_offer_post\s*\(/);
  assert.doesNotMatch(publicSource, /function\s+b2bking_hide_offer_post\s*\(/);
  assert.ok(publicSource.includes("array($this, 'codematrix_b2b_hide_offer_post')"));

  for (const hook of ['parse_query', 'post_row_actions', 'posts_where', 'manage_users_sortable_columns', 'pre_get_users']) {
    assert.ok(adminSource.includes("'" + hook + "'"), 'Missing platform hook: ' + hook);
  }
});
