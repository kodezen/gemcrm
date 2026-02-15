<?php
namespace GemCrm\Api\Schema;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
trait LabelSchema  {
    use CommonSchema;
    
    public function schema() : array {
        return apply_filters(
            'gemcrm/label/index_schema',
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
            'gemcrm/label/post_schema',
            [
                'status' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'Status of the label, e.g., draft, published', 'gemcrm' ),
                ],
                'title' => [
                    'required' => true,
                    'type' => 'string',
                    'description' => __( 'Title of the label', 'gemcrm' ),
                ],
                'slug' => [
                    'required' => false,
                    'type' => 'string',
                    'description' => __( 'URL-friendly slug for the label', 'gemcrm' ),
                ],
            ]
        );
    }

}