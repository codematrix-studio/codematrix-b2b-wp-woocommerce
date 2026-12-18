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

function extractRegistrationRoleLifecycle() {
  const startMarker = 'let b2bkingRegistrationSelectedRoleStateTimer = null;';
  const functionMarker = 'function showHideRegistrationFields(){';
  const endMarker = '// При смене страны плательщика обновляем checkout после штатной задержки WooCommerce.';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Registration role timer state must exist');
  const functionStart = source.indexOf(functionMarker, start + startMarker.length);
  assert.notEqual(functionStart, -1, 'Registration field visibility function must exist');
  const end = source.indexOf(endMarker, functionStart + functionMarker.length);
  assert.notEqual(end, -1, 'Registration field function must end before checkout country handling');

  return source.slice(start, start + startMarker.length) + '\n' +
    source.slice(functionStart, end);
}

function createField() {
  return {
    isConnected: true,
    required: false,
    removeAttribute(name) {
      if (name === 'required') {
        this.required = false;
      }
    },
    setAttribute(name, value) {
      if (name === 'required') {
        this.required = value === 'required' || value === 'true';
      }
    }
  };
}

function createRoleContainer(requiredWrapper, billingStateField, role) {
  const classes = new Set([
    'b2bking_custom_registration_container',
    'b2bking_custom_registration_' + role
  ]);

  return {
    isConnected: true,
    style: {display: 'block'},
    classList: {
      contains(name) {
        return classes.has(name);
      }
    },
    contains(candidate) {
      return candidate === requiredWrapper || candidate === billingStateField;
    },
    querySelectorAll(selector) {
      return selector.includes('#billing_state') ? [billingStateField] : [requiredWrapper];
    }
  };
}

function createHarness() {
  const timers = new Map();
  const clearedTimers = [];
  let nextTimerId = 1;
  const dropdown = {
    value: 'role_a',
    isConnected: true
  };
  const fields = {
    role_a: createField(),
    role_b: createField(),
    all_roles: createField()
  };
  const requiredWrappers = {
    role_a: createField(),
    role_b: createField(),
    all_roles: createField()
  };
  const containers = {
    role_a: createRoleContainer(requiredWrappers.role_a, fields.role_a, 'role_a'),
    role_b: createRoleContainer(requiredWrappers.role_b, fields.role_b, 'role_b'),
    all_roles: createRoleContainer(requiredWrappers.all_roles, fields.all_roles, 'allroles')
  };

  function schedule(callback, delay) {
    const id = nextTimerId++;
    timers.set(id, {callback, delay});
    return id;
  }

  const chain = {
    css() { return this; },
    removeAttr() { return this; },
    prop() { return this; },
    find() { return this; },
    first() { return this; },
    val() { return 'US'; }
  };

  const context = {
    window: {
      setTimeout: schedule,
      clearTimeout(id) {
        clearedTimers.push(id);
        timers.delete(id);
      }
    },
    setTimeout: schedule,
    clearTimeout(id) {
      clearedTimers.push(id);
      timers.delete(id);
    },
    document: {
      getElementById(id) {
        return id === 'b2bking_registration_roles_dropdown' ? dropdown : null;
      },
      querySelectorAll(selector) {
        if (selector === '.b2bking_custom_registration_container') {
          return Object.values(containers);
        }
        if (selector === '.b2bking_custom_field_req_required, .b2bking_custom_field_req_required select, .b2bking_custom_field_req_required #billing_state') {
          return [...Object.values(requiredWrappers), ...Object.values(fields)];
        }
        if (selector === '.b2bking_custom_registration_allroles') {
          return [containers.all_roles];
        }
        if (selector === '.b2bking_custom_registration_allroles .b2bking_custom_field_req_required, .b2bking_custom_registration_allroles .b2bking_custom_field_req_required select') {
          return [requiredWrappers.all_roles];
        }
        if (selector === '.b2bking_custom_registration_allroles .b2bking_custom_field_req_required #billing_state') {
          return [fields.all_roles];
        }
        return [];
      },
      querySelector() {
        return null;
      }
    },
    b2bking_display_settings: {
      enable_registration_fields_checkout: 1,
      number_of_countries: 1,
      myaccountloggedin: 0
    },
    $() {
      return chain;
    },
    jQuery() {
      return chain;
    }
  };

  vm.runInNewContext(extractRegistrationRoleLifecycle(), context);

  return {
    context,
    dropdown,
    fields,
    requiredWrappers,
    containers,
    timers,
    clearedTimers,
    pendingRoleTimer() {
      return Array.from(timers.entries()).find(([, timer]) => timer.delay === 225) || null;
    },
    runTimer(id) {
      const timer = timers.get(id);
      assert.ok(timer, 'Timer ' + id + ' must still be pending');
      timers.delete(id);
      timer.callback();
    }
  };
}


