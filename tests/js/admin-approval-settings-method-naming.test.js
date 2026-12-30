'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-settings.php'),
  'utf8'
);

test('approval-message Settings callbacks use CodeMatrix names without changing stored setting IDs', () => {
  const mappings = [
    ['b2bking_approval_pending_frontend_default', 'codematrix_b2b_approval_pending_frontend_default'],
    ['b2bking_approval_pending_email_default', 'codematrix_b2b_approval_pending_email_default'],
    ['b2bking_approval_pending_frontend_text_setting_description', 'codematrix_b2b_approval_pending_frontend_text_setting_description'],
    ['b2bking_approval_pending_frontend_text_setting_content', 'codematrix_b2b_approval_pending_frontend_text_setting_content'],
    ['b2bking_approval_pending_email_text_setting_description', 'codematrix_b2b_approval_pending_email_text_setting_description'],
    ['b2bking_approval_pending_email_text_setting_content', 'codematrix_b2b_approval_pending_email_text_setting_content']
  ];

  for (const [legacyMethod, currentMethod] of mappings) {
    assert.match(source, new RegExp('function\\s+' + currentMethod + '\\s*\\('));
    assert.equal(source.split(currentMethod).length - 1, 2);
    assert.equal(
      new RegExp('(?<![A-Za-z0-9_])' + legacyMethod + '(?![A-Za-z0-9_])').test(source),
      false,
      'Stale Settings method: ' + legacyMethod
    );
  }

  assert.ok(source.includes("'b2bking_approval_pending_frontend_text_setting'"));
  assert.ok(source.includes("'b2bking_approval_pending_email_text_setting'"));
});
