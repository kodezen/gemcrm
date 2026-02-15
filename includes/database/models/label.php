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
 * Class List
 *
 * Handles list operations: CRUD, queries, permissions, media, etc.
 */
class Label extends LabelBase {
	protected static string $type = 'label';
	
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

	public static function attach_label( int $campaign_id, int $id ) : void {
		if( ! static::exists( $id ) )
			throw new GemCrmException( esc_html__( 'Label is not exists', 'gemcrm' ), 400 );

		$already_exists = QueryBuilder::ins()
			->from( 'gemcrm_label_campaign_relations' )
			->where( 'campaign_id', '=', $campaign_id )
			->where( 'label_id', '=', $id )
			->count() > 0;

		if( $already_exists )
			throw new GemCrmException( esc_html__( 'Label already exists.', 'gemcrm' ), 400 );

		QueryBuilder::ins()->create( 'gemcrm_label_campaign_relations', [
			'campaign_id' => $campaign_id,
			'label_id'    => $id,
		] );
	}

	public static function detach_label( int $campaign_id, int $id ) : void {
		$qb = QueryBuilder::ins()
			->from( 'gemcrm_label_campaign_relations' )
			->where( 'campaign_id', '=', $campaign_id )
			->where( 'label_id', '=', $id );

		if( 0 === $qb->count() )
			throw new GemCrmException( esc_html__( 'Label is not attached yet.', 'gemcrm' ), 400 );

		$qb->delete();
	}
	
	public static function attach_to_campaign( int $campaign_id, string $action, array $ids ) : void {}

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