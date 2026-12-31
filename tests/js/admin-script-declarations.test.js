'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/admin.js'),
  'utf8'
);
const adminPhpSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/class-b2bking-admin.php'),
  'utf8'
);
const adminGlobalSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/adminglobal.js'),
  'utf8'
);
const offerPdfSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/offer-pdf.js'),
  'utf8'
);
const offerProductSelectorsSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/offer-product-selectors.js'),
  'utf8'
);

const crmHubAdminSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/js/crm-hub-admin.js'),
  'utf8'
);
const adminGlobalCssSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/css/adminglobal.css'),
  'utf8'
);
const chartistVendorSource = fs.readFileSync(
  path.resolve(__dirname, '../../admin/assets/dashboard/chartist/chartist.min.js'),
  'utf8'
);

test('B2BKing admin.js uses block-scoped declarations for local state', () => {
  assert.doesNotMatch(source, /\bvar\s+[A-Za-z_$][\w$]*/);
  for (const name of ['otherSettingsAccordion', 'settingsAccordionStorageKey', 'requestBody', 'previous', 'response', 'accordionTitle']) {
    assert.match(source, new RegExp('const ' + name + ' ='));
  }
  for (const name of ['state', 'lastFocusedElement']) {
    assert.ok(
      source.includes('let ' + name + ' =') || source.includes('let ' + name + ';'),
      name + ' must remain a mutable block-scoped binding'
    );
  }
});


test('WordPress Color Picker is disabled by default for CRM and standard admin screens', () => {
  const helperStart = adminPhpSource.indexOf('private static function codematrix_b2b_get_global_admin_script_dependencies(');
  const helperEnd = adminPhpSource.indexOf('\n\tfunction codematrix_b2b_load_global_admin_resources', helperStart);
  const helper = adminPhpSource.slice(helperStart, helperEnd);
  assert.ok(helper.includes('$load_color_picker = false'), 'the shared dependency builder must omit Color Picker by default');
  assert.ok(helper.includes("array( 'wp-color-picker' )"), 'the opt-in dependency must remain available');

  const enqueue = adminPhpSource.slice(adminPhpSource.indexOf('function codematrix_b2b_load_global_admin_resources'));
  const pickerStart = enqueue.indexOf("$load_b2bking_color_picker = apply_filters(");
  const pickerEnd = enqueue.indexOf("$global_admin_dependencies = self::codematrix_b2b_get_global_admin_script_dependencies", pickerStart);
  const pickerBlock = enqueue.slice(pickerStart, pickerEnd);
  assert.ok(pickerBlock.includes("'b2bking_load_color_picker_assets'"), 'Color Picker must be controlled by its compatibility filter');
  assert.ok(pickerBlock.includes('false'), 'the filter must default to disabled');
  assert.ok(pickerBlock.includes("if ( $load_b2bking_color_picker )"), 'the Color Picker stylesheet must be conditional');
  assert.ok(pickerBlock.includes("wp_enqueue_style( 'wp-color-picker' )"), 'integrations must retain the stylesheet when they opt in');
  assert.ok(enqueue.includes("self::codematrix_b2b_get_global_admin_script_dependencies( $hook, $is_b2bking_dashboard_or_reports_screen, !$do_not_load, $load_b2bking_color_picker, !$is_user_profile_screen, !$is_user_profile_screen );"), 'the shared admin script must only depend on Color Picker when the filter enables it');
});


test('WordPress Color Picker assets are opt-in for admin integrations', () => {
  const enqueueStart = adminPhpSource.indexOf('function codematrix_b2b_load_global_admin_resources');
  const enqueue = adminPhpSource.slice(enqueueStart);
  const pickerStart = enqueue.indexOf("$load_b2bking_color_picker = apply_filters(");
  const pickerEnd = enqueue.indexOf("$global_admin_dependencies = self::codematrix_b2b_get_global_admin_script_dependencies", pickerStart);
  const pickerBlock = enqueue.slice(pickerStart, pickerEnd);
  const dependencyHelperStart = adminPhpSource.indexOf('private static function codematrix_b2b_get_global_admin_script_dependencies');
  const dependencyHelperEnd = adminPhpSource.indexOf('\n\tfunction codematrix_b2b_load_global_admin_resources', dependencyHelperStart);
  const dependencyHelper = adminPhpSource.slice(dependencyHelperStart, dependencyHelperEnd);

  assert.ok(pickerStart >= 0, 'Color Picker assets must have an explicit compatibility filter');
  assert.ok(pickerBlock.includes("'b2bking_load_color_picker_assets'"), 'integrations must be able to opt into Color Picker assets');
  assert.ok(pickerBlock.includes('false'), 'Color Picker assets must be disabled by default');
  assert.ok(pickerBlock.includes("wp_enqueue_style( 'wp-color-picker' )"), 'the Color Picker style must remain available to integrations');
  assert.ok(dependencyHelper.includes('$load_color_picker = false'), 'the shared admin script must not depend on Color Picker by default');
  assert.ok(dependencyHelper.includes("array( 'wp-color-picker' )"), 'the opt-in dependency must remain available to integrations');
});


