<?php
// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

class B2BKing_Dynamic_Rules_Pro {

    const SLUG = 'b2bking_dynamic_rules_pro';
    const EDITOR_SLUG = 'b2bking_dynamic_rule_pro_editor';

    protected static $_instance = null;

    public static function get_instance() {
        if (is_null(self::$_instance)) {
            self::$_instance = new self();
        }
        return self::$_instance;
    }

    public function __construct() {
        add_action('admin_menu', array($this, 'register_admin_menu'), 20);
        add_action('admin_enqueue_scripts', array($this, 'enqueue_scripts'));

        // AJAX handlers
        add_action('wp_ajax_b2bking_dynamic_rules_pro_load_rules', array($this, 'ajax_load_rules'));
        add_action('wp_ajax_b2bking_dynamic_rules_pro_toggle_status', array($this, 'ajax_toggle_status'));
        add_action('wp_ajax_b2bking_dynamic_rules_pro_delete_rule', array($this, 'ajax_delete_rule'));
        add_action('wp_ajax_b2bking_dynamic_rules_pro_update_order', array($this, 'ajax_update_order'));
        add_action('wp_ajax_b2bking_dynamic_rules_pro_save_rule', array($this, 'ajax_save_rule'));
        add_action('wp_ajax_b2bking_dynamic_rules_pro_bulk_enable', array($this, 'ajax_bulk_enable'));
        add_action('wp_ajax_b2bking_dynamic_rules_pro_bulk_disable', array($this, 'ajax_bulk_disable'));
        add_action('wp_ajax_b2bking_dynamic_rules_pro_bulk_delete', array($this, 'ajax_bulk_delete'));
    }

    /**
     * Persist rule metadata as one logical operation.
     *
     * WordPress metadata writes are not transactional. Restore the previous
     * values if a write cannot be verified.
     */
    private function codematrix_b2b_dynamic_rule_persist_rule_meta($rule_id, $updates) {
        $snapshot = array();

        foreach (array_keys($updates) as $key) {
            $exists = metadata_exists('post', $rule_id, $key);
            $snapshot[$key] = array(
                'exists' => $exists,
                'value' => $exists ? get_post_meta($rule_id, $key, true) : null,
            );
        }

        foreach ($updates as $key => $value) {
            update_post_meta($rule_id, $key, $value);
            $stored = get_post_meta($rule_id, $key, true);
            // WordPress stores scalar metadata as strings.
            $values_match = (is_scalar($value) || $value === null)
                ? (string) $stored === (string) $value
                : serialize($stored) === serialize($value);

            if (!metadata_exists('post', $rule_id, $key) || !$values_match) {
                $this->codematrix_b2b_dynamic_rule_restore_rule_meta_snapshot($rule_id, $snapshot);
                return false;
            }
        }

        return true;
    }

    /**
     * Best-effort restoration of metadata captured before a failed save.
     */
    private function codematrix_b2b_dynamic_rule_restore_rule_meta_snapshot($rule_id, $snapshot) {
        foreach ($snapshot as $key => $previous) {
            if ($previous['exists']) {
                update_post_meta($rule_id, $key, $previous['value']);
            } else {
                delete_post_meta($rule_id, $key);
            }
        }
    }

    public function register_admin_menu() {
        add_submenu_page(
            'b2bking',
            esc_html__('Dynamic Rules', 'b2bking'),
            esc_html__('Dynamic Rules', 'b2bking'),
            'manage_woocommerce',
            self::SLUG,
            array($this, 'dynamic_rules_pro_page_content'),
            8 // Position in the menu
        );

        // Individual editor page (hidden from menu)
        add_submenu_page(
            'b2bking', // Hidden
            esc_html__('Dynamic Rule Editor', 'b2bking'),
            esc_html__('Dynamic Rule Editor', 'b2bking'),
            apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'),
            self::EDITOR_SLUG,
            array($this, 'dynamic_rule_pro_editor_page_content'),
            26
        );

    }

    public function enqueue_scripts($hook) {
        // Only load on our pages
        if (strpos($hook, 'b2bking_dynamic_rules_pro') === false && 
            strpos($hook, 'b2bking_dynamic_rule_pro_editor') === false) {
            return;
        }

        $plugin_url = plugin_dir_url(__FILE__);


        // Enqueue CSS based on page
        if (strpos($hook, self::EDITOR_SLUG) !== false) {
            // Editor page - only load editor CSS
            wp_enqueue_style(
                'b2bking-dynamic-rule-pro-editor-css',
                $plugin_url . 'admin/assets/css/dynamic-rule-pro-editor.css',
                array(),
                B2BKING_VERSION
            );
        } else {
            // Main page - load main CSS
            wp_enqueue_style(
                'b2bking-dynamic-rules-pro-css',
                $plugin_url . 'admin/assets/css/dynamic-rules-pro.css',
                array(),
                B2BKING_VERSION
            );
        }
        
        // Enqueue JavaScript
        wp_enqueue_script(
            'b2bking-dynamic-rules-pro-js',
            $plugin_url . 'admin/assets/js/dynamic-rules-pro.js',
            array('jquery', 'jquery-ui-sortable', 'b2bking-sweetalert2'),
            B2BKING_VERSION,
            true
        );
        
            // Localize main script
            wp_localize_script('b2bking-dynamic-rules-pro-js', 'b2bking_dynamic_rules_pro', array(
                'ajax_url' => admin_url('admin-ajax.php'),
                'editor_page_url' => admin_url('admin.php?page=' . self::EDITOR_SLUG),
                'admin_url' => admin_url(),
            ));
        
            // Enqueue individual editor JavaScript if on editor page
            if (strpos($hook, self::EDITOR_SLUG) !== false) {
                // Enqueue SweetAlert2 for notifications
                wp_enqueue_script(
                    'b2bking-sweetalert2',
                    plugins_url('includes/assets/lib/sweetalert/sweetalert2.all.min.js', dirname(dirname(__FILE__))),
                    array(),
                    B2BKING_VERSION
                );
                
                wp_enqueue_script(
                    'b2bking-dynamic-rule-pro-editor-js',
                    $plugin_url . 'admin/assets/js/dynamic-rule-pro-editor.js',
                    array('jquery', 'b2bking-sweetalert2', 'select2'),
                    B2BKING_VERSION,
                    true
                );
            
            // Localize editor script
            wp_localize_script('b2bking-dynamic-rule-pro-editor-js', 'b2bking_dynamic_rule_pro_editor', array(
                'ajax_url' => admin_url('admin-ajax.php'),
                'main_page_url' => admin_url('admin.php?page=' . self::SLUG),
                'admin_url' => admin_url(),
                'use_percentage_tiered' => intval(get_option('b2bking_enter_percentage_tiered_setting', 0)) === 1,
				'applicable_products_total_quantity' => B2bking_Dynamic_Rule_Conditions::codematrix_b2b_dynamic_rule_conditions_get_applicable_products_total_quantity_label(),
            ));
        }
    }

    public function dynamic_rules_pro_page_content() {
        include plugin_dir_path(__FILE__) . 'includes/templates/dynamic-rules-pro-main.php';
    }

    public function dynamic_rule_pro_editor_page_content($rule_id = null) {
        if ($rule_id !== null && $rule_id !== '') {
            $_GET['rule_id'] = $rule_id;
        }
        elseif (isset($_GET['rule_id']) && $_GET['rule_id'] !== '') {
            // rule_id is already in $_GET, no need to do anything
        }
        include plugin_dir_path(__FILE__) . 'includes/templates/dynamic-rule-pro-editor.php';
    }

