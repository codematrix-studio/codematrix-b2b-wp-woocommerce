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

function getLifecycleSource() {
  const startMarker = 'const b2bking_bulkorder_search_states = new WeakMap();';
  const endMarker = '// При включённом режиме целых значений убираем дробную часть количества.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Bulk-order search lifecycle helper must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Bulk-order search lifecycle helper block must end before quantity handling');
  return source.slice(start, end);
}

function createLifecycleHarness() {
  const scheduled = new Map();
  const cleared = [];
  let nextTimerId = 1;
  const context = {
    window: {
      setTimeout(callback, delay) {
        const id = nextTimerId++;
        scheduled.set(id, { callback, delay });
        return id;
      },
      clearTimeout(id) {
        cleared.push(id);
        scheduled.delete(id);
      }
    }
  };

  vm.runInNewContext(getLifecycleSource(), context);
  return {
    context,
    scheduled,
    cleared,
    runTimer(id) {
      const timer = scheduled.get(id);
      assert.ok(timer, 'Timer ' + id + ' must still be scheduled');
      scheduled.delete(id);
      timer.callback();
    }
  };
}

function createSearchInput(value) {
  const input = {
    value,
    isConnected: true
  };
  const parent = {
    isConnected: true,
    contains(candidate) {
      return candidate === input;
    }
  };
  return { input, parent };
}

function extractClassicProductSearchHandler() {
  const fieldMarker = "const productSearchField = event.target.closest('.b2bking_bulkorder_form_container_content_line_product')";
  const listenerMarker = "document.body.addEventListener('input', function(event){";
  const fieldIndex = source.indexOf(fieldMarker);
  assert.notEqual(fieldIndex, -1, 'Classic bulk-order product search field must exist');
  const start = source.lastIndexOf(listenerMarker, fieldIndex);
  assert.notEqual(start, -1, 'Classic bulk-order product search listener must exist');
  const end = source.indexOf('const prices = {};', fieldIndex);
  assert.notEqual(end, -1, 'Classic product search handler must end before price state initialization');
  return source.slice(start, end);
}

function extractIndigoClassicSearchHandler() {
  const start = source.indexOf('// search indigo form');
  assert.notEqual(start, -1, 'Indigo classic search handler must exist');
  const end = source.indexOf('// cream multiselect checkbox', start);
  assert.notEqual(end, -1, 'Indigo classic search handler boundary must exist');
  return source.slice(start, end);
}

test('classic bulk-order product search reads inputs and controls through native DOM', () => {
  const block = extractClassicProductSearchHandler();

  assert.ok(block.includes('const parent = productSearchField.parentElement;'));
  assert.ok(block.includes('let inputValue = productSearchField.value;'));
  assert.ok(block.includes("bulkOrderForm.querySelector('#b2bking_bulkorder_searchby_select')"));
  assert.ok(block.includes("productSearchField.closest('.b2bking_bulkorder_container_final')"));
  assert.ok(block.includes("searchScope.querySelector('#b2bking_bulkorder_searchby_select')"));
  assert.ok(block.includes("parent.querySelector('.b2bking_bulkorder_form_container_content_line_livesearch')"));
  assert.ok(block.includes("searchScope.querySelector('.b2bking_bulkorder_exclude')"));
  assert.ok(block.includes("searchScope.querySelector('.b2bking_bulkorder_product_list')"));
  assert.ok(block.includes("searchScope.querySelector('.b2bking_bulkorder_category')"));
  assert.ok(block.includes("document.getElementById('purchase_list_id')"));
  assert.ok(block.includes("bulkOrderForm && bulkOrderForm.classList.contains('nonadaptive')"));
  assert.ok(block.includes('liveSearchContainer.innerHTML = display'));
  assert.equal(block.includes('parent[0]'), false);
  assert.equal(block.includes('$('), false);
  assert.equal(block.includes('jQuery('), false);
});