test('Offer product selectors load only on Offer editors', () => {
  assert.ok(offerProductSelectorsSource.includes('window.b2bkingInitializeOfferProductSelectors = function(helpers)'));
  assert.ok(offerProductSelectorsSource.includes('const requestTransport = helpers.requestTransport;'));
  assert.ok(offerProductSelectorsSource.includes('const showRequestError = helpers.showRequestError;'));
  assert.ok(offerProductSelectorsSource.includes('const calculateTotals = helpers.calculateTotals;'));
  assert.ok(offerProductSelectorsSource.includes("const b2bking = window.b2bking || {};"));
  assert.equal(adminGlobalSource.includes("$('.b2bking_offer_product_selector_modern').each(function()"), false);

  const enqueueStart = adminPhpSource.indexOf("$is_b2bking_offer_screen = (");
  const globalEnqueueStart = adminPhpSource.indexOf("wp_enqueue_script( 'b2bking_global_admin_script'", enqueueStart);
  const offerEnqueue = adminPhpSource.slice(enqueueStart, globalEnqueueStart);
  assert.ok(enqueueStart > -1 && globalEnqueueStart > enqueueStart, 'Offer resources must be declared before the shared script');
  assert.ok(offerEnqueue.includes("'post.php' === $hook && 'b2bking_offer' === $post_type"), 'saved Offer editor must load product selectors');
  assert.ok(offerEnqueue.includes("'post-new.php' === $hook && 'b2bking_offer' === $type"), 'new Offer editor must load product selectors');
  assert.ok(offerEnqueue.includes("plugins_url( 'assets/js/offer-product-selectors.js', __FILE__ )"), 'the dedicated Offer selector asset must be enqueued');
  assert.ok(offerEnqueue.includes("array( 'jquery', 'select2' )"), 'Offer selector asset must load after jQuery and Select2');
  assert.ok(offerEnqueue.includes("$global_admin_dependencies[] = 'b2bking_offer_product_selectors';"), 'shared script must load after the selector initializer');
});

test('Offer PDF generation remains isolated to the saved Offer editor', () => {
  assert.ok(offerPdfSource.includes('window.b2bkingGenerateOfferPdfDefinition = function()'), 'the dedicated Offer PDF builder must export its function');
  assert.ok(offerPdfSource.includes('const b2bking = window.b2bking || {};'), 'localized Offer settings are read when the builder is called');
  assert.ok(offerPdfSource.includes('const pdfMake = window.pdfMake;'), 'the builder must use the pdfMake library provided by its dependencies');
  assert.equal(adminGlobalSource.includes('function generateOfferPdfDefinition()'), false, 'the shared admin script must not contain the Offer PDF builder');
  assert.equal(adminGlobalSource.split('window.b2bkingGenerateOfferPdfDefinition();').length - 1, 2, 'email and download actions must use the extracted builder');

  const enqueueStart = adminPhpSource.indexOf("$is_b2bking_saved_offer_editor_screen = (");
  const globalEnqueueStart = adminPhpSource.indexOf("wp_enqueue_script( 'b2bking_global_admin_script'", enqueueStart);
  const offerEnqueue = adminPhpSource.slice(enqueueStart, globalEnqueueStart);
  assert.ok(enqueueStart > -1 && globalEnqueueStart > enqueueStart, 'PDF resources must be guarded before the shared script');
  assert.ok(offerEnqueue.includes("'post.php' === $hook && 'b2bking_offer' === $post_type"), 'PDF resources must be limited to saved Offer edit screens');
  assert.ok(offerEnqueue.includes("plugins_url( 'assets/js/offer-pdf.js', __FILE__ )"), 'the extracted builder must be enqueued on saved Offer editors');
  assert.ok(offerEnqueue.includes("array( 'pdfmake', 'vfsfonts' )"), 'the native DOM builder must load after pdfMake and its font definitions without a jQuery dependency');
  assert.ok(offerEnqueue.includes("$global_admin_dependencies[] = 'b2bking_offer_pdf';"), 'shared event handlers must run after the PDF builder');
  assert.equal(adminPhpSource.includes("if ( 'post.php' === $pagenow && isset($_GET['post'])"), false, 'the old unscoped Offer-only enqueue branch must be removed');
});

