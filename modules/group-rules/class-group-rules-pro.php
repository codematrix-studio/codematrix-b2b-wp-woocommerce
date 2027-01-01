<?php
// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

class B2BKing_Group_Rules_Pro {

    const SLUG = 'b2bking_group_rules_pro';
    const EDITOR_SLUG = 'b2bking_group_rule_pro_editor';
    const LOG_SLUG = 'b2bking_group_rules_pro_log';
	const RULES_CACHE_KEY = 'b2bking_grpro_rules_all';
	const RULES_CACHE_TTL = 3600; // 60 minutes
	const SPENT_TTL = 21600; // 6 hours
	const COUNT_TTL = 21600; // 6 hours
	const ORDER_INDEX_VERSION = 3;

    protected static $_instance = null;
    private static $order_customer_ids_before_save = array();

    public static function get_instance() {
        if (is_null(self::$_instance)) {
            self::$_instance = new self();
        }
        return self::$_instance;
    }

    public function __construct() {
        add_action('admin_menu', array($this, 'register_admin_menu'), 20);
        add_action('admin_enqueue_scripts', array($this, 'enqueue_scripts'));

        // Frontend/hooks used by PRO rules engine
        add_action('woocommerce_order_status_changed', array($this, 'on_order_status_changed'), 10, 4);
        add_action('woocommerce_before_order_object_save', array($this, 'capture_order_customer_before_save'), 10, 2);
        add_action('woocommerce_new_order', array($this, 'on_order_created'), 20, 2);
        add_action('woocommerce_update_order', array($this, 'on_order_updated'), 20, 2);
        // WooCommerce order-data-store lifecycle hooks were added in WC 8.0.
        // Keep the plugin's declared WC 5.0 minimum working via WordPress CPT hooks.
        if (defined('WC_VERSION') && version_compare(WC_VERSION, '8.0.0', '>=')) {
            add_action('woocommerce_before_delete_order', array($this, 'on_order_before_delete'), 10, 2);
            add_action('woocommerce_before_trash_order', array($this, 'on_order_before_delete'), 10, 2);
        } else {
            add_action('before_delete_post', array($this, 'on_legacy_order_before_delete'), 10, 2);
            add_action('wp_trash_post', array($this, 'on_legacy_order_before_delete'), 10, 2);
        }

        // CPT order storage restores via wp_untrash_post(); HPOS has its own
        // WooCommerce lifecycle hook. Register only the active storage path.
        $hpos_enabled = self::codematrix_b2b_group_rule_is_hpos_enabled();
        if ($hpos_enabled) {
            add_action('woocommerce_untrash_order', array($this, 'on_order_untrashed'), 10, 1);
        } else {
            add_action('untrashed_post', array($this, 'on_order_untrashed'), 10, 1);
        }

        // Disable the legacy order-total handler when the PRO engine is active.
        // It fires on woocommerce_order_status_processing/completed, doesn't
        // respect the new source-group filter, and would race this module's
        // woocommerce_order_status_changed handler on the same event.
        global $b2bking_plugin;
        if ($b2bking_plugin){
            remove_action('woocommerce_order_status_processing', array($b2bking_plugin, 'b2bking_group_rules_apply_order_status'), 10);
            remove_action('woocommerce_order_status_completed',  array($b2bking_plugin, 'b2bking_group_rules_apply_order_status'), 10);
        }

		// Periodic cron (batch apply periodic rules to all users)
		add_action('init', array($this, 'maybe_schedule_periodic_cron'));
		add_action('b2bking_grpro_periodic_cron', array($this, 'run_periodic_cron_batch'));

        // Log group changes when rules are applied
        add_action('b2bking_group_rules_pro_applied', array($this, 'log_rule_applied'), 10, 5);

        // AJAX handlers
        add_action('wp_ajax_b2bking_group_rules_pro_load_rules', array($this, 'ajax_load_rules'));
        add_action('wp_ajax_b2bking_group_rules_pro_toggle_status', array($this, 'ajax_toggle_status'));
        add_action('wp_ajax_b2bking_group_rules_pro_delete_rule', array($this, 'ajax_delete_rule'));
        add_action('wp_ajax_b2bking_group_rules_pro_update_order', array($this, 'ajax_update_order'));
        add_action('wp_ajax_b2bking_group_rules_pro_save_rule', array($this, 'ajax_save_rule'));
        add_action('wp_ajax_b2bking_group_rules_pro_bulk_enable', array($this, 'ajax_bulk_enable'));
        add_action('wp_ajax_b2bking_group_rules_pro_bulk_disable', array($this, 'ajax_bulk_disable'));
        add_action('wp_ajax_b2bking_group_rules_pro_bulk_delete', array($this, 'ajax_bulk_delete'));

        // Keep the published-rules cache coherent for changes made outside
        // this module's AJAX editor (REST, imports, WP admin and direct APIs).
        add_action('save_post_b2bking_grule', array($this, 'invalidate_rules_cache_on_save'), 10, 3);
        add_action('deleted_post', array($this, 'invalidate_rules_cache_on_delete'), 10, 2);
        // Parent changes alter which customers' orders are aggregated by Group Rules.
        add_filter('update_user_metadata', array($this, 'invalidate_order_data_before_account_parent_update'), 10, 5);
        add_action('added_user_meta', array($this, 'invalidate_order_data_after_account_parent_add'), 10, 4);
        add_filter('delete_user_metadata', array($this, 'invalidate_order_data_before_account_parent_delete'), 10, 5);
    }

    /**
     * Invalidate the published Group Rules list after a post is created or updated.
     */
    public function invalidate_rules_cache_on_save($post_id, $post, $update) {
        if (!$post instanceof WP_Post || 'b2bking_grule' !== $post->post_type ||
            wp_is_post_revision($post_id) || wp_is_post_autosave($post_id)) {
            return;
        }

        delete_transient(self::RULES_CACHE_KEY);
    }

    /**
     * Invalidate the published Group Rules list after a rule is permanently deleted.
     */
    public function invalidate_rules_cache_on_delete($post_id, $post) {
        if (!$post instanceof WP_Post || 'b2bking_grule' !== $post->post_type) {
            return;
        }

        delete_transient(self::RULES_CACHE_KEY);
    }

    /**
     * Persist a rule's metadata as one logical operation.
     *
     * WordPress metadata writes are not transactional. Keep the previous
     * values and restore them if any write cannot be verified.
     */
    private function codematrix_b2b_group_rule_persist_rule_meta($rule_id, $updates, $deletes = array()) {
        $keys = array_unique(array_merge(array_keys($updates), $deletes));
        $snapshot = array();

        foreach ($keys as $key) {
            $exists = metadata_exists('post', $rule_id, $key);
            $snapshot[$key] = array(
                'exists' => $exists,
                'value' => $exists ? get_post_meta($rule_id, $key, true) : null,
            );
        }

        foreach ($updates as $key => $value) {
            update_post_meta($rule_id, $key, $value);
            $stored = get_post_meta($rule_id, $key, true);
            // WordPress stores scalar metadata as strings, while arrays are
            // serialized and retain their PHP value types.
            $values_match = (is_scalar($value) || $value === null)
                ? (string) $stored === (string) $value
                : serialize($stored) === serialize($value);
            if (!metadata_exists('post', $rule_id, $key) || !$values_match) {
                $this->codematrix_b2b_group_rule_restore_rule_meta_snapshot($rule_id, $snapshot);
                return false;
            }
        }

        foreach ($deletes as $key) {
            delete_post_meta($rule_id, $key);
            if (metadata_exists('post', $rule_id, $key)) {
                $this->codematrix_b2b_group_rule_restore_rule_meta_snapshot($rule_id, $snapshot);
                return false;
            }
        }

        return true;
    }

    /**
     * Restore metadata captured before a failed save.
     */
    private function codematrix_b2b_group_rule_restore_rule_meta_snapshot($rule_id, $snapshot) {
        foreach ($snapshot as $key => $previous) {
            if ($previous['exists']) {
                update_post_meta($rule_id, $key, $previous['value']);
            } else {
                delete_post_meta($rule_id, $key);
            }
        }
    }

    /**
     * Invalidate Group Rules order aggregates when a user's parent account changes.
     *
     * The per-user order index is stored in usermeta and is not cleared by the
     * general B2BKing transient flush. Invalidate both account trees before an
     * existing parent relationship is replaced.
     */
    public function invalidate_order_data_before_account_parent_update($check, $user_id, $meta_key, $meta_value, $prev_value = null) {
        if ('b2bking_account_parent' !== $meta_key) {
            return $check;
        }

        $old_parent_id = absint(get_user_meta($user_id, 'b2bking_account_parent', true));
        $new_parent_id = absint($meta_value);
        if ($old_parent_id === $new_parent_id) {
            return $check;
        }

        $this->codematrix_b2b_group_rule_invalidate_account_parent_order_data($user_id, $old_parent_id, $new_parent_id);
        return $check;
    }

    /**
     * Invalidate the new account tree after a parent relationship is created.
     */
    public function invalidate_order_data_after_account_parent_add($meta_id, $user_id, $meta_key, $meta_value) {
        if ('b2bking_account_parent' === $meta_key) {
            $this->codematrix_b2b_group_rule_invalidate_account_parent_order_data($user_id, 0, absint($meta_value));
        }
    }

    /**
     * Invalidate the former account tree before a parent relationship is removed.
     *
     * The delete metadata filter exposes the current relationship before WordPress
     * removes it, so the former parent ID does not depend on the deleted action's
     * value argument or on metadata having already disappeared.
     */
    public function invalidate_order_data_before_account_parent_delete($check, $user_id, $meta_key, $meta_value, $delete_all = false) {
        if ('b2bking_account_parent' !== $meta_key) {
            return $check;
        }

        $old_parent_id = absint(get_user_meta($user_id, 'b2bking_account_parent', true));
        if ($old_parent_id > 0) {
            $this->codematrix_b2b_group_rule_invalidate_account_parent_order_data($user_id, $old_parent_id, 0);
        }

        return $check;
    }

    /**
     * Clear the subaccount's current aggregate and both affected parent aggregates.
     */
    private function codematrix_b2b_group_rule_invalidate_account_parent_order_data($user_id, $old_parent_id, $new_parent_id) {
        $this->codematrix_b2b_group_rule_invalidate_order_data_for_customer($user_id);
        if ($old_parent_id > 0) {
            $this->codematrix_b2b_group_rule_invalidate_order_data_for_customer($old_parent_id);
        }
        if ($new_parent_id > 0 && $new_parent_id !== $old_parent_id) {
            $this->codematrix_b2b_group_rule_invalidate_order_data_for_customer($new_parent_id);
        }
    }

    /**
     * Update the two compatibility status keys across a bulk selection as one
     * logical operation. If any write fails, restore every selected rule.
     *
     * @param array $rule_ids Group Rule post IDs.
     * @param bool  $enabled  Target enabled state.
     * @return array{success:bool,rollback_success:bool}
     */
    private function codematrix_b2b_group_rule_persist_bulk_rule_status($rule_ids, $enabled) {
        if (!is_array($rule_ids) || empty($rule_ids)) {
            return array('success' => false, 'rollback_success' => true);
        }

        $status = $enabled ? '1' : '0';
        $meta_keys = array('b2bking_post_status_enabled', 'b2bking_rule_enabled');
        $snapshots = array();

        // Validate all posts and capture every prior value before the first write.
        foreach ($rule_ids as $rule_id) {
            $rule_id = is_int($rule_id) ? $rule_id : 0;
            $post = $rule_id > 0 ? get_post($rule_id) : null;
            if (!$post || $post->post_type !== 'b2bking_grule') {
                return array('success' => false, 'rollback_success' => true);
            }

            $snapshots[$rule_id] = array();
            foreach ($meta_keys as $meta_key) {
                $exists = metadata_exists('post', $rule_id, $meta_key);
                $snapshots[$rule_id][$meta_key] = array(
                    'exists' => $exists,
                    'value' => $exists ? get_post_meta($rule_id, $meta_key, true) : null,
                );
            }
        }

        foreach (array_keys($snapshots) as $rule_id) {
            foreach ($meta_keys as $meta_key) {
                update_post_meta($rule_id, $meta_key, $status);
                if (!metadata_exists('post', $rule_id, $meta_key) ||
                    (string) get_post_meta($rule_id, $meta_key, true) !== $status) {
                    $rollback_success = true;

                    // Restore every selected rule, including keys not yet changed.
                    foreach ($snapshots as $snapshot_rule_id => $snapshot) {
                        foreach ($snapshot as $snapshot_meta_key => $previous) {
                            if ($previous['exists']) {
                                update_post_meta($snapshot_rule_id, $snapshot_meta_key, $previous['value']);
                                $restored = metadata_exists('post', $snapshot_rule_id, $snapshot_meta_key) &&
                                    serialize(get_post_meta($snapshot_rule_id, $snapshot_meta_key, true)) === serialize($previous['value']);
                            } else {
                                delete_post_meta($snapshot_rule_id, $snapshot_meta_key);
                                $restored = !metadata_exists('post', $snapshot_rule_id, $snapshot_meta_key);
                            }

                            if (!$restored) {
                                $rollback_success = false;
                            }
                        }
                    }

                    return array('success' => false, 'rollback_success' => $rollback_success);
                }
            }
        }

        return array('success' => true, 'rollback_success' => true);
    }