test('classic bulk-order search retains independent debounce and stale-response guards', () => {
  const block = extractClassicProductSearchHandler();

  assert.ok(block.includes('b2bking_begin_bulkorder_search(productSearchField)'));
  assert.ok(block.includes('b2bking_schedule_bulkorder_search(productSearchField, parent, searchToken, searchValue, 600'));
  assert.ok(block.includes('b2bking_is_current_bulkorder_search(productSearchField, parent, searchToken, searchValue)'));
  assert.ok(block.includes('new URLSearchParams(datavar)'));
  assert.ok(block.includes("action: 'b2bking_ajax_search'"));
});


test('Indigo classic search reads controls through native DOM and retains request isolation', () => {
  const block = extractIndigoClassicSearchHandler();

  assert.ok(block.includes("const classicSearchField = event.target.closest('.b2bking_bulkorder_search_text_indigo:not(.b2bking_bulkorder_search_text_cream)')"));
  assert.ok(block.includes('const searchFieldParent = classicSearchField.parentElement;'));
  assert.ok(block.includes('const searchFieldGrandparent = searchFieldParent ? searchFieldParent.parentElement : null;'));
  assert.ok(block.includes('const mainthisparent = searchFieldGrandparent ? searchFieldGrandparent.parentElement : null;'));
  assert.ok(block.includes("mainthisparent.querySelector('.b2bking_bulkorder_form_container_content_indigo')"));
  assert.ok(block.includes("mainthisparent.querySelector('.b2bking_bulkorder_exclude')"));
  assert.ok(block.includes("mainthisparent.querySelector('.b2bking_bulkorder_product_list')"));
  assert.ok(block.includes("mainthisparent.querySelector('.b2bking_bulkorder_category')"));
  assert.ok(block.includes("document.getElementById('purchase_list_id')"));
  assert.ok(block.includes("bulkOrderContainer.classList.contains('nonadaptive')"));
  assert.ok(block.includes('indigoContent.innerHTML = html'));
  assert.ok(block.includes('b2bking_schedule_bulkorder_search(classicSearchField, mainthisparent, searchToken, searchValue, 400'));
  assert.equal(block.includes('mainthisparent[0]'), false);
  assert.equal(block.includes('$('), false);
  assert.equal(block.includes('jQuery('), false);
});

test('bulk-order searches in separate rows keep independent request generations', () => {
  const harness = createLifecycleHarness();
  const first = createSearchInput('adapter');
  const second = createSearchInput('bearing');

  const firstToken = harness.context.b2bking_begin_bulkorder_search(first.input);
  const secondToken = harness.context.b2bking_begin_bulkorder_search(second.input);

  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(first.input, first.parent, firstToken, 'adapter'),
    true
  );
  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(second.input, second.parent, secondToken, 'bearing'),
    true
  );
});

test('a newer query invalidates only the previous request for the same input', () => {
  const harness = createLifecycleHarness();
  const first = createSearchInput('adapter');
  const second = createSearchInput('bearing');

  const oldFirstToken = harness.context.b2bking_begin_bulkorder_search(first.input);
  const secondToken = harness.context.b2bking_begin_bulkorder_search(second.input);
  first.input.value = 'adapter cable';
  const newFirstToken = harness.context.b2bking_begin_bulkorder_search(first.input);

  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(first.input, first.parent, oldFirstToken, 'adapter'),
    false
  );
  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(first.input, first.parent, newFirstToken, 'adapter cable'),
    true
  );
  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(second.input, second.parent, secondToken, 'bearing'),
    true,
    'Typing in one row must not suppress another row’s request'
  );
});