test('B2BKing global admin stylesheet is scoped to screens that render its UI', () => {
  const enqueueStart = adminPhpSource.indexOf('function codematrix_b2b_load_global_admin_resources');
  const enqueue = adminPhpSource.slice(enqueueStart);
  const globalStylesStart = enqueue.indexOf("$load_b2bking_global_styles = apply_filters(");
  const globalStylesEnd = enqueue.indexOf("if ( $load_b2bking_global_styles )", globalStylesStart);
  const globalStyles = enqueue.slice(globalStylesStart, globalStylesEnd);

  assert.ok(globalStylesStart >= 0, 'the global stylesheet must have an explicit screen-scope decision');
  assert.ok(globalStyles.includes("'b2bking_load_global_admin_styles'"), 'integrations must be able to opt into the shared styles');
  assert.ok(globalStyles.includes('$is_b2bking_admin_screen'), 'all B2BKing admin screens must retain their styles');
  assert.ok(globalStyles.includes('$is_user_profile_screen'), 'user profiles must retain CRM styles');
  assert.ok(globalStyles.includes('$is_b2bking_user_list_screen'), 'the WordPress Users list must retain its B2BKing columns');
  assert.ok(globalStyles.includes('$is_b2bking_product_category_screen'), 'product category screens must retain visibility controls');
  assert.ok(globalStyles.includes('$is_b2bking_product_editor_screen'), 'product editors must retain B2BKing metabox styles');
  assert.ok(globalStyles.includes('$show_b2bking_global_notice_styles'), 'global onboarding and dependency notices must retain their formatting');
  assert.ok(globalStylesEnd > globalStylesStart, 'the enqueue decision must precede the conditional stylesheet enqueue');
  assert.ok(enqueue.includes("'woocommerce_page_wc-orders'"), 'HPOS order screens must retain compatibility styles');
});

test('Customers AJAX navigation loads CRM Hub and table styles in order', () => {
  const customerUrlLine = "'customerstableurl' => add_query_arg('ver', B2BKING_VERSION, plugins_url('assets/css/customers-table.css', __FILE__)),";
  const crmUrlLine = "'crmhubstyleurl' => add_query_arg('ver', B2BKING_VERSION, plugins_url('assets/css/crm-hub.css', __FILE__)),";
  assert.ok(adminPhpSource.includes(customerUrlLine), 'the Customers table CSS URL must be localized');
  assert.ok(adminPhpSource.includes(crmUrlLine), 'the CRM Hub CSS URL must be localized');

  assert.ok(adminGlobalSource.includes('function ensureB2BKingCrmHubStyle()'), 'the CRM Hub AJAX loader must exist');
  assert.ok(adminGlobalSource.includes('b2bking.crmhubstyleurl'), 'the CRM Hub AJAX loader must use its localized URL');
  assert.ok(
    adminGlobalSource.includes('ensureB2BKingCrmHubStyle().then(ensureB2BKingCustomersTableStyle).then(ensureB2BKingCrmHubScript).then(renderCustomersAjaxPage)'),
    'CRM Hub CSS must load before Customers table CSS and page rendering'
  );
});

test('Customers table stylesheet is enqueued only by the Customers resource loader', () => {
  const globalResources = adminPhpSource
    .split("if ( $load_b2bking_admin_export_assets ) {")[1]
    .split("if ( $is_b2bking_admin_screen ) {")[0];
  const customersResources = adminPhpSource
    .split('function codematrix_b2b_load_customers_resources($hook)')[1]
    .split('function codematrix_b2b_show_woocommerce_dependency_notice()')[0];

  assert.equal(globalResources.includes('customers-table.css'), false, 'Reports export resources must not enqueue Customers-only CSS');
  assert.ok(customersResources.includes("plugins_url( 'assets/css/customers-table.css', __FILE__ )"), 'the direct Customers screen must enqueue its dedicated stylesheet');
  assert.ok(customersResources.includes("array( 'b2bking_global_admin_style', 'b2bking_crm_hub_style' )"), 'the Customers stylesheet must follow its shared and CRM styles');
});

