<?php
namespace GemCrm\Api;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use GemCrm\RewriteRules;
use GemCrm\Api\Common\Permissions;
use GemCrm\Classes\Sanitizer;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Database\Models\Attachment;
class Settings extends Common\Base {
    use Schema\SettingSchema;
    public function init() : void {
        register_rest_route( $this->namespace, '/settings', [
            [
                'methods'             => WP_REST_Server::CREATABLE,
                'callback'            => [ $this, 'save' ],
                'permission_callback' => [ Permissions::class, 'can_update_settings' ],
                'args'                => $this->schema(),
            ],
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'get' ],
                'permission_callback' => [ Permissions::class, 'can_update_settings' ]
            ]
        ] );
        
    }

    public function get() : WP_REST_Response {
        return new WP_REST_Response( $this->output( $GLOBALS['gemcrm_settings'] ?? [] ) );
    }

    public function save( WP_REST_Request $request ) : WP_REST_Response {
        // exclude all elements that is not present in schema
        $settings = $this->get_params_by_schema( $request, $this->schema() );
        $rules = $rules = apply_filters( 'gemcrm/settings/sanitization_rules', [
            // General Settings
            'general.wp_user_sync'               => Sanitizer::BOOL,
            'general.wp_user_sync_lists.*'       => Sanitizer::INT,
            'general.wp_user_sync_tags.*'        => Sanitizer::INT,
            'general.wp_user_sync_status'        => Sanitizer::STRING,

            'general.woo_customer_sync'          => Sanitizer::BOOL,
            'general.woo_customer_lists.*'       => Sanitizer::INT,
            'general.woo_customer_tags.*'        => Sanitizer::INT,
            'general.woo_customer_status'        => Sanitizer::STRING,

            'general.del_users_on_del_from_wp'   => Sanitizer::BOOL,
            'general.add_comment_author_in_contact' => Sanitizer::BOOL,
            'general.add_comment_author_in_contact_settings.checkbox_label' => Sanitizer::STRING,
            'general.add_comment_author_in_contact_settings.autocheck_subscription' => Sanitizer::BOOL,
            'general.add_comment_author_in_contact_settings.do_not_show_checkbox_if_already_subscribed' => Sanitizer::BOOL,
            'general.add_comment_author_in_contact_settings.email_confirmation' => Sanitizer::BOOL,
            'general.add_comment_author_in_contact_settings.lists.*' => Sanitizer::STRING,
            'general.add_comment_author_in_contact_settings.tags.*' => Sanitizer::STRING,

            // Business Settings
            'business.name'     => Sanitizer::STRING,
            'business.address'  => Sanitizer::STRING,
            'business.admin_email' => Sanitizer::STRING,

            // Email Settings
            'email.from.name'    => Sanitizer::STRING,
            'email.from.email'   => Sanitizer::STRING,
            'email.reply.name'   => Sanitizer::STRING,
            'email.reply.email'  => Sanitizer::STRING,
            'email.max_email_limit_per_sec' => Sanitizer::INT,
            'email.max_retry' => Sanitizer::INT,
            'email.footer'       => Sanitizer::HTML,

            // Additional Fields
            'additional_fields.status'   => Sanitizer::BOOL,
            'additional_fields.fields.*.name'  => Sanitizer::STRING,
            'additional_fields.fields.*.label' => Sanitizer::STRING,
            'additional_fields.fields.*.type'  => Sanitizer::STRING,
            'additional_fields.fields.*.options.*' => Sanitizer::STRING,
            'additional_fields.fields.*.default' => Sanitizer::STRING,

            // Double Opt-in Email Settings
            'double_opt_in_email_settings.subject'     => Sanitizer::STRING,
            'double_opt_in_email_settings.pre_header'  => Sanitizer::STRING,
            'double_opt_in_email_settings.body'        => Sanitizer::HTML,
            'double_opt_in_email_settings.template'    => Sanitizer::HTML,
            'double_opt_in_email_settings.after_confirmation.type'  => Sanitizer::STRING,
            'double_opt_in_email_settings.after_confirmation.message_content' => Sanitizer::STRING,
            'double_opt_in_email_settings.after_confirmation.conf_redirect_url' => Sanitizer::STRING,
            'double_opt_in_email_settings.compliance_settings.annonymous_ip_for_associate_contact' => Sanitizer::BOOL,
            'double_opt_in_email_settings.compliance_settings.delete_conn_contacts_if_user_deleted' => Sanitizer::BOOL,
            'double_opt_in_email_settings.compliance_settings.include_contact_info_ondata_export' => Sanitizer::BOOL,
            'double_opt_in_email_settings.compliance_settings.one_click_unsubscribe' => Sanitizer::BOOL,
            'double_opt_in_email_settings.compliance_settings.use_gravatar_photo_for_contact' => Sanitizer::BOOL,
        ] );

        try {
            // sanitize data
            $settings = Sanitizer::sanitize( $settings, $rules );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }

        $settings_as_array = json_decode( json_encode( $GLOBALS['gemcrm_settings'] ), true );
        $settings = wp_parse_args(  $settings, $settings_as_array ?? [] );
        
        // apply settings data filter before update
        $settings = apply_filters( 'gemcrm/settings/before_update/data', $settings );

        // fire action just before update
        do_action( 'gemcrm/settings/before_update', $settings, $request );
        // update settings
        update_option( GEMCRM_SETTINGS_NAME, json_encode( $settings ) );
        // update global settings with new data
		$GLOBALS['gemcrm_settings'] = json_decode( get_option( GEMCRM_SETTINGS_NAME, '{}' ) );
        // fire action  after update
        do_action( 'gemcrm/settings/after_update', $GLOBALS['gemcrm_settings'], $request );
        
        return new WP_REST_Response( array_merge( [
            'success' => true,
            'message' => __( 'Settings is saved.', 'gemcrm' )
        ], $this->output( $GLOBALS['gemcrm_settings'] ?? [] ) ) );
    }

    
    protected function output( $settings ) : array {
        global $wp_roles;
        $roles = $wp_roles->roles;
        $mapped_roles = [];
        foreach ($roles as $role_slug => $role_info) {
            $mapped_roles[$role_slug] = $role_info['name'];
        }

        return apply_filters( 
			'gemcrm/settings/output', 
            [
                'settings' => $settings,
                'roles' => $mapped_roles,
                'is_woocommerce_active' => class_exists( 'WooCommerce' ),
            ]
        );
    }
}