test('starting a new query cancels the previous pending debounce timer', () => {
  const harness = createLifecycleHarness();
  const row = createSearchInput('adapter');
  const firstToken = harness.context.b2bking_begin_bulkorder_search(row.input);

  harness.context.b2bking_schedule_bulkorder_search(
    row.input,
    row.parent,
    firstToken,
    'adapter',
    600,
    () => assert.fail('A superseded debounce callback must not run')
  );
  const previousTimerId = firstToken.state.timerId;
  assert.ok(harness.scheduled.has(previousTimerId));

  row.input.value = 'adapter cable';
  const nextToken = harness.context.b2bking_begin_bulkorder_search(row.input);

  assert.equal(harness.cleared.includes(previousTimerId), true);
  assert.equal(harness.scheduled.has(previousTimerId), false);
  assert.equal(nextToken.state.timerId, null);
  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(row.input, row.parent, firstToken, 'adapter'),
    false
  );
});

test('detached inputs, replaced rows and changed values invalidate delayed callbacks', () => {
  const harness = createLifecycleHarness();
  const row = createSearchInput('adapter');
  const token = harness.context.b2bking_begin_bulkorder_search(row.input);

  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(row.input, row.parent, token, 'adapter'),
    true
  );

  row.input.value = 'bearing';
  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(row.input, row.parent, token, 'adapter'),
    false,
    'A callback for an earlier search value must not update results for the current value'
  );

  row.input.value = 'adapter';
  row.input.isConnected = false;
  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(row.input, row.parent, token, 'adapter'),
    false
  );

  row.input.isConnected = true;
  row.parent.isConnected = false;
  assert.equal(
    harness.context.b2bking_is_current_bulkorder_search(row.input, row.parent, token, 'adapter'),
    false
  );
});

test('scheduled searches re-check the input and parent before running their callback', () => {
  const harness = createLifecycleHarness();
  const row = createSearchInput('adapter');
  const token = harness.context.b2bking_begin_bulkorder_search(row.input);
  let callbackRuns = 0;

  const timerId = harness.context.b2bking_schedule_bulkorder_search(
    row.input,
    row.parent,
    token,
    'adapter',
    400,
    () => callbackRuns++
  );

  assert.equal(harness.scheduled.get(timerId).delay, 400);
  harness.runTimer(timerId);
  assert.equal(callbackRuns, 1);
  assert.equal(token.state.timerId, null);

  const staleToken = harness.context.b2bking_begin_bulkorder_search(row.input);
  const staleTimer = harness.context.b2bking_schedule_bulkorder_search(
    row.input,
    row.parent,
    staleToken,
    'adapter',
    400,
    () => callbackRuns++
  );
  row.input.isConnected = false;
  harness.runTimer(staleTimer);
  assert.equal(callbackRuns, 1, 'A delayed callback must not run after its input is detached');
});

test('all three bulk-order search variants use per-input state and no shared timestamp gate', () => {
  const searchBlocks = [
    source.slice(source.indexOf("const productSearchField = event.target.closest('.b2bking_bulkorder_form_container_content_line_product')"),
      source.indexOf("// on click add to cart")),
    source.slice(source.indexOf("const classicSearchField = event.target.closest('.b2bking_bulkorder_search_text_indigo:not(.b2bking_bulkorder_search_text_cream)')"),
      source.indexOf('// cream multiselect checkbox')),
    source.slice(source.indexOf("const creamSearchField = event.target.closest('.b2bking_bulkorder_search_text_indigo.b2bking_bulkorder_search_text_cream')"),
      source.indexOf('// pagination'))
  ];

  for (const [index, block] of searchBlocks.entries()) {
    assert.ok(block.length > 0, 'Search block ' + (index + 1) + ' must exist');
    assert.ok(block.includes('b2bking_begin_bulkorder_search('), 'Search block ' + (index + 1) + ' must begin its own request generation');
    assert.ok(block.includes('b2bking_schedule_bulkorder_search('), 'Search block ' + (index + 1) + ' must own its debounce timer');
    assert.ok(block.includes('b2bking_is_current_bulkorder_search('), 'Search block ' + (index + 1) + ' must ignore stale responses');
  }

  assert.equal(source.includes('latestSearchTime'), false);
  assert.equal(source.includes('ignoreTime'), false);
});
