<?php
namespace GemCrm\Database\Models;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use GemCrm\Classes\Sanitizer;
use GemCrm\Database\Utils\QueryBuilder;
use GemCrm\Database\Utils\Model;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Helper;
/**
 * Class Tag
 *
 * Handles list operations: CRUD, queries, permissions, media, etc.
 */
class Tag extends LabelBase {
	protected static string $type = 'tag';
	
	public static function schema() : array {
		return [
			'id'           => Sanitizer::INT,
			'user_id'           => Sanitizer::INT,
			'status'                    => [ Sanitizer::STRING, 50 ],
			'title'                     => [ Sanitizer::STRING, 255 ],
			'slug'                      => [ Sanitizer::STRING, 255 ],
			'created_at'  => [ Sanitizer::STRING, 255 ],
			'updated_at'  => [ Sanitizer::STRING, 255 ],
			'creator.name'  => [ Sanitizer::STRING, 255 ],
			'creator.email'  => [ Sanitizer::STRING, 255 ],
		];
	}

	/**
	 * Return default label data with fallback meta values.
	 *
	 * @param array $data
	 * @param int|null $category_id
	 * @return array
	 */
    public static function default_data( array $data, ?array $old = null ) : array {
        if ( ! empty( $old ) )
			unset(
				$old['creator']
			);
			
        return apply_filters( 
			"gemcrm/" . static::$type . "/default_data", 
			wp_parse_args( $data, ! empty( $old ) ? $old : [
				'status'                    => 'published',
				'title'                     => '',
				'slug'                      => '',
			] )
		);
    }
}