    /**
     * Persist the requested order and restore every original position if a
     * database update fails part-way through the selection.
     *
     * @param array $ordered_rule_ids Group Rule IDs in the requested order.
     * @param array $target_orders    Menu-order values to assign.
     * @return array{success:bool,rollback_success:bool}
     */
    private function codematrix_b2b_group_rule_persist_rule_order($ordered_rule_ids, $target_orders) {
        global $wpdb;

        if (!is_array($ordered_rule_ids) || !is_array($target_orders) ||
            count($ordered_rule_ids) !== count($target_orders)) {
            return array('success' => false, 'rollback_success' => true);
        }

        if (empty($ordered_rule_ids)) {
            return array('success' => true, 'rollback_success' => true);
        }

        $original_orders = array();
        foreach ($ordered_rule_ids as $index => $rule_id) {
            if (!is_int($rule_id) || $rule_id <= 0 || isset($original_orders[$rule_id]) ||
                !isset($target_orders[$index]) || !is_int($target_orders[$index])) {
                return array('success' => false, 'rollback_success' => true);
            }

            $post = get_post($rule_id);
            if (!$post || $post->post_type !== 'b2bking_grule') {
                return array('success' => false, 'rollback_success' => true);
            }

            $original_orders[$rule_id] = (int) $post->menu_order;
        }

        foreach ($ordered_rule_ids as $index => $rule_id) {
            $result = $wpdb->update(
                $wpdb->posts,
                array('menu_order' => $target_orders[$index]),
                array('ID' => $rule_id),
                array('%d'),
                array('%d')
            );

            if ($result === false) {
                $rollback_success = true;
                foreach ($original_orders as $restore_rule_id => $original_order) {
                    $wpdb->update(
                        $wpdb->posts,
                        array('menu_order' => $original_order),
                        array('ID' => $restore_rule_id),
                        array('%d'),
                        array('%d')
                    );
                    clean_post_cache($restore_rule_id);

                    if ((int) get_post_field('menu_order', $restore_rule_id) !== $original_order) {
                        $rollback_success = false;
                    }
                }

                return array('success' => false, 'rollback_success' => $rollback_success);
            }

            // Direct SQL bypasses wp_update_post(); invalidate post/query caches.
            clean_post_cache($rule_id);
        }

        return array('success' => true, 'rollback_success' => true);
    }

    /**
     * Restore the post fields changed before a metadata save failed.
     *
     * @param int   $rule_id  Group Rule post ID.
     * @param array $snapshot Original post title and status.
     * @return bool Whether the original post fields were restored.
     */
    private function codematrix_b2b_group_rule_restore_rule_post_snapshot($rule_id, $snapshot) {
        if ((int) $rule_id <= 0 || !is_array($snapshot) ||
            !isset($snapshot['post_title'], $snapshot['post_status'])) {
            return false;
        }

        $result = wp_update_post(array(
            'ID' => (int) $rule_id,
            'post_title' => (string) $snapshot['post_title'],
            'post_status' => (string) $snapshot['post_status'],
        ), true);

        if (is_wp_error($result) || (int) $result !== (int) $rule_id) {
            return false;
        }

        $restored_post = get_post((int) $rule_id);
        return $restored_post &&
            $restored_post->post_title === (string) $snapshot['post_title'] &&
            $restored_post->post_status === (string) $snapshot['post_status'];
    }

    /**
     * Keep WooCommerce's formatted price markup while removing unsafe HTML.
     *
     * @param mixed $threshold_display Formatted threshold value.
     * @return string Safe HTML for the Group Rules list.
     */
    private static function codematrix_b2b_group_rule_sanitize_threshold_display($threshold_display) {
        if (!is_scalar($threshold_display)) {
            return '';
        }

        $allowed_html = wp_kses_allowed_html('post');
        // WooCommerce wraps formatted prices in <bdi>; retain the safe
        // directional-isolation element even on WordPress versions whose
        // default post allow-list does not include it.
        $allowed_html['bdi'] = array('dir' => true);

        return wp_kses((string) $threshold_display, $allowed_html);
    }

    public function register_admin_menu() {
        add_submenu_page(
            'b2bking',
            esc_html__('Group Rules', 'b2bking'),
            esc_html__('Group Rules', 'b2bking'),
            'manage_woocommerce',
            self::SLUG,
            array($this, 'group_rules_pro_page_content'),
            3 // Position in the menu
        );

        // Individual editor page (hidden from menu)
        add_submenu_page(
            'b2bking', // Hidden
            esc_html__('Group Rule Editor', 'b2bking'),
            esc_html__('Group Rule Editor', 'b2bking'),
            apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'),
            self::EDITOR_SLUG,
            array($this, 'group_rule_pro_editor_page_content'),
            26
        );

        // Rules Log page (hidden from menu)
        add_submenu_page(
            'b2bking', // Hidden
            esc_html__('Group Rules Log', 'b2bking'),
            esc_html__('Group Rules Log', 'b2bking'),
            apply_filters('b2bking_backend_capability_needed', 'manage_woocommerce'),
            self::LOG_SLUG,
            array($this, 'group_rules_pro_log_page_content'),
            27
        );
    }

    public function enqueue_scripts($hook) {
        // Only load on our pages
        if (strpos($hook, 'b2bking_group_rules_pro') === false && 
            strpos($hook, 'b2bking_group_rule_pro_editor') === false &&
            strpos($hook, 'b2bking_group_rules_pro_log') === false) {
            return;
        }

        $plugin_url = plugin_dir_url(__FILE__);


        // Enqueue CSS based on page
        if (strpos($hook, self::EDITOR_SLUG) !== false) {
            // Editor page - only load editor CSS
            wp_enqueue_style(
                'b2bking-group-rule-pro-editor-css',
                $plugin_url . 'admin/assets/css/group-rule-pro-editor.css',
                array(),
                B2BKING_VERSION
            );
        } else {
            // Main page - load main CSS
            wp_enqueue_style(
                'b2bking-group-rules-pro-css',
                $plugin_url . 'admin/assets/css/group-rules-pro.css',
                array(),
                B2BKING_VERSION
            );
        }

        // Enqueue rules log CSS if on log page
        if (strpos($hook, self::LOG_SLUG) !== false) {
            wp_enqueue_style(
                'b2bking-group-rules-pro-log-css',
                $plugin_url . 'admin/assets/css/group-rules-pro-log.css',
                array(),
                B2BKING_VERSION
            );
        }
        
        // Enqueue JavaScript
        wp_enqueue_script(
            'b2bking-group-rules-pro-js',
            $plugin_url . 'admin/assets/js/group-rules-pro.js',
            array('jquery', 'jquery-ui-sortable', 'b2bking-sweetalert2'),
            B2BKING_VERSION,
            true
        );
        
        // Localize main script
        wp_localize_script('b2bking-group-rules-pro-js', 'b2bking_group_rules_pro', array(
            'ajax_url' => admin_url('admin-ajax.php'),
            'editor_page_url' => admin_url('admin.php?page=' . self::EDITOR_SLUG),
            'log_page_url' => admin_url('admin.php?page=' . self::LOG_SLUG),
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
                'b2bking-group-rule-pro-editor-js',
                $plugin_url . 'admin/assets/js/group-rule-pro-editor.js',
                array('jquery', 'b2bking-sweetalert2'),
                B2BKING_VERSION,
                true
            );
        
            // Localize editor script
            wp_localize_script('b2bking-group-rule-pro-editor-js', 'b2bking_group_rule_pro_editor', array(
                'ajax_url' => admin_url('admin-ajax.php'),
                'main_page_url' => admin_url('admin.php?page=' . self::SLUG),
                'admin_url' => admin_url(),
                'currency_symbol' => function_exists('get_woocommerce_currency_symbol')
                    ? html_entity_decode(get_woocommerce_currency_symbol(), ENT_QUOTES, 'UTF-8')
                    : '',
            ));
        }
    }

    public function group_rules_pro_page_content() {
        include plugin_dir_path(__FILE__) . 'includes/templates/group-rules-pro-main.php';
    }

    public function group_rule_pro_editor_page_content($rule_id = null) {
        if ($rule_id !== null && $rule_id !== '') {
            $_GET['rule_id'] = $rule_id;
        }
        elseif (isset($_GET['rule_id']) && $_GET['rule_id'] !== '') {
            // rule_id is already in $_GET, no need to do anything
        }
        include plugin_dir_path(__FILE__) . 'includes/templates/group-rule-pro-editor.php';
    }

