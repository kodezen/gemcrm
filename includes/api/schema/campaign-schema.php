<?php
namespace GemCrm\Api\Schema;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
trait CampaignSchema  {
    use CommonSchema;
    
    public function schema() : array {
        return apply_filters(
            'gemcrm/tag/index_schema',
            array_merge(
                $this->index_schema(),
                [
                    'search_col' => [
                        'required' => false,
                        'type' => 'string',
                        'description' => __( 'Search column.', 'gemcrm' ),
                        'enum' => [ 'created_at', 'updated_at', 'title', 'subject', 'pre_header', 'body', 'scheduled_at' ]
                    ],
                    'order_by' => [
                        'required' => false,
                        'type' => 'string',
                        'description' => __( 'Order by column.', 'gemcrm' ),
                        'enum' => [ 'created_at', 'updated_at', 'title', 'subject', 'pre_header', 'body', 'scheduled_at' ]
                    ],
                    'label_ids' => [
                        'required' => false,
                        'type' => 'array',
                        'description' => __( 'Label IDs', 'gemcrm' ),
                        'items_type' => 'integer',
                    ],
                ]
            )
        );
    }
    public function post_schema() : array {
        return apply_filters(
            'gemcrm/campaign/schema',
            [
                'status' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Status of the campaign, e.g., draft, pending', 'gemcrm' ),
                    'max_length' => 50,
                ],
                'type' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Type of the campaign', 'gemcrm' ),
                    'max_length' => 50,
                ],
                'title' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Title of the campaign', 'gemcrm' ),
                    'max_length' => 255,
                ],
                'subject' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Subject of the campaign email', 'gemcrm' ),
                    'max_length' => 255,
                ],
                'pre_header' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Pre-header text for the campaign email', 'gemcrm' ),
                    'max_length' => 255,
                ],
                'scheduled_at' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Scheduled date and time for sending the campaign', 'gemcrm' ),
                    'max_length' => 255,
                ],
                'body' => [
                    'required' => false,
                    'type' => 'html',
                    'description' => __( 'Body content of the campaign', 'gemcrm' ),
                    'max_length' => 3000,
                ],

                'include_tag_ids' => [
                    'required' => false,
                    'type' => 'array',
                    'description' => __( 'List of tag IDs to include in the campaign', 'gemcrm' ),
                    'items_type' => 'integer',
                ],
                'include_list_ids' => [
                    'required' => false,
                    'type' => 'array',
                    'description' => __( 'List of list IDs to include in the campaign', 'gemcrm' ),
                    'items_type' => 'integer',
                ],
                'exclude_tag_ids' => [
                    'required' => false,
                    'type' => 'array',
                    'description' => __( 'List of tag IDs to exclude from the campaign', 'gemcrm' ),
                    'items_type' => 'integer',
                ],
                'exclude_list_ids' => [
                    'required' => false,
                    'type' => 'array',
                    'description' => __( 'List of list IDs to exclude from the campaign', 'gemcrm' ),
                    'items_type' => 'integer',
                ],
                'label_ids' => [
                    'required' => false,
                    'type' => 'array',
                    'description' => __( 'Label IDs', 'gemcrm' ),
                    'items_type' => 'integer',
                ],
                'meta' => [
                    'required' => false,
                    'type' => 'object',
                    'description' => __( 'Additional meta data for the campaign', 'gemcrm' ),
                    'properties' => [
                        'enable_ab_testing' => [
                            'required' => false,
                            'type' => 'boolean',
                            'description' => __( 'Enable A/B testing for the campaign', 'gemcrm' ),
                        ],
                        'ab_testing' => [
                            'required' => false,
                            'type' => 'object',
                            'description' => __( 'A/B testing configurations', 'gemcrm' ),
                            'items_properties' => [
                                'subject' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'Subject for A/B test', 'gemcrm' ),
                                    'max_length' => 255,
                                ],
                                'priority' => [
                                    'required' => false,
                                    'type' => 'integer',
                                    'description' => __( 'Priority level for A/B test', 'gemcrm' ),
                                ],
                            ]
                        ],
                        'set_custom_from_and_replyto' => [
                            'required' => false,
                            'type' => 'boolean',
                            'description' => __( 'Set custom "From" and "Reply-To" addresses', 'gemcrm' ),
                        ],
                        'custom_from' => [
                            'required' => false,
                            'type' => 'object',
                            'description' => __( 'Custom "From" address information', 'gemcrm' ),
                            'properties' => [
                                'name' => [
                                    'required' => false,
                                    // 'type' => 'string',
                                    'description' => __( 'Custom "From" name', 'gemcrm' ),
                                    'max_length' => 255,
                                ],
                                'email' => [
                                    'required' => false,
                                    // 'type' => 'string',
                                    'description' => __( 'Custom "From" email address', 'gemcrm' ),
                                    'max_length' => 255,
                                ]
                            ]
                        ],
                        'custom_replyto' => [
                            'required' => false,
                            'type' => 'object',
                            'description' => __( 'Custom "Reply-To" address information', 'gemcrm' ),
                            'properties' => [
                                'name' => [
                                    'required' => false,
                                    // 'type' => 'string',
                                    'description' => __( 'Custom "Reply-To" name', 'gemcrm' ),
                                    'max_length' => 255,
                                ],
                                'email' => [
                                    'required' => false,
                                    // 'type' => 'string',
                                    'description' => __( 'Custom "Reply-To" email address', 'gemcrm' ),
                                    'max_length' => 255,
                                ]
                            ]
                        ],

                        'enable_utm_params' => [
                            'required' => false,
                            'type' => 'boolean',
                            'description' => __( 'Enable UTM parameters for the campaign', 'gemcrm' ),
                        ],
                        'utm_params' => [
                            'required' => false,
                            'type' => 'object',
                            'description' => __( 'UTM parameters for tracking campaign performance', 'gemcrm' ),
                            'properties' => [
                                'source' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'UTM Source', 'gemcrm' ),
                                    'max_length' => 255,
                                ],
                                'medium' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'UTM Medium', 'gemcrm' ),
                                    'max_length' => 255,
                                ],
                                'name' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'UTM Name', 'gemcrm' ),
                                    'max_length' => 255,
                                ],
                                'term' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'UTM Term', 'gemcrm' ),
                                    'max_length' => 255,
                                ],
                                'content' => [
                                    'required' => false,
                                    'type' => 'string',
                                    'description' => __( 'UTM Content', 'gemcrm' ),
                                    'max_length' => 255,
                                ]
                            ]
                        ],
                    ]
                ],
            ]
        );
    }

}