    /**
     * AJAX: Load rules
     */
    public function ajax_load_rules() {
        // Capability check
        if (!current_user_can(apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'))) {
            wp_send_json_error('Failed capability check.');
            wp_die();
        }

        // Verify nonce
        $raw_nonce = wp_unslash($_POST['nonce'] ?? '');
        if (!is_scalar($raw_nonce) || !wp_verify_nonce((string) $raw_nonce, 'b2bking_security_nonce')) {
            wp_send_json_error('Invalid nonce.');
            wp_die();
        }

        $filter_fields = array(
            'search',
            'rule_type_filter',
            'applies_to_filter',
            'customer_group_filter',
            'status_filter',
        );
        $filters = array();
        foreach ($filter_fields as $field) {
            $raw_value = wp_unslash($_POST[$field] ?? '');
            if (!is_scalar($raw_value)) {
                wp_send_json_error('Invalid filter value.');
                wp_die();
            }
            $filters[$field] = sanitize_text_field((string) $raw_value);
        }

        $search = $filters['search'];
        $rule_type_filter = $filters['rule_type_filter'];
        $applies_to_filter = $filters['applies_to_filter'];
        $customer_group_filter = $filters['customer_group_filter'];
        $status_filter = $filters['status_filter'];

        // Pagination parameters must be positive whole numbers. Keep the
        // existing per-page cap to avoid unbounded response sizes.
        $raw_page = wp_unslash($_POST['page'] ?? '1');
        $raw_per_page = wp_unslash($_POST['per_page'] ?? '20');
        $page = filter_var($raw_page, FILTER_VALIDATE_INT, array('options' => array('min_range' => 1)));
        $per_page = filter_var($raw_per_page, FILTER_VALIDATE_INT, array('options' => array('min_range' => 1, 'max_range' => 100)));
        if ($page === false || $per_page === false) {
            wp_send_json_error('Invalid pagination values.');
            wp_die();
        }

        // Get all dynamic rules ordered by menu_order (include both published and draft)
        $args = [
            'post_type' => 'b2bking_rule',
            'post_status' => ['publish', 'draft'],
            'numberposts' => -1,
            'orderby' => 'menu_order',
            'order' => 'ASC'
        ];

        if (!empty($search)) {
            $args['s'] = $search;
        }

        // Get all rules first to apply filters
        $rules = get_posts($args);
        $formatted_rules = [];

        // Get customer groups for names
        $customer_groups = get_posts([
            'post_type' => 'b2bking_group',
            'post_status' => 'publish',
            'numberposts' => -1,
        ]);
        
        $group_names = array();
        foreach ($customer_groups as $group) {
            $group_names[$group->ID] = $group->post_title;
        }

        foreach ($rules as $rule) {
            // Get rule meta for dynamic rules
            $enabled_meta = get_post_meta($rule->ID, 'b2bking_post_status_enabled', true);
            $rule_type = get_post_meta($rule->ID, 'b2bking_rule_what', true);
            $raise_price_meta = get_post_meta($rule->ID, 'b2bking_rule_raise_price', true);
            if ($raise_price_meta === 'yes' && $rule_type === 'discount_percentage') {
                $rule_type = 'raise_price';
            }
            
            // Check if rule_per_product is enabled - if so, use original values for display.
            // Also check legacy meta key b2bking_rule_minimum_all for rules created in the legacy UI.
            $rule_per_product = get_post_meta($rule->ID, 'b2bking_rule_per_product', true);
            if ($rule_per_product === '') {
                $rule_per_product = get_post_meta($rule->ID, 'b2bking_rule_minimum_all', true);
            }
            $applies_to = get_post_meta($rule->ID, 'b2bking_rule_applies', true);
            $applies_to_multiple_options_original = null;
            
            if (intval($rule_per_product) === 1) {
                // Use original values for display
                $original_applies = get_post_meta($rule->ID, 'b2bking_rule_applies_original', true);
                $original_multiple = get_post_meta($rule->ID, 'b2bking_rule_applies_multiple_options_original', true);

                if (!empty($original_applies)) {
                    $applies_to = $original_applies;
                    // If original was multiple_options, use the original multiple options for display
                    if ($original_applies === 'multiple_options' && !empty($original_multiple)) {
                        $applies_to_multiple_options_original = $original_multiple;
                    }
                }
            }

            $customer_group = get_post_meta($rule->ID, 'b2bking_rule_who', true);
            $how_much = get_post_meta($rule->ID, 'b2bking_rule_howmuch', true);

            // Determine if rule is enabled based on post status (V1 logic)
            // Published = enabled, Draft = disabled
            $is_enabled = ($rule->post_status === 'publish');

            // Get rule type display name
            $rule_type_display = $this->codematrix_b2b_dynamic_rule_get_rule_type_display($rule_type);
            
            // Get applies to display name - pass original multiple options if available
            $applies_to_display = $this->codematrix_b2b_dynamic_rule_get_applies_to_display($applies_to, $rule->ID, $applies_to_multiple_options_original, $rule_type);
            
            // Get customer group display name
            $customer_group_display = $this->codematrix_b2b_dynamic_rule_get_customer_group_display($customer_group, $group_names, $rule->ID);
            
            // Get how much display
            $how_much_display = $this->codematrix_b2b_dynamic_rule_get_how_much_display($rule_type, $how_much, $rule->ID);
            $how_much_label = $this->codematrix_b2b_dynamic_rule_get_how_much_label($rule_type, $rule->ID);

            // Apply filters
            if (!empty($rule_type_filter) && $rule_type !== $rule_type_filter) {
                continue;
            }
            
            if (!empty($applies_to_filter) && $applies_to !== $applies_to_filter) {
                continue;
            }
            
            if (!empty($customer_group_filter) && $customer_group !== $customer_group_filter) {
                continue;
            }
            
            if (!empty($status_filter)) {
                if (($status_filter === 'enabled' && !$is_enabled) || 
                    ($status_filter === 'disabled' && $is_enabled)) {
                    continue;
                }
            }
            
            $formatted_rules[] = [
                'id' => $rule->ID,
                'name' => $rule->post_title,
                'description' => $rule->post_content,
                'rule_type' => $rule_type,
                'rule_type_display' => $rule_type_display,
                'applies_to' => $applies_to,
                'applies_to_display' => $applies_to_display,
                'customer_group' => $customer_group,
                'customer_group_display' => $customer_group_display,
                'how_much' => $how_much,
                'how_much_display' => $how_much_display,
                'how_much_label' => $how_much_label,
                'enabled' => $is_enabled,
                'post_status' => $rule->post_status
            ];
        }

        // Calculate stats and pagination
        $total_rules = count($formatted_rules);
        $active_rules = count(array_filter($formatted_rules, function($rule) {
            return $rule['enabled'];
        }));
        
        // Apply pagination to the filtered results
        $total_pages = ceil($total_rules / $per_page);
        $offset = ($page - 1) * $per_page;
        $paginated_rules = array_slice($formatted_rules, $offset, $per_page);

        wp_send_json_success([
            'rules' => $paginated_rules,
            'total_items' => $total_rules,
            'total_pages' => $total_pages,
            'current_page' => $page,
            'per_page' => $per_page,
            'stats' => [
                'total_rules' => $total_rules,
                'active_rules' => $active_rules,
                'total_transitions' => 0 // This would need to be calculated from actual transitions
            ]
        ]);
    }
    
    /**
     * AJAX: Toggle rule status
     */
    public function ajax_toggle_status() {
        $raw_nonce = wp_unslash($_POST['nonce'] ?? '');
        if (!is_scalar($raw_nonce) || !wp_verify_nonce((string) $raw_nonce, 'b2bking_security_nonce')) {
            wp_send_json_error('Invalid security token sent.');
            wp_die();
        }

        if (!current_user_can(apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'))) {
            wp_send_json_error('Failed capability check.');
            wp_die();
        }

        $raw_enabled = wp_unslash($_POST['enabled'] ?? '');
        if (!is_string($raw_enabled) || !in_array($raw_enabled, array('true', 'false'), true)) {
            wp_send_json_error('Invalid status value.');
            wp_die();
        }
        $enabled = $raw_enabled;
        $rule_id = $this->codematrix_b2b_dynamic_rule_get_valid_dynamic_rule_id(wp_unslash($_POST['rule_id'] ?? ''));

        // Verify the post exists and is a dynamic rule
        $post = $rule_id > 0 ? get_post($rule_id) : null;
        if (!$post || $post->post_type !== 'b2bking_rule') {
            wp_send_json_error('Invalid rule.');
            wp_die();
        }

        // Use same logic as V1 b2bkingchangefield function
        if ($enabled === 'true') {
            // Set status to publish (enabled)
            b2bking()->update_status('publish', $rule_id);
        } else {
            // Set status to draft (disabled)
            b2bking()->update_status('draft', $rule_id);
        }

        // Regenerate calculations, clear caches etc.
        b2bking()->clear_caches_transients();
        require_once B2BKING_DIR . '/admin/class-b2bking-admin.php';
        B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();

        wp_send_json_success([
            'message' => $enabled === 'true' ? esc_html__('Rule enabled successfully!', 'b2bking') : esc_html__('Rule disabled successfully!', 'b2bking')
        ]);
    }
    
    /**
     * AJAX: Delete rule
     */
    public function ajax_delete_rule() {
        $raw_nonce = wp_unslash($_POST['nonce'] ?? '');
        if (!is_scalar($raw_nonce) || !wp_verify_nonce((string) $raw_nonce, 'b2bking_security_nonce')) {
            wp_send_json_error('Invalid nonce.');
            wp_die();
        }
        
        if (!current_user_can(apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'))) {
            wp_send_json_error('Insufficient permissions');
        }
        
        $rule_id = $this->codematrix_b2b_dynamic_rule_get_valid_dynamic_rule_id(wp_unslash($_POST['rule_id'] ?? ''));

        if ($rule_id <= 0) {
            wp_send_json_error('Invalid rule ID');
            wp_die();
        }

        // Удалять можно только записи типа Dynamic Rules.
        $rule = get_post($rule_id);
        if (!$rule || $rule->post_type !== 'b2bking_rule') {
            wp_send_json_error('Invalid rule.');
            wp_die();
        }

        $result = wp_delete_post($rule_id, true);
        
        if (!$result) {
            wp_send_json_error('Failed to delete rule');
        }

        // Regenerate calculations, clear caches etc.
        b2bking()->clear_caches_transients();
        require_once B2BKING_DIR . '/admin/class-b2bking-admin.php';
        B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();
        
        wp_send_json_success(array(
            'message' => esc_html__('Rule deleted successfully', 'b2bking')
        ));
    }
    
    /**
     * AJAX: Update rule order
     */
    public function ajax_update_order() {
        // Capability check
        if (!current_user_can(apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'))) {
            wp_send_json_error('Failed capability check.');
            wp_die();
        }

        // Verify nonce
        $raw_nonce = wp_unslash($_POST['nonce'] ?? '');
        if (!is_scalar($raw_nonce) || !wp_verify_nonce((string) $raw_nonce, 'b2bking_security_nonce')) {
            wp_send_json_error('Invalid nonce.');
            wp_die();
        }

        $order = wp_unslash($_POST['order'] ?? array());

        if (!is_array($order)) {
            wp_send_json_error('Invalid order data.');
            wp_die();
        }

        // Validate the complete submitted list before changing any menu_order.
        // The editor sends positive IDs as integers or decimal strings.
        $ordered_rule_ids = array();
        $seen_rule_ids = array();
        $existing_orders = array();
        foreach ($order as $item) {
            if (!is_array($item) || !array_key_exists('rule_id', $item)) {
                wp_send_json_error('Invalid order item.');
                wp_die();
            }

            $raw_rule_id = $item['rule_id'];
            if (is_int($raw_rule_id)) {
                $rule_id = $raw_rule_id;
            } elseif (is_string($raw_rule_id) && preg_match('/^[1-9][0-9]*$/D', $raw_rule_id)) {
                $validated_rule_id = filter_var($raw_rule_id, FILTER_VALIDATE_INT, array(
                    'options' => array('min_range' => 1)
                ));
                if ($validated_rule_id === false) {
                    wp_send_json_error('Invalid rule ID.');
                    wp_die();
                }
                $rule_id = $validated_rule_id;
            } else {
                wp_send_json_error('Invalid rule ID.');
                wp_die();
            }

            if ($rule_id <= 0 || isset($seen_rule_ids[$rule_id])) {
                wp_send_json_error('Invalid or duplicate rule ID.');
                wp_die();
            }

            $post = get_post($rule_id);
            if (!$post || $post->post_type !== 'b2bking_rule') {
                wp_send_json_error('Invalid rule.');
                wp_die();
            }

            $seen_rule_ids[$rule_id] = true;
            $ordered_rule_ids[] = $rule_id;
            $existing_orders[] = (int) $post->menu_order;
        }

        // Pagination-safe redistribution: we don't trust the client-supplied
        // new_order values (they come from the visible page's visual index
        // starting at 1, which would collide across pages and cross-contaminate
        // menu_order values). Instead we take the set of current menu_order
        // values for the rules being reordered, sort them ascending, and
        // reassign them to the rules in the order the client sent them. This
        // keeps each page's value range self-contained.
        global $wpdb;
        sort($existing_orders);
        // If the DB already contains duplicate menu_order values for these
        // rules (legacy bug: old drag code assigned "index + 1" per page, so
        // paginated sites ended up with the same values reused across pages),
        // redistribute them as consecutive integers starting from the current
        // min. Without this, rules with the same menu_order rely on WP's
        // post_date tiebreaker and appear to "swap" after every refresh.
        // This self-heals the stale state one drag at a time.
        if (count($existing_orders) > 0 && count($existing_orders) !== count(array_unique($existing_orders))) {
            $min = $existing_orders[0];
            $existing_orders = range($min, $min + count($existing_orders) - 1);
        }
        foreach ($ordered_rule_ids as $index => $rule_id) {
            if (!isset($existing_orders[$index])) {
                break;
            }
            $wpdb->update(
                $wpdb->posts,
                array('menu_order' => $existing_orders[$index]),
                array('ID' => $rule_id),
                array('%d'),
                array('%d')
            );
        }

        wp_send_json_success(array(
            'message' => esc_html__('Rule order updated successfully', 'b2bking')
        ));
    }
    
    /**
     * AJAX: Save rule
     */
    public function ajax_save_rule() {
        $raw_nonce = wp_unslash($_POST['nonce'] ?? '');
        if (!is_scalar($raw_nonce) || !wp_verify_nonce((string) $raw_nonce, 'b2bking_security_nonce')) {
            wp_send_json_error('Invalid nonce.');
            wp_die();
        }
        
        if (!current_user_can(apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'))) {
            wp_send_json_error('Insufficient permissions');
        }
        
        // All ordinary save fields are scalar. Reject nested request data before
        // passing values to WordPress sanitizers or numeric conversion functions.
        $scalar_fields = array(
            'rule_id', 'rule_name', 'rule_what', 'rule_howmuch', 'rule_discountname',
            'rule_show_everywhere', 'rule_priority', 'rule_paymentmethod',
            'rule_paymentmethod_minmax', 'rule_paymentmethod_percentamount',
            'rule_paymentmethod_discountsurcharge', 'rule_paymentmethod_name',
            'rule_shippingmethod', 'rule_quantity_value', 'rule_currency',
            'rule_countries', 'rule_requires', 'rule_showtax', 'rule_tax_shipping',
            'rule_tax_shipping_rate', 'rule_taxname', 'rule_tax_taxable',
            'rule_per_product',
        );
        foreach ($scalar_fields as $field) {
            if (isset($_POST[$field]) && !is_scalar(wp_unslash($_POST[$field]))) {
                wp_send_json_error(esc_html__('Invalid rule field value.', 'b2bking'));
                wp_die();
            }
        }

        $raw_rule_id = wp_unslash($_POST['rule_id'] ?? '0');
        if (!preg_match('/^(0|[1-9][0-9]*)$/', (string) $raw_rule_id)
            || filter_var($raw_rule_id, FILTER_VALIDATE_INT, array('options' => array('min_range' => 0))) === false
        ) {
            wp_send_json_error(esc_html__('Invalid rule ID.', 'b2bking'));
            wp_die();
        }
        $rule_id = (int) $raw_rule_id;
        $rule_name = sanitize_text_field(wp_unslash($_POST['rule_name'] ?? ''));
        $rule_what = sanitize_text_field(wp_unslash($_POST['rule_what'] ?? ''));
        $raw_rule_applies = wp_unslash($_POST['rule_applies'] ?? '');
        $raw_rule_applies_options = wp_unslash($_POST['rule_applies_options'] ?? '');
        if (!is_scalar($raw_rule_applies) || !is_scalar($raw_rule_applies_options)) {
            wp_send_json_error(esc_html__('Invalid rule application settings.', 'b2bking'));
            wp_die();
        }
        $rule_applies = sanitize_text_field((string) $raw_rule_applies);
        $rule_applies_options = sanitize_text_field((string) $raw_rule_applies_options);
        $raw_rule_who = wp_unslash($_POST['rule_who'] ?? '');
        $raw_rule_who_options = wp_unslash($_POST['rule_who_multiple_options'] ?? '');
        if (!is_scalar($raw_rule_who) || !is_scalar($raw_rule_who_options)) {
            wp_send_json_error(esc_html__('Invalid rule audience.', 'b2bking'));
            wp_die();
        }
        $rule_who = sanitize_text_field((string) $raw_rule_who);
        $rule_who_options = sanitize_text_field((string) $raw_rule_who_options);
        $raw_rule_howmuch = wp_unslash($_POST['rule_howmuch'] ?? '');
        $rule_howmuch = is_scalar($raw_rule_howmuch) ? (float) $raw_rule_howmuch : 0;
        $price_rule_types = array('discount_amount', 'discount_percentage', 'raise_price', 'fixed_price');
        if (in_array($rule_what, $price_rule_types, true)) {
            if (!is_scalar($raw_rule_howmuch) || trim((string) $raw_rule_howmuch) === '' || !is_numeric($raw_rule_howmuch)) {
                wp_send_json_error(esc_html__('Enter a valid numeric value for this pricing rule.', 'b2bking'));
            }
            $rule_howmuch = (float) $raw_rule_howmuch;
            if (!is_finite($rule_howmuch) || $rule_howmuch < 0) {
                wp_send_json_error(esc_html__('Pricing values cannot be negative.', 'b2bking'));
            }
            if ($rule_what === 'discount_percentage' && $rule_howmuch > 100) {
                wp_send_json_error(esc_html__('A discount percentage cannot exceed 100%.', 'b2bking'));
            }
        }
        $rule_discountname = sanitize_text_field(wp_unslash($_POST['rule_discountname'] ?? ''));
        $rule_show_everywhere = sanitize_text_field(wp_unslash($_POST['rule_show_everywhere'] ?? '0'));
        $raw_rule_conditions = wp_unslash($_POST['rule_conditions'] ?? '');
        if (!is_scalar($raw_rule_conditions)) {
            wp_send_json_error(esc_html__('Invalid rule conditions.', 'b2bking'));
            wp_die();
        }
        $rule_conditions = sanitize_text_field((string) $raw_rule_conditions);

        // Conditions are serialized as name;operator;number|... by the editor.
        // Validate the complete structure before storing it on a published rule.
        if ($rule_conditions !== '') {
            $allowed_condition_names = array(
                'cart_total_quantity',
                'selected_products_total_quantity',
                'cart_total_value',
                'category_product_quantity',
                'category_product_value',
                'product_quantity',
                'product_value',
            );
            $allowed_condition_operators = array('greater', 'equal', 'smaller');

            foreach (explode('|', $rule_conditions) as $condition) {
                $parts = explode(';', $condition);
                if (count($parts) !== 3
                    || !in_array($parts[0], $allowed_condition_names, true)
                    || !in_array($parts[1], $allowed_condition_operators, true)
                    || trim($parts[2]) === ''
                    || !is_numeric($parts[2])
                    || !is_finite((float) $parts[2])
                    || (float) $parts[2] < 0
                ) {
                    wp_send_json_error(esc_html__('One or more rule conditions are invalid.', 'b2bking'));
                    wp_die();
                }
            }
        }

        $rule_priority_raw = wp_unslash($_POST['rule_priority'] ?? '');
        if ($rule_priority_raw === '' || $rule_priority_raw === null) {
            $rule_priority = '';
        } elseif (!is_scalar($rule_priority_raw)
            || !preg_match('/^(0|[1-9][0-9]*)$/', (string) $rule_priority_raw)
            || filter_var($rule_priority_raw, FILTER_VALIDATE_INT, array('options' => array('min_range' => 0))) === false
        ) {
            wp_send_json_error(esc_html__('Rule priority must be a non-negative whole number.', 'b2bking'));
            wp_die();
        } else {
            $rule_priority = (int) $rule_priority_raw;
        }

        // Payment method related fields
        $rule_paymentmethod = sanitize_text_field(wp_unslash($_POST['rule_paymentmethod'] ?? ''));
        $rule_paymentmethod_minmax = sanitize_text_field(wp_unslash($_POST['rule_paymentmethod_minmax'] ?? ''));
        $rule_paymentmethod_percentamount = sanitize_text_field(wp_unslash($_POST['rule_paymentmethod_percentamount'] ?? ''));
        $rule_paymentmethod_discountsurcharge = sanitize_text_field(wp_unslash($_POST['rule_paymentmethod_discountsurcharge'] ?? ''));
        $rule_paymentmethod_name = sanitize_text_field(wp_unslash($_POST['rule_paymentmethod_name'] ?? ''));

        // Shipping method field
        $rule_shippingmethod = sanitize_text_field(wp_unslash($_POST['rule_shippingmethod'] ?? ''));

        // Other fields
        $raw_rule_quantity_value = wp_unslash($_POST['rule_quantity_value'] ?? '');
        if (!is_scalar($raw_rule_quantity_value)) {
            wp_send_json_error(esc_html__('Invalid quantity rule setting.', 'b2bking'));
            wp_die();
        }
        $rule_quantity_value = sanitize_text_field((string) $raw_rule_quantity_value);
        if ($rule_quantity_value !== '' && !in_array($rule_quantity_value, array('quantity', 'value'), true)) {
            wp_send_json_error(esc_html__('Select a valid quantity rule setting.', 'b2bking'));
            wp_die();
        }
        $rule_currency = sanitize_text_field(wp_unslash($_POST['rule_currency'] ?? ''));
        $rule_countries = sanitize_text_field(wp_unslash($_POST['rule_countries'] ?? ''));
        $rule_requires = sanitize_text_field(wp_unslash($_POST['rule_requires'] ?? ''));
        $rule_showtax = sanitize_text_field(wp_unslash($_POST['rule_showtax'] ?? ''));
        $rule_tax_shipping = sanitize_text_field(wp_unslash($_POST['rule_tax_shipping'] ?? ''));
        $rule_tax_shipping_rate = sanitize_text_field(wp_unslash($_POST['rule_tax_shipping_rate'] ?? ''));
        $rule_taxname = sanitize_text_field(wp_unslash($_POST['rule_taxname'] ?? ''));
        $rule_tax_taxable = sanitize_text_field(wp_unslash($_POST['rule_tax_taxable'] ?? ''));
        $rule_per_product = sanitize_text_field(wp_unslash($_POST['rule_per_product'] ?? '0'));
        if (!in_array($rule_per_product, array('0', '1'), true)) {
            wp_send_json_error(esc_html__('Invalid per-product rule setting.', 'b2bking'));
            wp_die();
        }

        // The editor exposes a fixed set of rule types. Do not trust the
        // submitted value: an arbitrary type would otherwise be stored on a
        // published rule and could enter legacy rule-processing code.
        $allowed_rule_types = array(
            'discount_amount',
            'discount_percentage',
            'raise_price',
            'bogo_discount',
            'tiered_price',
            'fixed_price',
            'hidden_price',
            'free_shipping',
            'unpurchasable',
            'minimum_order',
            'maximum_order',
            'required_multiple',
            'tax_exemption_user',
            'tax_exemption',
            'add_tax_percentage',
            'add_tax_amount',
            'replace_prices_quote',
            'quotes_products',
            'set_currency_symbol',
            'info_table',
            'rename_purchase_order',
            'payment_method_minmax_order',
            'payment_method_discount',
            'payment_method_restriction',
            'shipping_method_restriction',
        );

        if (!in_array($rule_what, $allowed_rule_types, true)) {
            wp_send_json_error(esc_html__('Select a valid dynamic rule type.', 'b2bking'));
            wp_die();
        }

        // Minimum/maximum order rules require an explicit comparison basis and a positive limit.
        if (in_array($rule_what, array('minimum_order', 'maximum_order'), true)) {
            if (!in_array($rule_quantity_value, array('quantity', 'value'), true)
                || !is_scalar($raw_rule_howmuch)
                || trim((string) $raw_rule_howmuch) === ''
                || !is_numeric($raw_rule_howmuch)
                || !is_finite((float) $raw_rule_howmuch)
                || (float) $raw_rule_howmuch <= 0
            ) {
                wp_send_json_error(esc_html__('Minimum and maximum order rules require a valid positive limit and a quantity or value basis.', 'b2bking'));
                wp_die();
            }
        }

        // Required Multiple is used as a quantity divisor/step by the legacy Core engine.
        // Reject empty, non-numeric, non-finite and non-positive values before saving.
        if ($rule_what === 'required_multiple') {
            if (!is_scalar($raw_rule_howmuch)
                || trim((string) $raw_rule_howmuch) === ''
                || !is_numeric($raw_rule_howmuch)
                || !is_finite((float) $raw_rule_howmuch)
                || (float) $raw_rule_howmuch <= 0
            ) {
                wp_send_json_error(esc_html__('Required Multiple must be a valid positive quantity step.', 'b2bking'));
                wp_die();
            }
        }

        // Validate the rule target before any published rule or metadata is written.
        $allowed_rule_targets = array(
            'cart_total',
            'multiple_options',
            'excluding_multiple_options',
            'one_time',
        );
        if (!in_array($rule_applies, $allowed_rule_targets, true)) {
            wp_send_json_error(esc_html__('Select a valid rule application target.', 'b2bking'));
            wp_die();
        }

        if (in_array($rule_applies, array('multiple_options', 'excluding_multiple_options'), true)) {
            $selected_targets = array_map('trim', explode(',', $rule_applies_options));
            $tag_taxonomy = apply_filters('b2bking_dynamic_rules_taxonomy_option', 'product_tag');
            $seen_targets = array();
            if ($rule_applies_options === '' || count($selected_targets) !== count(array_filter($selected_targets))) {
                wp_send_json_error(esc_html__('Select at least one valid product, category, or tag.', 'b2bking'));
                wp_die();
            }

            foreach ($selected_targets as $selected_target) {
                if (isset($seen_targets[$selected_target])) {
                    wp_send_json_error(esc_html__('Duplicate rule targets are not allowed.', 'b2bking'));
                    wp_die();
                }
                $seen_targets[$selected_target] = true;

                if (!preg_match('/^(product|category|tag)_([1-9][0-9]*)$/', $selected_target, $target_parts)) {
                    wp_send_json_error(esc_html__('One or more selected rule targets are invalid.', 'b2bking'));
                    wp_die();
                }

                $target_id = (int) $target_parts[2];
                if ($target_parts[1] === 'product') {
                    $target_product = wc_get_product($target_id);
                    $target_is_valid = $target_product instanceof WC_Product;
                } elseif ($target_parts[1] === 'category') {
                    $target_term = get_term($target_id, 'product_cat');
                    $target_is_valid = $target_term && !is_wp_error($target_term);
                } else {
                    $target_term = get_term($target_id, $tag_taxonomy);
                    $target_is_valid = $target_term && !is_wp_error($target_term);
                }

                if (!$target_is_valid) {
                    wp_send_json_error(esc_html__('One or more selected products, categories, or tags do not exist.', 'b2bking'));
                    wp_die();
                }
            }
        } elseif ($rule_applies_options !== '') {
            wp_send_json_error(esc_html__('Unexpected item selections for this rule target.', 'b2bking'));
            wp_die();
        }

        // Validate audience selectors against the user types and published
        // customer groups exposed by the editor. Specific user IDs use user_<ID>.
        $allowed_audiences = array(
            'all_registered',
            'everyone_registered_b2b',
            'everyone_registered_b2c',
            'user_0',
            'multiple_options',
            'specific_users',
        );
        $is_valid_group_audience = static function ($value) {
            if (!preg_match('/^group_([1-9][0-9]*)$/', $value, $matches)) {
                return false;
            }
            $group = get_post((int) $matches[1]);
            return $group && $group->post_type === 'b2bking_group' && $group->post_status === 'publish';
        };

        $valid_rule_who = in_array($rule_who, $allowed_audiences, true)
            || $is_valid_group_audience($rule_who);
        if (!$valid_rule_who) {
            wp_send_json_error(esc_html__('Select a valid customer audience.', 'b2bking'));
            wp_die();
        }

        if ($rule_who === 'multiple_options') {
            if (trim($rule_who_options) === '') {
                wp_send_json_error(esc_html__('Select at least one customer audience.', 'b2bking'));
                wp_die();
            }

            $allowed_multiple_audiences = array(
                'all_registered',
                'everyone_registered_b2b',
                'everyone_registered_b2c',
                'user_0',
            );
            $selected_audiences = explode(',', $rule_who_options);
            foreach ($selected_audiences as $selected_audience) {
                if (!in_array($selected_audience, $allowed_multiple_audiences, true)
                    && !$is_valid_group_audience($selected_audience)
                ) {
                    wp_send_json_error(esc_html__('One or more selected customer groups are invalid.', 'b2bking'));
                    wp_die();
                }
            }
            if (count($selected_audiences) !== count(array_unique($selected_audiences))) {
                wp_send_json_error(esc_html__('Duplicate customer audiences are not allowed.', 'b2bking'));
                wp_die();
            }
        } elseif ($rule_who === 'specific_users') {
            if (trim($rule_who_options) === '') {
                wp_send_json_error(esc_html__('Select at least one customer.', 'b2bking'));
                wp_die();
            }

            $selected_users = explode(',', $rule_who_options);
            foreach ($selected_users as $selected_user) {
                if (!preg_match('/^user_([1-9][0-9]*)$/', $selected_user, $matches)
                    || !get_user_by('ID', (int) $matches[1])
                ) {
                    wp_send_json_error(esc_html__('One or more selected users are invalid.', 'b2bking'));
                    wp_die();
                }
            }
            if (count($selected_users) !== count(array_unique($selected_users))) {
                wp_send_json_error(esc_html__('Duplicate users are not allowed.', 'b2bking'));
                wp_die();
            }
        }

        // Minimum server-side validation. The rule post gets post_status=publish
        // (i.e. goes live immediately), so refuse to save a rule that's missing
        // its identity or core behavior — otherwise a malformed request could
        // create an active broken rule that affects pricing/checkout.
        if (empty($rule_name) || empty($rule_what)) {
            wp_send_json_error('Required fields are missing');
        }

        // Create or update rule
        $is_update = $rule_id > 0;
        $existing_rule = null;
        if ($is_update) {
            // Не позволяем этому AJAX-методу изменять записи других типов.
            $existing_rule = get_post($rule_id);
            if (!$existing_rule || $existing_rule->post_type !== 'b2bking_rule') {
                wp_send_json_error('Invalid rule.');
                wp_die();
            }

            // Update existing rule
            $post_data = array(
                'ID' => $rule_id,
                'post_title' => $rule_name,
                'post_status' => 'publish'
            );
            $result = wp_update_post($post_data);
        } else {
            // Create new rule - get the lowest menu_order from ALL rules (publish and draft) 
            // and subtract a safe amount to ensure it always appears first
            global $wpdb;
            // Query all rules regardless of status to get the true minimum
            $min_order = $wpdb->get_var("SELECT MIN(menu_order) FROM {$wpdb->posts} WHERE post_type = 'b2bking_rule' AND post_status IN ('publish', 'draft')");
            
            // If no rules exist, start at 0. Otherwise, subtract 100 to ensure new rule is always first
            // Using 100 instead of 1 prevents conflicts when multiple rules have negative values
            $new_order = ($min_order !== null) ? $min_order - 100 : 0;
            
            $post_data = array(
                'post_title' => $rule_name,
                'post_type' => 'b2bking_rule',
                'post_status' => 'publish',
                'menu_order' => $new_order
            );
            $result = wp_insert_post($post_data);
        }
        
        // wp_insert_post returns 0 on failure (in addition to possibly returning
        // a WP_Error); treat both as an error so we don't write meta to post 0.
        if (is_wp_error($result) || (int) $result <= 0) {
            wp_send_json_error('Failed to save rule');
        }

        $rule_id = (int) $result;
        
        // Collect every field before writing, so a partial save can be rolled back.
        $rule_meta_updates = array();

        // Handle rule_per_product logic (same as legacy b2bking_rule_minimum_all)
        // This expands categories/tags/cart to individual products when rule applies to each product
        if ($rule_per_product !== NULL && ($rule_what === 'minimum_order' || $rule_what === 'maximum_order' || $rule_what === 'required_multiple')) {
            // Write to both meta keys (new + legacy) so rules stay consistent
            // between the new UI and the legacy UI / admin columns.
            $rule_meta_updates['b2bking_rule_per_product'] = $rule_per_product;
            $rule_meta_updates['b2bking_rule_minimum_all'] = $rule_per_product;
            
            if (intval($rule_per_product) === 1) {
                // Save the regular content aside (original values from POST)
                $original_applies = $rule_applies;
                $original_multiple = $rule_applies_options;
                $rule_meta_updates['b2bking_rule_applies_original'] = $original_applies;
                $rule_meta_updates['b2bking_rule_applies_multiple_options_original'] = $original_multiple;
                
                // Build string of all product IDs
                $rule_per_product_string = '';
                
                if ($original_applies === 'cart_total' || $original_applies === 'cart') {
                    // Add all products to multiple options
                    $all_prods = new WP_Query(array(
                        'posts_per_page' => -1,
                        'post_type' => 'product',
                        'fields' => 'ids'
                    ));
                    $all_prod_ids = !empty($all_prods->posts) && is_object($all_prods->posts[0]) ? wp_list_pluck($all_prods->posts, 'ID') : $all_prods->posts; // Extract IDs if objects returned
                    foreach ($all_prod_ids as $prod_id) {
                        $rule_per_product_string .= 'product_' . $prod_id . ',';
                    }
                    // Remove last comma
                    $rule_per_product_string = substr($rule_per_product_string, 0, -1);
                } else if ($original_applies === 'multiple_options') {
                    // Multiple options already
                    $original_multiple_array = explode(',', $original_multiple);
                    foreach ($original_multiple_array as $multiple_element) {
                        $multiple_element = trim($multiple_element);
                        if (!empty($multiple_element)) {
                            $multiple_appliestemp = explode('_', $multiple_element);
                            if ($multiple_appliestemp[0] === 'category' || $multiple_appliestemp[0] === 'tag') {
                                // Expand only the selected taxonomy term, not an unrelated
                                // category/tag that happens to have the same numeric term ID.
                                $products_list = $this->codematrix_b2b_dynamic_rule_get_products_for_scope_term($multiple_appliestemp[0], (int) $multiple_appliestemp[1]);
                                foreach ($products_list as $prod_id) {
                                    $rule_per_product_string .= 'product_' . $prod_id . ',';
                                }
                            } else {
                                // Is product
                                $rule_per_product_string .= $multiple_element . ',';
                            }
                        }
                    }
                    // Remove last comma
                    $rule_per_product_string = substr($rule_per_product_string, 0, -1);
                } else {
                    // Handle category, tag, or product
                    $appliestemp = explode('_', $original_applies);
                    if ($appliestemp[0] === 'category' || $appliestemp[0] === 'tag') {
                        // Expand only the selected taxonomy term, not an unrelated
                        // category/tag that happens to have the same numeric term ID.
                        $products_list = $this->codematrix_b2b_dynamic_rule_get_products_for_scope_term($appliestemp[0], (int) $appliestemp[1]);
                        foreach ($products_list as $prod_id) {
                            $rule_per_product_string .= 'product_' . $prod_id . ',';
                        }
                        // Remove last comma
                        $rule_per_product_string = substr($rule_per_product_string, 0, -1);
                    } else if ($appliestemp[0] === 'product') {
                        $rule_per_product_string = $original_applies;
                    }
                }
                
                $rule_per_product_string = apply_filters('b2bking_save_rule_minmaxmultiple', $rule_per_product_string);
                
                // Update rule_applies and rule_applies_multiple_options to use the product list
                $rule_applies = 'multiple_options';
                $rule_applies_options = $rule_per_product_string;
            }
        } else {
            $rule_meta_updates['b2bking_rule_per_product'] = '';
            $rule_meta_updates['b2bking_rule_minimum_all'] = '';
        }
        
        // Save meta data for dynamic rules
        $is_raise_price_rule = ($rule_what === 'raise_price');
        $stored_rule_type = $is_raise_price_rule ? 'discount_percentage' : $rule_what;
        $rule_meta_updates['b2bking_rule_what'] = $stored_rule_type;
        $rule_meta_updates['b2bking_rule_raise_price'] = $is_raise_price_rule ? 'yes' : 'no';
        
        // WPML: convert single-item tag_X / category_X / product_X rules to multiple_options
        // so that all WPML translations are stored via the expansion below.
        if (defined('WPML_PLUGIN_FILE') && !in_array($rule_applies, array('cart_total', 'multiple_options', 'excluding_multiple_options'), true)) {
            $parts = explode('_', $rule_applies, 2);
            if (count($parts) === 2 && in_array($parts[0], array('tag', 'category', 'product'), true)) {
                $rule_applies_options = $rule_applies;
                $rule_applies = 'multiple_options';
            }
        }

        $rule_meta_updates['b2bking_rule_applies'] = $rule_applies;
        // Expand product/category/tag IDs to include WPML translations so rules
        // apply on translated versions of the site, matching legacy save behavior.
        $rule_applies_options = $this->codematrix_b2b_dynamic_rule_expand_wpml_translations($rule_applies_options);
        $rule_meta_updates['b2bking_rule_applies_multiple_options'] = $rule_applies_options;

        $rule_meta_updates['b2bking_rule_who_original'] = $rule_who;

        if ($rule_who === 'specific_users'){
            $rule_who = 'multiple_options';
        }
        
        $rule_meta_updates['b2bking_rule_who'] = $rule_who;
        $rule_meta_updates['b2bking_rule_who_multiple_options'] = $rule_who_options;
        
        $rule_meta_updates['b2bking_rule_howmuch'] = $rule_howmuch;
        $rule_meta_updates['b2bking_rule_discountname'] = $rule_discountname;
        // For raise_price rules, legacy save always forces this to '1'
        // (the "Apply Discount as Sale Price" card is hidden in the UI for this
        // rule type, so the posted value isn't authoritative).
        $rule_meta_updates['b2bking_rule_discount_show_everywhere'] = $is_raise_price_rule ? '1' : $rule_show_everywhere;
        $rule_meta_updates['b2bking_rule_conditions'] = $rule_conditions;
        $rule_meta_updates['b2bking_standard_rule_priority'] = $rule_priority;
        $rule_meta_updates['b2bking_rule_priority'] = $rule_priority;
        
        // Save payment method related fields
        $rule_meta_updates['b2bking_rule_paymentmethod'] = $rule_paymentmethod;
        $rule_meta_updates['b2bking_rule_paymentmethod_minmax'] = $rule_paymentmethod_minmax;
        $rule_meta_updates['b2bking_rule_paymentmethod_percentamount'] = $rule_paymentmethod_percentamount;
        $rule_meta_updates['b2bking_rule_paymentmethod_discountsurcharge'] = $rule_paymentmethod_discountsurcharge;
        
        $rule_meta_updates['b2bking_rule_shippingmethod'] = $rule_shippingmethod;
        
        // Save other fields
        $rule_meta_updates['b2bking_rule_quantity_value'] = $rule_quantity_value;
        $rule_meta_updates['b2bking_rule_currency'] = $rule_currency;
        $rule_meta_updates['b2bking_rule_countries'] = $rule_countries;
        $rule_meta_updates['b2bking_rule_requires'] = $rule_requires;
        $rule_meta_updates['b2bking_rule_showtax'] = $rule_showtax;
        $rule_meta_updates['b2bking_rule_tax_shipping'] = $rule_tax_shipping;
        $rule_meta_updates['b2bking_rule_tax_shipping_rate'] = $rule_tax_shipping_rate;
        $rule_meta_updates['b2bking_rule_tax_taxable'] = $rule_tax_taxable;
        // Note: b2bking_rule_per_product is saved in the rule_per_product logic block above
        
        // Tax name (also used for payment method rename)
        $rule_meta_updates['b2bking_rule_taxname'] = $rule_taxname;
        // Payment method name also saves to taxname meta key
        if ($stored_rule_type !== 'add_tax_percentage' && $stored_rule_type !== 'add_tax_amount'){
            $rule_meta_updates['b2bking_rule_taxname'] = $rule_paymentmethod_name;
        }
        
        
        // Handle price tiers data (for tiered_price rule type)
        $price_tiers_quantity = isset($_POST['rule_price_tiers_quantity']) && is_array($_POST['rule_price_tiers_quantity']) ? wp_unslash($_POST['rule_price_tiers_quantity']) : array();
        $price_tiers_price = isset($_POST['rule_price_tiers_price']) && is_array($_POST['rule_price_tiers_price']) ? wp_unslash($_POST['rule_price_tiers_price']) : array();
        foreach (array($price_tiers_quantity, $price_tiers_price) as $tier_values) {
            foreach ($tier_values as $tier_value) {
                if (!is_scalar($tier_value)) {
                    wp_send_json_error(esc_html__('Invalid price tier data.', 'b2bking'));
                    wp_die();
                }
            }
        }
        
        if (!empty($price_tiers_quantity) && !empty($price_tiers_price) && count($price_tiers_quantity) === count($price_tiers_price)) {
            $pricetiersstring = '';
            foreach ($price_tiers_quantity as $index => $quantity) {
                if (!empty($quantity) && isset($price_tiers_price[$index]) && !empty($price_tiers_price[$index])) {
                    // Sanitize quantity and price
                    $quantity = floatval($quantity);
                    $price = sanitize_text_field($price_tiers_price[$index]);
                    // Convert price to float, handling decimal separators
                    $price_float = b2bking()->tofloat($price);
                    
                    if ($quantity > 0 && $price_float > 0) {
                        $pricetiersstring .= $quantity . ':' . $price_float . ';';
                    }
                }
            }
            // Remove trailing semicolon
            $pricetiersstring = rtrim($pricetiersstring, ';');
            $rule_meta_updates['b2bking_product_pricetiers_group_b2c'] = $pricetiersstring;
        } else {
            // If no valid tiers, clear the meta
            $rule_meta_updates['b2bking_product_pricetiers_group_b2c'] = '';
        }
        
        // Handle info table rows data (for info_table rule type)
        $info_table_rows_label = isset($_POST['rule_info_table_rows_label']) && is_array($_POST['rule_info_table_rows_label']) ? wp_unslash($_POST['rule_info_table_rows_label']) : array();
        $info_table_rows_text = isset($_POST['rule_info_table_rows_text']) && is_array($_POST['rule_info_table_rows_text']) ? wp_unslash($_POST['rule_info_table_rows_text']) : array();
        foreach (array($info_table_rows_label, $info_table_rows_text) as $row_values) {
            foreach ($row_values as $row_value) {
                if (!is_scalar($row_value)) {
                    wp_send_json_error(esc_html__('Invalid information table data.', 'b2bking'));
                    wp_die();
                }
            }
        }
        
        if (!empty($info_table_rows_label) && !empty($info_table_rows_text) && count($info_table_rows_label) === count($info_table_rows_text)) {
            $customrowsstring = '';
            foreach ($info_table_rows_label as $index => $label) {
                if (!empty($label) && isset($info_table_rows_text[$index]) && !empty($info_table_rows_text[$index])) {
                    // Sanitize label and text
                    $label_sanitized = sanitize_text_field(wp_unslash($label));
                    $text_sanitized = sanitize_text_field(wp_unslash($info_table_rows_text[$index]));
                    
                    if (!empty($label_sanitized) && !empty($text_sanitized)) {
                        $customrowsstring .= $label_sanitized . ':' . $text_sanitized . ';';
                    }
                }
            }
            // Remove trailing semicolon
            $customrowsstring = rtrim($customrowsstring, ';');
            $rule_meta_updates['b2bking_product_customrows_group_b2c'] = $customrowsstring;
        } else {
            // If no valid rows, clear the meta
            $rule_meta_updates['b2bking_product_customrows_group_b2c'] = '';
        }
        
        $rule_meta_updates['b2bking_post_status_enabled'] = 1;
        
        if (!$this->codematrix_b2b_dynamic_rule_persist_rule_meta($rule_id, $rule_meta_updates)) {
            if ($is_update && $existing_rule) {
                // Restore the post fields changed before metadata persistence.
                wp_update_post(array(
                    'ID' => $rule_id,
                    'post_title' => $existing_rule->post_title,
                    'post_status' => $existing_rule->post_status,
                ));
            } else {
                wp_delete_post($rule_id, true);
            }

            wp_send_json_error(esc_html__('Failed to save rule metadata. Previous values were restored where possible.', 'b2bking'));
            wp_die();
        }

        b2bking()->clear_caches_transients();
        require_once B2BKING_DIR . '/admin/class-b2bking-admin.php';
        B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();
        
        wp_send_json_success(array(
            'message' => esc_html__('Rule saved successfully', 'b2bking'),
            'rule_id' => $rule_id
        ));
    }
    
    /**
     * Parse a positive Dynamic Rules post ID without lossy numeric coercion.
     *
     * @param mixed $raw_rule_id Untrusted request value.
     * @return int Valid positive ID, or 0 when invalid.
     */
    private function codematrix_b2b_dynamic_rule_get_valid_dynamic_rule_id($raw_rule_id) {
        if (is_int($raw_rule_id)) {
            return $raw_rule_id > 0 ? $raw_rule_id : 0;
        }

        if (!is_string($raw_rule_id) || !preg_match('/^[1-9][0-9]*$/D', $raw_rule_id)) {
            return 0;
        }

        $rule_id = filter_var($raw_rule_id, FILTER_VALIDATE_INT, array(
            'options' => array('min_range' => 1)
        ));

        return $rule_id === false ? 0 : $rule_id;
    }

    /**
     * Return unique IDs that belong to Dynamic Rules posts only.
     * Bulk AJAX requests must never mutate unrelated WordPress content.
     */
    private function codematrix_b2b_dynamic_rule_get_valid_bulk_rule_ids($raw_rule_ids) {
        if (!is_array($raw_rule_ids)) {
            return array();
        }

        $valid_rule_ids = array();
        foreach ($raw_rule_ids as $raw_rule_id) {
            if (is_int($raw_rule_id)) {
                $rule_id = $raw_rule_id;
            } elseif (is_string($raw_rule_id) && preg_match('/^[1-9][0-9]*$/D', $raw_rule_id)) {
                $validated_rule_id = filter_var($raw_rule_id, FILTER_VALIDATE_INT, array(
                    'options' => array('min_range' => 1)
                ));
                if ($validated_rule_id === false) {
                    continue;
                }
                $rule_id = $validated_rule_id;
            } else {
                continue;
            }

            if ($rule_id <= 0 || isset($valid_rule_ids[$rule_id])) {
                continue;
            }

            $rule = get_post($rule_id);
            if ($rule && $rule->post_type === 'b2bking_rule') {
                $valid_rule_ids[$rule_id] = $rule_id;
            }
        }

        return array_values($valid_rule_ids);
    }

    /**
     * AJAX: Bulk enable rules
     */
    public function ajax_bulk_enable() {
        $raw_nonce = wp_unslash($_POST['nonce'] ?? '');
        if (!is_scalar($raw_nonce) || !wp_verify_nonce((string) $raw_nonce, 'b2bking_security_nonce')) {
            wp_send_json_error('Invalid nonce.');
            wp_die();
        }
        
        if (!current_user_can(apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'))) {
            wp_send_json_error('Insufficient permissions');
        }
        
        $rule_ids = $this->codematrix_b2b_dynamic_rule_get_valid_bulk_rule_ids(wp_unslash($_POST['rule_ids'] ?? array()));
        
        if (empty($rule_ids)) {
            wp_send_json_error('No rules selected');
        }
        
        foreach ($rule_ids as $rule_id) {
            // Use same logic as V1 b2bkingchangefield function
            b2bking()->update_status('publish', $rule_id);
        }
        
        b2bking()->clear_caches_transients();
        require_once B2BKING_DIR . '/admin/class-b2bking-admin.php';
        B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();
        
        wp_send_json_success(array(
            'message' => esc_html__('Rules enabled successfully', 'b2bking')
        ));
    }
    
    /**
     * AJAX: Bulk disable rules
     */
    public function ajax_bulk_disable() {
        $raw_nonce = wp_unslash($_POST['nonce'] ?? '');
        if (!is_scalar($raw_nonce) || !wp_verify_nonce((string) $raw_nonce, 'b2bking_security_nonce')) {
            wp_send_json_error('Invalid nonce.');
            wp_die();
        }
        
        if (!current_user_can(apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'))) {
            wp_send_json_error('Insufficient permissions');
        }
        
        $rule_ids = $this->codematrix_b2b_dynamic_rule_get_valid_bulk_rule_ids(wp_unslash($_POST['rule_ids'] ?? array()));
        
        if (empty($rule_ids)) {
            wp_send_json_error('No rules selected');
        }
        
        foreach ($rule_ids as $rule_id) {
            // Use same logic as V1 b2bkingchangefield function
            b2bking()->update_status('draft', $rule_id);
        }
        
        // Regenerate calculations, clear caches etc. 
        b2bking()->clear_caches_transients();
        require_once B2BKING_DIR . '/admin/class-b2bking-admin.php';
        B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();
        
        wp_send_json_success(array(
            'message' => esc_html__('Rules disabled successfully', 'b2bking')
        ));
    }
    
    /**
     * AJAX: Bulk delete rules
     */
    public function ajax_bulk_delete() {
        $raw_nonce = wp_unslash($_POST['nonce'] ?? '');
        if (!is_scalar($raw_nonce) || !wp_verify_nonce((string) $raw_nonce, 'b2bking_security_nonce')) {
            wp_send_json_error('Invalid nonce.');
            wp_die();
        }
        
        if (!current_user_can(apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'))) {
            wp_send_json_error('Insufficient permissions');
        }
        
        $rule_ids = $this->codematrix_b2b_dynamic_rule_get_valid_bulk_rule_ids(wp_unslash($_POST['rule_ids'] ?? array()));
        
        if (empty($rule_ids)) {
            wp_send_json_error('No rules selected');
        }
        
        foreach ($rule_ids as $rule_id) {
            wp_delete_post($rule_id, true);
        }

        // Regenerate calculations, clear caches etc.
        b2bking()->clear_caches_transients();
        require_once B2BKING_DIR . '/admin/class-b2bking-admin.php';
        B2bking_Admin::codematrix_b2b_calculate_rule_numbers_database();
        
        wp_send_json_success(array(
            'message' => esc_html__('Rules deleted successfully', 'b2bking')
        ));
    }
    
    /**
     * Get the base text for a condition (without operators)
     */
    private function codematrix_b2b_dynamic_rule_get_condition_base_text($condition) {
        $condition_map = array(
            // Old format conditions
            'order_value_total' => esc_html__('Total Spent (All-Time)', 'b2bking'),
            'order_value_yearly_higher' => esc_html__('Last Year Spent', 'b2bking'),
            'order_value_yearly_lower' => esc_html__('Last Year Spent', 'b2bking'),
            'order_value_monthly_higher' => esc_html__('Last Month Spent', 'b2bking'),
            'order_value_monthly_lower' => esc_html__('Last Month Spent', 'b2bking'),
            'order_value_quarterly_higher' => esc_html__('Last Quarter Spent', 'b2bking'),
            'order_value_quarterly_lower' => esc_html__('Last Quarter Spent', 'b2bking'),
            'order_value_current_year_higher' => esc_html__('This Year Spent', 'b2bking'),
            'order_value_current_year_lower' => esc_html__('This Year Spent', 'b2bking'),
            'order_value_current_month_higher' => esc_html__('This Month Spent', 'b2bking'),
            'order_value_current_month_lower' => esc_html__('This Month Spent', 'b2bking'),
            'order_value_current_quarter_higher' => esc_html__('This Quarter Spent', 'b2bking'),
            'order_value_current_quarter_lower' => esc_html__('This Quarter Spent', 'b2bking'),
            'order_value_rolling_higher' => esc_html__('Rolling Period Spent', 'b2bking'),
            'order_value_rolling_lower' => esc_html__('Rolling Period Spent', 'b2bking'),
            
            // New format conditions
            'total_spent' => esc_html__('Total Spent (All-Time)', 'b2bking'),
            'spent_yearly' => esc_html__('Last Year Spent', 'b2bking'),
            'spent_monthly' => esc_html__('Last Month Spent', 'b2bking'),
            'spent_quarterly' => esc_html__('Last Quarter Spent', 'b2bking'),
            'spent_current_year' => esc_html__('This Year Spent', 'b2bking'),
            'spent_current_month' => esc_html__('This Month Spent', 'b2bking'),
            'spent_current_quarter' => esc_html__('This Quarter Spent', 'b2bking'),
            'spent_rolling' => esc_html__('Rolling Period Spent', 'b2bking'),
            'order_count_total' => esc_html__('Total Orders', 'b2bking'),
            'order_count_yearly' => esc_html__('Last Year Orders', 'b2bking'),
            'order_count_monthly' => esc_html__('Last Month Orders', 'b2bking'),
            'order_count_quarterly' => esc_html__('Last Quarter Orders', 'b2bking'),
            'order_count_current_year' => esc_html__('This Year Orders', 'b2bking'),
            'order_count_current_month' => esc_html__('This Month Orders', 'b2bking'),
            'order_count_current_quarter' => esc_html__('This Quarter Orders', 'b2bking'),
            'order_count_rolling' => esc_html__('Rolling Period Orders', 'b2bking'),
            'days_since_first_order' => esc_html__('Days Since First Order', 'b2bking'),
            'days_since_last_order' => esc_html__('Days Since Last Order', 'b2bking'),
            
            // Cart conditions
            'cart_total_quantity' => esc_html__('Cart Total Quantity', 'b2bking'),
			'selected_products_total_quantity' => B2bking_Dynamic_Rule_Conditions::codematrix_b2b_dynamic_rule_conditions_get_applicable_products_total_quantity_label(),
            'cart_total_value' => esc_html__('Cart Total Value', 'b2bking'),
            'category_product_quantity' => esc_html__('Category / Tag Product Quantity', 'b2bking'),
            'category_product_value' => esc_html__('Category / Tag Product Value', 'b2bking'),
            'product_quantity' => esc_html__('Product Quantity', 'b2bking'),
            'product_value' => esc_html__('Product Value', 'b2bking'),
        );
        
        return isset($condition_map[$condition]) ? $condition_map[$condition] : ucfirst(str_replace('_', ' ', $condition));
    }
    
    /**
     * Get the operator symbol for a condition
     */
    private function codematrix_b2b_dynamic_rule_get_operator_symbol($condition, $operator) {
        // ALWAYS use the explicit operator from the database if it exists
        // This ensures that database operators take priority over embedded condition operators
        if (!empty($operator)) {
            $operator_map = array(
                'greater' => ' > ',
                'greater_equal' => ' ≥ ',
                'less' => ' < ',
                'less_equal' => ' ≤ ',
                'equal' => ' = ',
                'smaller' => ' < ',
                'between' => ' between ',
            );
            
            return isset($operator_map[$operator]) ? $operator_map[$operator] : ' > ';
        }
        
        // Only fall back to embedded operators if no explicit operator is set
        if (strpos($condition, '_higher') !== false) {
            return ' > ';
        } elseif (strpos($condition, '_lower') !== false) {
            return ' < ';
        }
        
        // Default operator
        return ' > ';
    }
    
    /**
     * Get rule type display name
     */
    private function codematrix_b2b_dynamic_rule_get_rule_type_display($rule_type) {
        $rule_types = array(
            'discount_percentage' => esc_html__('Discount (Percentage)', 'b2bking'),
            'discount_amount' => esc_html__('Discount (Amount)', 'b2bking'),
            'raise_price' => esc_html__('Raise Price (Percentage)', 'b2bking'),
            'bogo_discount' => esc_html__('Buy X Get 1 Free', 'b2bking'),
            'fixed_price' => esc_html__('Fixed Price', 'b2bking'),
            'hidden_price' => esc_html__('Hidden Price', 'b2bking'),
            'tiered_price' => esc_html__('Tiered Price', 'b2bking'),
            'free_shipping' => esc_html__('Free Shipping', 'b2bking'),
            'minimum_order' => esc_html__('Minimum Order', 'b2bking'),
            'maximum_order' => esc_html__('Maximum Order', 'b2bking'),
            'required_multiple' => esc_html__('Required Multiple (Quantity Step)', 'b2bking'),
            'unpurchasable' => esc_html__('Non-Purchasable', 'b2bking'),
            'tax_exemption_user' => esc_html__('Tax Exemption', 'b2bking'),
            'tax_exemption' => esc_html__('Zero Tax Product', 'b2bking'),
            'add_tax_percentage' => esc_html__('Add Tax / Fee (Percentage)', 'b2bking'),
            'add_tax_amount' => esc_html__('Add Tax / Fee (Amount)', 'b2bking'),
            'replace_prices_quote' => esc_html__('Replace Cart with Quote System', 'b2bking'),
            'quotes_products' => esc_html__('Quotes on Specific Products', 'b2bking'),
            'set_currency_symbol' => esc_html__('Set Currency', 'b2bking'),
            'payment_method_minmax_order' => esc_html__('Payment Method Min / Max Order', 'b2bking'),
            'payment_method_discount' => esc_html__('Payment Method Discount / Surcharge', 'b2bking'),
            'payment_method_restriction' => esc_html__('Payment Method Product Restriction', 'b2bking'),
            'shipping_method_restriction' => esc_html__('Shipping Method Product Restriction', 'b2bking'),
            'rename_purchase_order' => esc_html__('Rename Payment Method', 'b2bking'),
            'info_table' => esc_html__('Add to Information Table', 'b2bking'),
        );
        
        return isset($rule_types[$rule_type]) ? $rule_types[$rule_type] : ucfirst(str_replace('_', ' ', $rule_type));
    }
    
    /**
     * Get applies to display name
     * @param string $applies_to The applies_to value
     * @param int|null $rule_id The rule ID (optional)
     * @param string|null $original_multiple_options The original multiple options string (used when rule_per_product is enabled)
     * @param string|null $rule_type The rule type (optional)
     */
    private function codematrix_b2b_dynamic_rule_get_applies_to_display($applies_to, $rule_id = null, $original_multiple_options = null, $rule_type = null) {
        // For tax exemption rules, show em dash as they don't apply to specific products
        if ($rule_type === 'tax_exemption_user') {
            return '—';
        }
        
        // For replace_prices_quote rules, show em dash as they apply to all products globally
        if ($rule_type === 'replace_prices_quote') {
            return '—';
        }
        
        // For rename payment method rules, show the payment method name
        if ($rule_type === 'rename_purchase_order' && $rule_id) {
            $payment_method_id = get_post_meta($rule_id, 'b2bking_rule_paymentmethod', true);
            if (!empty($payment_method_id) && class_exists('WC_Payment_Gateways')) {
                $payment_gateways = WC()->payment_gateways->payment_gateways();
                if (isset($payment_gateways[$payment_method_id])) {
                    $payment_method = $payment_gateways[$payment_method_id];
                    if (isset($payment_method->title) && !empty($payment_method->title)) {
                        return $payment_method->title;
                    } elseif (method_exists($payment_method, 'get_title')) {
                        return $payment_method->get_title();
                    }
                }
            }
            return '—';
        }
        
        // For payment method min/max order rules, show the payment method name
        if ($rule_type === 'payment_method_minmax_order' && $rule_id) {
            $payment_method_id = get_post_meta($rule_id, 'b2bking_rule_paymentmethod', true);
            if (!empty($payment_method_id) && class_exists('WC_Payment_Gateways')) {
                $payment_gateways = WC()->payment_gateways->payment_gateways();
                if (isset($payment_gateways[$payment_method_id])) {
                    $payment_method = $payment_gateways[$payment_method_id];
                    if (isset($payment_method->title) && !empty($payment_method->title)) {
                        return $payment_method->title;
                    } elseif (method_exists($payment_method, 'get_title')) {
                        return $payment_method->get_title();
                    }
                }
            }
            return '—';
        }
        
        // For payment method discount/surcharge rules, show the payment method name
        if ($rule_type === 'payment_method_discount' && $rule_id) {
            $payment_method_id = get_post_meta($rule_id, 'b2bking_rule_paymentmethod', true);
            if (!empty($payment_method_id) && class_exists('WC_Payment_Gateways')) {
                $payment_gateways = WC()->payment_gateways->payment_gateways();
                if (isset($payment_gateways[$payment_method_id])) {
                    $payment_method = $payment_gateways[$payment_method_id];
                    if (isset($payment_method->title) && !empty($payment_method->title)) {
                        return $payment_method->title;
                    } elseif (method_exists($payment_method, 'get_title')) {
                        return $payment_method->get_title();
                    }
                }
            }
            return '—';
        }
        
        $use_brands_taxonomy = intval(get_option('b2bking_use_brands_taxonomy_setting', 0)) === 1;
        $tag_taxonomy = apply_filters('b2bking_dynamic_rules_taxonomy_option', 'product_tag');
        $tag_label_prefix = $use_brands_taxonomy ? esc_html__('Brand #', 'b2bking') : esc_html__('Tag #', 'b2bking');
        
        if (strpos($applies_to, 'product_') === 0) {
            $product_id = str_replace('product_', '', $applies_to);
            $product = wc_get_product($product_id);
            return $product ? $product->get_name() : sprintf(esc_html__('Product #%s', 'b2bking'), $product_id);
        } elseif (strpos($applies_to, 'category_') === 0) {
            $category_id = str_replace('category_', '', $applies_to);
            $category = get_term($category_id, 'product_cat');
            return $category ? $category->name : sprintf(esc_html__('Category #%s', 'b2bking'), $category_id);
        } elseif (strpos($applies_to, 'tag_') === 0) {
            $tag_id = str_replace('tag_', '', $applies_to);
            $tag = get_term($tag_id, $tag_taxonomy);
            return ($tag && !is_wp_error($tag)) ? $tag->name : $tag_label_prefix . $tag_id;
        } elseif ($applies_to === 'cart_total' || $applies_to === 'cart') {
            return esc_html__('Cart Total / All Products', 'b2bking');
        } elseif ($applies_to === 'multiple_options') {
            // If original_multiple_options is provided (from rule_per_product), use that for display
            $multiple_options = $original_multiple_options;
            
            // Otherwise, if rule_id is provided, get from meta
            if (empty($multiple_options) && $rule_id) {
                $multiple_options = get_post_meta($rule_id, 'b2bking_rule_applies_multiple_options', true);
            }
            
            if (!empty($multiple_options)) {
                $selected_items = explode(',', $multiple_options);
                $selected_items = array_map('trim', $selected_items);
                $selected_items = array_filter($selected_items);
                
                $item_names = array();
                foreach ($selected_items as $item) {
                    if (strpos($item, 'product_') === 0) {
                        $product_id = str_replace('product_', '', $item);
                        $product = wc_get_product($product_id);
                        if ($product) {
                            $item_names[] = $product->get_name();
                        } else {
                            $item_names[] = sprintf(esc_html__('Product #%s', 'b2bking'), $product_id);
                        }
                    } elseif (strpos($item, 'category_') === 0) {
                        $category_id = str_replace('category_', '', $item);
                        $category = get_term($category_id, 'product_cat');
                        if ($category) {
                            $item_names[] = $category->name;
                        } else {
                            $item_names[] = sprintf(esc_html__('Category #%s', 'b2bking'), $category_id);
                        }
                    } elseif (strpos($item, 'tag_') === 0) {
                        $tag_id = str_replace('tag_', '', $item);
                        $tag = get_term($tag_id, $tag_taxonomy);
                        if ($tag && !is_wp_error($tag)) {
                            $item_names[] = $tag->name;
                        } else {
                            $item_names[] = $tag_label_prefix . $tag_id;
                        }
                    }
                }
                if (!empty($item_names)) {
                    $total = count($item_names);
                    if ($total <= 2) {
                        return implode(', ', $item_names);
                    }
                    $remaining = $total - 2;
                    $first_two = array_slice($item_names, 0, 2);
                    return implode(', ', $first_two) . ', ' . sprintf(esc_html__('+%d more', 'b2bking'), $remaining);
                }
            }
            return esc_html__('Specific Items', 'b2bking');
        } elseif ($applies_to === 'excluding_multiple_options') {
            return esc_html__('All Products Except...', 'b2bking');
        } elseif ($applies_to === 'one_time') {
            return esc_html__('One Time Fee / Tax', 'b2bking');
        }
        
        return ucfirst(str_replace('_', ' ', $applies_to));
    }
    
    /**
     * Get customer group display name
     */
    private function codematrix_b2b_dynamic_rule_get_customer_group_display($customer_group, $group_names, $rule_id = null) {

        if ($customer_group === 'multiple_options'){
            $rule_who_original = get_post_meta($rule_id, 'b2bking_rule_who_original', true);
            if ($rule_who_original === 'specific_users'){
                $customer_group = 'specific_users';
            }
        }

        if ($customer_group === 'all_registered') {
            return esc_html__('All Logged-in Users', 'b2bking');
        } elseif ($customer_group === 'everyone_registered_b2b') {
            return esc_html__('B2B Customers', 'b2bking');
        } elseif ($customer_group === 'everyone_registered_b2c') {
            return esc_html__('B2C Customers', 'b2bking');
        } elseif ($customer_group === 'user_0') {
            return esc_html__('Guest Visitors', 'b2bking');
        } elseif (strpos($customer_group, 'group_') === 0) {
            $group_id = str_replace('group_', '', $customer_group);
            return $group_names[$group_id] ?? esc_html__('Unknown Group', 'b2bking');
        } elseif ($customer_group === 'multiple_options') {
            // If rule_id is provided, check if we should show specific audience names
            if ($rule_id) {
                $who_multiple_options = get_post_meta($rule_id, 'b2bking_rule_who_multiple_options', true);
                if (!empty($who_multiple_options)) {
                    $selected_audiences = explode(',', $who_multiple_options);
                    $selected_audiences = array_map('trim', $selected_audiences);
                    $selected_audiences = array_filter($selected_audiences);
                    
                    $audience_names = array();
                    foreach ($selected_audiences as $audience) {
                        if ($audience === 'all_registered') {
                            $audience_names[] = esc_html__('All logged-in users', 'b2bking');
                        } elseif ($audience === 'everyone_registered_b2b') {
                            $audience_names[] = esc_html__('B2B customers', 'b2bking');
                        } elseif ($audience === 'everyone_registered_b2c') {
                            $audience_names[] = esc_html__('B2C customers', 'b2bking');
                        } elseif ($audience === 'user_0') {
                            $audience_names[] = esc_html__('Guest visitors', 'b2bking');
                        } elseif (strpos($audience, 'group_') === 0) {
                            $group_id = str_replace('group_', '', $audience);
                            $audience_names[] = $group_names[$group_id] ?? esc_html__('Unknown Group', 'b2bking');
                        }
                    }
                    if (!empty($audience_names)) {
                        $total = count($audience_names);
                        if ($total <= 2) {
                            return implode(', ', $audience_names);
                        }
                        $remaining = $total - 2;
                        $first_two = array_slice($audience_names, 0, 2);
                        return implode(', ', $first_two) . ', ' . sprintf(esc_html__('+%d more', 'b2bking'), $remaining);
                    }
                }
            }
            return esc_html__('Multiple Audiences', 'b2bking');
        } elseif ($customer_group === 'specific_users') {
            // If rule_id is provided, check if we should show specific user names
            if ($rule_id) {
                $who_multiple_options = get_post_meta($rule_id, 'b2bking_rule_who_multiple_options', true);
                if (!empty($who_multiple_options)) {
                    $selected_users = explode(',', $who_multiple_options);
                    $selected_users = array_map('trim', $selected_users);
                    $selected_users = array_filter($selected_users);
                    
                    $user_names = array();
                    foreach ($selected_users as $user_item) {
                        // Handle user_ prefix format
                        $user_id = $user_item;
                        if (strpos($user_item, 'user_') === 0) {
                            $user_id = str_replace('user_', '', $user_item);
                        }
                        
                        if (!empty($user_id) && is_numeric($user_id)) {
                            $user = get_user_by('ID', $user_id);
                            if ($user) {
                                $company = get_user_meta($user_id, 'billing_company', true);
                                $display_text = $user->display_name;
                                if (!empty($company)) {
                                    $display_text .= ' - ' . $company;
                                }
                                $user_names[] = $display_text;
                            } else {
                                $user_names[] = sprintf(esc_html__('User #%s', 'b2bking'), $user_id);
                            }
                        }
                    }
                    if (!empty($user_names)) {
                        $total = count($user_names);
                        if ($total <= 2) {
                            return implode(', ', $user_names);
                        }
                        $remaining = $total - 2;
                        $first_two = array_slice($user_names, 0, 2);
                        return implode(', ', $first_two) . ', ' . sprintf(esc_html__('+%d more', 'b2bking'), $remaining);
                    }
                }
            }
            return esc_html__('Specific Users', 'b2bking');
        }
        
        return ucfirst(str_replace('_', ' ', $customer_group));
    }
    
    /**
     * Get how much display
     */
    private function codematrix_b2b_dynamic_rule_get_how_much_display($rule_type, $how_much, $rule_id = null) {
        // For tiered_price rule, calculate min/max from price tiers
        if ($rule_type === 'tiered_price' && $rule_id) {
            $price_tiers = get_post_meta($rule_id, 'b2bking_product_pricetiers_group_b2c', true);
            if (!empty($price_tiers)) {
                $price_tiers_array = explode(';', $price_tiers);
                $prices = array();
                
                foreach ($price_tiers_array as $tier) {
                    if (!empty($tier)) {
                        $tier_values = explode(':', $tier);
                        if (count($tier_values) >= 2) {
                            $price = b2bking()->tofloat($tier_values[1]);
                            if ($price > 0) {
                                $prices[] = $price;
                            }
                        }
                    }
                }
                
                if (!empty($prices)) {
                    $min_price = min($prices);
                    $max_price = max($prices);
                    
                    // Check if percentage setting is enabled
                    $use_percentage = intval(get_option('b2bking_enter_percentage_tiered_setting', 0)) === 1;
                    
                    if ($use_percentage) {
                        // Format as percentage range
                        $min_formatted = number_format($min_price, 2, '.', '');
                        $max_formatted = number_format($max_price, 2, '.', '');
                        return $min_formatted . '% - ' . $max_formatted . '%';
                    } else {
                        // Format as amount range
                        if (function_exists('wc_price')) {
                            $min_formatted = wc_price($min_price);
                            $max_formatted = wc_price($max_price);
                            // Remove HTML tags and extract just the price value
                            $min_value = strip_tags($min_formatted);
                            $max_value = strip_tags($max_formatted);
                            return $min_value . '-' . $max_value;
                        } else {
                            return '$' . number_format($min_price, 2, '.', '') . '-$' . number_format($max_price, 2, '.', '');
                        }
                    }
                }
            }
            return '—';
        }
        
        // For set currency rule, get the currency from meta
        if ($rule_type === 'set_currency_symbol' && $rule_id) {
            $currency = get_post_meta($rule_id, 'b2bking_rule_currency', true);
            if (!empty($currency)) {
                return $currency;
            }
            return '—';
        }
        
        // For rename payment method rule, get the new method name from meta
        if ($rule_type === 'rename_purchase_order' && $rule_id) {
            $payment_method_name = get_post_meta($rule_id, 'b2bking_rule_taxname', true);
            if (!empty($payment_method_name)) {
                return $payment_method_name;
            }
            return '—';
        }
        
        // For free_shipping rule, show condition if only 1 condition is set
        if ($rule_type === 'free_shipping' && $rule_id) {
            $conditions = get_post_meta($rule_id, 'b2bking_rule_conditions', true);
            if (!empty($conditions)) {
                $conditions_array = explode('|', $conditions);
                $valid_conditions = array();
                
                // Parse conditions (format: "name;operator;number")
                foreach ($conditions_array as $condition) {
                    if (!empty(trim($condition))) {
                        $parts = explode(';', $condition);
                        if (count($parts) >= 3) {
                            $valid_conditions[] = array(
                                'name' => trim($parts[0]),
                                'operator' => trim($parts[1]),
                                'number' => trim($parts[2])
                            );
                        }
                    }
                }
                
                // If exactly 1 condition, format and return it
                if (count($valid_conditions) === 1) {
                    $condition = $valid_conditions[0];
                    $base_text = $this->codematrix_b2b_dynamic_rule_get_condition_base_text($condition['name']);
                    $operator_symbol = $this->codematrix_b2b_dynamic_rule_get_operator_symbol($condition['name'], $condition['operator']);
                    return $base_text . $operator_symbol . $condition['number'];
                }
            }
            return '—';
        }

        if (in_array($rule_type, ['hidden_price', 'unpurchasable'])) {
            return '—';
        }
        
        if (empty($how_much)) {
            return '—';
        }
        
        // For percentage-based rules
        if (in_array($rule_type, ['discount_percentage', 'raise_price', 'add_tax_percentage'])) {
            return $how_much . '%';
        }

        if (in_array($rule_type, ['minimum_order', 'maximum_order']) && $rule_id) {
            $quantity_value = get_post_meta($rule_id, 'b2bking_rule_quantity_value', true);

            if ($quantity_value === 'quantity') {
                return esc_html($how_much) . ' ' . esc_html__('pieces', 'b2bking');
            }

            return function_exists('wc_price') ? wc_price($how_much) : '$' . $how_much;
        }
        
        // For amount-based rules
        if (in_array($rule_type, ['discount_amount', 'add_tax_amount'])) {
            return function_exists('wc_price') ? wc_price($how_much) : '$' . $how_much;
        }
        
        // For fixed price
        if ($rule_type === 'fixed_price') {
            return function_exists('wc_price') ? wc_price($how_much) : '$' . $how_much;
        }
        
        // For quantity-based rules
        if (in_array($rule_type, ['required_multiple', 'bogo_discount'])) {
            return $how_much . ' units';
        }

        return $how_much;
    }

    private function codematrix_b2b_dynamic_rule_get_how_much_label($rule_type, $rule_id = null) {
        if (in_array($rule_type, ['minimum_order', 'maximum_order']) && $rule_id) {
            $quantity_value = get_post_meta($rule_id, 'b2bking_rule_quantity_value', true);

            if ($quantity_value === 'quantity') {
                return esc_html__('Quantity', 'b2bking');
            }
        }

        return esc_html__('Value', 'b2bking');
    }

    /**
     * Get products assigned to one selected category or tag.
     *
     * Keep the taxonomy type attached to the term ID: product categories and
     * product tags can share numeric IDs and must not expand into each other.
     */
    private function codematrix_b2b_dynamic_rule_get_products_for_scope_term($term_type, $term_id) {
        if (!in_array($term_type, array('category', 'tag'), true) || $term_id <= 0) {
            return array();
        }

        $taxonomy = 'category' === $term_type
            ? 'product_cat'
            : apply_filters('b2bking_dynamic_rules_taxonomy_option', 'product_tag');

        $term_ids = array($term_id);
        if ('category' === $term_type) {
            $children = get_term_children($term_id, $taxonomy);
            if (!is_wp_error($children) && is_array($children)) {
                $term_ids = array_merge($term_ids, $children);
            }
        }

        $products = get_posts(array(
            'post_type'      => 'product',
            'post_status'    => 'publish',
            'posts_per_page' => -1,
            'fields'         => 'ids',
            'tax_query'      => array(
                array(
                    'taxonomy' => $taxonomy,
                    'field'    => 'term_id',
                    'terms'    => array_map('intval', array_unique($term_ids)),
                    'operator' => 'IN',
                ),
            ),
        ));

        return is_array($products) ? array_map('intval', $products) : array();
    }

    /**
     * Expand a comma-separated list of product_X / category_X entries to also
     * include their WPML translations. Returns the string unchanged on non-WPML
     * sites. Matches the behavior of the legacy save_post handler so rules
     * created in this UI apply on translated versions of the site.
     */
    private function codematrix_b2b_dynamic_rule_expand_wpml_translations($options_string) {
        if (!defined('WPML_PLUGIN_FILE') || empty($options_string)) {
            return $options_string;
        }
        $languages = apply_filters('wpml_active_languages', null, 'orderby=id&order=desc');
        if (empty($languages)) {
            return $options_string;
        }

        $items = array_filter(array_map('trim', explode(',', $options_string)));
        $seen = array_flip($items);
        foreach ($items as $item) {
            $parts = explode('_', $item, 2);
            if (count($parts) !== 2) {
                continue;
            }
            list($identifier, $itemid) = $parts;
            if ($identifier === 'product') {
                $object_type = 'post';
            } elseif ($identifier === 'category') {
                $object_type = 'product_cat';
            } elseif ($identifier === 'tag') {
                $object_type = apply_filters('b2bking_dynamic_rules_taxonomy_option', 'product_tag');
            } else {
                continue;
            }
            foreach ($languages as $lang) {
                $translation = apply_filters('wpml_object_id', $itemid, $object_type, false, $lang['language_code']);
                if (!empty($translation)) {
                    $new_item = $identifier . '_' . $translation;
                    if (!isset($seen[$new_item])) {
                        $items[] = $new_item;
                        $seen[$new_item] = true;
                    }
                }
            }
        }
        return implode(',', $items);
    }
}

// Initialize the module
B2BKing_Dynamic_Rules_Pro::get_instance();