test('registration visibility uses native DOM and displays only the selected role', () => {
  const harness = createHarness();

  const registrationFunction = source
    .split('function showHideRegistrationFields(){')[1]
    .split('// Debounce checkout refreshes per field')[0];
  assert.doesNotMatch(registrationFunction, /jQuery|\$\s*\(/);

  harness.context.showHideRegistrationFields();

  assert.equal(harness.containers.role_a.style.display, 'block');
  assert.equal(harness.containers.role_b.style.display, 'none');
  assert.equal(harness.containers.all_roles.style.display, 'block');
  assert.equal(harness.requiredWrappers.role_a.required, true);
  assert.equal(harness.requiredWrappers.role_b.required, false);
  assert.equal(harness.requiredWrappers.all_roles.required, true);
});

test('a quick registration-role switch cancels the old billing-state timer', () => {
  const harness = createHarness();

  harness.context.showHideRegistrationFields();
  const firstTimer = harness.pendingRoleTimer();
  assert.ok(firstTimer, 'Role A billing-state callback must be scheduled');

  harness.dropdown.value = 'role_b';
  harness.context.showHideRegistrationFields();
  const secondTimer = harness.pendingRoleTimer();

  assert.ok(secondTimer, 'Role B billing-state callback must be scheduled');
  assert.notEqual(secondTimer[0], firstTimer[0]);
  assert.equal(harness.clearedTimers.includes(firstTimer[0]), true);
  assert.equal(harness.timers.has(firstTimer[0]), false);

  harness.runTimer(secondTimer[0]);

  assert.equal(harness.fields.role_a.required, false);
  assert.equal(harness.fields.role_b.required, true);
});

test('a delayed callback does not mark the previous role required if the dropdown changes directly', () => {
  const harness = createHarness();

  harness.context.showHideRegistrationFields();
  const scheduled = harness.pendingRoleTimer();
  assert.ok(scheduled);

  harness.dropdown.value = 'role_b';
  harness.runTimer(scheduled[0]);

  assert.equal(harness.fields.role_a.required, false);
  assert.equal(harness.fields.role_b.required, false);
});

test('a delayed callback does nothing after the registration role dropdown is detached', () => {
  const harness = createHarness();

  harness.context.showHideRegistrationFields();
  const scheduled = harness.pendingRoleTimer();
  assert.ok(scheduled);

  harness.dropdown.isConnected = false;
  harness.runTimer(scheduled[0]);

  assert.equal(harness.fields.role_a.required, false);
});

test('a delayed callback does not update a detached role container or billing-state field', () => {
  const detachedContainerHarness = createHarness();
  detachedContainerHarness.context.showHideRegistrationFields();
  const detachedContainerTimer = detachedContainerHarness.pendingRoleTimer();
  assert.ok(detachedContainerTimer);
  detachedContainerHarness.containers.role_a.isConnected = false;
  detachedContainerHarness.runTimer(detachedContainerTimer[0]);
  assert.equal(detachedContainerHarness.fields.role_a.required, false);

  const detachedFieldHarness = createHarness();
  detachedFieldHarness.context.showHideRegistrationFields();
  const detachedFieldTimer = detachedFieldHarness.pendingRoleTimer();
  assert.ok(detachedFieldTimer);
  detachedFieldHarness.fields.role_a.isConnected = false;
  detachedFieldHarness.runTimer(detachedFieldTimer[0]);
  assert.equal(detachedFieldHarness.fields.role_a.required, false);
});

function extractCheckoutRequiredValidation() {
  const startMarker = '// Validate visible custom required fields before the classic checkout is submitted.';
  const endMarker = '// force select a country on registration';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Checkout required-field validation block must exist');
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'Checkout validation block must end before registration country validation');
  return source.slice(start, end);
}

