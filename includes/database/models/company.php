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
 * Class Company
 *
 * Handles company operations: CRUD, queries, permissions, media, etc.
 */
class Company extends Model {

	protected string $table = 'gemcrm_companies';
	protected ?string $alias = 'cm';

	/**
	 * Check if a company exists by ID.
	 *
	 * @param int $id
	 * @return bool
	 */
	public static function exists( int $id ) : bool {
		return $qb = static::ins()->qb()->where( 'cm.id', '=', $id )->count() > 0;
	}

	public static function attach( int $contact_id, array $ids ) : void {
		QueryBuilder::ins()->from( 'gemcrm_contact_relations' )
			->where( 'type', '=', 'company' )
			->where( 'contact_id', '=', $contact_id )
			->delete();

		$validated_ids = static::ins()
			->qb()
			->where_in( 'cm.id', array_map( 'intval', $ids ) )
			->values( 'cm.id' );

		foreach( $validated_ids as $target_id ) {
			QueryBuilder::ins()->create( 'gemcrm_contact_relations', [
				'type' => 'company',
				'contact_id' => $contact_id,
				'target_id' => $target_id,
			] );
		}
	}
	
	public static function schema() : array {
		return [
			'id'                  => Sanitizer::INT,
			'user_id'             => Sanitizer::INT,
			'status'              => Sanitizer::STRING,
			'name'                => [ Sanitizer::STRING, 255 ],
			'email'               => Sanitizer::EMAIL,
			'phone'               => [ Sanitizer::STRING, 20 ],
			'logo_id'             => Sanitizer::INT,
			'website'             => [ Sanitizer::STRING, 255 ],
			'owner'               => [ Sanitizer::STRING, 255 ],
			'type'                => [ Sanitizer::STRING, 255 ],
			'industry'            => [ Sanitizer::STRING, 255 ],
			'add_addr_info'       => Sanitizer::BOOL,
			'add_custom_data'     => Sanitizer::BOOL,
			'meta.addr_line_1'    => [ Sanitizer::STRING, 255 ],
			'meta.addr_line_2'    => [ Sanitizer::STRING, 255 ],
			'meta.city'           => [ Sanitizer::STRING, 255 ],
			'meta.state'          => [ Sanitizer::STRING, 255 ],
			'meta.zip'            => [ Sanitizer::STRING, 20 ],
			'meta.country'        => [ Sanitizer::STRING, 100 ],
			'creator.name'      => [ Sanitizer::STRING, 255 ],
			'creator.email'     => [ Sanitizer::STRING, 255 ],
			'created_at'          => [ Sanitizer::STRING, 255 ],
			'updated_at'          => [ Sanitizer::STRING, 255 ],
		];
	}

	/**
	 * Format and sanitize company data.
	 *
	 * @param array $company
	 * @return array
	 */
	public static function wrapper( array $company ) : array {
		$company['meta']          = json_decode( $company['meta'] ?? '{}', true );
		$company['creator']          = json_decode( $company['creator'] ?? '{}', true );
		// wp_send_json($company);
		return apply_filters( 
			'gemcrm/company/wrapper/single', 
			Sanitizer::sanitize( $company, static::schema() )
		);
	}

    public static function export_wrapper( array $contact ) : array {
		$contact['meta']  = json_decode( $contact['meta'] ?? '{}', true );
		return $contact;
	}

	/**
	 * Apply wrapper to a list of companys.
	 *
	 * @param array $companys
	 * @return array
	 */
	public static function collection_wrapper( ?array $companys ) : array {
		$data = [];
		foreach ( $companys as $company ) {
			$data[] = static::wrapper( $company );
		}
		return apply_filters( 'gemcrm/company/wrapper/collection', $data );
	}

	/**
	 * Join user-related info to company query.
	 *
	 * @param QueryBuilder $qb
	 * @param int|null $user_id
	 * @return void
	 */
	public static function add_user_info_query( QueryBuilder $qb, ?int $user_id ) : void {
		$selects = [ 
			'cm.*', 
			'logo' => fn( QueryBuilder $q ) : QueryBuilder => $q->select( [
					'pm.meta_value'
				] )
				 ->from(
				 'postmeta', 'pm' 
				 )
				 ->where( 'pm.meta_key', '=', '_wp_attachment_metadata' )
				 ->where_column( 'cm.logo_id', '=', 'pm.post_id' ),
			'creator' => fn( QueryBuilder $q ) : QueryBuilder => $q->select( [
					'JSON_OBJECT("name", u.display_name, "email", u.user_email)'
				])
				 ->from(
				 'users', 'u' 
				 )
				 ->where_column( 'cm.user_id', '=', 'u.ID' )
			, 
		];

		$qb->select( $selects );
	}

