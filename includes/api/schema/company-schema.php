<?php
namespace GemCrm\Api\Schema;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
trait CompanySchema  {
    use CommonSchema;
    
    public function schema() : array {
        return apply_filters(
            'gemcrm/company/index_schema',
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
            'gemcrm/company/post_schema',
            [
                'status' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Status of the company, e.g., draft, published', 'gemcrm' ),
                ],
                'name' => [
                    'required' => true,
                    'type' => 'string',
                    'description' => __( 'Name of the company', 'gemcrm' ),
                ],
                'email' => [
                    'required' => true,
                    'type' => 'string',
                    'description' => __( 'Email address of the company owner or contact', 'gemcrm' ),
                ],
                'phone' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Phone number of the company', 'gemcrm' ),
                ],
                'logo_id' => [
                    'required' => false,
                    'type' => 'integer',
                    'description' => __( 'ID of the logo image', 'gemcrm' ),
                ],
                'website' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Company website URL', 'gemcrm' ),
                ],
                'owner' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Name of the company owner', 'gemcrm' ),
                ],
                'type' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Type of business, e.g., startup, enterprise', 'gemcrm' ),
                ],
                'industry' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Industry category of the company', 'gemcrm' ),
                ],
                'add_addr_info' => [
                    'required' => false,
                    'type' => 'boolean',
                    'description' => __( 'Whether additional address info is provided', 'gemcrm' ),
                ],
                'add_custom_data' => [
                    'required' => false,
                    'type' => 'boolean',
                    'description' => __( 'Whether custom data is added to the company profile', 'gemcrm' ),
                ],
            ]
        );
    }
}