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
 * Class Label
 *
 * Handles Label operations: CRUD, queries, permissions, media, etc.
 */
abstract class LabelBase extends Model {
	protected string $table = 'gemcrm_labels';
	protected ?string $alias = 'lb';
	protected static string $type;
	/**
	 * Get the QueryBuilder instance, initializing it if necessary.
	 */
	public function qb() : ?QueryBuilder {
		return parent::qb()->where( 'lb.type', '=', static::$type );
	}

	/**
	 * Create a new record & return the ID or null on failure
	 */
	public function insert( array $data ) {
		$data['type'] = static::$type;
		return parent::insert( $data );
	}

	/**
	 * Check if a Label exists by ID.
	 *
	 * @param int $id
	 * @return bool
	 */
	public static function exists( int $id ) : bool {
		return $qb = static::ins()->qb()->where( 'lb.id', '=', $id )->count() > 0;
	}
		
	public static function attach( int $contact_id, array $ids ) : void {
		QueryBuilder::ins()->from( 'gemcrm_contact_relations' )
			->where( 'type', '=', static::$type )
			->where( 'contact_id', '=', $contact_id )
			->delete();

		if( empty( $ids ) )
			return;

		$validated_ids = static::ins()
			->qb()
			->where_in( 'lb.id', array_map( 'intval', $ids ) )
			->values( 'lb.id' );

		foreach( $validated_ids as $target_id ) {
			QueryBuilder::ins()->create( 'gemcrm_contact_relations', [
				'type' => static::$type,
				'contact_id' => $contact_id,
				'target_id' => $target_id,
			] );
		}
	}

	/**
	 * Limited for campaign
	 */
	public static function attach_to_campaign( int $campaign_id, string $action, array $ids ) : void {
		QueryBuilder::ins()->from( 'gemcrm_campaign_contact_terms' )
			->where( 'type', '=', static::$type )
			->where( 'campaign_id', '=', $campaign_id )
			->where( 'action', '=', $action )
			->delete();

		if ( 0 === count( $ids ) )
			return;

		$validated_ids = static::ins()
			->qb()
			->where_in( 'lb.id', array_map( 'intval', $ids ) )
			->values( 'lb.id' );

		foreach( $validated_ids as $term_id ) {
			QueryBuilder::ins()->create( 'gemcrm_campaign_contact_terms', [
				'type' => static::$type,
				'campaign_id' => $campaign_id,
				'term_id' => $term_id,
				'action' => $action,
			] );
		}
	}
	/**
	 * Format and sanitize Label data.
	 *
	 * @param array $Label
	 * @return array
	 */
	public static function schema() : array {
		return [
			'id'           => Sanitizer::INT,
			'user_id'           => Sanitizer::INT,
			'status'                    => [ Sanitizer::STRING, 50 ],
			'title'                     => [ Sanitizer::STRING, 255 ],
			'slug'                      => [ Sanitizer::STRING, 255 ],
			'internal_subtitle'         => [ Sanitizer::STRING, 255 ],
			'use_gdo_setting'           => Sanitizer::BOOL,
			'meta.email.subject'        => [ Sanitizer::STRING, 255 ],
			'meta.email.pre_header'     => [ Sanitizer::STRING, 255 ],
			'meta.email.body'           => [ Sanitizer::HTML, 5000 ],
			'meta.email.template'       => [ Sanitizer::STRING, 100 ],
			'meta.email.after_confirmation' => [ Sanitizer::STRING, 255 ],
			'meta.email.conf_redirect_url' => [ Sanitizer::STRING, 255 ],
			'meta.email.conf_msg_body'  => [ Sanitizer::STRING, 255 ],
			'created_at'  => [ Sanitizer::STRING, 255 ],
			'updated_at'  => [ Sanitizer::STRING, 255 ],
			'creator.name'  => [ Sanitizer::STRING, 255 ],
			'creator.email'  => [ Sanitizer::STRING, 255 ],
		];
	}

	public static function wrapper( array $label ) : array {
		$label['meta']        = json_decode( $label['meta'] ?? '{}', true );
		$label['creator']     = json_decode( $label['creator'] ?? '', true );
		return apply_filters( 
			"gemcrm/" . static::$type . "/wrapper/single", 
			Sanitizer::sanitize( $label, static::schema() )
		);
	}

    public static function export_wrapper( array $contact ) : array {
		$contact['meta']  = json_decode( $contact['meta'] ?? '{}', true );
		return $contact;
	}

	/**
	 * Apply wrapper to a label of labels.
	 *
	 * @param array $labels
	 * @return array
	 */
	public static function collection_wrapper( ?array $labels ) : array {
		// wp_send_json($labels);
		$data = [];
		foreach ( $labels as $label ) {
			$data[] = static::wrapper( $label );
		}
		return apply_filters( "gemcrm/" . static::$type . "/wrapper/collection", $data );
	}