function createCheckoutField({
  value = '',
  type = 'text',
  parentDisplay = 'block',
  grandparentDisplay = 'block',
  parentLabels = ['Company *'],
  grandparentLabels = []
} = {}) {
  const parent = {
    style: {display: parentDisplay},
    parentElement: null,
    querySelectorAll(selector) {
      return selector === 'label' ? parentLabels.map(textContent => ({textContent})) : [];
    }
  };
  const grandparent = {
    style: {display: grandparentDisplay},
    querySelectorAll(selector) {
      return selector === 'label' ? grandparentLabels.map(textContent => ({textContent})) : [];
    }
  };
  parent.parentElement = grandparent;

  return {value, type, parentElement: parent};
}

function createCheckoutValidationHarness(fields, validationEnabled = 0) {
  const alerts = [];
  const invalidField = {value: 'not-set'};
  let clickHandler = null;
  const context = {
    b2bking_display_settings: {
      disable_checkout_required_validation: validationEnabled,
      is_required: 'is required'
    },
    document: {
      body: {
        addEventListener(eventName, callback) {
          if (eventName === 'click') {
            clickHandler = callback;
          }
        }
      },
      querySelectorAll(selector) {
        return selector === '.b2bking_custom_field_req_required' ? fields : [];
      },
      getElementById(id) {
        return id === 'b2bking_js_based_invalid' ? invalidField : null;
      }
    },
    window: {
      getComputedStyle(element) {
        return element.style || {display: 'block'};
      }
    },
    alert(message) {
      alerts.push(message);
    }
  };

  vm.runInNewContext(extractCheckoutRequiredValidation(), context);

  return {
    alerts,
    invalidField,
    click(targetMatches = true) {
      assert.equal(typeof clickHandler, 'function', 'Checkout click handler must be registered');
      let prevented = false;
      clickHandler({
        target: {
          closest(selector) {
            return targetMatches && selector === 'form.woocommerce-checkout #place_order' ? {} : null;
          }
        },
        preventDefault() {
          prevented = true;
        }
      });
      return {prevented};
    }
  };
}

test('classic checkout blocks submission when a visible required field is empty', () => {
  const harness = createCheckoutValidationHarness([createCheckoutField({value: ''})]);
  const result = harness.click();

  assert.equal(result.prevented, true);
  assert.equal(harness.invalidField.value, 'invalid');
  assert.deepEqual(harness.alerts, ['Company is required']);
});

test('classic checkout ignores required fields inside hidden containers', () => {
  const harness = createCheckoutValidationHarness([
    createCheckoutField({value: '', parentDisplay: 'none'})
  ]);
  const result = harness.click();

  assert.equal(result.prevented, false);
  assert.equal(harness.invalidField.value, '0');
  assert.deepEqual(harness.alerts, []);
});

test('classic checkout falls back to the grandparent label when the direct label is empty', () => {
  const harness = createCheckoutValidationHarness([
    createCheckoutField({value: '', parentLabels: ['* '], grandparentLabels: ['VAT ID *']})
  ]);
  const result = harness.click();

  assert.equal(result.prevented, true);
  assert.equal(harness.invalidField.value, 'invalid');
  assert.deepEqual(harness.alerts, ['VAT ID is required']);
});

test('classic checkout preserves the existing checkbox-required validation behavior', () => {
  const harness = createCheckoutValidationHarness([
    createCheckoutField({value: '1', type: 'checkbox', parentLabels: ['Terms *']})
  ]);
  const result = harness.click();

  assert.equal(result.prevented, true);
  assert.equal(harness.invalidField.value, 'invalid');
  assert.deepEqual(harness.alerts, ['Terms is required']);
});

test('classic checkout does not validate clicks outside the place-order button', () => {
  const harness = createCheckoutValidationHarness([createCheckoutField({value: ''})]);
  const result = harness.click(false);

  assert.equal(result.prevented, false);
  assert.equal(harness.invalidField.value, 'not-set');
  assert.deepEqual(harness.alerts, []);
});

