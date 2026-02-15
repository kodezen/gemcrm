<?php
namespace GemCrm\Api\Schema;

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

trait SettingSchema {
    /**
     * Get schema for GemCRM settings.
     *
     * @return array
     */
    public function schema() : array {
        return apply_filters( 'gemcrm/settings/schema', [
            'general' => [
                'type' => 'object',
                'description' => __( 'General settings related to WordPress integration.', 'gemcrm' ),
                'properties' => [
                    'wp_user_sync' => [
                        'type'        => 'boolean',
                        'description' => __( 'Sync WordPress users with the CRM system.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'wp_user_sync_lists' => [
                        'type'        => 'array',
                        'items'       => [
                            'type'        => 'integer',
                            'description' => __( 'Lists to which the user should be added after subscription.', 'gemcrm' ),
                        ],
                        'description' => __( 'Lists to which the user should be added after subscription.', 'gemcrm' ),
                        'required'    => false,
                    ],
                    'wp_user_sync_tags' => [
                        'type'        => 'array',
                        'items'       => [
                            'type'        => 'integer',
                            'description' => __( 'tags to which the user should be added after subscription.', 'gemcrm' ),
                        ],
                        'description' => __( 'tags to which the user should be added after subscription.', 'gemcrm' ),
                        'required'    => false,
                    ],
                    'wp_user_sync_status' => [
                        'type'        => 'string',
                        'description' => __( 'The status for the subscriber contact.', 'gemcrm' ),
                        'required'    => false,
                    ],

                    'woo_customer_sync' => [
                        'type'        => 'boolean',
                        'description' => __( 'Sync WordPress users with the CRM system.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'woo_customer_lists' => [
                        'type'        => 'array',
                        'items'       => [
                            'type'        => 'integer',
                            'description' => __( 'Lists to which the user should be added after subscription.', 'gemcrm' ),
                        ],
                        'description' => __( 'Lists to which the user should be added after subscription.', 'gemcrm' ),
                        'required'    => false,
                    ],
                    'woo_customer_tags' => [
                        'type'        => 'array',
                        'items'       => [
                            'type'        => 'integer',
                            'description' => __( 'tags to which the user should be added after subscription.', 'gemcrm' ),
                        ],
                        'description' => __( 'tags to which the user should be added after subscription.', 'gemcrm' ),
                        'required'    => false,
                    ],
                    'woo_customer_status' => [
                        'type'        => 'string',
                        'description' => __( 'The status for the subscriber contact.', 'gemcrm' ),
                        'required'    => false,
                    ],

                    'del_users_on_del_from_wp' => [
                        'type'        => 'boolean',
                        'description' => __( 'Delete CRM users when they are deleted from WordPress.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'add_comment_author_in_contact' => [
                        'type'        => 'boolean',
                        'description' => __( 'ad comment author in contact', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'add_comment_author_in_contact_settings' => [
                        'type' => 'object',
                        'properties' => [
                            'checkbox_label' => [
                                'type'        => 'string',
                                'description' => __( 'The label for the subscription checkbox (e.g., "Subscribe to newsletter").', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'autocheck_subscription' => [
                                'type'        => 'boolean',
                                'description' => __( 'Whether to auto-check the subscription checkbox.', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'do_not_show_checkbox_if_already_subscribed' => [
                                'type'        => 'boolean',
                                'description' => __( 'Whether to hide the checkbox if the user is already subscribed.', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'email_confirmation' => [
                                'type'        => 'boolean',
                                'description' => __( 'Whether to send an email confirmation after subscription.', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'lists' => [
                                'type'        => 'array',
                                'items'       => [
                                    'type'        => 'integer',
                                    'description' => __( 'Lists to which the user should be added after subscription.', 'gemcrm' ),
                                ],
                                'description' => __( 'Lists to which the user should be added after subscription.', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'tags' => [
                                'type'        => 'array',
                                'items'       => [
                                    'type'        => 'integer',
                                    'description' => __( 'Tags to be applied to the user after subscription.', 'gemcrm' ),
                                ],
                                'description' => __( 'Tags to be applied to the user after subscription.', 'gemcrm' ),
                                'required'    => true,
                            ],
                        ],
                        'description' => __( 'Settings related to adding comment authors as contacts.', 'gemcrm' ),
                        'required'    => true,
                    ],
                ],
            ],
            'business' => [
                'type' => 'object',
                'description' => __( 'Business-related settings.', 'gemcrm' ),
                'properties'  => [
                    'name' => [
                        'type'        => 'string',
                        'description' => __( 'The name of the business.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'address' => [
                        'type'        => 'string',
                        'description' => __( 'The business address.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'admin_email' => [
                        'type'        => 'string',
                        'description' => __( 'Admin email address.', 'gemcrm' ),
                        'required'    => true,
                    ],
                ],
            ],
            'email' => [
                'type' => 'object',
                'description' => __( 'Email-related settings.', 'gemcrm' ),
                'properties'  => [
                    'from' => [
                        'type' => 'object',
                        'properties' => [
                            'name'  => [
                                // 'type'        => 'string',
                                'description' => __( 'Name of the sender for the "From" field.', 'gemcrm' ),
                                'required'    => false,
                                // 'nullable'    => true, 
                            ],
                            'email' => [
                                // 'type'        => 'string',
                                'description' => __( 'Email address to be used as the "From" address.', 'gemcrm' ),
                                'required'    => false,
                                // 'nullable'    => true, 
                            ],
                        ],
                        'description' => __( 'Sender details for emails.', 'gemcrm' ),
                        'required'    => false,
                    ],
                    'reply' => [
                        'type' => 'object',
                        'properties' => [
                            'name'  => [
                                // 'type'        => 'string',
                                'description' => __( 'Name of the person to reply to.', 'gemcrm' ),
                                'required'    => false,
                                // 'nullable'    => true, 
                            ],
                            'email' => [
                                // 'type'        => 'string',
                                'description' => __( 'Email address to reply to.', 'gemcrm' ),
                                'required'    => false,
                                // 'nullable'    => true, 
                            ],
                        ],
                        'description' => __( 'Reply-to details for emails.', 'gemcrm' ),
                        'required'    => false,
                    ],
                    'max_email_limit_per_sec' => [
                        'type'        => 'integer',
                        'description' => __( 'Max number of emails to send per second.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'max_retry' => [
                        'type'        => 'integer',
                        'description' => __( 'Max retry emails.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'footer' => [
                        'type'        => 'string',
                        'description' => __( 'HTML content for the email footer.', 'gemcrm' ),
                        'required'    => true,
                    ],
                ],
            ],
            'additional_fields' => [
                'type' => 'object',
                'description' => __( 'Settings for additional fields in forms.', 'gemcrm' ),
                'properties'  => [
                    'status' => [
                        'type'        => 'boolean',
                        'description' => __( 'Whether additional fields are enabled.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'fields' => [
                        'type'        => 'array',
                        'items'       => [
                            'properties' => [
                                'name'  => [
                                    'type'        => 'string',
                                    'description' => __( 'Field name.', 'gemcrm' ),
                                    'required'    => true,
                                ],
                                'label' => [
                                    'type'        => 'string',
                                    'description' => __( 'Field label (e.g., "First Name").', 'gemcrm' ),
                                    'required'    => true,
                                ],
                                'type'   => [
                                    'type'        => 'string',
                                    'enum'        => [ 'text', 'email', 'password', 'date', 'select', 'textarea' ],
                                    'description' => __( 'Type of the field.', 'gemcrm' ),
                                    'required'    => true,
                                ],
                                'options' => [
                                    'type'        => 'array',
                                    'items'       => [
                                        'type'        => 'string',
                                        'description' => __( 'Options for the select field (only used if type === "select").', 'gemcrm' ),
                                    ],
                                    'description' => __( 'Options for select fields.', 'gemcrm' ),
                                    'required'    => false,
                                ],
                                'default' => [
                                    'type'        => 'string',
                                    'description' => __( 'Default value for the field.', 'gemcrm' ),
                                    'required'    => true,
                                ],
                            ],
                        ],
                    ],
                ],
            ],
            'double_opt_in_email_settings' => [
                'type' => 'object',
                'description' => __( 'Settings related to double opt-in email verification.', 'gemcrm' ),
                'properties'  => [
                    'subject' => [
                        'type'        => 'string',
                        'description' => __( 'Subject line of the double opt-in email.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'pre_header' => [
                        'type'        => 'string',
                        'description' => __( 'Pre-header text in the double opt-in email.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'body' => [
                        'type'        => 'string',
                        'description' => __( 'Body content of the double opt-in email.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'template' => [
                        'type'        => 'string',
                        'description' => __( 'Email template for the double opt-in email.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'after_confirmation' => [
                        'type' => 'object',
                        'properties' => [
                            'type'           => [
                                'type'        => 'string',
                                'enum'        => ['show_message', 'redirect'],
                                'description' => __( 'Action to perform after confirmation ("show_message" or "redirect").', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'message_content' => [
                                'type'        => 'string',
                                'description' => __( 'Content of the confirmation message or redirect URL.', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'conf_redirect_url' => [
                                'type'        => 'string',
                                'description' => __( 'redirect URL.', 'gemcrm' ),
                                'required'    => false,
                            ],
                        ],
                        'description' => __( 'Settings after confirmation.', 'gemcrm' ),
                        'required'    => true,
                    ],
                    'compliance_settings' => [
                        'type' => 'object',
                        'properties' => [
                            'annonymous_ip_for_associate_contact' => [
                                'type'        => 'boolean',
                                'description' => __( 'Use anonymous IP address for associated contacts.', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'delete_conn_contacts_if_user_deleted' => [
                                'type'        => 'boolean',
                                'description' => __( 'Delete connected contacts if the user is deleted.', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'include_contact_info_ondata_export' => [
                                'type'        => 'boolean',
                                'description' => __( 'Include contact info when exporting data.', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'one_click_unsubscribe' => [
                                'type'        => 'boolean',
                                'description' => __( 'Enable one-click unsubscribe functionality.', 'gemcrm' ),
                                'required'    => true,
                            ],
                            'use_gravatar_photo_for_contact' => [
                                'type'        => 'boolean',
                                'description' => __( 'Use Gravatar photo for the contact.', 'gemcrm' ),
                                'required'    => true,
                            ],
                        ],
                        'description' => __( 'Compliance settings related to GDPR and privacy.', 'gemcrm' ),
                        'required'    => true,
                    ],
                ],
            ],
        ]);
    }

    /**
     * Sanitize role input.
     *
     * @param array  $value   Input value.
     * @param object $request Request object.
     * @param string $param   Parameter name.
     * 
     * @return array
     */
    public function sanitize_roles( $value, $request, $param ) {
        if ( ! is_array( $value ) ) {
            return [];
        }
        global $wp_roles;
        $valid_roles = array_keys( $wp_roles->roles ?? [] );
        return array_values(
            array_filter(
                array_map( 'sanitize_text_field', $value ),
                fn ( $role ) => in_array( $role, $valid_roles, true )
            )
        );
    }

    /**
     * Sanitize file path input.
     *
     * @param string $value Input value.
     * 
     * @return string
     */
    public function sanitize_path( $value ) {
        $value = wp_parse_url( $value, PHP_URL_PATH );
        $value = sanitize_text_field( $value );
        return '/' . ltrim( $value, '/' );
    }
}