	/**
	 * Join user-related info to label query.
	 *
	 * @param QueryBuilder $qb
	 * @param int|null $user_id
	 * @return void
	 */
	public static function add_user_info_query( QueryBuilder $qb, ?int $user_id ) : void {
		$selects = [ 
			'lb.*',
			'creator' => fn( QueryBuilder $q ) : QueryBuilder => $q->select( [
					'JSON_OBJECT("name", u.display_name, "email", u.user_email)'
				])
				 ->from(
				 'users', 'u' 
				 )
				 ->where_column( 'lb.user_id', '=', 'u.ID' )
		];

		$qb->select( $selects );
	}

	/**
	 * Get label by ID.
	 *
	 * @param int $label_id
	 * @param string|null $status
	 * @param callable|null $cb
	 * @param int|null $user_id
	 * @return array|null
	 *
	 * @throws GemCrmException
	 */
	public static function by_id( int $label_id, ?string $status = null, ?int $user_id = null ) : ?array {
		$qb = static::ins()->qb();

		static::add_user_info_query( $qb, $user_id );

		$qb->where( 'lb.id', '=', $label_id );

		if ( ! is_null( $status ) ) {
			$qb->where( 'lb.status', '=', $status );
		}

		if ( empty( $data = $qb->first() ) ) {
			throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
		}
		return static::wrapper( $data );
	}