test('Groups dashboard stylesheet is scoped to its own admin screens', () => {
  const enqueueStart = adminPhpSource.indexOf('function codematrix_b2b_load_global_admin_resources');
  const enqueue = adminPhpSource.slice(enqueueStart);
  const groupsStart = enqueue.indexOf("$is_b2bking_groups_dashboard_screen = in_array( $hook");
  const groupsEnd = enqueue.indexOf("// jQuery UI Sortable", groupsStart);
  const groupsEnqueue = enqueue.slice(groupsStart, groupsEnd);

  assert.ok(groupsStart >= 0, 'Groups dashboard screen detection must exist');
  assert.ok(groupsEnqueue.includes("'b2bking_page_b2bking_groups'"), 'Groups dashboard hook must be supported');
  assert.ok(groupsEnqueue.includes("'admin_page_b2bking_b2c_users'"), 'B2C users settings hook must be supported');
  assert.ok(groupsEnqueue.includes("'admin_page_b2bking_logged_out_users'"), 'Logged-out users settings hook must be supported');
  assert.ok(groupsEnqueue.includes("plugins_url( 'assets/css/groups-dashboard.css', __FILE__ )"), 'dedicated Groups CSS must be enqueued');
  assert.ok(groupsEnqueue.includes("array( 'b2bking_global_admin_style' )"), 'Groups CSS must follow shared admin styles');

  assert.equal(adminGlobalCssSource.includes('/* Groups dashboard, B2C users and logged-out users.'), false, 'Groups dashboard CSS must not remain in the global stylesheet');
});

test('CRM Hub stylesheet is scoped to customer and profile screens', () => {
  const enqueueStart = adminPhpSource.indexOf('function codematrix_b2b_load_global_admin_resources');
  const enqueue = adminPhpSource.slice(enqueueStart);

  assert.ok(enqueue.includes('$is_b2bking_customers_screen'), 'the customer list must be identified for CRM Hub styles');
  assert.ok(enqueue.includes("'b2bking_page_b2bking_customers'"), 'the customer list hook must be supported');
  assert.ok(enqueue.includes('$is_user_profile_screen || $is_b2bking_customers_screen'), 'CRM Hub styles must be limited to customer and profile screens');
  assert.ok(enqueue.includes("plugins_url( 'assets/css/crm-hub.css', __FILE__ )"), 'the dedicated CRM Hub stylesheet must be enqueued');
  assert.ok(enqueue.includes("array( 'b2bking_global_admin_style' )"), 'CRM Hub styles must follow the shared admin stylesheet');
});