    public function group_rules_pro_log_page_content() {
        include plugin_dir_path(__FILE__) . 'includes/templates/group-rules-pro-log.php';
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
            'source_group_filter',
            'target_group_filter',
            'condition_filter',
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
        $source_group_filter = $filters['source_group_filter'];
        $target_group_filter = $filters['target_group_filter'];
        $condition_filter = $filters['condition_filter'];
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

        // Get all group rules ordered by menu_order (first get total count)
        $args = [
            'post_type' => 'b2bking_grule',
            'post_status' => 'publish',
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
            // Get rule meta using backward-compatible approach (try new keys first, then old keys)
            $enabled = get_post_meta($rule->ID, 'b2bking_post_status_enabled', true);
            $condition = get_post_meta($rule->ID, 'b2bking_rule_applies', true);
            $threshold = get_post_meta($rule->ID, 'b2bking_rule_threshold', true);
            if ($threshold === '' || $threshold === null) {
                $threshold = get_post_meta($rule->ID, 'b2bking_rule_howmuch', true);
            }
            $target_group = get_post_meta($rule->ID, 'b2bking_rule_target_group', true) ?: get_post_meta($rule->ID, 'b2bking_rule_who', true);
            $source_group = get_post_meta($rule->ID, 'b2bking_rule_source_groups', true) ?: get_post_meta($rule->ID, 'b2bking_rule_agents_who', true);
            $operator = get_post_meta($rule->ID, 'b2bking_rule_operator', true);
            $rolling_days = get_post_meta($rule->ID, 'b2bking_rule_rolling_days', true);

            // Parse target group
            $target_group_id = null;
            $target_group_name = esc_html__('Unknown Group', 'b2bking');
            // Accept both the current group_ID format and numeric IDs stored by
            // older installations. The editor and evaluator already support both.
            if (strpos((string) $target_group, 'group_') === 0) {
                $target_group_id = substr((string) $target_group, 6);
            } elseif (ctype_digit((string) $target_group) && (int) $target_group > 0) {
                $target_group_id = (string) (int) $target_group;
            }

            if ($target_group_id !== null) {
                $target_group_name = $group_names[$target_group_id] ?? esc_html__('Unknown Group', 'b2bking');
            }

            // Разбираем одну или несколько исходных групп, включая старый формат Legacy.
            $source_group_restricted = ($source_group !== '' && $source_group !== 'all_groups');
            if ($source_group === 'multiple_options') {
                $source_group = get_post_meta($rule->ID, 'b2bking_rule_agents_who_multiple_options', true);
            }
            $source_group_ids = self::codematrix_b2b_group_rule_parse_group_ids($source_group);
            $source_group_names = array();
            foreach ($source_group_ids as $source_group_id) {
                $source_group_names[] = $group_names[$source_group_id] ?? esc_html__('Unknown Group', 'b2bking');
            }
            if (!$source_group_restricted) {
                $source_group_name = esc_html__('All Groups', 'b2bking');
            } elseif (empty($source_group_names)) {
                $source_group_name = esc_html__('Группы не выбраны', 'b2bking');
            } else {
                $source_group_name = implode(', ', $source_group_names);
            }

            // Infer operator from old condition names if not explicitly set.
            // The legacy total-spent condition used an inclusive >= comparison.
            if (empty($operator)) {
                if ($condition === 'order_value_total') {
                    $operator = 'greater_equal';
                } elseif (strpos($condition, '_higher') !== false) {
                    $operator = 'greater';
                } elseif (strpos($condition, '_lower') !== false) {
                    $operator = 'less';
                } else {
                    $operator = 'greater'; // default for new conditions
                }
            }
            
            // Clean, reliable condition formatting
            $condition_text = $this->codematrix_b2b_group_rule_format_condition_display($condition, $operator, $rolling_days);

            // Apply filters
            if (!empty($source_group_filter) && !in_array((string) $source_group_filter, $source_group_ids, true)) {
                continue;
            }
            
            if (!empty($target_group_filter) && $target_group_id != $target_group_filter) {
                continue;
            }
            
            if (!empty($condition_filter)) {
                // Normalize condition to new keys for reliable filtering
                $normalized = $this->codematrix_b2b_group_rule_normalize_condition_key_for_filter($condition);
                // Allow direct match to either normalized or legacy key
                if (!in_array($condition_filter, array($normalized, $condition), true)) {
                    continue;
                }
            }
            
            if (!empty($status_filter)) {
                $rule_enabled = intval($enabled) === 1;
                if (($status_filter === 'enabled' && !$rule_enabled) || 
                    ($status_filter === 'disabled' && $rule_enabled)) {
                    continue;
                }
            }

            // Format threshold display based on condition type
            $threshold_display = $threshold;
            $is_order_count_condition = strpos($condition, 'order_count') === 0;
            $is_days_condition = in_array($condition, array('days_since_first_order', 'days_since_last_order'), true);
            
            if ($operator === 'between') {
                $threshold_min = get_post_meta($rule->ID, 'b2bking_rule_threshold_min', true);
                $threshold_max = get_post_meta($rule->ID, 'b2bking_rule_threshold_max', true);
                if ($threshold_min !== '' && $threshold_max !== '' && is_numeric($threshold_min) && is_numeric($threshold_max)) {
                    if ($is_order_count_condition) {
                        $threshold_display = '#' . $threshold_min . ' - #' . $threshold_max;
                    } elseif ($is_days_condition) {
                        $threshold_display = $threshold_min . ' - ' . $threshold_max . ' ' . esc_html__('days', 'b2bking');
                    } else {
                        $threshold_display = function_exists('wc_price') ? wc_price($threshold_min) . ' - ' . wc_price($threshold_max) : $threshold_min . ' - ' . $threshold_max;
                    }
                }
            } else {
                if ($is_order_count_condition) {
                    $threshold_display = '#' . $threshold;
                } elseif ($is_days_condition) {
                    $threshold_display = $threshold . ' ' . esc_html__('days', 'b2bking');
                } else {
                    $threshold_display = function_exists('wc_price') ? wc_price($threshold) : $threshold;
                }
            }
            
            $threshold_display = self::codematrix_b2b_group_rule_sanitize_threshold_display($threshold_display);

            // Build concise description (avoid redundancy), allow override via filter
            $raw_description = $rule->post_content;
            if (trim((string) $raw_description) === '') {
                $raw_description = $this->codematrix_b2b_group_rule_generate_rule_description($condition_text, $condition);
            }
            $description = apply_filters(
                'b2bking_group_rules_pro_rule_description',
                $raw_description,
                array(
                    'rule_id' => $rule->ID,
                    'condition_key' => $condition,
                    'condition_text' => $condition_text,
                    'operator' => $operator,
                    'threshold' => $threshold,
                    'threshold_formatted' => $threshold_display,
                    'source_group_name' => $source_group_name,
                    'target_group_name' => $target_group_name,
                    'rolling_days' => $rolling_days,
                )
            );
            
            $formatted_rules[] = [
                'id' => $rule->ID,
                'name' => $rule->post_title,
                'description' => $description,
                'condition' => $condition_text,
                'threshold' => $threshold,
                'threshold_formatted' => $threshold_display,
                'source_group_name' => $source_group_name,
                'target_group_name' => $target_group_name,
                'enabled' => intval($enabled) === 1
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

        $raw_enabled = wp_unslash($_POST['enabled'] ?? '');
        if (!is_string($raw_enabled) || !in_array($raw_enabled, array('1', '0'), true)) {
            wp_send_json_error('Invalid status value.');
            wp_die();
        }
        $enabled = $raw_enabled === '1';
        $rule_id = $this->codematrix_b2b_group_rule_get_valid_group_rule_id(wp_unslash($_POST['rule_id'] ?? ''));

        // Verify the post exists and is a group rule
        $post = $rule_id > 0 ? get_post($rule_id) : null;
        if (!$post || $post->post_type !== 'b2bking_grule') {
            wp_send_json_error('Invalid rule.');
            wp_die();
        }

        // Update current and legacy status keys as one logical operation.
        // A failed metadata write restores the previous values instead of
        // leaving the list and evaluator with conflicting enabled states.
        $status = $enabled ? 1 : 0;
        if (!$this->codematrix_b2b_group_rule_persist_rule_meta($rule_id, array(
            'b2bking_post_status_enabled' => $status,
            'b2bking_rule_enabled' => $status,
        ))) {
            wp_send_json_error('Failed to update rule status. Previous status was restored.');
            wp_die();
        }

        // Bust rules cache
        delete_transient(self::RULES_CACHE_KEY);

        wp_send_json_success([
            'message' => $enabled ? esc_html__('Rule enabled successfully!', 'b2bking') : esc_html__('Rule disabled successfully!', 'b2bking')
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
        
        $rule_id = $this->codematrix_b2b_group_rule_get_valid_group_rule_id(wp_unslash($_POST['rule_id'] ?? ''));
        
        if ($rule_id <= 0) {
            wp_send_json_error('Invalid rule ID');
            wp_die();
        }

        // Only delete Group Rules records; never allow this endpoint to delete arbitrary posts.
        $rule = get_post($rule_id);
        if (!$rule || $rule->post_type !== 'b2bking_grule') {
            wp_send_json_error('Invalid rule.');
            wp_die();
        }
        
        $result = wp_delete_post($rule_id, true);
        
        if (!$result) {
            wp_send_json_error('Failed to delete rule');
        }
        // Bust rules cache
        delete_transient(self::RULES_CACHE_KEY);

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

        // Validate the full submitted list before changing any menu_order.
        $ordered_rule_ids = array();
        $seen_rule_ids = array();
        $existing_orders = array();
        foreach ($order as $item) {
            if (!is_array($item) || !array_key_exists('rule_id', $item)) {
                wp_send_json_error('Invalid order item.');
                wp_die();
            }

            $rule_id = $this->codematrix_b2b_group_rule_get_valid_group_rule_id($item['rule_id']);
            if ($rule_id <= 0 || isset($seen_rule_ids[$rule_id])) {
                wp_send_json_error('Invalid or duplicate rule ID.');
                wp_die();
            }

            $post = get_post($rule_id);
            if (!$post || $post->post_type !== 'b2bking_grule') {
                wp_send_json_error('Invalid rule.');
                wp_die();
            }

            $seen_rule_ids[$rule_id] = true;
            $ordered_rule_ids[] = $rule_id;
            $existing_orders[] = (int) $post->menu_order;
        }

        // Pagination-safe redistribution: ignore client-supplied visual indexes
        // and reuse the existing menu_order range for this page.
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
        $order_result = $this->codematrix_b2b_group_rule_persist_rule_order($ordered_rule_ids, $existing_orders);
        if (!$order_result['success']) {
            $message = $order_result['rollback_success']
                ? 'Failed to update rule order. The previous order was restored.'
                : 'Failed to update rule order and restore every previous position. Please review the rule list.';
            wp_send_json_error($message);
            wp_die();
        }

        // Clear rules list cache only (avoid heavy global cache flush)
        delete_transient(self::RULES_CACHE_KEY);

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
        
        $raw_rule_id = wp_unslash($_POST['rule_id'] ?? '0');
        $rule_id = $raw_rule_id === '0' || $raw_rule_id === 0 ? 0 : $this->codematrix_b2b_group_rule_get_valid_group_rule_id($raw_rule_id);
        if ($rule_id === 0 && $raw_rule_id !== '0' && $raw_rule_id !== 0) {
            wp_send_json_error('Invalid rule ID.');
            wp_die();
        }
        $is_update = $rule_id > 0;

        $scalar_fields = array(
            'rule_name',
            'rule_applies',
            'rule_operator',
            'rule_rolling_days',
            'rule_source_groups',
            'rule_target_group',
            'rule_threshold',
            'rule_threshold_min',
            'rule_threshold_max',
        );
        foreach ($scalar_fields as $field) {
            if (isset($_POST[$field]) && !is_scalar(wp_unslash($_POST[$field]))) {
                wp_send_json_error('Invalid rule field value.');
                wp_die();
            }
        }

        $rule_name = sanitize_text_field(wp_unslash($_POST['rule_name'] ?? ''));
        $rule_applies = sanitize_text_field(wp_unslash($_POST['rule_applies'] ?? ''));
        $rule_operator = sanitize_text_field(wp_unslash($_POST['rule_operator'] ?? ''));
        $raw_threshold = wp_unslash($_POST['rule_threshold'] ?? '');
        $raw_threshold_min = wp_unslash($_POST['rule_threshold_min'] ?? '');
        $raw_threshold_max = wp_unslash($_POST['rule_threshold_max'] ?? '');
        $rule_threshold = is_numeric($raw_threshold) ? (float) $raw_threshold : 0.0;
        $rule_threshold_min = is_numeric($raw_threshold_min) ? (float) $raw_threshold_min : 0.0;
        $rule_threshold_max = is_numeric($raw_threshold_max) ? (float) $raw_threshold_max : 0.0;
        $raw_rolling_days = wp_unslash($_POST['rule_rolling_days'] ?? '');
        // The rolling-period field is an integer day count, not an arbitrary
        // numeric value. Reject decimals, exponent notation and overflow
        // instead of silently truncating them with an integer cast.
        if ($raw_rolling_days === '' || $raw_rolling_days === null) {
            $rule_rolling_days = 0;
        } else {
            $validated_rolling_days = filter_var($raw_rolling_days, FILTER_VALIDATE_INT, array(
                'options' => array('min_range' => 0, 'max_range' => self::ORDER_INDEX_MAX_DAYS)
            ));
            if ($validated_rolling_days === false) {
                wp_send_json_error('Invalid rolling period.');
                wp_die();
            }
            $rule_rolling_days = $validated_rolling_days;
        }
        $rule_source_groups = sanitize_text_field(wp_unslash($_POST['rule_source_groups'] ?? ''));
        $raw_source_group_ids = wp_unslash($_POST['rule_source_group_ids'] ?? array());
        $rule_target_group = sanitize_text_field(wp_unslash($_POST['rule_target_group'] ?? ''));
        
        // Validate required fields.
        if (empty($rule_name) || empty($rule_applies) || empty($rule_operator) || empty($rule_target_group)) {
            wp_send_json_error('Required fields are missing');
            wp_die();
        }

        // Accept only conditions and operators exposed by the PRO editor.
        // Do not silently save unknown values that the evaluator cannot process.
        $allowed_conditions = array(
            'total_spent',
            'order_count_total',
            'days_since_first_order',
            'days_since_last_order',
            'spent_rolling',
            'order_count_rolling',
            'spent_yearly',
            'spent_quarterly',
            'spent_monthly',
            'order_count_yearly',
            'order_count_quarterly',
            'order_count_monthly',
            'spent_current_year',
            'spent_current_quarter',
            'spent_current_month',
            'order_count_current_year',
            'order_count_current_quarter',
            'order_count_current_month',
        );
        $allowed_operators = array('greater', 'greater_equal', 'less', 'less_equal', 'between');

        if (!in_array($rule_applies, $allowed_conditions, true) || !in_array($rule_operator, $allowed_operators, true)) {
            wp_send_json_error('Invalid condition or operator.');
            wp_die();
        }

        // Order counts and elapsed-day metrics are integer values in the evaluator.
        $is_integer_threshold_condition = (strpos($rule_applies, 'order_count_') === 0 ||
            in_array($rule_applies, array('days_since_first_order', 'days_since_last_order'), true));

        // Numeric fields must be real numeric input, not strings silently coerced to zero.
        $raw_threshold = wp_unslash($_POST['rule_threshold'] ?? '');
        $raw_threshold_min = wp_unslash($_POST['rule_threshold_min'] ?? '');
        $raw_threshold_max = wp_unslash($_POST['rule_threshold_max'] ?? '');
        if ($rule_operator === 'between') {
            // A single-value threshold is not used by the between operator.
            // Keep a numeric value for legacy meta, but do not require a hidden input.
            if ($raw_threshold === '' || $raw_threshold === null) {
                $rule_threshold = 0.0;
            } elseif (!is_numeric($raw_threshold) || !is_finite((float) $raw_threshold) || (float) $raw_threshold < 0) {
                wp_send_json_error('Invalid threshold value.');
                wp_die();
            }
            if (!is_numeric($raw_threshold_min) || !is_numeric($raw_threshold_max) ||
                !is_finite((float) $raw_threshold_min) || !is_finite((float) $raw_threshold_max) ||
                (float) $raw_threshold_min < 0 || (float) $raw_threshold_max < 0 ||
                (float) $raw_threshold_min > (float) $raw_threshold_max) {
                wp_send_json_error('Invalid threshold range.');
                wp_die();
            }
        } elseif (!is_numeric($raw_threshold) || !is_finite((float) $raw_threshold) || (float) $raw_threshold < 0) {
            wp_send_json_error('Invalid threshold value.');
            wp_die();
        }

        if ($is_integer_threshold_condition) {
            $integer_threshold_values = $rule_operator === 'between'
                ? array($raw_threshold_min, $raw_threshold_max)
                : array($raw_threshold);
            foreach ($integer_threshold_values as $integer_threshold_value) {
                $numeric_value = (float) $integer_threshold_value;
                if (floor($numeric_value) !== $numeric_value) {
                    wp_send_json_error('Order counts and days require whole-number thresholds.');
                    wp_die();
                }
            }
        }

        if (in_array($rule_applies, array('spent_rolling', 'order_count_rolling'), true) &&
            ($rule_rolling_days < 1 || $rule_rolling_days > self::ORDER_INDEX_MAX_DAYS)) {
            wp_send_json_error('Invalid rolling period.');
            wp_die();
        }

        // Resolve source groups. "All Groups" is exclusive; otherwise accept one or
        // more published B2BKing groups and preserve the Legacy multiple_options format.
        if (!is_array($raw_source_group_ids)) {
            wp_send_json_error('Invalid source groups.');
            wp_die();
        }

        $source_group_ids = array();
        foreach ($raw_source_group_ids as $raw_source_group_id) {
            if (!is_scalar($raw_source_group_id)) {
                wp_send_json_error('Invalid source group.');
                wp_die();
            }
            $source_group_id = sanitize_text_field((string) $raw_source_group_id);
            if (strpos($source_group_id, 'group_') === 0) {
                $source_group_id = substr($source_group_id, 6);
            }
            if ($source_group_id === '' || !ctype_digit($source_group_id) || (int) $source_group_id <= 0) {
                wp_send_json_error('Invalid source group.');
                wp_die();
            }
            $source_group_ids[] = (int) $source_group_id;
        }
        $source_group_ids = array_values(array_unique($source_group_ids));

        // Backward compatibility for clients that still submit one group as group_ID.
        if (empty($source_group_ids) && strpos($rule_source_groups, 'group_') === 0) {
            $legacy_source_group_id = self::codematrix_b2b_group_rule_parse_group_id($rule_source_groups);
            if ($legacy_source_group_id !== '' && ctype_digit((string) $legacy_source_group_id)) {
                $source_group_ids[] = (int) $legacy_source_group_id;
            }
        }

        if ($rule_source_groups === 'all_groups') {
            $source_group_ids = array();
        } elseif (count($source_group_ids) === 1) {
            $rule_source_groups = 'group_' . $source_group_ids[0];
        } elseif (count($source_group_ids) > 1) {
            $rule_source_groups = 'multiple_options';
        } else {
            wp_send_json_error('Select at least one source group.');
            wp_die();
        }

        foreach ($source_group_ids as $source_group_id) {
            $source_group = get_post($source_group_id);
            if (!$source_group || $source_group->post_type !== 'b2bking_group' || $source_group->post_status !== 'publish') {
                wp_send_json_error('Invalid source group.');
                wp_die();
            }
        }

        // The destination must be an existing, published B2BKing group.
        // Validate the complete ID instead of allowing numeric-prefix coercion.
        $target_group_id = self::codematrix_b2b_group_rule_get_valid_group_id($rule_target_group);
        $target_group = $target_group_id > 0 ? get_post($target_group_id) : null;
        if (!$target_group || $target_group->post_type !== 'b2bking_group' || $target_group->post_status !== 'publish') {
            wp_send_json_error('Invalid target group.');
            wp_die();
        }
        
        // Create or update rule
        $existing_rule_snapshot = null;
        if ($rule_id > 0) {
            // Only update Group Rules records; never allow this endpoint to edit arbitrary posts.
            $existing_rule = get_post($rule_id);
            if (!$existing_rule || $existing_rule->post_type !== 'b2bking_grule') {
                wp_send_json_error('Invalid rule.');
                wp_die();
            }

            // The post row is updated before metadata. Keep its original fields
            // so a failed metadata transaction can roll back the complete rule.
            $existing_rule_snapshot = array(
                'post_title' => (string) $existing_rule->post_title,
                'post_status' => (string) $existing_rule->post_status,
            );

            // Update existing rule
            $post_data = array(
                'ID' => $rule_id,
                'post_title' => $rule_name,
                'post_status' => 'publish'
            );
            $result = wp_update_post($post_data);
        } else {
            // Create new rule - get the lowest menu_order and subtract 1 to make it appear first
            global $wpdb;
            $min_order = $wpdb->get_var("SELECT MIN(menu_order) FROM {$wpdb->posts} WHERE post_type = 'b2bking_grule' AND post_status = 'publish'");
            $new_order = ($min_order !== null) ? $min_order - 1 : 0;
            
            $post_data = array(
                'post_title' => $rule_name,
                'post_type' => 'b2bking_grule',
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
        
        // Convert new condition format to old format for backward compatibility
        $old_condition = $this->codematrix_b2b_group_rule_convert_new_condition_to_old($rule_applies, $rule_operator);
        
        // Save current and legacy metadata together. If any write fails,
        // restore the previous metadata so the rule cannot be left half-updated.
        $rule_meta = array(
            'b2bking_rule_name' => $rule_name,
            'b2bking_rule_operator' => $rule_operator,
            'b2bking_rule_threshold' => $rule_threshold,
            'b2bking_rule_threshold_min' => $rule_threshold_min,
            'b2bking_rule_threshold_max' => $rule_threshold_max,
            'b2bking_rule_rolling_days' => $rule_rolling_days,
            'b2bking_rule_source_groups' => $rule_source_groups,
            'b2bking_rule_target_group' => $rule_target_group,
            'b2bking_rule_enabled' => 1,
            'b2bking_rule_what' => 'change_group',
            'b2bking_rule_applies' => $old_condition,
            'b2bking_rule_howmuch' => $rule_threshold,
            'b2bking_rule_who' => $rule_target_group,
            'b2bking_rule_agents_who' => $rule_source_groups,
            'b2bking_post_status_enabled' => 1,
        );
        $rule_meta_deletes = array();

        if ($rule_source_groups === 'multiple_options') {
            // Keep the legacy meta in the comma-separated group_ID format
            // expected by Core; PRO parsers accept this and older array values.
            $legacy_source_group_values = array();
            foreach ($source_group_ids as $source_group_id) {
                $legacy_source_group_values[] = 'group_' . (int) $source_group_id;
            }
            $rule_meta['b2bking_rule_agents_who_multiple_options'] = implode(',', $legacy_source_group_values);
        } else {
            $rule_meta_deletes[] = 'b2bking_rule_agents_who_multiple_options';
        }

        if (!$this->codematrix_b2b_group_rule_persist_rule_meta($rule_id, $rule_meta, $rule_meta_deletes)) {
            if (!$is_update) {
                // A failed new rule must not remain published without complete metadata.
                wp_delete_post($rule_id, true);
            } elseif (!$this->codematrix_b2b_group_rule_restore_rule_post_snapshot($rule_id, $existing_rule_snapshot)) {
                wp_send_json_error('Failed to save rule metadata and restore the original rule record.');
                wp_die();
            }

            wp_send_json_error('Failed to save rule metadata. Previous data was restored.');
            wp_die();
        }
        
        // Bust rules cache
        delete_transient(self::RULES_CACHE_KEY);

        wp_send_json_success(array(
            'message' => esc_html__('Rule saved successfully', 'b2bking'),
            'rule_id' => $rule_id
        ));
    }
    
    /**
     * Parse a positive Group Rules post ID without lossy numeric coercion.
     *
     * @param mixed $raw_rule_id Untrusted request value.
     * @return int Valid positive ID, or 0 when invalid.
     */
    private function codematrix_b2b_group_rule_get_valid_group_rule_id($raw_rule_id) {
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
     * Return unique IDs that belong to Group Rules posts only.
     *
     * @param mixed $raw_rule_ids Untrusted request value.
     * @return array
     */
    private function codematrix_b2b_group_rule_get_valid_bulk_group_rule_ids($raw_rule_ids) {
        if (!is_array($raw_rule_ids)) {
            return array();
        }

        $valid_rule_ids = array();
        foreach ($raw_rule_ids as $raw_rule_id) {
            $rule_id = $this->codematrix_b2b_group_rule_get_valid_group_rule_id($raw_rule_id);
            if ($rule_id <= 0 || isset($valid_rule_ids[$rule_id])) {
                continue;
            }

            $post = get_post($rule_id);
            if ($post && $post->post_type === 'b2bking_grule') {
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
        
        $rule_ids = $this->codematrix_b2b_group_rule_get_valid_bulk_group_rule_ids(wp_unslash($_POST['rule_ids'] ?? array()));

        if (empty($rule_ids)) {
            wp_send_json_error('No rules selected');
        }

        $status_result = $this->codematrix_b2b_group_rule_persist_bulk_rule_status($rule_ids, true);
        if (!$status_result['success']) {
            $message = $status_result['rollback_success']
                ? 'Failed to enable selected rules. Previous statuses were restored.'
                : 'Failed to enable selected rules and restore all previous statuses. Please review the selected rules.';
            wp_send_json_error($message);
            wp_die();
        }

        // Bust rules cache
        delete_transient(self::RULES_CACHE_KEY);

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
        
        $rule_ids = $this->codematrix_b2b_group_rule_get_valid_bulk_group_rule_ids(wp_unslash($_POST['rule_ids'] ?? array()));

        if (empty($rule_ids)) {
            wp_send_json_error('No rules selected');
        }

        $status_result = $this->codematrix_b2b_group_rule_persist_bulk_rule_status($rule_ids, false);
        if (!$status_result['success']) {
            $message = $status_result['rollback_success']
                ? 'Failed to disable selected rules. Previous statuses were restored.'
                : 'Failed to disable selected rules and restore all previous statuses. Please review the selected rules.';
            wp_send_json_error($message);
            wp_die();
        }

        // Bust rules cache
        delete_transient(self::RULES_CACHE_KEY);

        wp_send_json_success(array(
            'message' => esc_html__('Rules disabled successfully', 'b2bking')
        ));
    }
    
    /**
     * Delete selected Group Rules and report every record that could not be removed.
     * Deletion is not transactional, so partial completion must be reported accurately.
     *
     * @param array $rule_ids Group Rule post IDs.
     * @return array{success:bool,deleted_ids:array,failed_ids:array}
     */
    private function codematrix_b2b_group_rule_delete_group_rules($rule_ids) {
        if (!is_array($rule_ids) || empty($rule_ids)) {
            return array('success' => false, 'deleted_ids' => array(), 'failed_ids' => array());
        }

        $deleted_ids = array();
        $failed_ids = array();
        foreach ($rule_ids as $raw_rule_id) {
            $rule_id = $this->codematrix_b2b_group_rule_get_valid_group_rule_id($raw_rule_id);
            if ($rule_id <= 0) {
                $failed_ids[] = 0;
                continue;
            }

            $post = get_post($rule_id);
            if (!$post || $post->post_type !== 'b2bking_grule') {
                $failed_ids[] = $rule_id;
                continue;
            }

            if (wp_delete_post($rule_id, true)) {
                $deleted_ids[] = $rule_id;
            } else {
                $failed_ids[] = $rule_id;
            }
        }

        // A partial deletion still changes the list and must invalidate its cache.
        if (!empty($deleted_ids)) {
            delete_transient(self::RULES_CACHE_KEY);
        }

        return array(
            'success' => empty($failed_ids),
            'deleted_ids' => $deleted_ids,
            'failed_ids' => $failed_ids,
        );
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

        $rule_ids = $this->codematrix_b2b_group_rule_get_valid_bulk_group_rule_ids(wp_unslash($_POST['rule_ids'] ?? array()));
        if (empty($rule_ids)) {
            wp_send_json_error('No rules selected');
            wp_die();
        }

        $delete_result = $this->codematrix_b2b_group_rule_delete_group_rules($rule_ids);
        if (!$delete_result['success']) {
            $message = sprintf(
                esc_html__('Could not delete %1$d of %2$d selected rules. Some rules may already have been deleted.', 'b2bking'),
                count($delete_result['failed_ids']),
                count($rule_ids)
            );
            wp_send_json_error($message);
            wp_die();
        }

        wp_send_json_success(array(
            'message' => esc_html__('Rules deleted successfully', 'b2bking')
        ));
    }
    /**
     * Format condition display text with proper operators
     * This is the single source of truth for condition display formatting
     */
    private function codematrix_b2b_group_rule_format_condition_display($condition, $operator, $rolling_days = null) {
        // Step 1: Get the base condition text (without operators)
        $base_text = $this->codematrix_b2b_group_rule_get_condition_base_text($condition);
        
        // Step 2: Add rolling days if it's a rolling period condition
        if (($condition === 'spent_rolling' || $condition === 'order_count_rolling' || 
             strpos($condition, '_rolling') !== false) && !empty($rolling_days)) {
            $base_text .= ' (' . intval($rolling_days) . ' days)';
        }
        
        // Step 3: Determine the operator symbol
        $operator_symbol = $this->codematrix_b2b_group_rule_get_operator_symbol($condition, $operator);
        
        // Step 4: Combine them
        return $base_text . $operator_symbol;
    }

    /**
     * Normalize a condition key (old/new) to a canonical new-format key for filtering
     */
    private function codematrix_b2b_group_rule_normalize_condition_key_for_filter($condition_key) {
        // Keep list filtering consistent with normalize_condition() in the evaluator.
        // Legacy amount keys may represent any previous/current/rolling period.
        $map = array(
            'order_value_total' => 'total_spent',
            'order_value_yearly_higher' => 'spent_yearly',
            'order_value_yearly_lower' => 'spent_yearly',
            'order_value_monthly_higher' => 'spent_monthly',
            'order_value_monthly_lower' => 'spent_monthly',
            'order_value_quarterly_higher' => 'spent_quarterly',
            'order_value_quarterly_lower' => 'spent_quarterly',
            'order_value_current_year_higher' => 'spent_current_year',
            'order_value_current_year_lower' => 'spent_current_year',
            'order_value_current_month_higher' => 'spent_current_month',
            'order_value_current_month_lower' => 'spent_current_month',
            'order_value_current_quarter_higher' => 'spent_current_quarter',
            'order_value_current_quarter_lower' => 'spent_current_quarter',
            'order_value_rolling_higher' => 'spent_rolling',
            'order_value_rolling_lower' => 'spent_rolling',
        );
        return isset($map[$condition_key]) ? $map[$condition_key] : $condition_key;
    }

    /**
     * Get the base text for a condition (without operators)
     */
    private function codematrix_b2b_group_rule_get_condition_base_text($condition) {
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
        );
        
        return isset($condition_map[$condition]) ? $condition_map[$condition] : ucfirst(str_replace('_', ' ', $condition));
    }
    
    /**
     * Get the operator symbol for a condition
     */
    private function codematrix_b2b_group_rule_get_operator_symbol($condition, $operator) {
        // ALWAYS use the explicit operator from the database if it exists
        // This ensures that database operators take priority over embedded condition operators
        if (!empty($operator)) {
            $operator_map = array(
                'greater' => ' > ',
                'greater_equal' => ' ≥ ',
                'less' => ' < ',
                'less_equal' => ' ≤ ',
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
     * Build a concise, non-redundant description for a rule card based on condition semantics.
     * Examples:
     * - Quarterly → "Quarterly spending-based progression"
     * - Total / All-Time → "Lifetime value milestone"
     * - Order* → "Purchase frequency-based upgrade"
     * - Rolling → "Recent activity-based progression"
     * - Monthly → "Monthly spending-based progression"
     * - Yearly → "Yearly spending-based progression"
     * - Days Since Last Order → "Reactivation trigger"
     * - Days Since First Order → "Onboarding progression"
     */
    private function codematrix_b2b_group_rule_generate_rule_description($condition_text, $condition_key) {
        $label = trim((string) $condition_text);
        $key = (string) $condition_key;
        $l = strtolower($label);
        $k = strtolower($key);
        
        // Days-based conditions first
        if (strpos($k, 'days_since_last_order') !== false || strpos($l, 'days since last order') !== false) {
            return esc_html__('Activity recency-based rule', 'b2bking');
        }
        if (strpos($k, 'days_since_first_order') !== false || strpos($l, 'days since first order') !== false) {
            return esc_html__('Time since joining-based rule', 'b2bking');
        }
        
        // Rolling window
        if (strpos($k, 'rolling') !== false || strpos($l, 'rolling') !== false) {
            return esc_html__('Recent activity-based progression', 'b2bking');
        }
        
        // Total / All-Time spending
        if (strpos($k, 'total_spent') !== false || strpos($l, 'all-time') !== false) {
            return esc_html__('Lifetime value milestone', 'b2bking');
        }
        
        // Order count semantics: total vs per-period
        if (strpos($k, 'order_count') !== false || strpos($l, 'orders') !== false) {
            if (strpos($k, 'order_count_total') !== false || strpos($l, 'total orders') !== false) {
                return esc_html__('Order volume-based rule', 'b2bking');
            }
            return esc_html__('Purchase frequency-based rule', 'b2bking');
        }
        
        // Order value semantics (spent_*) except total/rolling handled above
        if (strpos($k, 'spent_') === 0 || strpos($l, 'spent') !== false) {
            return esc_html__('Order value-based rule', 'b2bking');
        }
        
        // Quarter / Month / Year fallback (kept for non-spend non-count keys)
        if (strpos($l, 'quarter') !== false) {
            return esc_html__('Quarterly spending-based rule', 'b2bking');
        }
        if (strpos($l, 'month') !== false) {
            return esc_html__('Monthly spending-based rule', 'b2bking');
        }
        if (strpos($l, 'year') !== false) {
            return esc_html__('Yearly spending-based rule', 'b2bking');
        }
        
        // Fallback generic
        return esc_html__('Progression rule', 'b2bking');
    }
    
    /**
     * Convert new condition format to old format for backward compatibility
     * Note: Order count and days conditions are NOT converted to old format since the old system doesn't support them
     */
    private function codematrix_b2b_group_rule_convert_new_condition_to_old($new_condition, $operator) {
        // Preserve legacy aliases only where the legacy engine can represent
        // the exact operator and period semantics. New PRO-only semantics stay
        // in the normalized format and are ignored by the legacy fallback.
        if ($new_condition === 'total_spent' && $operator === 'greater_equal') {
            return 'order_value_total';
        }

        if (in_array($new_condition, array('spent_yearly', 'spent_monthly'), true) &&
            in_array($operator, array('greater', 'less'), true)) {
            $legacy_operator = $operator === 'less' ? 'lower' : 'higher';
            $legacy_period = $new_condition === 'spent_yearly' ? 'yearly' : 'monthly';
            return 'order_value_' . $legacy_period . '_' . $legacy_operator;
        }

        return $new_condition;
    }

	/*
	 * =============================
	 * PRO GROUP RULES APPLY LOGIC
	 * =============================
	 * The following static methods implement the new group rules engine. Public methods return whether a user group was
	 * changed, so callers can clear caches just like the old flow.
	 */

	/**
	 * Apply PRO group rules for a checkout/order event.
	 * @param WC_Order $order
	 * @return bool $group_changed
	 */
	public static function apply_group_rules_pro_on_order($order){

		if (! $order){
			return false;
		}
		$user_id = (int) $order->get_customer_id();
		if ($user_id <= 0){
			return false;
		}
		$user_id = b2bking()->get_top_parent_account($user_id);
		return self::codematrix_b2b_group_rule_apply_for_user($user_id, array('order' => $order));
	}

	/**
	 * Apply PRO group rules for the current logged-in user on periodic/init contexts
	 * (monthly/yearly/rolling checks). Light-weight and cached.
	 * @param int $user_id
	 * @return bool $group_changed
	 */
	public static function apply_group_rules_pro_periodic_for_user($user_id){

		$user_id = (int) $user_id;
		if ($user_id <= 0){
			return false;
		}
		$user_id = b2bking()->get_top_parent_account($user_id);
		// Per-user once-per-day throttle
		$today = current_datetime()->format('Ymd');
		$last_run = get_user_meta($user_id, 'b2bking_grpro_last_periodic_run', true);
		if ($last_run === $today){
			return false;
		}
		$changed = self::codematrix_b2b_group_rule_apply_for_user($user_id, array('context' => 'periodic'));
		update_user_meta($user_id, 'b2bking_grpro_last_periodic_run', $today);
		return $changed;
	}

	/**
	 * Core evaluator applying all enabled rules for a user.
	 * Handles: total, monthly/yearly/quarterly (current and last), rolling N days,
	 * order counts, days since first/last order. Uses caching for performance.
	 * @param int $user_id
	 * @param array $context Optional: ['order'=>WC_Order, 'context'=>'periodic']
	 * @return bool
	 */
	private static function codematrix_b2b_group_rule_apply_for_user($user_id, $context = array()){
		// Only B2B users are moved by rules
		if (get_user_meta($user_id,'b2bking_b2buser', true) !== 'yes'){
			return false;
		}

		$current_group_id = b2bking()->get_user_group($user_id);
		$rules = self::codematrix_b2b_group_rule_get_all_rules_cached();
		if (empty($rules)){
			return false;
		}

		$group_changed = false;
		foreach ($rules as $rule){
			// Проверяем, входит ли текущая группа в список разрешённых исходных групп.
			$source_group_raw = get_post_meta($rule->ID, 'b2bking_rule_source_groups', true);
			if ($source_group_raw === '') {
				$source_group_raw = get_post_meta($rule->ID, 'b2bking_rule_agents_who', true);
			}
			$source_group_restricted = ($source_group_raw !== '' && $source_group_raw !== 'all_groups');
			if ($source_group_raw === 'multiple_options') {
				$source_group_raw = get_post_meta($rule->ID, 'b2bking_rule_agents_who_multiple_options', true);
			}
			$source_group_ids = self::codematrix_b2b_group_rule_parse_group_ids($source_group_raw);
			if ($source_group_restricted && (empty($source_group_ids) || !in_array((string) $current_group_id, $source_group_ids, true))) {
				continue;
			}

			$enabled = get_post_meta($rule->ID,'b2bking_post_status_enabled', true);
			if ((int)$enabled !== 1){
				continue;
			}

			$condition = get_post_meta($rule->ID,'b2bking_rule_applies', true);
			$operator  = get_post_meta($rule->ID,'b2bking_rule_operator', true);
			$threshold = get_post_meta($rule->ID,'b2bking_rule_threshold', true);
            if ($threshold === '' || $threshold === null) {
                $threshold = get_post_meta($rule->ID,'b2bking_rule_howmuch', true);
            }
			$threshold_min = get_post_meta($rule->ID,'b2bking_rule_threshold_min', true);
			$threshold_max = get_post_meta($rule->ID,'b2bking_rule_threshold_max', true);
			$rolling_days = (int) get_post_meta($rule->ID,'b2bking_rule_rolling_days', true);
			$target_group_raw = get_post_meta($rule->ID,'b2bking_rule_target_group', true) ?: get_post_meta($rule->ID,'b2bking_rule_who', true);
			$target_group_id = self::codematrix_b2b_group_rule_parse_group_id($target_group_raw);
			if (empty($target_group_id)){
				continue;
			}

			$value = self::codematrix_b2b_group_rule_compute_condition_value($user_id, $condition, $rolling_days, $context);
			if ($value === null){
				continue;
			}

			if (self::codematrix_b2b_group_rule_compare_value($value, $operator, $threshold, $threshold_min, $threshold_max, $condition)){
				// Promote/Demote to target group
				if ((string)$current_group_id !== (string)$target_group_id){
					$old_group_id = $current_group_id;
					b2bking()->update_user_group($user_id, $target_group_id);
					$current_group_id = $target_group_id;
					$group_changed = true;

					if (apply_filters('b2bking_use_wp_roles', false)){
						$user_obj = new WP_User($user_id);
						$groups = get_posts([
						  'post_type' => 'b2bking_group',
						  'post_status' => 'publish',
						  'numberposts' => -1,
						  'fields' => 'ids',
						]);
						$user_obj->remove_role(apply_filters('b2bking_b2c_role_name', 'b2bking_role_b2cuser'));
						foreach ($groups as $grouprole){
							$user_obj->remove_role('b2bking_role_'.$grouprole);
						}
						$user_obj->add_role('b2bking_role_'.$target_group_id);
						if (apply_filters('b2bking_use_wp_roles_only_b2b', false)){
							$user_obj->set_role('b2bking_role_'.$target_group_id);
						}
					}

					do_action('b2bking_group_rules_pro_applied', $rule->ID, $user_id, $old_group_id, $target_group_id, $value);
				do_action('b2bking_apply_group_rule', $rule->ID, $threshold, $target_group_id, $user_id);

					// Stop after the first group change. Without this, a later
					// rule (e.g. source=all_groups) can immediately move the
					// user again in the same pass, producing surprising
					// promote-then-demote results. To restore cascading — where
					// every matching rule is evaluated against the new group in
					// one pass — set this filter to true:
					//   add_filter('b2bking_group_rules_pro_cascade', '__return_true');
					if (!apply_filters('b2bking_group_rules_pro_cascade', false)){
						break;
					}
				}
			}
		}

		return $group_changed;
	}

	/* =====================
	 * Order index (usermeta)
	 * ===================== */

	// Index window in days. Must be large enough to cover the widest period
	// a rule can evaluate. The "previous year" window starts up to ~730 days ago
	// (Jan 1 of last year, evaluated on Dec 31 of this year), so we keep 800
	// days of per-day history. The rolling-period UI input is capped to match.
	const ORDER_INDEX_MAX_DAYS = 800;

	/**
	 * Update per-user index when order status changes (incremental updates).
	 */
	/**
	 * Capture the previous customer before an existing top-level order is saved.
	 * This lets the update handler invalidate both sides if customer ownership changes.
	 */
	public function capture_order_customer_before_save($order, $data_store = null){
		if (!is_object($order) || !method_exists($order, 'get_type') || $order->get_type() !== 'shop_order'){
			return;
		}

		$order_id = method_exists($order, 'get_id') ? (int) $order->get_id() : 0;
		if ($order_id <= 0){
			return;
		}

		self::$order_customer_ids_before_save[$order_id] = self::codematrix_b2b_group_rule_get_persisted_order_customer_id($order_id);
	}

	/**
	 * Read the persisted owner before an order update, without depending on a
	 * potentially already-mutated WC_Order object or the active storage mode.
	 */
	/**
	 * Detect the active WooCommerce order storage without duplicating HPOS API checks.
	 */
	private static function codematrix_b2b_group_rule_is_hpos_enabled(){
		$class = 'Automattic\\WooCommerce\\Utilities\\OrderUtil';
		return class_exists($class)
			&& method_exists($class, 'custom_orders_table_usage_is_enabled')
			&& $class::custom_orders_table_usage_is_enabled();
	}

	private static function codematrix_b2b_group_rule_get_persisted_order_customer_id($order_id){
		global $wpdb;

		if (self::codematrix_b2b_group_rule_is_hpos_enabled()) {
			return absint($wpdb->get_var($wpdb->prepare(
				"SELECT customer_id FROM {$wpdb->prefix}wc_orders WHERE id = %d",
				(int) $order_id
			)));
		}

		return absint(get_post_meta((int) $order_id, '_customer_user', true));
	}

	/**
	 * Invalidate both the recent-day index and all tracked Group Rules totals
	 * for a customer account (including its normalized parent account).
	 */
	private function codematrix_b2b_group_rule_invalidate_order_data_for_customer($customer_id){
		$customer_id = absint($customer_id);
		if (!$customer_id){
			return;
		}

		$account_id = (int) b2bking()->get_top_parent_account($customer_id);
		if ($account_id <= 0){
			return;
		}

		delete_user_meta($account_id, 'b2bking_user_order_info');
		self::codematrix_b2b_group_rule_invalidate_user_totals_cache($account_id);
	}

	/**
	 * Invalidate the account when a new shop order is created. Checkout's
	 * Group Rules callback runs after this event and will rebuild the index.
	 */
	public function on_order_created($order_id, $order = null){
		if (!is_object($order) && function_exists('wc_get_order')){
			$order = wc_get_order($order_id);
		}
		if (!is_object($order) || !method_exists($order, 'get_type') || $order->get_type() !== 'shop_order'){
			return;
		}
		if ((int) $order->get_parent_id() > 0){
			return;
		}

		$this->codematrix_b2b_group_rule_invalidate_order_data_for_customer($order->get_customer_id());
	}

	/**
	 * Invalidate both the previous and current customer when an existing order
	 * changes. This covers amount, tax, currency, creation date and ownership edits.
	 */
	public function on_order_updated($order_id, $order = null){
		$order_id = (int) $order_id;
		$previous_customer_id = isset(self::$order_customer_ids_before_save[$order_id])
			? (int) self::$order_customer_ids_before_save[$order_id]
			: 0;
		unset(self::$order_customer_ids_before_save[$order_id]);

		if ($previous_customer_id > 0){
			$this->codematrix_b2b_group_rule_invalidate_order_data_for_customer($previous_customer_id);
		}

		if (!is_object($order) && function_exists('wc_get_order')){
			$order = wc_get_order($order_id);
		}
		if (!is_object($order) || !method_exists($order, 'get_type') || $order->get_type() !== 'shop_order'){
			return;
		}
		if ((int) $order->get_parent_id() > 0){
			return;
		}

		$this->codematrix_b2b_group_rule_invalidate_order_data_for_customer($order->get_customer_id());
	}

	/**
	 * WordPress fallback for WooCommerce versions before the order-data-store
	 * before-delete/before-trash hooks were introduced.
	 */
	public function on_legacy_order_before_delete($post_id, $post = null){
		$post_id = absint($post_id);
		if (!$post_id){
			return;
		}
		if (!is_object($post) || !isset($post->post_type)){
			$post = get_post($post_id);
		}
		if (!$post || $post->post_type !== 'shop_order'){
			return;
		}

		$this->on_order_before_delete($post_id);
	}

	/**
	 * Invalidate before deletion/trashing while the order still exposes its owner.
	 */
	public function on_order_before_delete($order_id, $order = null){
		if (!is_object($order) && function_exists('wc_get_order')){
			$order = wc_get_order($order_id);
		}
		if (!is_object($order) || !method_exists($order, 'get_type') || $order->get_type() !== 'shop_order'){
			return;
		}
		if ((int) $order->get_parent_id() > 0){
			return;
		}

		$this->codematrix_b2b_group_rule_invalidate_order_data_for_customer($order->get_customer_id());
	}

	/**
	 * Invalidate a restored order's account index. The next Group Rules
	 * evaluation rebuilds it from the restored order data.
	 */
	public function on_order_untrashed($order_id, $previous_status = ''){
		$order = function_exists('wc_get_order') ? wc_get_order($order_id) : null;
		if (!is_object($order) || !method_exists($order, 'get_type') || $order->get_type() !== 'shop_order'){
			return;
		}
		if ((int) $order->get_parent_id() > 0){
			return;
		}

		$this->codematrix_b2b_group_rule_invalidate_order_data_for_customer($order->get_customer_id());
	}

	public function on_order_status_changed($order_id, $old_status, $new_status, $order){

		// Period/count conditions use this configurable status set.
		$statuses = apply_filters('b2bking_group_rules_statuses', array('wc-completed'));
		$old_in = in_array('wc-'.$old_status, $statuses, true);
		$new_in = in_array('wc-'.$new_status, $statuses, true);

		// Lifetime spend follows WooCommerce paid statuses, matching WC_Customer.
		$paid_statuses = self::codematrix_b2b_group_rule_get_paid_order_statuses();
		$old_paid_in = in_array('wc-'.$old_status, $paid_statuses, true);
		$new_paid_in = in_array('wc-'.$new_status, $paid_statuses, true);
		if ($old_in === $new_in && $old_paid_in === $new_paid_in){
			return;
		}
		// Match the all-time and period queries: only top-level orders contribute.
		if ((int) $order->get_parent_id() > 0){ return; }
		$user_id = (int) $order->get_customer_id();
		if ($user_id <= 0){ return; }
		$user_id = b2bking()->get_top_parent_account($user_id);

		if ($old_in !== $new_in){
			$sign = $new_in ? 1 : -1;
			// Ensure index exists and is fully initialized
			$data = self::codematrix_b2b_group_rule_load_order_index($user_id);
			if (empty($data) || empty($data['init'])){
				self::codematrix_b2b_group_rule_ensure_order_index_recent_days($user_id);
				self::codematrix_b2b_group_rule_invalidate_user_totals_cache($user_id);
			} else {
				// Apply delta only if already initialized
				self::codematrix_b2b_group_rule_apply_order_delta_to_index($user_id, $order, $sign);
			}
		} else {
			// The order became paid/unpaid but did not change Group Rules period
			// membership. Invalidate lifetime-spend totals without changing index counts.
			self::codematrix_b2b_group_rule_invalidate_user_totals_cache($user_id);
		}

		// Immediately evaluate rules for this user (bypass daily throttle)
		$changed = self::codematrix_b2b_group_rule_apply_for_user($user_id, array('context' => 'status_change'));
		if ($changed){
			b2bking()->clear_caches_transients($user_id);
			b2bking()->codematrix_b2b_clear_rules_caches();
		}
	}

	/**
	 * Convert an order's total to the store's base currency.
	 * Order totals are stored in the currency the customer checked out with.
	 * We must normalize them before summing, otherwise e.g. 50 USD + 20000 PLN
	 * would be summed as raw numbers, making thresholds meaningless.
	 */
	private static function codematrix_b2b_group_rule_order_total_in_base_currency($order, $include_tax = true){
		$amount = (float) $order->get_total();
		if (!$include_tax){
			$amount -= (float) $order->get_total_tax();
		}
		$order_currency = $order->get_currency();

		if ( defined('WOOCS_VERSION') && ! empty($order_currency) ) {
			global $WOOCS;
			$default = $WOOCS->default_currency;
			if ( $order_currency !== $default ) {
				$currencies = $WOOCS->get_currencies();
				if ( isset($currencies[$order_currency]['rate']) && floatval($currencies[$order_currency]['rate']) > 0 ) {
					$amount = $amount / floatval($currencies[$order_currency]['rate']);
				}
			}
		}

		return $amount;
	}

	private static function codematrix_b2b_group_rule_apply_order_delta_to_index($user_id, $order, $sign){
		$data = self::codematrix_b2b_group_rule_load_order_index($user_id);
		$created = $order->get_date_created();
		if (!$created){ return; }
		$day = $created->date('Ymd');
		$amount = self::codematrix_b2b_group_rule_order_total_in_base_currency($order);
		$data += array('v'=>self::ORDER_INDEX_VERSION,'scope'=>self::codematrix_b2b_group_rule_get_order_index_scope_key(),'all'=>array('c'=>0,'a'=>0.0),'days'=>array());
		$data['v'] = self::ORDER_INDEX_VERSION;
		$data['scope'] = self::codematrix_b2b_group_rule_get_order_index_scope_key();
		if (!isset($data['days'][$day])){ $data['days'][$day] = array('c'=>0,'a'=>0.0); }
		$data['days'][$day]['c'] += (int)$sign;
		$data['days'][$day]['a'] += (float)($sign*$amount);
		$data['all']['c'] += (int)$sign;
		$data['all']['a'] += (float)($sign*$amount);
		$data['last'] = $day;
		$data['days'] = self::codematrix_b2b_group_rule_prune_days($data['days']);

        // save order index
		update_user_meta($user_id, 'b2bking_user_order_info', wp_json_encode($data));

		// Invalidate this user's cached spent/count totals so the next rule
		// evaluation sees the updated index instead of stale transient values.
		self::codematrix_b2b_group_rule_invalidate_user_totals_cache($user_id);
	}

	/**
	 * Delete all b2bking_grpro_spent_* / b2bking_grpro_count_* transients for a user.
	 * Called after the order index is updated so the next evaluation re-computes.
	 */
	/**
	 * Store a per-user Group Rules cache key so invalidation also clears persistent object caches.
	 */
	private static function codematrix_b2b_group_rule_set_user_totals_transient($user_id, $cache_key, $value, $expiration){
		set_transient($cache_key, $value, $expiration);

		$keys = get_user_meta($user_id, 'b2bking_grpro_transient_keys', true);
		$keys = is_array($keys) ? $keys : array();

		// Drop expired keys while the list is already being updated.
		foreach ($keys as $key => $unused){
			if (false === get_transient($key)){
				unset($keys[$key]);
			}
		}
		$keys[$cache_key] = 1;
		update_user_meta($user_id, 'b2bking_grpro_transient_keys', $keys);
	}

	private static function codematrix_b2b_group_rule_invalidate_user_totals_cache($user_id){
		global $wpdb;
		$user_id = (int) $user_id;

		$tracked_keys = get_user_meta($user_id, 'b2bking_grpro_transient_keys', true);
		if (is_array($tracked_keys)){
			foreach (array_keys($tracked_keys) as $cache_key){
				if (is_string($cache_key) && 0 === strpos($cache_key, 'b2bking_grpro_')){
					delete_transient($cache_key);
				}
			}
		}
		delete_user_meta($user_id, 'b2bking_grpro_transient_keys');

		// Clear date keys created by older versions and the current versioned keys.
		delete_transient('b2bking_grpro_first_order_date_u'.$user_id);
		delete_transient('b2bking_grpro_last_order_date_u'.$user_id);
		delete_transient('b2bking_grpro_v2_first_order_date_u'.$user_id);
		delete_transient('b2bking_grpro_v2_last_order_date_u'.$user_id);

		$like_spent = $wpdb->esc_like('_transient_b2bking_grpro_spent_') . '%' . $wpdb->esc_like('_u'.$user_id);
		$like_spent_t = $wpdb->esc_like('_transient_timeout_b2bking_grpro_spent_') . '%' . $wpdb->esc_like('_u'.$user_id);
		$like_count = $wpdb->esc_like('_transient_b2bking_grpro_count_') . '%' . $wpdb->esc_like('_u'.$user_id);
		$like_count_t = $wpdb->esc_like('_transient_timeout_b2bking_grpro_count_') . '%' . $wpdb->esc_like('_u'.$user_id);
		$like_first = $wpdb->esc_like('_transient_b2bking_grpro_first_order_date_u'.$user_id);
		$like_first_t = $wpdb->esc_like('_transient_timeout_b2bking_grpro_first_order_date_u'.$user_id);
		$like_last = $wpdb->esc_like('_transient_b2bking_grpro_last_order_date_u'.$user_id);
		$like_last_t = $wpdb->esc_like('_transient_timeout_b2bking_grpro_last_order_date_u'.$user_id);
		$wpdb->query($wpdb->prepare(
			"DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s OR option_name LIKE %s OR option_name LIKE %s OR option_name LIKE %s OR option_name LIKE %s OR option_name LIKE %s OR option_name LIKE %s",
			$like_spent, $like_spent_t, $like_count, $like_count_t, $like_first, $like_first_t, $like_last, $like_last_t
		));
	}

	private static function codematrix_b2b_group_rule_load_order_index($user_id){
		$empty_index = array(
			'v' => self::ORDER_INDEX_VERSION,
			'scope' => self::codematrix_b2b_group_rule_get_order_index_scope_key(),
			'all' => array('c' => 0, 'a' => 0.0),
			'days' => array(),
		);
		$raw = get_user_meta($user_id, 'b2bking_user_order_info', true);
		if (empty($raw)){
			return $empty_index;
		}

		if (is_array($raw)){
			$data = $raw;
		} else {
			$data = json_decode($raw, true);
			if (!is_array($data)){
				return $empty_index;
			}
		}

		// Old index versions may contain child orders or omit subaccount orders.
		// Force a full rebuild instead of treating their initialized data as current.
		if (!isset($data['v']) || (int) $data['v'] !== self::ORDER_INDEX_VERSION ||
			!isset($data['scope']) || $data['scope'] !== self::codematrix_b2b_group_rule_get_order_index_scope_key()){
			return $empty_index;
		}

		return $data;
	}

	private static function codematrix_b2b_group_rule_prune_days($days){
		$keys = array_keys($days);
		rsort($keys, SORT_STRING);
		if (count($keys) <= self::ORDER_INDEX_MAX_DAYS){
			return $days;
		}
		$keep = array_slice($keys, 0, self::ORDER_INDEX_MAX_DAYS);
		$keep = array_flip($keep);
		$pruned = array();
		foreach ($days as $k => $v){
			if (isset($keep[$k])){ $pruned[$k] = $v; }
		}
		return $pruned;
	}

    /**
     * Resolve the customer IDs whose orders belong to this account's Group Rules totals.
     * Order-status changes are normalized to the top parent account, so the initial
     * history rebuild and all-time totals must include the same subaccount orders.
     */
    private static function codematrix_b2b_group_rule_get_order_index_scope_key(){
        return get_option('b2bking_enable_parent_account_equivalence', 'yes') === 'no'
            ? 'individual'
            : 'parent_equivalence';
    }

    private static function codematrix_b2b_group_rule_get_account_customer_ids($user_id){
        $user_id = absint($user_id);
        if (!$user_id){
            return array();
        }

        $customer_ids = array($user_id);
        if (get_option('b2bking_enable_parent_account_equivalence', 'yes') !== 'no'){
            $visited = array($user_id => true);
            for ($index = 0; $index < count($customer_ids); $index++){
                $parent_id = $customer_ids[$index];
                $subaccounts = get_user_meta($parent_id, 'b2bking_subaccounts_list', true);
                if (empty($subaccounts)){
                    continue;
                }

                foreach (explode(',', (string) $subaccounts) as $subaccount_id){
                    $subaccount_id = absint(trim($subaccount_id));
                    if (!$subaccount_id || isset($visited[$subaccount_id])){
                        continue;
                    }
                    $visited[$subaccount_id] = true;
                    $customer_ids[] = $subaccount_id;
                }
            }
        }

        return array_values(array_unique(array_filter($customer_ids)));
    }

    private static function codematrix_b2b_group_rule_ensure_order_index_recent_days($user_id){
        $data = self::codematrix_b2b_group_rule_load_order_index($user_id);
        // If we already have a fully initialized index, return it
        if (!empty($data['init'])){
            return $data;
        }

        $statuses = apply_filters('b2bking_group_rules_statuses', array('wc-completed'));

        // Build the day-by-day map for the last ORDER_INDEX_MAX_DAYS.
        // This is the only data needed for period-based conditions (monthly, rolling, etc.).
        $today = current_datetime();
        $end   = $today->format('Y-m-d');
        $start = $today->modify('-'.(self::ORDER_INDEX_MAX_DAYS - 1).' days')->format('Y-m-d');
        $rebuilt = array('v'=>self::ORDER_INDEX_VERSION,'scope'=>self::codematrix_b2b_group_rule_get_order_index_scope_key(),'all'=>array('c'=>0,'a'=>0.0),'days'=>array());
        $batch_size = 200;

        // Process each account in bounded batches. Avoid loading every order
        // object from the full 800-day window into memory at the same time.
        foreach (self::codematrix_b2b_group_rule_get_account_customer_ids($user_id) as $customer_id){
            $page = 1;
            do {
                $orders = wc_get_orders(array(
                    'limit'        => $batch_size,
                    'paged'        => $page,
                    'customer_id'  => $customer_id,
                    'type'         => 'shop_order',
                    'parent'       => 0,
                    'status'       => $statuses,
                    'date_created' => $start.'...'.$end,
                    'orderby'      => 'date',
                    'order'        => 'DESC',
                ));

                foreach ($orders as $order){
                    $created = $order->get_date_created();
                    if (!$created){ continue; }
                    $day    = $created->date('Ymd');
                    $amount = self::codematrix_b2b_group_rule_order_total_in_base_currency($order);
                    if (!isset($rebuilt['days'][$day])){ $rebuilt['days'][$day] = array('c'=>0,'a'=>0.0); }
                    $rebuilt['days'][$day]['c'] += 1;
                    $rebuilt['days'][$day]['a'] += $amount;
                    if (!isset($rebuilt['last']) || $day > $rebuilt['last']){
                        $rebuilt['last'] = $day;
                    }
                }

                $page++;
            } while (count($orders) === $batch_size);
        }

        // Get all-time totals via a separate full-history query.
        // These power total_spent / order_count_total and must not be capped at the rolling-index window.
        // The delta mechanism keeps them accurate on every subsequent order status change.
        $rebuilt['all'] = self::codematrix_b2b_group_rule_compute_all_time_totals_from_db($user_id, $statuses);

        // Mark as initialized so we don't backfill again
        $rebuilt['init'] = 1;

        update_user_meta($user_id, 'b2bking_user_order_info', wp_json_encode($rebuilt));
        return $rebuilt;
    }

    /**
     * Fetch all-time order count and amount for a user directly from the database.
     *
     * Uses a single SQL SUM query for performance — no WC_Order objects are loaded,
     * so this is safe even for users with thousands of orders.
     *
     * WOOCS sites require full order objects for per-order currency conversion, so
     * those fall back to a batched wc_get_orders() loop.
     */
    private static function codematrix_b2b_group_rule_compute_all_time_totals_from_db($user_id, $statuses) {
        $customer_ids = self::codematrix_b2b_group_rule_get_account_customer_ids($user_id);
        if (empty($customer_ids) || empty($statuses)){
            return array('c' => 0, 'a' => 0.0);
        }

        if (defined('WOOCS_VERSION')) {
            return self::codematrix_b2b_group_rule_compute_all_time_totals_via_orders($user_id, $statuses);
        }

        global $wpdb;
        $customer_placeholders = implode(',', array_fill(0, count($customer_ids), '%d'));
        $status_placeholders = implode(',', array_fill(0, count($statuses), '%s'));

        if (self::codematrix_b2b_group_rule_is_hpos_enabled()) {

            // HPOS
            $row = $wpdb->get_row($wpdb->prepare(
                "SELECT COUNT(*) as cnt, COALESCE(SUM(total_amount), 0) as total
                 FROM {$wpdb->prefix}wc_orders
                 WHERE customer_id IN ($customer_placeholders)
                   AND status IN ($status_placeholders)
                   AND type = 'shop_order'
                   AND parent_order_id = 0",
                array_merge($customer_ids, $statuses)
            ));

        } else {
            // Classic post-based orders
            $row = $wpdb->get_row($wpdb->prepare(
                "SELECT COUNT(p.ID) as cnt,
                        COALESCE(SUM(CAST(pm.meta_value AS DECIMAL(19,4))), 0) as total
                 FROM {$wpdb->posts} p
                 INNER JOIN {$wpdb->postmeta} cu
                     ON cu.post_id = p.ID
                    AND cu.meta_key = '_customer_user'
                    AND cu.meta_value IN ($customer_placeholders)
                 INNER JOIN {$wpdb->postmeta} pm
                     ON pm.post_id = p.ID
                    AND pm.meta_key = '_order_total'
                 WHERE p.post_type = 'shop_order'
                   AND p.post_parent = 0
                   AND p.post_status IN ($status_placeholders)",
                array_merge($customer_ids, $statuses)
            ));
        }

        if (!$row) {
            return array('c' => 0, 'a' => 0.0);
        }
        return array('c' => (int) $row->cnt, 'a' => (float) $row->total);
    }

    /**
     * Fallback for WOOCS sites: loads orders in batches to keep memory bounded
     * while still applying per-order currency conversion.
     */
    private static function codematrix_b2b_group_rule_compute_all_time_totals_via_orders($user_id, $statuses) {
        if (empty($statuses)){
            return array('c' => 0, 'a' => 0.0);
        }

        $total_count  = 0;
        $total_amount = 0.0;
        $batch_size   = 200;

        foreach (self::codematrix_b2b_group_rule_get_account_customer_ids($user_id) as $customer_id){
            $page = 1;
            do {
                $orders = wc_get_orders(array(
                    'limit'       => $batch_size,
                    'paged'       => $page,
                    'customer_id' => $customer_id,
                    'type'        => 'shop_order',
                    'parent'      => 0,
                    'status'      => $statuses,
                ));
                foreach ($orders as $order) {
                    $total_count++;
                    $total_amount += self::codematrix_b2b_group_rule_order_total_in_base_currency($order);
                }
                $page++;
            } while (count($orders) === $batch_size);
        }

        return array('c' => $total_count, 'a' => $total_amount);
    }

	/* -------------------- Helpers (private static) -------------------- */

	private static function codematrix_b2b_group_rule_get_all_rules_cached(){
		$cache_key = self::RULES_CACHE_KEY;
		$rules = get_transient($cache_key);
		if ($rules === false){
			$rules = get_posts([
				'post_type' => 'b2bking_grule',
				'post_status' => 'publish',
				'numberposts' => -1,
				'orderby' => 'menu_order',
				'order' => 'ASC',
			]);
			set_transient($cache_key, $rules, self::RULES_CACHE_TTL);
		}
		return $rules;
	}


    /**
     * Parse a numeric or group_ID destination without accepting numeric prefixes.
     *
     * @param mixed $raw_group_id Untrusted destination group value.
     * @return int Valid positive group ID, or 0 when invalid.
     */
    private static function codematrix_b2b_group_rule_get_valid_group_id($raw_group_id) {
        if (!is_string($raw_group_id) && !is_int($raw_group_id)) {
            return 0;
        }

        $raw_group_id = (string) $raw_group_id;
        if (strpos($raw_group_id, 'group_') === 0) {
            $raw_group_id = substr($raw_group_id, 6);
        }

        if ($raw_group_id === '' || !ctype_digit($raw_group_id)) {
            return 0;
        }

        $normalized_id = ltrim($raw_group_id, '0');
        if ($normalized_id === '') {
            return 0;
        }

        $group_id = filter_var($normalized_id, FILTER_VALIDATE_INT, array(
            'options' => array('min_range' => 1)
        ));

        return $group_id === false ? 0 : $group_id;
    }

	private static function codematrix_b2b_group_rule_parse_group_id($raw){
		if (empty($raw)){
			return '';
		}
		if (strpos($raw, 'group_') === 0){
			return str_replace('group_', '', $raw);
		}
		return $raw;
	}

	/**
	 * Преобразует одиночный или сохранённый через Legacy список групп в массив ID.
	 */
	private static function codematrix_b2b_group_rule_parse_group_ids($raw){
		if (empty($raw)) {
			return array();
		}

		$values = is_array($raw) ? $raw : explode(',', (string) $raw);
		$group_ids = array();
		foreach ($values as $value) {
			$value = trim((string) $value);
			if (strpos($value, 'group_') === 0) {
				$value = substr($value, 6);
			}
			if ($value !== '' && ctype_digit($value)) {
				$group_ids[] = $value;
			}
		}
		return array_values(array_unique($group_ids));
	}

	private static function codematrix_b2b_group_rule_compute_condition_value($user_id, $condition, $rolling_days, $context){
		$condition = self::codematrix_b2b_group_rule_normalize_condition($condition);

		// Lifetime spend follows WooCommerce paid-status semantics and legacy filters.
		if ($condition === 'total_spent'){
			return self::codematrix_b2b_group_rule_compute_total_spent($user_id, $context);
		}

		// Period-based amount spent conditions use the Group Rules status filter.
		if (in_array($condition, array('spent_yearly','spent_monthly','spent_quarterly','spent_current_year','spent_current_month','spent_current_quarter','spent_rolling'), true)){
			return self::codematrix_b2b_group_rule_compute_spent($user_id, $condition, $rolling_days);
		}

		// Order count conditions
		if (in_array($condition, array('order_count_total','order_count_yearly','order_count_monthly','order_count_quarterly','order_count_current_year','order_count_current_month','order_count_current_quarter','order_count_rolling'), true)){
			return self::codematrix_b2b_group_rule_compute_order_count($user_id, $condition, $rolling_days);
		}

		// Days since first/last order
		if ($condition === 'days_since_first_order'){
			$first = self::codematrix_b2b_group_rule_get_user_first_last_order_date($user_id, 'first');
			if (!$first){ return null; }
			return self::codematrix_b2b_group_rule_days_between_dates($first, current_time('mysql'));
		}
		if ($condition === 'days_since_last_order'){
			$last = self::codematrix_b2b_group_rule_get_user_first_last_order_date($user_id, 'last');
			if (!$last){ return null; }
			return self::codematrix_b2b_group_rule_days_between_dates($last, current_time('mysql'));
		}

		return null;
	}

	private static function codematrix_b2b_group_rule_normalize_condition($condition){
		// Map legacy amount conditions to new normalized names
		$map = array(
			'order_value_total' => 'total_spent',
			'order_value_yearly_higher' => 'spent_yearly',
			'order_value_yearly_lower' => 'spent_yearly',
			'order_value_monthly_higher' => 'spent_monthly',
			'order_value_monthly_lower' => 'spent_monthly',
			'order_value_quarterly_higher' => 'spent_quarterly',
			'order_value_quarterly_lower' => 'spent_quarterly',
			'order_value_current_year_higher' => 'spent_current_year',
			'order_value_current_year_lower' => 'spent_current_year',
			'order_value_current_month_higher' => 'spent_current_month',
			'order_value_current_month_lower' => 'spent_current_month',
			'order_value_current_quarter_higher' => 'spent_current_quarter',
			'order_value_current_quarter_lower' => 'spent_current_quarter',
			'order_value_rolling_higher' => 'spent_rolling',
			'order_value_rolling_lower' => 'spent_rolling',
		);
		return isset($map[$condition]) ? $map[$condition] : $condition;
	}

	private static function codematrix_b2b_group_rule_compute_spent($user_id, $type, $rolling_days){
		$cache_key = 'b2bking_grpro_spent_v2_'.$type.'_'.$rolling_days.'_u'.$user_id.'_idx'.self::ORDER_INDEX_VERSION.'_scope'.self::codematrix_b2b_group_rule_get_order_index_scope_key();
		$cached = get_transient($cache_key);
		if ($cached !== false){ return $cached; }

		list($start, $end) = self::codematrix_b2b_group_rule_date_range_for_type($type, $rolling_days);
		$data = self::codematrix_b2b_group_rule_ensure_order_index_recent_days($user_id);
		$total = self::codematrix_b2b_group_rule_sum_days_between($data['days'], $start, $end, 'a');
		self::codematrix_b2b_group_rule_set_user_totals_transient($user_id, $cache_key, $total, HOUR_IN_SECONDS);
		return $total;
	}

	/**
	 * Lifetime spend uses WooCommerce paid statuses (unlike the configurable
	 * Group Rules status set used by period and order-count conditions).
	 */
	private static function codematrix_b2b_group_rule_compute_total_spent($user_id, $context = array()){
		$order = isset($context['order']) ? $context['order'] : null;
		$count_last_order = apply_filters('b2bking_group_rules_count_last_order', false);
		$include_current_order = $count_last_order &&
			is_object($order) &&
			method_exists($order, 'get_total') &&
			method_exists($order, 'get_id') &&
			(int) $order->get_id() > 0 &&
			(!method_exists($order, 'get_parent_id') || (int) $order->get_parent_id() === 0);

		// Legacy adds the checkout order after the custom amount filter. Exclude it
		// from the base aggregate first so it is included exactly once, whether or
		// not checkout has already assigned it a paid status.
		$exclude_order_id = $include_current_order ? (int) $order->get_id() : 0;
		$cache_key = 'b2bking_grpro_total_spent_v1_u'.$user_id.'_scope'.self::codematrix_b2b_group_rule_get_order_index_scope_key();
		if ($exclude_order_id > 0){
			$cache_key .= '_excluding_order_'.$exclude_order_id;
		}
		$totals = get_transient($cache_key);
		if (!is_array($totals) || !isset($totals['incl_tax'], $totals['excl_tax'])){
			$totals = self::codematrix_b2b_group_rule_compute_all_time_spend_totals($user_id, $exclude_order_id);
			self::codematrix_b2b_group_rule_set_user_totals_transient($user_id, $cache_key, $totals, self::SPENT_TTL);
		}

		$include_tax = (bool) apply_filters('b2bking_group_rules_total_spent_incl_tax', true);
		$amount = (float) $totals[$include_tax ? 'incl_tax' : 'excl_tax'];
		$amount = apply_filters('b2bking_total_order_amount_used_group_rules', $amount, $user_id);

		if ($include_current_order){
			$amount += self::codematrix_b2b_group_rule_order_total_in_base_currency($order, $include_tax);
		}

		return (float) $amount;
	}

	/**
	 * Normalize WooCommerce paid statuses to the wc- prefixed form used by
	 * both order queries and the HPOS/classic order tables.
	 */
	private static function codematrix_b2b_group_rule_get_paid_order_statuses(){
		if (!function_exists('wc_get_is_paid_statuses')){
			return array();
		}

		$statuses = array();
		foreach ((array) wc_get_is_paid_statuses() as $status){
			$status = (string) $status;
			if ($status === ''){
				continue;
			}
			if (strpos($status, 'wc-') !== 0){
				$status = 'wc-'.$status;
			}
			$statuses[] = $status;
		}

		return array_values(array_unique($statuses));
	}

	/**
	 * Calculate paid lifetime spend including and excluding tax. The query
	 * follows the same top-level-order and account aggregation policy as the
	 * Group Rules order index, while remaining HPOS compatible.
	 */
	private static function codematrix_b2b_group_rule_compute_all_time_spend_totals($user_id, $exclude_order_id = 0){
		$customer_ids = self::codematrix_b2b_group_rule_get_account_customer_ids($user_id);
		$statuses = self::codematrix_b2b_group_rule_get_paid_order_statuses();
		$totals = array('incl_tax' => 0.0, 'excl_tax' => 0.0);
		if (empty($customer_ids) || empty($statuses)){
			return $totals;
		}

		// WOOCS requires per-order currency conversion before values are added.
		if (defined('WOOCS_VERSION')){
			$batch_size = 200;
			foreach ($customer_ids as $customer_id){
				$page = 1;
				do {
					$orders = wc_get_orders(array(
						'limit' => $batch_size,
						'paged' => $page,
						'customer_id' => $customer_id,
						'type' => 'shop_order',
						'parent' => 0,
						'status' => $statuses,
					));
					foreach ($orders as $order){
						if ($exclude_order_id > 0 && (int) $order->get_id() === (int) $exclude_order_id){
							continue;
						}
						$totals['incl_tax'] += self::codematrix_b2b_group_rule_order_total_in_base_currency($order, true);
						$totals['excl_tax'] += self::codematrix_b2b_group_rule_order_total_in_base_currency($order, false);
					}
					$page++;
				} while (count($orders) === $batch_size);
			}
		} else {
			global $wpdb;
			$customer_placeholders = implode(',', array_fill(0, count($customer_ids), '%d'));
			$status_placeholders = implode(',', array_fill(0, count($statuses), '%s'));

			if (self::codematrix_b2b_group_rule_is_hpos_enabled()) {
				$row = $wpdb->get_row($wpdb->prepare(
					"SELECT
						COALESCE(SUM(total_amount), 0) AS incl_tax,
						COALESCE(SUM(total_amount - COALESCE(tax_amount, 0)), 0) AS excl_tax
					 FROM {$wpdb->prefix}wc_orders
					 WHERE customer_id IN ($customer_placeholders)
					   AND status IN ($status_placeholders)
					   AND type = 'shop_order'
					   AND parent_order_id = 0
					   AND (%d = 0 OR id != %d)",
					array_merge($customer_ids, $statuses, array((int) $exclude_order_id, (int) $exclude_order_id))
				));
			} else {
				$row = $wpdb->get_row($wpdb->prepare(
					"SELECT
						COALESCE(SUM(CAST(total.meta_value AS DECIMAL(19,4))), 0) AS incl_tax,
						COALESCE(SUM(
							CAST(total.meta_value AS DECIMAL(19,4)) -
							COALESCE(CAST(tax.meta_value AS DECIMAL(19,4)), 0)
						), 0) AS excl_tax
					 FROM {$wpdb->posts} p
					 INNER JOIN {$wpdb->postmeta} customer
					   ON customer.post_id = p.ID
					  AND customer.meta_key = '_customer_user'
					  AND customer.meta_value IN ($customer_placeholders)
					 INNER JOIN {$wpdb->postmeta} total
					   ON total.post_id = p.ID
					  AND total.meta_key = '_order_total'
					 LEFT JOIN {$wpdb->postmeta} tax
					   ON tax.post_id = p.ID
					  AND tax.meta_key = '_order_tax'
					 WHERE p.post_type = 'shop_order'
					   AND p.post_parent = 0
					   AND p.post_status IN ($status_placeholders)
					   AND (%d = 0 OR p.ID != %d)",
					array_merge($customer_ids, $statuses, array((int) $exclude_order_id, (int) $exclude_order_id))
				));
			}

			if ($row){
				$totals['incl_tax'] = (float) $row->incl_tax;
				$totals['excl_tax'] = (float) $row->excl_tax;
			}
		}

		// Preserve the standard WooCommerce extension point for lifetime spend.
		$customer = new WC_Customer((int) $user_id);
		$totals['incl_tax'] = (float) apply_filters('woocommerce_customer_get_total_spent', $totals['incl_tax'], $customer);

		return $totals;
	}

	private static function codematrix_b2b_group_rule_compute_order_count($user_id, $type, $rolling_days){
		$cache_key = 'b2bking_grpro_count_v2_'.$type.'_'.$rolling_days.'_u'.$user_id.'_idx'.self::ORDER_INDEX_VERSION.'_scope'.self::codematrix_b2b_group_rule_get_order_index_scope_key();
		$cached = get_transient($cache_key);
		if ($cached !== false){ return (int)$cached; }

		list($start, $end) = self::codematrix_b2b_group_rule_date_range_for_type($type, $rolling_days);
		$data = self::codematrix_b2b_group_rule_ensure_order_index_recent_days($user_id);
		if ($type === 'order_count_total'){
			$count = isset($data['all']['c']) ? (int)$data['all']['c'] : 0;
			self::codematrix_b2b_group_rule_set_user_totals_transient($user_id, $cache_key, $count, self::COUNT_TTL);
			return $count;
		}
		$count = (int) self::codematrix_b2b_group_rule_sum_days_between($data['days'], $start, $end, 'c');
		self::codematrix_b2b_group_rule_set_user_totals_transient($user_id, $cache_key, $count, HOUR_IN_SECONDS);
		return $count;
	}

	private static function codematrix_b2b_group_rule_sum_days_between($daysMap, $start, $end, $key){
		$total = 0.0;
		if ($start && $end){
			// Index keys are already store-local calendar dates (Ymd).
			// Keep comparisons date-only instead of interpreting them in PHP's timezone.
			$start_key = str_replace('-', '', $start);
			$end_key = str_replace('-', '', $end);
			foreach ($daysMap as $day => $vals){
				if ($day >= $start_key && $day <= $end_key){
					$total += (float) ($vals[$key] ?? 0);
				}
			}
		}
		return $total;
	}

	private static function codematrix_b2b_group_rule_get_user_first_last_order_date($user_id, $which = 'first'){
		$cache_key = 'b2bking_grpro_v2_'.$which.'_order_date_u'.$user_id.'_idx'.self::ORDER_INDEX_VERSION.'_scope'.self::codematrix_b2b_group_rule_get_order_index_scope_key();
		$cached = get_transient($cache_key);
		if ($cached !== false){ return $cached; }

		$statuses = apply_filters('b2bking_group_rules_statuses', array('wc-completed'));
		if (empty($statuses)){
			self::codematrix_b2b_group_rule_set_user_totals_transient($user_id, $cache_key, null, HOUR_IN_SECONDS);
			return null;
		}

		$selected_timestamp = null;
		$selected_date = null;
		foreach (self::codematrix_b2b_group_rule_get_account_customer_ids($user_id) as $customer_id){
			$orders = wc_get_orders(array(
				'limit' => 1,
				'customer_id' => $customer_id,
				'orderby' => 'date',
				'order' => $which === 'first' ? 'ASC' : 'DESC',
				'parent' => 0,
				'status' => $statuses,
			));
			if (empty($orders)){
				continue;
			}

			$date = $orders[0]->get_date_created();
			if (!$date){
				continue;
			}

			$timestamp = $date->getTimestamp();
			if (null === $selected_timestamp ||
				('first' === $which && $timestamp < $selected_timestamp) ||
				('first' !== $which && $timestamp > $selected_timestamp)){
				$selected_timestamp = $timestamp;
				$selected_date = $date->date('Y-m-d H:i:s');
			}
		}

		if (null !== $selected_date){
			self::codematrix_b2b_group_rule_set_user_totals_transient($user_id, $cache_key, $selected_date, DAY_IN_SECONDS);
			return $selected_date;
		}

		self::codematrix_b2b_group_rule_set_user_totals_transient($user_id, $cache_key, null, HOUR_IN_SECONDS);
		return null;
	}

	private static function codematrix_b2b_group_rule_days_between_dates($from_mysql, $to_mysql){
		$timezone = wp_timezone();
		$from = new DateTime($from_mysql, $timezone);
		$to = new DateTime($to_mysql, $timezone);
		return (int)$to->diff($from)->format('%a');
	}

	private static function codematrix_b2b_group_rule_date_range_for_type($type, $rolling_days){
		// Use the WordPress site timezone explicitly. PHP's default timezone can
		// differ from the store timezone, while order-index keys use WC_DateTime.
		$now = current_datetime();
		$year = (int) $now->format('Y');
		$month = (int) $now->format('m');
		$quarter_start_month = (int) (floor(($month - 1) / 3) * 3 + 1);
		$current_quarter_start = $now->setDate($year, $quarter_start_month, 1);
		$current_quarter_end = $current_quarter_start->modify('+2 months');

		switch ($type){
			case 'spent_yearly':
			case 'order_count_yearly':
				$previous_year = $year - 1;
				$start = sprintf('%04d-01-01', $previous_year);
				$end = sprintf('%04d-12-31', $previous_year);
				break;
			case 'spent_monthly':
			case 'order_count_monthly':
				$previous_month = $now->modify('first day of this month')->modify('-1 month');
				$start = $previous_month->format('Y-m-01');
				$end = $previous_month->format('Y-m-t');
				break;
			case 'spent_quarterly':
			case 'order_count_quarterly':
				$previous_quarter_start = $current_quarter_start->modify('-3 months');
				$previous_quarter_end = $previous_quarter_start->modify('+2 months');
				$start = $previous_quarter_start->format('Y-m-01');
				$end = $previous_quarter_end->format('Y-m-t');
				break;
			case 'spent_current_year':
			case 'order_count_current_year':
				$start = sprintf('%04d-01-01', $year);
				$end = sprintf('%04d-12-31', $year);
				break;
			case 'spent_current_month':
			case 'order_count_current_month':
				$start = $now->format('Y-m-01');
				$end = $now->format('Y-m-t');
				break;
			case 'spent_current_quarter':
			case 'order_count_current_quarter':
				$start = $current_quarter_start->format('Y-m-01');
				$end = $current_quarter_end->format('Y-m-t');
				break;
			case 'spent_rolling':
			case 'order_count_rolling':
				$days = max(1, (int)$rolling_days);
				$start = $now->modify('-'.($days - 1).' days')->format('Y-m-d');
				$end = $now->format('Y-m-d');
				break;
			default:
				$start = $end = null;
		}

		return array($start, $end);
	}

	private static function codematrix_b2b_group_rule_compare_value($value, $operator, $threshold, $min, $max, $condition){
		// Default operator fallback from legacy condition naming
		if (empty($operator)){
			if ($condition === 'order_value_total'){ $operator = 'greater_equal'; }
			elseif (strpos($condition, 'lower') !== false){ $operator = 'less'; }
			elseif (strpos($condition, 'higher') !== false){ $operator = 'greater'; }
			else { $operator = 'greater'; }
		}

		switch ($operator){
			case 'greater':
				return (float)$value > (float)$threshold;
			case 'greater_equal':
				return (float)$value >= (float)$threshold;
			case 'less':
				return (float)$value < (float)$threshold;
			case 'less_equal':
				return (float)$value <= (float)$threshold;
			case 'between':
				return (float)$value >= (float)$min && (float)$value <= (float)$max;
		}
		return false;
	}

	/* =====================
	 * Periodic cron (batch)
	 * ===================== */

	public function maybe_schedule_periodic_cron(){

		if (!wp_next_scheduled('b2bking_grpro_periodic_cron')){
			// Hourly batches by default; site owners can change via filter if needed
			wp_schedule_event(time() + 300, apply_filters('b2bking_grpro_cron_recurrence', 'hourly'), 'b2bking_grpro_periodic_cron');
		}
	}

	public function run_periodic_cron_batch(){
		
		$today = current_datetime()->format('Ymd');
		$last_full = get_option('b2bking_grpro_cron_last_full_sweep', '');
		if ($last_full === $today){
			// already completed today
			return;
		}
		$batch_size = (int) apply_filters('b2bking_grpro_cron_batch_size', 500);
		if ($batch_size < 1){ $batch_size = 100; }
		$offset = (int) get_option('b2bking_grpro_cron_offset', 0);

		$args = array(
			'number' => $batch_size,
			'offset' => $offset,
			'fields' => 'ID',
			'meta_key' => 'b2bking_b2buser',
			'meta_value' => 'yes',
			'orderby' => 'ID',
			'order' => 'ASC',
		);
		$users = get_users($args);
		$processed = 0;
		$any_changed = false;
		foreach ($users as $uid){
			$uid = b2bking()->get_top_parent_account($uid);
			if (self::apply_group_rules_pro_periodic_for_user($uid)){
				$any_changed = true;
			}
			$processed++;
		}
		if ($any_changed){
			b2bking()->clear_caches_transients();
			b2bking()->codematrix_b2b_clear_rules_caches();
		}

		if ($processed < $batch_size){
			// reached the end; mark full sweep for today and reset offset
			update_option('b2bking_grpro_cron_last_full_sweep', $today);
			update_option('b2bking_grpro_cron_offset', 0);
		} else {
			update_option('b2bking_grpro_cron_offset', $offset + $processed);
		}
	}
	/**
	 * Log listener for applied group rules
	 */
	public function log_rule_applied($rule_id, $user_id, $old_group_id, $new_group_id, $value){
		if (!class_exists('B2BKing_Group_Rules_Log')){ return; }
		$logger = B2BKing_Group_Rules_Log::get_instance();
		$logger->add_log($user_id, $rule_id, $old_group_id, $new_group_id);
	}

	/**
	 * Plugin deactivation cleanup: unschedule the periodic cron and clear the
	 * batch-progress options so a later reactivation starts from a clean state.
	 */
	public static function on_plugin_deactivation(){
		wp_clear_scheduled_hook('b2bking_grpro_periodic_cron');
		delete_option('b2bking_grpro_cron_offset');
		delete_option('b2bking_grpro_cron_last_full_sweep');
	}
}

// Initialize the module
B2BKing_Group_Rules_Pro::get_instance();