	/**
	 * Label index query with filters, ordering, pagination.
	 *
	 * @param array $params
	 * @param int|null $logged_user_id
	 * @return array
	 *
	 * @throws GemCrmException
	 */
    public static function index( array $params, ?int $logged_user_id ) : array {
		global $gemcrm_settings;
		$qb = static::ins()->qb();
	
		static::add_user_info_query( $qb, $logged_user_id );

		$rules = apply_filters( "gemcrm/" . static::$type . "/index/sanitization_rules", [
			'page'         => Sanitizer::INT,
			'per_page'     => Sanitizer::INT,
			'search'       => Sanitizer::STRING,
			'status'       => Sanitizer::STRING,
			'search_col'   => Sanitizer::STRING,
			'order'        => Sanitizer::STRING,
			'order_by'     => Sanitizer::STRING,
			'export'       => Sanitizer::BOOL,
			'cols'         => Sanitizer::STRING,
		] );

		$params = Sanitizer::sanitize( $params, $rules );
		$params = apply_filters( "gemcrm/" . static::$type . "/index/query", $params );
	
		$page =  $params['page'] ?? 0;
		$per_page =  $params['per_page'] ?? 15;
		$search =  $params['search'] ?? '';
		$status =  $params['status'] ?? '';
		$order =  $params['order'] ?? 'desc';
		$order_by =  $params['order_by'] ?? 'created_at';
		$search_col = $params['search_col'] ?? 'title';
		$export = $params['export'] ?? false;
		$cols = $params['cols'] ?? false;
	
		if ( $per_page > 100 ) {
			throw new GemCrmException( esc_html__( 'The maximum value of per_page is 100.', 'gemcrm' ) );
		}
		if ( ! in_array( $search_col, [ 'title', 'slug', 'internal_subtitle' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid search column.', 'gemcrm' ) );
		}
		if ( $status && ! in_array( $status, [ 'published', 'draft' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid label status.', 'gemcrm' ) );
		}
		if ( ! in_array( strtoupper( $order ), [ 'ASC', 'DESC' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order direction.', 'gemcrm' ) );
		}
		if ( ! in_array( $order_by, [ 'created_at', 'updated_at',  'title', 'slug', 'internal_subtitle' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order column.', 'gemcrm' ) );
		}
	
		// Optional: Status
		if ( $status ) {
			$qb->where( 'lb.status', '=', $status );
		}
	
		// Optional: Search
		if ( $search ) {
			$qb->where( 'lb.' . $search_col, 'LIKE', "%{$search}%" );
		}

		$qb->order_by( $order_by, strtoupper( $order ) );
        $qb->group_by( [ 'lb.id' ] );
		
		if ( $export ) {
			$export = static::ins()->export();
			$export->qb = $qb;
			$export->select( [ 'lb.*' ] );
			$allowed_cols = [ 
				'id','user_id','status','type','title','slug'
			];

			if( $cols ) {
				$cols = explode( ',', $cols );
				if( ! empty( $cols )  && ! empty( array_diff( $cols, $allowed_cols ) ) )
					throw new GemCrmException( esc_html__( 'Invalid export column.', 'gemcrm' ) );
			} 
			$export->cols( $cols ?: $allowed_cols );
			$export->as_csv();
		}
		// wp_send_json($qb->dump());
		// Pagination
		$data = $qb->paginate( $page, $per_page, 'lb.id', true );
	
		// Wrapping results
		$data['records'] = static::collection_wrapper( $data['records'] ?? [] );
	
		return $data;
	}

	/**
	 * Create a new label record.
	 *
	 * @param array $data
	 * @param int|null $actor_user_id
	 * @return int|null
	 *
	 * @throws GemCrmException
	 */
	protected static function prepare( ?int $label_id, array $data, ?int $actor_user_id = null ) : ?array {
		$data = Sanitizer::sanitize( $data, [
			'status'                    => [ Sanitizer::STRING, 50 ],
			'title'                     => [ Sanitizer::STRING, 255 ],
			'slug'                      => [ Sanitizer::STRING, 255 ],
			'internal_subtitle'         => [ Sanitizer::STRING, 255 ],
			'use_gdo_setting'           => Sanitizer::BOOL,
			'meta.email.subject'        => [ Sanitizer::STRING, 255 ],
			'meta.email.pre_header'     => [ Sanitizer::STRING, 255 ],
			'meta.email.body'           => [ Sanitizer::HTML, 5000 ],
			'meta.email.template'       => [ Sanitizer::STRING, 100 ],
			'meta.email.after_confirmation' => [ Sanitizer::STRING, 255 ],
			'meta.email.conf_redirect_url' => [ Sanitizer::STRING, 255 ],
			'meta.email.conf_msg_body'  => [ Sanitizer::STRING, 255 ],
		] );
		
		if(  empty( $label_id ) && empty( $data['title'] ) )
			throw new GemCrmException( esc_html__( 'Title is required.', 'gemcrm' ), 400 );

		// Sanitize and validate status
		$data['status'] = $data['status'] ?? 'published';
		if ( ! in_array( $data['status'], [ 'published', 'draft' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid status.', 'gemcrm' ), 400 );
		}

		$old_data = empty( $label_id ) ? [] : static::by_id( $label_id );
		$data = static::default_data( $data, $old_data );
		$data['updated_at'] = current_time( 'mysql', true  );
		if ( empty( $label_id ) ) {
			$data['user_id']    = empty( $actor_user_id ) ? get_current_user_id() : $actor_user_id;
			$data['created_at'] = current_time( 'mysql', true  );
		}
	
		if ( isset( $data['meta'] ) ) {
			if ( ! is_array( $data['meta'] ) ) {
				throw new GemCrmException( esc_html__( 'Invalid meta format.', 'gemcrm' ), 400 );
			}
			
			$data['meta'] = wp_json_encode(
				array_merge( $old_data['meta'] ?? [], $data['meta'] )
			);
		}
		return $data;
	}
	
	public static function create( array $data, ?int $actor_user_id = null ) : ?array {
		// Insert label
		$id = static::ins()->insert(
			static::prepare( null, $data, $actor_user_id )
		);

		if ( empty( $id ) ) {
			throw new GemCrmException( esc_html__( 'Could not create label.', 'gemcrm' ), 500 );
		}
		
		do_action(
			"gemcrm/" . static::$type . "/created", 
			$id = intval( $id ), 
			$data_ = static::by_id( $id )
		);
		return $data_;
	}
	
	/**
	 * Update an existing label.
	 *
	 * @param int $label_id
	 * @param array $data
	 * @param int|null $user_id
	 * @param bool $is_created
	 * @return int|null
	 *
	 * @throws GemCrmException
	 */
	public static function update( int $label_id, array $data, ?int $user_id = null ) : ?array {
		$is_updated =  static::ins()->qb()->where( 'lb.id', '=', $label_id )->update(
			static::prepare( $label_id, $data, $actor_user_id )
		);

		if ( empty( $is_updated ) ) {
			throw new GemCrmException( esc_html__( 'Could not find label.', 'gemcrm' ), 500 );
		}
			
		do_action(
			"gemcrm/" . static::$type . "/updated", 
			$label_id, 
			$data_ = static::by_id(  $label_id )
		);

		return $data_;

	}

	/**
	 * Delete a label and related media.
	 *
	 * @param int $label_id
	 * @return bool
	 *
	 * @throws GemCrmException
	 */
    public static function delete( int $label_id ) : bool {
		// 2nd: delete 
        $deleted = static::ins()->qb()
            ->where( 'lb.id', '=', $label_id )
			->delete();
		if ( ! $deleted ) {
			throw new GemCrmException( esc_html__( 'Data can\'t be deleted.', 'gemcrm' ), 400 );
		}
		
		QueryBuilder::ins()->from( 'gemcrm_contact_relations' )
			->where( 'type', '=', static::$type )
			->where( 'target_id', '=', $label_id )
			->delete();

		// Post-delete hook
		do_action( "gemcrm/" . static::$type . "/deleted", $label_id, $old_data );
		
		return $deleted;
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
				'internal_subtitle'         => '',
				'use_gdo_setting'           => false,
				'meta' => [
					'email' => [
						'subject'              => '',
						'pre_header'           => '',
						'body'                 => '',
						'template'             => '',
						'after_confirmation'   => 'msg',
						'conf_redirect_url'    => '',
						'conf_msg_body'        => ''
					]
				]
			] )
		);
    }
}