test('Admin PHP scripts use native DOM APIs and do not enqueue jQuery globally', () => {
  assert.equal(
    /wp_enqueue_script\s*\(\s*['"]jquery['"]/.test(adminPhpSource),
    false,
    'admin PHP must not enqueue jQuery unconditionally; dependent scripts declare their own requirements'
  );

  const dependenciesStart = adminPhpSource.indexOf('private static function codematrix_b2b_get_global_admin_script_dependencies(');
  const dependenciesEnd = adminPhpSource.indexOf('\n\tfunction codematrix_b2b_load_global_admin_resources', dependenciesStart);
  const dependencies = adminPhpSource.slice(dependenciesStart, dependenciesEnd);
  assert.ok(dependencies.includes("$dependencies = array( 'jquery' );"), 'shared admin JS must keep its explicit jQuery dependency');

  const b2cBlock = adminPhpSource
    .split('function codematrix_b2b_completely_remove_b2c_options(){')[1]
    .split('\n\tfunction sort_backend_drag_drop_menu_order')[0];
  assert.ok(b2cBlock.includes("document.querySelector('#b2bking_group_b2c')"));
  assert.ok(b2cBlock.includes("b2cGroupField.parentElement.style.display = 'none'"));
  assert.ok(b2cBlock.includes("document.addEventListener('DOMContentLoaded', hideB2CGroup"));
  assert.equal(/\b(?:jQuery\s*\(|\$\s*\()/.test(b2cBlock), false, 'B2C visibility must not require jQuery');

  const gatewayBlock = adminPhpSource
    .split('function codematrix_b2b_fix_gateway_manage_buttons_precise() {')[1]
    .split('\n\tfunction coupon_options_b2b_groups')[0];
  assert.ok(gatewayBlock.includes("document.body.addEventListener('click'"));
  assert.ok(gatewayBlock.includes("target.closest('button.is-secondary')"));
  assert.ok(gatewayBlock.includes("button.closest('[id]')"));
  assert.ok(gatewayBlock.includes('event.preventDefault();'));
  assert.ok(gatewayBlock.includes('event.stopPropagation();'));
  assert.ok(gatewayBlock.includes('redirectBaseUrl + gatewayContainer.id'));
  assert.equal(/\b(?:jQuery\s*\(|\$\s*\()/.test(gatewayBlock), false, 'gateway compatibility handler must use native event delegation');

  const toolsBlock = adminPhpSource
    .split("wp_enqueue_script('semantic'")[1]
    .split("wp_enqueue_script( 'b2bking_admin_script'")[0];
  assert.ok(toolsBlock.includes("array('jquery')"), 'Semantic UI must retain its declared jQuery dependency');
});

test('WordPress Media assets load on CRM profiles by default and remain opt-in elsewhere', () => {
  const mediaStart = adminPhpSource.indexOf("$load_b2bking_admin_media = apply_filters(");
  const mediaEnd = adminPhpSource.indexOf("if ( $load_b2bking_admin_media ) {", mediaStart);
  const mediaEnqueue = adminPhpSource.slice(mediaStart, mediaEnd);

  assert.ok(mediaStart > -1, 'the Media Library enqueue must have an explicit screen-aware filter');
  assert.ok(mediaEnqueue.includes("'b2bking_load_admin_media_assets'"));
  assert.ok(mediaEnqueue.includes('$is_user_profile_screen'), 'CRM profile screens must receive Media Library assets by default');
  assert.ok(mediaEnqueue.includes('$is_b2bking_admin_screen'), 'integrations must be able to identify B2BKing admin screens');
  assert.ok(mediaEnqueue.includes('$hook'));
  assert.ok(mediaEnqueue.includes('$post_type'));
  assert.equal((adminPhpSource.match(/wp_enqueue_media\(\)/g) || []).length, 1, 'Media Library must have one guarded enqueue point');
  assert.ok(adminPhpSource.slice(mediaEnd, mediaEnd + 180).includes('wp_enqueue_media()'));
  assert.ok(crmHubAdminSource.includes("if (typeof wp === 'undefined' || !wp.media)"));
  assert.ok(crmHubAdminSource.includes("const frame = wp.media({"), 'the CRM file uploader must continue to use WordPress Media');
});

test('jQuery UI Sortable is scoped to reorderable B2BKing lists', () => {
  const sortableEnqueue = adminPhpSource.indexOf("wp_enqueue_script( 'jquery-ui-sortable' );");
  const sortableScreenGuard = adminPhpSource.lastIndexOf('$is_b2bking_sortable_list_screen = (', sortableEnqueue);
  const sortableScreenDetection = adminPhpSource.slice(sortableScreenGuard, sortableEnqueue);

  assert.ok(sortableEnqueue > -1, 'Sortable must remain available for reorderable B2BKing lists');
  assert.ok(sortableScreenGuard > -1, 'Sortable must have a dedicated screen guard');
  for (const postType of ['b2bking_custom_field', 'b2bking_custom_role', 'b2bking_quote_field']) {
    assert.ok(sortableScreenDetection.includes(postType), postType + ' must retain sortable support');
  }
  assert.ok(sortableScreenDetection.includes('in_array( $type'), 'Custom post type list screens must be supported');
  assert.ok(sortableScreenDetection.includes('in_array( $hook'), 'B2BKing plugin list screens must be supported');
  assert.equal(
    adminPhpSource.slice(0, sortableEnqueue).includes("wp_enqueue_script('jquery-ui-sortable')"),
    false,
    'Sortable must not be enqueued globally'
  );
});
test('jQuery UI Core is loaded through Sortable only on reorderable lists', () => {
  assert.equal(
    adminPhpSource.includes("wp_enqueue_script('jquery-ui-core')") ||
      adminPhpSource.includes("wp_enqueue_script( 'jquery-ui-core' )"),
    false,
    'jQuery UI Core must not be enqueued globally'
  );
  assert.ok(
    adminPhpSource.includes("wp_enqueue_script( 'jquery-ui-sortable' );"),
    'Sortable must remain enqueued on reorderable lists and load its registered dependencies'
  );
});

test('Chartist scripts are scoped to direct Dashboard/Reports loads and lazy-loaded for AJAX navigation', () => {
  const enqueueBlock = adminPhpSource
    .split('// Load Chartist resources only on direct Dashboard/Reports requests.')[1]
    .split('// The shared script and its localized data')[0];

  assert.ok(enqueueBlock.includes("wp_enqueue_style ('chartist'"));
  assert.ok(enqueueBlock.includes('if ( $is_b2bking_dashboard_or_reports_screen ) {'));
  assert.ok(enqueueBlock.includes("wp_enqueue_script('chartist'"));
  assert.ok(enqueueBlock.includes("wp_enqueue_script('chartist-plugin-tooltip'"));

  const dependencies = adminPhpSource
    .split('private static function codematrix_b2b_get_global_admin_script_dependencies')[1]
    .split('function codematrix_b2b_load_global_admin_resources')[0];
  assert.ok(dependencies.includes('if ( $is_dashboard_or_reports_page )'));
  assert.ok(dependencies.includes("$dependencies[] = 'chartist-plugin-tooltip';"));
  assert.ok(adminPhpSource.includes("'chartisturl' => add_query_arg("));
  assert.ok(adminPhpSource.includes("'chartisttooltipurl' => add_query_arg("));
  assert.ok(adminPhpSource.includes("'chartiststyleurl' => add_query_arg("));

  assert.ok(adminGlobalSource.includes('function ensureB2BKingChartistAssets()'));
  assert.ok(adminGlobalSource.includes("loadB2BKingAdminStyle(b2bking.chartiststyleurl, 'b2bking-chartist-ajax-css')"));
  assert.ok(adminGlobalSource.includes("loadB2BKingAdminScript(b2bking.chartisturl, 'b2bking-chartist-ajax-js')"));
  assert.ok(adminGlobalSource.includes("loadB2BKingAdminScript(b2bking.chartisttooltipurl, 'b2bking-chartist-tooltip-ajax-js')"));
  assert.ok(adminGlobalSource.includes('ensureB2BKingChartistAssets().then(function()'));
});


test('vendored Chartist 0.11.0 carries the upstream CVE-2024-45435 prototype guard', () => {
  assert.ok(chartistVendorSource.includes('CodeMatrix security backport'));
  assert.ok(chartistVendorSource.includes('CVE-2024-45435'));
  assert.ok(chartistVendorSource.includes('g=Object.getPrototypeOf(a)'));
  assert.ok(chartistVendorSource.includes('g!==null&&f in g'));
  assert.ok(chartistVendorSource.includes('version:"0.11.0"'));
});


test('Customers export assets use the dedicated loader without duplicate shared enqueues', () => {
  const sharedExportScreens = adminPhpSource
    .split('$is_b2bking_export_table_screen = in_array( $hook, array(')[1]
    .split('), true );')[0];

  assert.ok(sharedExportScreens.includes("_page_b2bking_reports"));
  assert.ok(sharedExportScreens.includes("'b2bking_page_b2bking_reports'"));
  assert.equal(sharedExportScreens.includes('_page_b2bking_customers'), false);
  assert.equal(sharedExportScreens.includes("'b2bking_page_b2bking_customers'"), false);

  const customerResources = adminPhpSource
    .split('function codematrix_b2b_load_customers_resources($hook)')[1]
    .split('function codematrix_b2b_show_woocommerce_dependency_notice()')[0];
  assert.ok(customerResources.includes("wp_enqueue_script('dataTables'"));
  assert.ok(customerResources.includes("wp_enqueue_script('dataTablesButtonsHTML'"));
  assert.ok(customerResources.includes("wp_enqueue_script('pdfmake'"));
  assert.ok(customerResources.includes("wp_enqueue_script('vfsfonts'"));
});

test('DataTables HTML5 exports do not load JSZip unless an extension opts in', () => {
  const enqueueBlock = adminPhpSource
    .split("if ( $is_b2bking_admin_screen ) {")[1]
    .split('// Keep Chartist CSS available')[0];

  assert.ok(enqueueBlock.includes("apply_filters('b2bking_load_jszip', false, $hook)"));
  assert.ok(enqueueBlock.includes("$html5_button_dependencies = array('dataTablesButtons', 'vfsfonts')"));
  assert.ok(enqueueBlock.includes("$html5_button_dependencies[] = 'jszip'"));
  assert.ok(enqueueBlock.includes("wp_enqueue_script('dataTablesButtonsHTML'"));
  assert.equal(
    enqueueBlock.includes("array('dataTablesButtons', 'jszip', 'vfsfonts')"),
    false,
    'The HTML5 Buttons bundle must not require JSZip for CSV/PDF exports'
  );

  const customerResources = adminPhpSource
    .split('function codematrix_b2b_load_customers_resources($hook)')[1]
    .split('function codematrix_b2b_show_woocommerce_dependency_notice()')[0];
  assert.ok(customerResources.includes("apply_filters('b2bking_load_jszip', false, $hook)"));
  assert.ok(customerResources.includes("$html5_button_dependencies[] = 'jszip'"));
  assert.ok(customerResources.includes("wp_enqueue_script('jszip'"));
  assert.ok(customerResources.includes("wp_enqueue_script('dataTablesButtonsHTML'"));
  assert.equal(
    customerResources.includes("array('dataTablesButtons', 'jszip', 'vfsfonts')"),
    false,
    'The Customers-specific hook must not force JSZip for CSV/PDF exports'
  );

  const customersEnqueueBlock = adminPhpSource
    .split('function codematrix_b2b_load_customers_resources($hook)')[1]
    .split('function codematrix_b2b_show_woocommerce_dependency_notice()')[0];
  assert.ok(customersEnqueueBlock.includes("apply_filters('b2bking_load_jszip', false, $hook)"));
  assert.ok(customersEnqueueBlock.includes("$html5_button_dependencies[] = 'jszip'"));

  const customersTableConfig = adminGlobalSource
    .split("/* Customers */")[1]
    .split('// Custom toolbar bindings for customers table')[0];
  assert.ok(customersTableConfig.includes("extend: 'csvHtml5'"));
  assert.ok(customersTableConfig.includes("extend: 'pdfHtml5'"));
  assert.equal(customersTableConfig.includes("extend: 'excelHtml5'"), false);

  const reportsExportConfig = adminGlobalSource
    .split('function create_download_report(format)')[1]
    .split("addNativeDelegatedHandler('click', '.b2bking_reports_link'")[0];
  assert.ok(reportsExportConfig.includes("extend: 'csvHtml5'"));
  assert.ok(reportsExportConfig.includes("extend: 'pdfHtml5'"));
  assert.equal(reportsExportConfig.includes("extend: 'excelHtml5'"), false);
});


test('admin conditional settings use native DOM access and updates', () => {
  const forceLogin = source.slice(
    source.indexOf('function hideShowForceLogin()'),
    source.indexOf('// On Submit (Save Settings)', source.indexOf('function hideShowForceLogin()'))
  );
  assert.match(forceLogin, /document\.querySelector\('input\[name="b2bking_guest_access_restriction_setting"\]:checked'\)/);
  assert.match(forceLogin, /forceRedirect\.style\.display/);
  assert.doesNotMatch(forceLogin, /\$\(|jQuery\(/);

  const creamSettings = source.slice(
    source.indexOf('function showHideCreamSetting()'),
    source.indexOf('showHideCreamSetting();', source.indexOf('function showHideCreamSetting()'))
  );
  assert.match(creamSettings, /getElementById\('b2bking_order_form_theme_setting_select'\)/);
  assert.match(creamSettings, /row\.style\.display/);
  assert.doesNotMatch(creamSettings, /\$\(|jQuery\(/);

  const turnstileSettings = source.slice(
    source.indexOf('function showHideTurnstileFields()'),
    source.indexOf('showHideTurnstileFields();', source.indexOf('function showHideTurnstileFields()'))
  );
  assert.match(turnstileSettings, /getElementById\('b2bking_captcha_provider_setting_select'\)/);
  assert.match(turnstileSettings, /classList\.toggle\('b2bking_hidden'/);
  assert.doesNotMatch(turnstileSettings, /\$\(|jQuery\(/);
});


test('admin visibility and registration warning toggles use native DOM APIs', () => {
  const visibility = source.slice(
    source.indexOf('function showHideVisibilitySettings()'),
    source.indexOf('showHideVisibilitySettings();', source.indexOf('function showHideVisibilitySettings()'))
  );
  assert.match(visibility, /querySelector\('input\[name="b2bking_all_products_visible_all_users_setting"\]:checked'\)/);
  assert.match(visibility, /visibilityRows\.forEach/);
  assert.match(visibility, /classList\.remove\('active'\)/);
  assert.doesNotMatch(visibility, /\$\(|jQuery\(/);

  const warning = source.slice(
    source.indexOf('function showHideExistingWarning()'),
    source.indexOf('showHideExistingWarning();', source.indexOf('function showHideExistingWarning()'))
  );
  assert.match(warning, /querySelector\('input\[name="b2bking_registration_loggedin_setting"\]:checked'\)/);
  assert.match(warning, /querySelectorAll\('#b2bking_existing_users_apply_warning_row/);
  assert.doesNotMatch(warning, /\$\(|jQuery\(/);
});


test('hybrid plugin status resets guest restriction with native checkbox state', () => {
  const handlerStart = source.indexOf("if (this.value === 'hybrid')");
  const handlerEnd = source.indexOf('\n\t\t\t});', handlerStart);
  const handler = source.slice(handlerStart, handlerEnd);
  assert.match(handler, /querySelectorAll\('input\[name="b2bking_guest_access_restriction_setting"\]\[value="none"\]'\)/);
  assert.match(handler, /input\.checked = true/);
  assert.doesNotMatch(handler, /\$\(|jQuery\(/);
});


test('email settings controls use native DOM state and preserve bubbling input/change events', () => {
  const emailEditors = source.slice(
    source.indexOf('function updateB2BKingEmailCustomEditors()'),
    source.indexOf('document.addEventListener(\'change\'', source.indexOf('function updateB2BKingEmailCustomEditors()'))
  );
  assert.match(emailEditors, /querySelectorAll\('\.b2bking_email_custom_toggle'\)/);
  assert.match(emailEditors, /classList\.toggle\('b2bking_email_custom_enabled', enabled\)/);
  assert.match(emailEditors, /content\.readOnly = !enabled/);
  assert.match(emailEditors, /const label = enabled \? status\.dataset\.customLabel : status\.dataset\.defaultLabel/);
  assert.match(emailEditors, /if \(typeof label !== 'undefined'\)/);
  assert.doesNotMatch(emailEditors, /\$\(|jQuery\(/);

  const resetHandler = source.slice(
    source.indexOf("document.addEventListener('click', function(event) {", source.indexOf('updateB2BKingEmailCustomEditors();')),
    source.indexOf("document.addEventListener('click', async function(event)")
  );
  assert.match(resetHandler, /getAttribute\('data-default-content'\)/);
  assert.match(resetHandler, /new Event\('input', \{ bubbles: true \}\)/);
  assert.doesNotMatch(resetHandler, /\$\(|jQuery\(/);

  const titleToggle = source.slice(
    source.indexOf('const emailTitleToggleStates = new WeakMap()'),
    source.indexOf('//Whitelabel Logo')
  );
  assert.match(titleToggle, /emailTitleToggleStates\.set\(titleToggle/);
  assert.match(titleToggle, /emailTitleToggleStates\.has\(this\)/);
  assert.match(titleToggle, /input\.checked = !wasChecked/);
  assert.match(titleToggle, /new Event\('change', \{ bubbles: true \}\)/);
  assert.match(titleToggle, /getAttribute\('data-email-id'\)/);
  assert.match(titleToggle, /querySelectorAll\('\.b2bking_email_panel_enabled'\)/);
  assert.match(titleToggle, /querySelectorAll\('\.b2bking_email_title_enabled'\)/);
  assert.doesNotMatch(titleToggle, /\$\(|jQuery\(/);
});


test('settings search uses native DOM for matching, highlighting and input handling', () => {
  const start = source.indexOf('// Settings search');
  const end = source.indexOf('// settings block', start);
  const search = source.slice(start, end);
  assert.ok(start !== -1 && end > start, 'settings search block must be present');
  assert.match(search, /getElementById\('b2bking_settings_search'\)/);
  assert.match(search, /querySelectorAll\('\[data-tip\]'\)/);
  assert.match(search, /textContent/);
  assert.match(search, /querySelectorAll\('#b2bking_tabs_wrapper \.ui\.tab\.segment'\)/);
  assert.match(search, /'table\.form-table tr',[\s\S]*'\.ui\.large\.form\.b2bking_plugin_status_container',[\s\S]*'\.b2bking_settings_accordion > \.title'/, 'search targets must retain their established priority order');
  assert.match(search, /classList\.remove\('b2bking_settings_search_match', 'b2bking_menu_item_search_match'\)/);
  assert.match(search, /classList\.add\('b2bking_settings_search_match'\)/);
  assert.match(search, /getAccordionTitle\(target\.element\)/);
  assert.match(search, /menuItem\.click\(\)/);
  assert.match(search, /accordionTitle\.click\(\)/);
  assert.match(search, /addEventListener\('input'/);
  assert.doesNotMatch(search, /\$\(/);
  assert.equal((search.match(/jQuery\(/g) || []).length, 1, 'jQuery should remain only for the Semantic UI accordion integration');
});


test('settings presets use native DOM for active-state classes and retain jQuery change notifications', () => {
  const start = source.indexOf('// settings block');
  const end = source.indexOf('// if user switches from B2B', start);
  const preset = source.slice(start, end);
  assert.match(preset, /settingBlock\.classList\.add\('active'\)/);
  assert.match(preset, /querySelectorAll\('\.b2bking_setting_block'\)/);
  assert.match(preset, /block\.getAttribute\('data-setting'\)/);
  assert.match(preset, /block\.classList\.remove\('active'\)/);
  assert.match(preset, /jQuery\('#' \+ setting\)\.val\(val\)\.trigger\('change'\)/);
  assert.match(preset, /jQuery\('input\[name="' \+ setting \+ '"\]'\)\.prop\('checked', check\)\.trigger\('change'\)/);
});


test('existing-user registration warning is moved with native DOM without replacing its node', () => {
  const start = source.indexOf('// existing users apply warning');
  const end = source.indexOf('function showHideExistingWarning()', start);
  const warning = source.slice(start, end);
  assert.match(warning, /querySelector\('input\[name="b2bking_registration_loggedin_setting"\]'\)/);
  assert.match(warning, /createElement\('tr'\)/);
  assert.match(warning, /insertAdjacentElement\('afterend', warningRow\)/);
  assert.match(warning, /querySelector\('\.b2bking_existing_users_apply_warning'\)/);
  assert.match(warning, /warningContainer\.appendChild\(existingUsersWarning\)/);
  assert.doesNotMatch(warning, /\$\(|jQuery\(/);
});
