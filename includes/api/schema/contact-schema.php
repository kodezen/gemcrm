<?php
namespace GemCrm\Api\Schema;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
trait ContactSchema  {
    use CommonSchema;
    
    public function schema() : array {
        return apply_filters(
            'gemcrm/contact/index_schema',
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
                    'label_ids' => [
                        'required' => false,
                        'type' => 'array',
                        'description' => __( 'Label IDs', 'gemcrm' ),
                        'items_type' => 'integer',
                    ],
                    'company_ids' => [
                        'required' => false,
                        'type' => 'array',
                        'description' => __( 'Contact IDs', 'gemcrm' ),
                        'items_type' => 'integer',
                    ],
                ]
            )
        );
    }

    public function post_schema() : array {
        return apply_filters(
            'gemcrm/contact/post_schema',
            [
                'status' => [
                    'required'   => false,
                    'type'       => 'string',
                    'description'=> __( 'Status of the contact, e.g., draft, published', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return sanitize_text_field( $value );
                    },
                ],
                'type' => [
                    'required'   => false,
                    'type'       => 'string',
                    'description'=> __( 'type of the contact, e.g., lead, customer', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return sanitize_text_field( $value );
                    },
                ],
                'first_name' => [
                    'required'   => false,
                    'type'       => 'string',
                    'description'=> __( 'First name of the user', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return sanitize_text_field( $value );
                    },
                ],
                'last_name' => [
                    'required'   => false,
                    'type'       => 'string',
                    'description'=> __( 'Last name of the user', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return sanitize_text_field( $value );
                    },
                ],
                'phone' => [
                    'required'   => false,
                    'type'       => 'string',
                    'description'=> __( 'Phone number of the user', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return sanitize_text_field( $value );
                    },
                ],
                'photo_id' => [
                    'required'   => false,
                    'type'       => 'integer',
                    'description'=> __( 'Contact photo id', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return absint( $value );
                    },
                ],
                'email' => [
                    'required'   => false,
                    'type'       => 'string',
                    'description'=> __( 'Email address of the user', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return sanitize_email( $value );
                    },
                ],
                'company_ids' => [
                    'required'   => false,
                    'type'       => 'array',
                    'description'=> __( 'Array of company IDs', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return array_map( 'absint', (array) $value );
                    },
                ],
                'tag_ids' => [
                    'required'   => false,
                    'type'       => 'array',
                    'description'=> __( 'Array of tag IDs', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return array_map( 'absint', (array) $value );
                    },
                ],
                'list_ids' => [
                    'required'   => false,
                    'type'       => 'array',
                    'description'=> __( 'Array of list IDs', 'gemcrm' ),
                    'sanitize_callback' => function( $value ) {
                        return array_map( 'absint', (array) $value );
                    },
                ],
                'meta' => [
                    'required'   => false,
                    'type'       => 'object',
                    'description'=> __( 'Meta information for the user', 'gemcrm' ),
                    'properties' => [
                        'add_addr_info' => [
                            'required' => false,
                            'type'     => 'boolean',
                            'description'=> __( 'Whether the user has additional address info', 'gemcrm' ),
                            'sanitize_callback' => function( $value ) {
                                return filter_var( $value, FILTER_VALIDATE_BOOLEAN );
                            },
                        ],
                        'addr_line_1' => [
                            'required' => false,
                            'type'     => 'string',
                            'description'=> __( 'Address line 1', 'gemcrm' ),
                            'sanitize_callback' => function( $value ) {
                                return sanitize_text_field( $value );
                            },
                        ],
                        'addr_line_2' => [
                            'required' => false,
                            'type'     => 'string',
                            'description'=> __( 'Address line 2', 'gemcrm' ),
                            'sanitize_callback' => function( $value ) {
                                return sanitize_text_field( $value );
                            },
                        ],
                        'city' => [
                            'required' => false,
                            'type'     => 'string',
                            'description'=> __( 'City', 'gemcrm' ),
                            'sanitize_callback' => function( $value ) {
                                return sanitize_text_field( $value );
                            },
                        ],
                        'state' => [
                            'required' => false,
                            'type'     => 'string',
                            'description'=> __( 'State or province', 'gemcrm' ),
                            'sanitize_callback' => function( $value ) {
                                return sanitize_text_field( $value );
                            },
                        ],
                        'zip' => [
                            'required' => false,
                            'type'     => 'string',
                            'description'=> __( 'ZIP or postal code', 'gemcrm' ),
                            'sanitize_callback' => function( $value ) {
                                return sanitize_text_field( $value );
                            },
                        ],
                        'country' => [
                            'required' => false,
                            'type'     => 'string',
                            'description'=> __( 'Country name', 'gemcrm' ),
                            'sanitize_callback' => function( $value ) {
                                return sanitize_text_field( $value );
                            },
                        ],
                    ],
                ],
            ]
        );
    }
}