	/**
	 * Get company by ID.
	 *
	 * @param int $company_id
	 * @param string|null $status
	 * @param callable|null $cb
	 * @param int|null $user_id
	 * @return array|null
	 *
	 * @throws GemCrmException
	 */
	public static function by_id( int $company_id, ?string $status = null, ?int $user_id = null ) : ?array {
		$qb = static::ins()->qb();

		static::add_user_info_query( $qb, $user_id );

		$qb->where( 'cm.id', '=', $company_id );

		if ( ! is_null( $status ) ) {
			$qb->where( 'cm.status', '=', $status );
		}

		if ( empty( $data = $qb->first() ) ) {
			throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
		}
		return static::wrapper( $data );
	}


	/**
	 * Company index query with filters, ordering, pagination.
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

		$rules = apply_filters( "gemcrm/company/index/sanitization_rules", [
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
		$params = apply_filters( "gemcrm/company/index/query", $params );
	
		$page =  $params['page'] ?? 0;
		$per_page =  $params['per_page'] ?? 15;
		$search =  $params['search'] ?? '';
		$status =  $params['status'] ?? '';
		$order =  $params['order'] ?? 'desc';
		$order_by =  $params['order_by'] ?? 'created_at';
		$search_col = $params['search_col'] ?? 'name';
		$export = $params['export'] ?? false;
		$cols = $params['cols'] ?? false;
	
		if ( $per_page > 100 ) {
			throw new GemCrmException( esc_html__( 'The maximum value of per_page is 100.', 'gemcrm' ) );
		}
		if ( ! in_array( $search_col, [ 'created_at', 'updated_at', 'name', 'email', 'website', 'owner', 'phone' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid search column.', 'gemcrm' ) );
		}
		if ( $status && ! in_array( $status, [ 'published', 'draft' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid company status.', 'gemcrm' ) );
		}
		if ( ! in_array( strtoupper( $order ), [ 'ASC', 'DESC' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order direction.', 'gemcrm' ) );
		}
		if ( ! in_array( $order_by, [ 'created_at', 'updated_at', 'name', 'email', 'website', 'owner', 'phone' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order column.', 'gemcrm' ) );
		}
	
		// Optional: Status
		if ( $status ) {
			$qb->where( 'cm.status', '=', $status );
		}
	
		// Optional: Search
		if ( $search ) {
			$qb->where( 'cm.' . $search_col, 'LIKE', "%{$search}%" );
		}

		$qb->order_by( $order_by, strtoupper( $order ) );
        $qb->group_by( [ 'cm.id' ] );
		
		if ( $export ) {
			$export = static::ins()->export();
			$export->qb = $qb;
			$export->select( [ 'cm.*' ] );
			$allowed_cols = [ 
				'id', 'user_id', 'status', 'name', 'email', 'phone', 'logo_id','website', 'owner', 'type', 'industry', 'meta:addr_line_1',	'meta:addr_line_2',	'meta:city', 'meta:state', 'meta:zip', 'meta:country', 'created_at', 'updated_at'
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
		$data = $qb->paginate( $page, $per_page, 'cm.id', true );
	
		// Wrapping results
		$data['records'] = static::collection_wrapper( $data['records'] ?? [] );
	
		return $data;
	}

	/**
	 * Create a new company record.
	 *
	 * @param array $data
	 * @param int|null $actor_user_id
	 * @return int|null
	 *
	 * @throws GemCrmException
	 */
	protected static function prepare( ?int $company_id, array $data, ?int $actor_user_id = null ) : ?array {
		$data = Sanitizer::sanitize( $data, [
			'status'              => [ Sanitizer::STRING, 50 ],
			'name'                => [ Sanitizer::STRING, 255 ],
			'email'               => [ Sanitizer::STRING, 255 ],
			'phone'               => [ Sanitizer::STRING, 20 ],
			'logo_id'             => Sanitizer::INT,
			'website'             => [ Sanitizer::STRING, 255 ],
			'owner'               => [ Sanitizer::STRING, 255 ],
			'type'                => [ Sanitizer::STRING, 50 ],
			'industry'            => [ Sanitizer::STRING, 100 ],
			'add_addr_info'       => Sanitizer::BOOL,
			'add_custom_data'     => Sanitizer::BOOL,
			'meta.addr_line_1'    => [ Sanitizer::STRING, 255 ],
			'meta.addr_line_2'    => [ Sanitizer::STRING, 255 ],
			'meta.city'           => [ Sanitizer::STRING, 100 ],
			'meta.state'          => [ Sanitizer::STRING, 100 ],
			'meta.zip'            => [ Sanitizer::STRING, 20 ],
			'meta.country'        => [ Sanitizer::STRING, 100 ],
		] );


		// Sanitize and validate status
		$data['status'] = sanitize_text_field( $data['status'] ?? 'published' );
		if ( ! in_array( $data['status'], [ 'published', 'draft' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid status.', 'gemcrm' ), 400 );
		}
		
		if(  empty( $company_id ) && empty( $data['name'] ) )
			throw new GemCrmException( esc_html__( 'Company name is required.', 'gemcrm' ), 400 );

		$data['logo_id'] = absint( $data['logo_id'] ?? null );

		$old_data = empty( $company_id ) ? [] : static::by_id( $company_id );
		$data = static::default_data( $data, $old_data );
		$data['updated_at'] = current_time( 'mysql', true  );
		if ( empty( $company_id ) ) {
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
		// Insert company
		$id = static::ins()->insert(
			static::prepare( null, $data, $actor_user_id )
		);

		if ( empty( $id ) ) {
			throw new GemCrmException( esc_html__( 'Could not create company.', 'gemcrm' ), 500 );
		}
		
		do_action(
			"gemcrm/company/created", 
			$id = intval( $id ), 
			$data_ = static::by_id( $id )
		);
		return $data_;
	}
	
	/**
	 * Update an existing company.
	 *
	 * @param int $company_id
	 * @param array $data
	 * @param int|null $user_id
	 * @param bool $is_created
	 * @return int|null
	 *
	 * @throws GemCrmException
	 */
	public static function update( int $company_id, array $data, ?int $user_id = null ) : ?array {
		$is_updated =  static::ins()->qb()->where( 'cm.id', '=', $company_id )->update(
			static::prepare( $company_id, $data, $actor_user_id )
		);

		if ( empty( $is_updated ) ) {
			throw new GemCrmException( esc_html__( 'Could not find company.', 'gemcrm' ), 500 );
		}
			
		do_action(
			"gemcrm/company/updated", 
			$company_id, 
			$data_ = static::by_id(  $company_id )
		);

		return $data_;

	}

	/**
	 * Delete a company and related media.
	 *
	 * @param int $company_id
	 * @return bool
	 *
	 * @throws GemCrmException
	 */
    public static function delete( int $company_id ) : bool {
		// 2nd: delete 
        $deleted = static::ins()->qb()
            ->where( 'cm.id', '=', $company_id )
			->delete();
		if ( ! $deleted ) {
			throw new GemCrmException( esc_html__( 'Data can\'t be deleted.', 'gemcrm' ), 400 );
		}
		
		QueryBuilder::ins()->from( 'gemcrm_contact_relations' )
			->where( 'type', '=', 'company' )
			->where( 'target_id', '=', $company_id )
			->delete();

		// Post-delete hook
		do_action( 'gemcrm/company/deleted', $company_id, $old_data );
		
		return $deleted;
    }

	/**
	 * Return default company data with fallback meta values.
	 *
	 * @param array $data
	 * @param int|null $category_id
	 * @return array
	 */
    public static function default_data( array $data, ?array $old = null ) : array {
        if ( ! empty( $old ) )
			unset(
				$old['creator'],
				$old['logo']
			);

		return apply_filters( 
			'gemcrm/company/default_data', 
			wp_parse_args( $data, ! empty( $old ) ? $old : [
				'status'            => 'published',
				'name'              => '',
				'email'             => '',
				'phone'             => '',
				'logo_id'           => 0,
				'website'           => '',
				'owner'             => '',
				'type'              => '',
				'industry'          => '',
				'add_addr_info'     => false,
				'add_custom_data'   => false,
				'meta' => [
					'addr_line_1'    => '',
					'addr_line_2'    => '',
					'city'            => '',
					'state'           => '',
					'zip'             => '',
					'country'         => ''
				]
			] )
		);
    }
}