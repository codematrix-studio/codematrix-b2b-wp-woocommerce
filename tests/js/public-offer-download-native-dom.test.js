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

function extractOfferDownloadSetup() {
  const startMarker = 'const buttondownload = offerDownloadButton;';
  const endMarker = 'function getImageDataUrl(image){';
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, 'Native offer download setup must exist');
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, 'Offer download setup boundary must exist');
  return source.slice(start, end);
}

function createImage(attributes = {}) {
  const image = {
    attributes: {...attributes},
    style: {},
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name)
        ? this.attributes[name]
        : null;
    },
    setAttribute(name, value) {
      this.attributes[name] = String(value);
    }
  };
  return image;
}

function runOfferDownloadSetup() {
  const icon = { style: {} };
  const inserted = [];
  const loader = { className: '', src: '' };
  const offerIdField = { value: 'offer-291' };
  const logo = createImage({'data-src': 'https://example.test/logo.png'});
  const hiddenWithSource = createImage({'data-src': 'https://example.test/thumb.png'});
  const hiddenWithoutSource = createImage({});
  const hiddenWithEmptySource = createImage({'data-src': ''});
  const queryLog = [];

  const button = {
    parentElement: null,
    style: {},
    querySelector(selector) {
      queryLog.push(['button', selector]);
      return selector === '.b2bking_myaccount_individual_offer_bottom_line_button_icon'
        ? icon
        : null;
    }
  };
  const container = {
    querySelector(selector) {
      queryLog.push(['container', selector]);
      if (selector === '#b2bking_offer_id') return offerIdField;
      return null;
    }
  };
  const row = { parentElement: container };
  const wrapper = { parentElement: row };
  button.parentElement = wrapper;
  icon.parentNode = {
    insertBefore(element, reference) {
      inserted.push({element, reference});
    }
  };

  const document = {
    createElement(tagName) {
      assert.equal(tagName, 'img');
      return loader;
    },
    getElementById(id) {
      assert.equal(id, 'b2bking_img_logo');
      return logo;
    },
    querySelectorAll(selector) {
      assert.equal(selector, '.b2bking_hidden_img');
      return [hiddenWithSource, hiddenWithoutSource, hiddenWithEmptySource];
    }
  };

  const script = [
    '(function(){',
    extractOfferDownloadSetup(),
    'return {',
    'buttondownload, offerDownloadContainer, initialclicktime, logoimg, offernr, logodatasrc',
    '};',
    '})()'
  ].join('\n');

  const result = vm.runInNewContext(script, {
    offerDownloadButton: button,
    b2bking_display_settings: {
      loadertransparenturl: 'https://example.test/loader.gif',
      offers_logo: 'https://example.test/default-logo.png'
    },
    document,
    Date
  });

  return {
    result,
    button,
    icon,
    loader,
    inserted,
    offerIdField,
    logo,
    hiddenWithSource,
    hiddenWithoutSource,
    hiddenWithEmptySource,
    queryLog
  };
}

test('offer download initialization uses native DOM without jQuery', () => {
  const setup = extractOfferDownloadSetup();

  assert.ok(setup.includes('buttondownload.parentElement'));
  assert.ok(setup.includes("buttondownload.querySelector('.b2bking_myaccount_individual_offer_bottom_line_button_icon')"));
  assert.ok(setup.includes("document.createElement('img')"));
  assert.ok(setup.includes("document.getElementById('b2bking_img_logo')"));
  assert.ok(setup.includes("document.querySelectorAll('.b2bking_hidden_img')"));
  assert.ok(setup.includes("offerDownloadContainer.querySelector('#b2bking_offer_id')"));
  assert.ok(source.includes("offerDownloadContainer.querySelector('.b2bking_offers_thumbnails_str')"));
  assert.ok(source.includes("offerDownloadContainer.querySelector('.b2bking_myaccount_individual_offer_custom_text')"));
  assert.ok(source.includes("offerDownloadContainer.querySelector('.b2bking_myaccount_individual_offer_custom_text_vendor')"));
  assert.equal(setup.includes('$('), false);
  assert.equal(setup.includes('jQuery('), false);
});

test('offer download replaces the icon with a loader and hides the original icon', () => {
  const harness = runOfferDownloadSetup();

  assert.equal(harness.result.buttondownload, harness.button);
  assert.equal(harness.loader.className, 'b2bking_loader_icon_button');
  assert.equal(harness.loader.src, 'https://example.test/loader.gif');
  assert.deepEqual(harness.inserted, [{element: harness.loader, reference: harness.icon}]);
  assert.equal(harness.icon.style.display, 'none');
});

test('offer download reads the offer ID from the containing offer and loads its lazy logo', () => {
  const harness = runOfferDownloadSetup();

  assert.equal(harness.result.offernr, 'offer-291');
  assert.equal(harness.result.logoimg, 'https://example.test/default-logo.png');
  assert.equal(harness.result.logodatasrc, 'https://example.test/logo.png');
  assert.equal(harness.logo.attributes.src, 'https://example.test/logo.png');
});

test('offer download loads only hidden images with non-empty data-src values', () => {
  const harness = runOfferDownloadSetup();

  assert.equal(harness.hiddenWithSource.attributes.src, 'https://example.test/thumb.png');
  assert.equal(Object.prototype.hasOwnProperty.call(harness.hiddenWithoutSource.attributes, 'src'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(harness.hiddenWithEmptySource.attributes, 'src'), false);
});

test('offer download callback restores the PDF button and hides its loader using native DOM', () => {
  const endOfHandler = source.indexOf('/* Offers END */', source.indexOf('// offer download'));
  const handler = source.slice(source.indexOf('// offer download'), endOfHandler);

  assert.ok(handler.includes('buttondownload.innerHTML ='));
  assert.ok(handler.includes("buttondownload.querySelector('.b2bking_loader_icon_button')"));
  assert.ok(handler.includes('downloadLoader.style.display = \'none\''));
  assert.equal(handler.includes('$(buttondownload)'), false);
  assert.equal(handler.includes('jQuery(buttondownload)'), false);
});
