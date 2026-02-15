<?php
namespace GemCrm\Api\Schema;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
trait CommonSchema {
    public function index_schema() : array {
        return [
            'page' => [
                'required' => false,
                'type' => 'integer',
                'description' => __( 'Current page', 'gemcrm' ),
            ],
            'per_page' => [
                'required' => false,
                'type' => 'integer',
                'description' => __( 'Records per page', 'gemcrm' ),
            ],
            'search' => [
                'required' => false,
                'type' => 'string',
                'description' => __( 'Search query string.', 'gemcrm' ),
            ],
            'status' => [
                'required' => false,
                'type' => 'string',
                'description' => __( 'Record status.', 'gemcrm' ),
            ],
            'order' => [
                'description' => __( 'Sort order (ascending or descending).', 'gemcrm' ),
                'type'        => 'string',
                'enum'        => [ 'asc', 'desc' ],
                'default'     => 'desc',
                'required'    => false,
            ],
            'order_by' => [
                'required' => false,
                'type' => 'string',
                'description' => __( 'Order by.', 'gemcrm' ),
            ],
            'export' => [
                'required' => false,
                'type' => 'boolean',
                'description' => __( 'Export data', 'gemcrm' ),
            ],
            'cols' => [
                'required' => false,
                'type' => 'string',
                'description' => __( 'Select cols that need to export.', 'gemcrm' ),
            ],
        ];
    }
    
}