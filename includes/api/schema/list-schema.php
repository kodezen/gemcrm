<?php
namespace GemCrm\Api\Schema;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
trait ListSchema  {
    use CommonSchema;
    
    public function schema() : array {
        return apply_filters(
            'gemcrm/list/index_schema',
            array_merge(
                $this->index_schema(),
                [
                    'search_col' => [
                        'required' => false,
                        'type' => 'string',
                        'description' => __( 'Search column.', 'gemcrm' ),
                        'enum' => [ 'created_at', 'updated_at', 'name', 'email', 'website', 'owner', 'phone' ]
                    ],
                    'order_by' => [
                        'required' => false,
                        'type' => 'string',
                        'description' => __( 'Order by column.', 'gemcrm' ),
                        'enum' => [ 'created_at', 'updated_at', 'name', 'email', 'website', 'owner', 'phone' ]
                    ],
                ]
            )
        );
    }
    
    public function post_schema() : array {
        return apply_filters(
            'gemcrm/list/post_schema',
            [
                'status' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Status of the list, e.g., draft, published', 'gemcrm' ),
                ],
                'title' => [
                    'required' => true,
                    'type' => 'string',
                    'description' => __( 'Title of the list', 'gemcrm' ),
                ],
                'slug' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'URL-friendly slug for the list', 'gemcrm' ),
                ],
                'internal_subtitle' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Internal subtitle or tagline for the list', 'gemcrm' ),
                ],
                'use_gdo_setting' => [
                    'required' => false,
                    'type' => 'boolean',
                    'description' => __( 'Whether to use global DO settings', 'gemcrm' ),
                ],
                'meta' => [
                    'required' => false,
                    'type' => 'object',
                    'description' => __( 'Meta data for the list', 'gemcrm' ),
                    'properties' => [
                        'email' => [
                            'required' => false,
                            'type' => 'object',
                            'description' => __( 'Email-related meta data for the list', 'gemcrm' ),
                            'properties' => [
                                'subject' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'Subject of the list-related email', 'gemcrm' ),
                                ],
                                'pre_header' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'Pre-header for the list email', 'gemcrm' ),
                                ],
                                'body' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'Body content of the list-related email', 'gemcrm' ),
                                ],
                                'template' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'Email template identifier for the list', 'gemcrm' ),
                                ],
                                'after_confirmation' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'Message after email confirmation for the list', 'gemcrm' ),
                                ],
                                'conf_redirect_url' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'Redirect URL after email confirmation for the list', 'gemcrm' ),
                                ],
                                'conf_msg_body' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'Confirmation message body for the list', 'gemcrm' ),
                                ],
                            ]
                        ]
                    ]
                ]
            ]
        );
    }

}