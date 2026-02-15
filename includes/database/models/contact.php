<?php
namespace GemCrm\Database\Models;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use Throwable;
use GemCrm\Database\Models\Campaign\ContactEmailSender;
use GemCrm\Classes\Sanitizer;
use GemCrm\Database\Utils\QueryBuilder;
use GemCrm\Database\Utils\Model;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Helper;
/**
 * Class Contact
 *
 * Handles contact operations: CRUD, queries, permissions, media, etc.
 */
class Contact extends Model {

	protected string $table = 'gemcrm_contacts';
	protected ?string $alias = 'ct';

	protected static array $statuses = [ 
		'draft', 'pending', 'subscribed', 
		'unsubscribed', 'spamed', 
		'bounced',   'complained', 'transactional',
	];

	/**
	 * Check if a contact exists by ID.
	 *
	 * @param int $id
	 * @return bool
	 */
	public static function exists( int $id ) : bool {
		return static::ins()->qb()->where( 'ct.id', '=', $id )->count() > 0;
	}

	public static function user_exists( int $id ) : bool {
		return static::ins()->qb()->where( 'ct.linked_id', '=', $id )->count() > 0;
	}

	public static function verify_token( string $token, int $id ) : bool {
		return static::ins()
			->qb()
			->where( 'ct.token', '=', $token )
			->where( 'ct.id', '=', $id )
			->count() > 0;
	}

	public static function email_exists( string $email ) : bool {
		return $qb = static::ins()
			->qb()
			->where( 'ct.email', '=', $email )
			->count() > 0;
	}
		
	public static function schema() : array {
		return array_merge( 
			[
				'id'                  => Sanitizer::INT,
				'user_id'             => Sanitizer::INT,
				'status'              => [ Sanitizer::STRING, 50 ],
				'type'                => [ Sanitizer::STRING, 50 ],
				'first_name'          => [ Sanitizer::STRING, 255 ],
				'last_name'           => [ Sanitizer::STRING, 255 ],
				'phone'               => [ Sanitizer::STRING, 20 ],
				'email'               => [ Sanitizer::STRING, 255 ], 
				'meta.add_addr_info'  => Sanitizer::BOOL,
				'meta.photo'    	  => Sanitizer::STRING,
				'meta.addr_line_1'    => [ Sanitizer::STRING, 255 ],
				'meta.addr_line_2'    => [ Sanitizer::STRING, 255 ],
				'meta.city'           => [ Sanitizer::STRING, 255 ],
				'meta.state'          => [ Sanitizer::STRING, 255 ],
				'meta.zip'            => [ Sanitizer::STRING, 20 ],
				'meta.country'        => [ Sanitizer::STRING, 100 ],
				'created_at'          => [ Sanitizer::STRING, 255 ],
				'updated_at'          => [ Sanitizer::STRING, 255 ],
				'creator.*.name'      => [ Sanitizer::STRING, 255 ],
				'creator.*.email'     => [ Sanitizer::STRING, 255 ],
			], 
			static::prefix_schema( 'companies.*.', Company::class ),
			static::prefix_schema( 'lists.*.', ListModel::class ),
			static::prefix_schema( 'tags.*.', Tag::class ),
		);
	}
	/**
	 * Format and sanitize contact data.
	 *
	 * @param array $contact
	 * @return array
	 */
	public static function wrapper( array $contact ) : array {
		$contact['meta']  = json_decode( $contact['meta'] ?? '{}', true );
		$contact['lists'] = ListModel::collection_wrapper( json_decode( '[' . ( $contact['lists'] ?? '' ) . ']', true ) );
		$contact['tags']      = Tag::collection_wrapper( json_decode( '[' . ( $contact['tags'] ?? '' ) .']', true ) );
		$contact['companies'] = Company::collection_wrapper( json_decode( '[' . ( $contact['companies'] ?? '' ) .']', true ) );
		$contact['creator'] = json_decode( '[' . ( $contact['creator'] ?? '' ) .']', true );
		$contact['meta']['photo'] = $contact['meta']['photo'] ?? '';
		return apply_filters( 
			'gemcrm/contact/wrapper/single', 
			Sanitizer::sanitize( $contact, static::schema() )
		);
	}

    public static function export_wrapper( array $contact ) : array {
		$contact['meta']  = json_decode( $contact['meta'] ?? '{}', true );
		return $contact;
	}

	/**
	 * Apply wrapper to a list of contacts.
	 *
	 * @param array $contacts
	 * @return array
	 */
	public static function collection_wrapper( ?array $contacts ) : array {
		$data = [];
		foreach ( $contacts as $contact ) {
			$data[] = static::wrapper( $contact );
		}
		return apply_filters( 'gemcrm/contact/wrapper/collection', $data );
	}

	/**
	 * Join user-related info to contact query.
	 *
	 * @param QueryBuilder $qb
	 * @param int|null $user_id
	 * @return void
	 */
	public static function add_user_info_query( QueryBuilder $qb, ?int $user_id ) : void {
		$selects = [ 
			'ct.*', 
			'creator' => fn( QueryBuilder $u ) : QueryBuilder => $u->select( [
					'JSON_OBJECT("name", u.display_name, "email", u.user_email)'
				])
				 ->from(
				 'users', 'u' 
				 )
				 ->where_column( 'ct.user_id', '=', 'u.ID' ),
				 
			'companies' => fn( QueryBuilder $c ) : QueryBuilder => $c->select( [
					"GROUP_CONCAT(JSON_OBJECT(
						'id', cm.id,
						'user_id', cm.user_id,
						'status', cm.status,
						'name', cm.name,
						'email', cm.email,
						'phone', cm.phone,
						'logo_id', cm.logo_id,
						'website', cm.website,
						'owner', cm.owner,
						'type', cm.type,
						'industry', cm.industry,
						'add_addr_info', cm.add_addr_info,
						'add_custom_data', cm.add_custom_data,
						'meta', cm.meta,
						'created_at', cm.created_at,
						'updated_at', cm.updated_at
					))"
				])
				 ->from( 'gemcrm_companies', 'cm' )
				 ->where_in_subquery( 'cm.id', fn( QueryBuilder $c1 ) : QueryBuilder => (
					$c1->select( [ 'cr.target_id' ] )
						->from( 'gemcrm_contact_relations', 'cr' )
						->where( 'cr.type', '=', 'company' )
						->where_column( 'cr.contact_id', '=', 'ct.id' )
				 ) )
			, 
			'lists' => fn( QueryBuilder $l ) : QueryBuilder => $l->select( [
					"GROUP_CONCAT(JSON_OBJECT(
						'id', ls.id,
						'user_id', ls.user_id,
						'status', ls.status,
						'type', ls.type,
						'title', ls.title,
						'slug', ls.slug,
						'internal_subtitle', ls.internal_subtitle,
						'use_gdo_setting', ls.use_gdo_setting,
						'meta', ls.meta,
						'created_at', ls.created_at,
						'updated_at', ls.updated_at
					))"
				])
				 ->from( 'gemcrm_labels', 'ls' )
				 ->where_in_subquery( 'ls.id', fn( QueryBuilder $l1 ) : QueryBuilder => (
					$l1->select( [ 'cr1.target_id' ] )
						->from( 'gemcrm_contact_relations', 'cr1' )
						->where( 'cr1.type', '=', 'list' )
						->where_column( 'cr1.contact_id', '=', 'ct.id' )
				 ) )
			, 
			'tags' => fn( QueryBuilder $t ) : QueryBuilder => $t->select( [
					"GROUP_CONCAT(JSON_OBJECT(
						'id', tg.id,
						'user_id', tg.user_id,
						'status', tg.status,
						'type', tg.type,
						'title', tg.title,
						'slug', tg.slug,
						'internal_subtitle', tg.internal_subtitle,
						'use_gdo_setting', tg.use_gdo_setting,
						'meta', tg.meta,
						'created_at', tg.created_at,
						'updated_at', tg.updated_at
					))"
				])
				 ->from( 'gemcrm_labels', 'tg' )
				 ->where_in_subquery( 'tg.id', fn( QueryBuilder $t1 ) : QueryBuilder => (
					$t1->select( [ 'cr2.target_id' ] )
						->from( 'gemcrm_contact_relations', 'cr2' )
						->where( 'cr2.type', '=', 'tag' )
						->where_column( 'cr2.contact_id', '=', 'ct.id' )
				 ) )
			, 
		];
		$qb->select( $selects );
	}

	/**
	 * Get contact by ID.
	 *
	 * @param int $contact_id
	 * @param string|null $status
	 * @param callable|null $cb
	 * @param int|null $user_id
	 * @return array|null
	 *
	 * @throws GemCrmException
	 */
	public static function by_id( int $contact_id, ?string $status = null, ?int $user_id = null, bool $exclude_stats = false ) : ?array {
		$qb = static::ins()->qb();

		static::add_user_info_query( $qb, $user_id );

		$qb->where( 'ct.id', '=', $contact_id );

		if ( ! is_null( $status ) ) {
			$qb->where( 'ct.status', '=', $status );
		}
		
		if ( empty( $data = $qb->first() ) ) {
			throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
		}
		return $exclude_stats ? static::wrapper( $data ) : array_merge(
			static::wrapper( $data ),
			static::stats( $contact_id ),
		);
	}


	/**
	 * Contact index query with filters, ordering, pagination.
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

		$rules = apply_filters( "gemcrm/contact/index/sanitization_rules", [
			'page'         => Sanitizer::INT,
			'per_page'     => Sanitizer::INT,
			'search'       => Sanitizer::STRING,
			'status'       => Sanitizer::STRING,
			'search_col'   => Sanitizer::STRING,
			'order'        => Sanitizer::STRING,
			'order_by'     => Sanitizer::STRING,
			'label_ids.*'  => Sanitizer::INT,
			'company_ids.*'=> Sanitizer::INT,
			'order_by'     => Sanitizer::STRING,
			'export'       => Sanitizer::BOOL,
			'cols'         => Sanitizer::STRING,
		] );

		$params = Sanitizer::sanitize( $params, $rules );
		$params = apply_filters( "gemcrm/contact/index/query", $params );
	
		$page =  $params['page'] ?? 0;
		$per_page =  $params['per_page'] ?? 15;
		$search =  $params['search'] ?? '';
		$status =  $params['status'] ?? '';
		$order =  $params['order'] ?? 'desc';
		$order_by =  $params['order_by'] ?? 'created_at';
		$search_col = $params['search_col'] ?? 'name';
		$label_ids = $params['label_ids'] ?? false;
		$company_ids = $params['company_ids'] ?? false;
		$export = $params['export'] ?? false;
		$cols = $params['cols'] ?? false;
	
		if ( $per_page > 100 ) {
			throw new GemCrmException( esc_html__( 'The maximum value of per_page is 100.', 'gemcrm' ) );
		}
		if ( ! in_array( $search_col, [ 'created_at', 'updated_at', 'name', 'first_name', 'first_name', 'email', 'website', 'owner', 'phone'  ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid search column.', 'gemcrm' ) );
		}
		if ( $status && ! in_array( $status, static::$statuses, true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid contact status.', 'gemcrm' ) );
		}
		if ( ! in_array( strtoupper( $order ), [ 'ASC', 'DESC' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order direction.', 'gemcrm' ) );
		}
		if ( ! in_array( $order_by, [ 'created_at', 'updated_at', 'first_name', 'first_name', 'email', 'website', 'owner', 'phone' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order column.', 'gemcrm' ) );
		}
	
		// Optional: Status
		if ( $status ) {
			$qb->where( 'ct.status', '=', $status );
		}
	
		// Optional: Search
		if ( $search ) {
			if( 'name' === $search_col ) {
				$qb->where_group( fn( QueryBuilder $q ) : QueryBuilder => (
					$q->where( 'ct.first_name', 'LIKE', "%{$search}%" )
					  ->or_where( 'ct.last_name', 'LIKE', "%{$search}%" )
				) );
			}
			else {
				$qb->where( 'ct.' . $search_col, 'LIKE', "%{$search}%" );
			}
		}


		if ( $company_ids ) {
			$qb
			->join( 
				'gemcrm_contact_relations', 
				'ctrc', 
				'ctrc.contact_id = ct.id'
			)
			->where( 'ctrc.type', '=', 'company' )
			->where_in( 'ctrc.target_id', $company_ids );
		}

		if ( $label_ids ) {
			$qb
			->join( 
				'gemcrm_contact_relations', 
				'ctr', 
				'ctr.contact_id = ct.id'
			)
			->where_in( 'ctr.type', [ 'list', 'tag' ] )
			->where_in( 'ctr.target_id', $label_ids );
		}

		$qb->order_by( $order_by, strtoupper( $order ) );
        $qb->group_by( [ 'ct.id' ] );
		// wp_send_json($qb->dump());
		// Pagination
		
		if ( $export ) {
			$export = static::ins()->export();
			$export->qb = $qb;
			$export->select( [ 'ct.*' ] );
			$allowed_cols = [ 
				'id','user_id','status','first_name','last_name','email','phone','meta:addr_line_1','meta:addr_line_2','meta:city','meta:state','meta:zip','meta:country','created_at','updated_at'
			];

			if( $cols ) {
				$cols = explode( ',', $cols );
				if( ! empty( $cols )  && ! empty( array_diff( $cols, $allowed_cols ) ) )
					throw new GemCrmException( esc_html__( 'Invalid export column.', 'gemcrm' ) );
			} 
			$export->cols( $cols ?: $allowed_cols );
			$export->as_csv();
		}
		$data = $qb->paginate( $page, $per_page, 'ct.id', true );
	
		// Wrapping results
		$data['records'] = static::collection_wrapper( $data['records'] ?? [] );
	
		return $data;
	}
	
	public static function get_image_relative_path_by_id( int $attachment_id ) : ?string {
		if ( ! wp_attachment_is_image( $attachment_id ) ) {
			return null;
		}

		$url = wp_get_attachment_url( $attachment_id );
		if ( ! $url ) {
			return null;
		}

		$uploads = wp_get_upload_dir();

		return str_replace( 
			$uploads['baseurl'], 
			$uploads['basedir'] ? str_replace( $uploads['basedir'], '', $uploads['baseurl'] ) : '/wp-content/uploads', 
			wp_parse_url( $url, PHP_URL_PATH ) 
		);
	}

	/**
	 * Create a new contact record.
	 *
	 * @param array $data
	 * @param int|null $actor_user_id
	 * @return int|null
	 *
	 * @throws GemCrmException
	 */
	protected static function prepare( ?int $contact_id, array $data, ?int $actor_user_id = null, ?array &$asso_ids = [] ) : ?array {
		$data = Sanitizer::sanitize( $data, [
			'status'              => [ Sanitizer::STRING, 50 ],
			'linked_id'           => Sanitizer::INT,
			'type'                => [ Sanitizer::STRING, 50 ],
			'first_name'          => [ Sanitizer::STRING, 255 ],
			'last_name'           => [ Sanitizer::STRING, 255 ],
			'phone'               => [ Sanitizer::STRING, 20 ],
			'email'               => [ Sanitizer::STRING, 255 ],
			'photo_id'       	  => Sanitizer::INT,
			'company_ids.*'       => Sanitizer::INT,
			'tag_ids.*'           => Sanitizer::INT,
			'list_ids.*'          => Sanitizer::INT,
			'meta.add_addr_info'  => Sanitizer::BOOL,
			'meta.addr_line_1'    => [ Sanitizer::STRING, 255 ],
			'meta.addr_line_2'    => [ Sanitizer::STRING, 255 ],
			'meta.city'           => [ Sanitizer::STRING, 255 ],
			'meta.state'          => [ Sanitizer::STRING, 255 ],
			'meta.zip'            => [ Sanitizer::STRING, 20 ],
			'meta.country'        => [ Sanitizer::STRING, 100 ],
		] );

		$asso_ids = array_intersect_key(
			$data,
			array_flip( $asso_keys = [
				'company_ids',
				'tag_ids',
				'list_ids',
			] )
		);

		foreach( $asso_keys as $asso_key ) {
			unset( $data[$asso_key] );
		}

		if(  empty( $contact_id ) && empty( $data['email'] ) )
			throw new GemCrmException( esc_html__( 'Email field is required.', 'gemcrm' ), 400 );

		if(  
			isset( $data['email'] ) && 
			! filter_var( $data['email'] , FILTER_VALIDATE_EMAIL )
		)
			throw new GemCrmException( esc_html__( 'Invalid email address.', 'gemcrm' ), 400 );

		// Sanitize and validate status
		$data['status'] = sanitize_text_field( $data['status'] ?? 'subscribed' );
		if ( ! in_array( $data['status'], static::$statuses, true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid status.', 'gemcrm' ), 400 );
		}

		if ( 
			isset( $data['type'] ) && 
			! in_array( $data['type'], [ 'lead', 'customer' ], true )
		)
			throw new GemCrmException( esc_html__( 'Invalid type.', 'gemcrm' ), 400 );

		$old_data = empty( $contact_id ) ? [] : static::by_id( $contact_id, null, null, true );
		
		$data = static::default_data( $data, $old_data );
		$data['updated_at'] = current_time( 'mysql', true  );
		if ( empty( $contact_id ) ) {
			$data['user_id']    = empty( $actor_user_id ) ? get_current_user_id() : $actor_user_id;
			$data['created_at'] = current_time( 'mysql', true  );
		}

		if(  empty( $contact_id ) && static::email_exists( $data['email'] ) )
			throw new GemCrmException( esc_html__( 'Email already exists.', 'gemcrm' ), 400 );

		if( 
			! empty( $contact_id ) &&
			$old_data['email'] !== $data['email'] && 
			static::email_exists( $data['email'] ) 
		)
			throw new GemCrmException( esc_html__( 'Email already exists.', 'gemcrm' ), 400 );

		if ( isset( $data['photo_id'] ) && 0 === $data['photo_id'] )
			$data['meta']['photo'] = '';
		else if( ! empty( $data['photo_id'] ?? '' ) )
			$data['meta']['photo'] = static::get_image_relative_path_by_id( $data['photo_id'] );

		unset( $data['photo_id'] );
		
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
	
	public static function attach_sub_items( int $contact_id, array $assoc_ids ) : void {
		$asso_keys = [
			'company_ids' => Company::class,
			'tag_ids' => Tag::class,
			'list_ids' => ListModel::class,
		];
		
		foreach( $assoc_ids as $key => $ids ) {
			if ( ! empty( $class = $asso_keys[$key] ?? '' ) ) {
				$class::attach( $contact_id, $ids );
			}
		}
	}

	public static function create( array $data, ?int $actor_user_id = null ) : ?array {
		if(
			isset( $data['linked_id'] ) && 
			static::user_exists( $data['linked_id'] )
		)
			throw new GemCrmException( esc_html__( 'User data already exists in contacts.', 'gemcrm' ), 500 );

		$asso_ids = [];
		$data = static::prepare( null, $data, $actor_user_id, $asso_ids );
		$data['token'] = wp_hash( 
			wp_generate_password( 12, true ) 
		);
		
		// Insert contact
		$id = static::ins()->insert( $data );

		if ( empty( $id ) ) {
			throw new GemCrmException( esc_html__( 'Could not create contact.', 'gemcrm' ), 500 );
		}

		if ( 'pending' === $data['status'] )
			static::send_verification_link( $id );

		static::attach_sub_items( $id, $asso_ids );

		do_action(
			"gemcrm/contact/created", 
			$id = intval( $id ), 
			$data_ = static::by_id( $id )
		);
		return $data_;
	}
	
	/**
	 * Update an existing contact.
	 *
	 * @param int $contact_id
	 * @param array $data
	 * @param int|null $user_id
	 * @param bool $is_created
	 * @return int|null
	 *
	 * @throws GemCrmException
	 */
	public static function update( int $contact_id, array $data, ?int $user_id = null ) : ?array {
		$asso_ids = [];
		$is_updated =  static::ins()->qb()->where( 'ct.id', '=', $contact_id )->update(
			static::prepare( $contact_id, $data, $user_id, $asso_ids )
		);

		if ( empty( $is_updated ) ) {
			throw new GemCrmException( esc_html__( 'Could not find contact.', 'gemcrm' ), 500 );
		}
			
		static::attach_sub_items( $contact_id, $asso_ids );

		do_action(
			"gemcrm/contact/updated", 
			$contact_id, 
			$data_ = static::by_id(  $contact_id )
		);


		if ( 'pending' === $data_['status'] )
			static::send_verification_link( $contact_id );
		return $data_;

	}

	/**
	 * Delete a contact and related media.
	 *
	 * @param int $contact_id
	 * @return bool
	 *
	 * @throws GemCrmException
	 */
    public static function delete( int $contact_id ) : bool {
		// 2nd: delete 
        $deleted = static::ins()->qb()
            ->where( 'ct.id', '=', $contact_id )
			->delete();
		if ( ! $deleted ) {
			throw new GemCrmException( esc_html__( 'Data can\'t be deleted.', 'gemcrm' ), 400 );
		}
		
		QueryBuilder::ins()->from( 'gemcrm_contact_relations' )
			->where( 'contact_id', '=', $contact_id )
			->delete();

		// Post-delete hook
		do_action( 'gemcrm/contact/deleted', $contact_id, $old_data );
		
		return $deleted;
    }

	/**
	 * Return default contact data with fallback meta values.
	 *
	 * @param array $data
	 * @param int|null $category_id
	 * @return array
	 */
    public static function default_data( array $data, ?array $old = null ) : array {
        if ( ! empty( $old ) )
			unset(
				$old['creator'],
				$old['companies'],
				$old['lists'],
				$old['tags']
			);
			
		return apply_filters( 
			'gemcrm/contact/default_data', 
			wp_parse_args( $data, ! empty( $old ) ? $old : [
				'status'              => 'subscribed',
				'type'                => 'lead',
				'first_name'          => '',
				'last_name'           => '',
				'phone'               => '',
				'email'               => '',
				'meta'                => [
					'add_addr_info'    => false,
					'addr_line_1'      => '',
					'addr_line_2'      => '',
					'city'              => '',
					'state'             => '',
					'zip'               => '',
					'country'           => ''
				]
			] )
		);
    }
	
    public static function send_verification_link( int $contact_id ) : bool {
		global $gemcrm_settings;

		$data = static::by_id( $contact_id );
		if ( empty( $data['token'] ) ) {
			$data['token'] = wp_hash( 
				wp_generate_password( 12, true ) 
			);

			static::ins()->qb()
				->where( 'ct.id', '=', $contact_id )
				->update( [
					'token' => $data['token']
				] );
		}

		if ( 'pending' !== $data['status'] )
			throw new GemCrmException( esc_html__( 'Error.', 'gemcrm' ), 400 );

		$list = $data['lists'][0] ?? false;
		if ( 
			! empty( $list ) &&  
			( $list['use_gdo_setting'] ?? false )
		) {
			$subject = $list['meta']['email']['subject'] ?: 'Email Subscription, {{contact.first_name}} {{contact.last_name}}';
			$pre_header = $list['meta']['email']['pre_header'] ?: '';
			$body = $list['meta']['email']['body'] ?: static::default_email_template();
		}
		else {
			$subject = $gemcrm_settings->double_opt_in_email_settings->subject ?: 'Email Subscription, {{contact.first_name}} {{contact.last_name}}';
			$pre_header = $gemcrm_settings->double_opt_in_email_settings->pre_header ?: '';
			$body = $gemcrm_settings->double_opt_in_email_settings->body ?: static::default_email_template();
		}
		// wp_send_json([ $contact_id, null, $subject, $body, $pre_header ]);
		$e = new ContactEmailSender( $contact_id, null, $subject, $body, $pre_header );
		$e->append_vars([
			'confirmation_link' => site_url() . '?gemcrm_action=subscribe&token=' . $data['token'] . '&ct=' . $contact_id
		])
		->as_html();

		return $e->send();
	}

	public static function default_email_template() : string {
		return '
        <div class="header">
            <h1>Confirm Your Email, {{contact.first_name}} {{contact.last_name}}</h1>
        </div>
        <div class="content">
            <p>Thanks for subscribing .</p>
            <p>Click below to confirm your email address:</p>
            <p><a href="{{contact.confirmation_link}}" class="button">Confirm Email</a></p>
            <p>If you didn’t request this, please ignore this email.</p>
        </div>';
	}

	public static function default_email_confirmation_template() : string {
		return '
        <div class="header">
            <h1>Thank you for subscribing!</h1>
        </div>
        <div class="content">
            <p>We\'re excited to have you on board.Get ready for awesome updates and exclusive content just for you.</p>
        </div>';
	}

	public static function verify() : void {
		global $gemcrm_settings;
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended 
		$data = Sanitizer::sanitize( $_GET, [
			'gemcrm_action' => [ Sanitizer::STRING, 50 ],
			'token'         => [ Sanitizer::STRING, 255 ],
			'ct'            => Sanitizer::INT,
		] );

		if ( 'subscribe' !== ( $data['gemcrm_action'] ?? false ) )
			return;

		$token      = $data['token'] ?? '';
		$contact_id = absint( $data['ct'] ?? 0 );

		$title = 'Subscription confirmation';
		$content = '';
		try {
			$data = static::by_id( $contact_id );
			if ( 'pending' !== $data['status'] )
				throw new GemCrmException( esc_html__( 'Error.', 'gemcrm' ), 400 );

			if ( ! static::verify_token( $token, $contact_id ) )
				throw new GemCrmException( esc_html__( 'Invalid Token.', 'gemcrm' ), 400 );

			$list = $data['lists'][0] ?? false;
			if ( 
				! empty( $list ) &&  
				( $list['use_gdo_setting'] ?? false )
			) {
				$type         = $list['meta']['after_confirmation'] ?: 'show_msg';
				$redirect_url = $list['meta']['conf_redirect_url'] ?: site_url();
				$content      = $list['meta']['conf_msg_body'] ?: static::default_email_confirmation_template();
			}
			else {
				$type         = ( $gemcrm_settings->double_opt_in_email_settings->after_confirmation->type ?? false ) ?: 'show_message';
				$content      = ( $gemcrm_settings->double_opt_in_email_settings->after_confirmation->message_content ?? false ) ?: static::default_email_confirmation_template();
				$redirect_url = ( $gemcrm_settings->double_opt_in_email_settings->after_confirmation->conf_redirect_url ?? false ) ?: site_url();
			}
			
			static::ins()->qb()
				->where( 'ct.id', '=', $contact_id )
				->update( [
					'status' => 'subscribed'
				] );

			if ( 'show_message' !== $type ) {
				wp_redirect( $redirect_url );
				exit;
			}
		}
		catch( Throwable $e ) {
			$content = $e->getMessage();
		}

		require_once GEMCRM_TEMPLATES_DIR_PATH . 'message/main.php';
		exit;
	}

	public static function unsubscribe() : void {
		global $gemcrm_settings;
		// phpcs:ignore  WordPress.Security.NonceVerification.Recommended 
		$data = Sanitizer::sanitize( $_GET, [
			'gemcrm_action' => [ Sanitizer::STRING, 50 ],
			'token'         => [ Sanitizer::STRING, 255 ],
			'ct'            => Sanitizer::INT,
		] );

		if ( 'unsubscribe' !== ( $data['gemcrm_action'] ?? false ) )
			return;

		$token      = $data['token'] ?? '';
		$contact_id = absint( $data['ct'] ?? 0 );

		$title = 'Unsubscribe';
		$content = '';
		try {
			$data = static::by_id( $contact_id );
			if ( 'subscribed' !== $data['status'] )
				throw new GemCrmException( esc_html__( 'Error.', 'gemcrm' ), 400 );
			
			if ( ! static::verify_token( $token, $contact_id ) )
				throw new GemCrmException( esc_html__( 'Invalid Token.', 'gemcrm' ), 400 );
			
			$method = isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : '';
			if ( 'GET' === $method ) {
				require_once GEMCRM_TEMPLATES_DIR_PATH . 'message/unsubscribe.php';
				exit;
			}
			else if ( 'POST' === $method ) {
				
				if ( 
					! isset( $_POST['unsubs_nonce_field'] ) || 
					! check_ajax_referer( 'unsubs_nonce', 'unsubs_nonce_field' ) 
				)
					throw new GemCrmException( esc_html__( 'Invalid nonce.', 'gemcrm' ), 400 );

				$reason = sanitize_text_field( wp_unslash(
					$_POST['unsubscribe_reason'] ?? $_POST['custom_reason'] ?? '[not specified]'
				) );

				static::ins()->qb()
					->where( 'ct.id', '=', $contact_id )
					->update( [
						'status' => 'unsubscribed'
					] );

				static::add_meta( 
					$contact_id, 
					'unsubs_reason', 
					sanitize_text_field( $reason ) ,
					'user'
				);

				static::add_meta( 
					$contact_id, 
					'event', 
					'unsubscribed',
					'user'
				);

				$content = 'updated';
			}
		}
		catch( Throwable $e ) {
			$content = $e->getMessage();
		}

		require_once GEMCRM_TEMPLATES_DIR_PATH . 'message/main.php';
		exit;
	}
	
	public static function update_preferences() : void {
		global $gemcrm_settings;
		// phpcs:ignore  WordPress.Security.NonceVerification.Recommended 
		$data = Sanitizer::sanitize( $_GET, [
			'gemcrm_action' => [ Sanitizer::STRING, 50 ],
			'token'         => [ Sanitizer::STRING, 255 ],
			'ct'            => Sanitizer::INT,
		] );

		if ( 'update_preferences' !== ( $data['gemcrm_action'] ?? false ) )
			return;

		$token      = $data['token'] ?? '';
		$contact_id = absint( $data['ct'] ?? 0 );

		$title = 'Updated Preferences';
		$content = '';
		try {
			$data = static::by_id( $contact_id );

			if ( ! static::verify_token( $token, $contact_id ) )
				throw new GemCrmException( esc_html__( 'Invalid Token.', 'gemcrm' ), 400 );
			
			$method = isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : '';
			if ( 'GET' === $method ) {
				require_once GEMCRM_TEMPLATES_DIR_PATH . 'message/update.php';
				exit;
			}
			else if ( 'POST' === $method ) {
				
				if ( 
					! isset( $_POST['pref_update_nonce_field'] ) || 
					! check_ajax_referer( 'pref_update_nonce', 'pref_update_nonce_field' ) 
				)
					throw new GemCrmException( esc_html__( 'Invalid nonce.', 'gemcrm' ), 400 );

				$first_name = sanitize_text_field( wp_unslash( 
					$_POST['first_name'] ?? $_POST['first_name'] ?? $data['first_name']
				) );

				$last_name = sanitize_text_field( wp_unslash( 
					$_POST['last_name'] ?? $_POST['last_name'] ?? $data['last_name']
				) );

				static::ins()->qb()
					->where( 'ct.id', '=', $contact_id )
					->update( [
						'first_name' => $first_name,
						'last_name' => $last_name,
					] );

				static::add_meta( 
					$contact_id, 
					'event', 
					'unsubscribed',
					'user'
				);

				$content = 'Your preferences is updated!';
			}
		}
		catch( Throwable $e ) {
			$content = $e->getMessage();
		}

		require_once GEMCRM_TEMPLATES_DIR_PATH . 'message/main.php';
		exit;
	}


	public static function email_opened() : void {
		global $gemcrm_settings;
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended 
		$data = Sanitizer::sanitize( $_GET, [
			'gemcrm_action' => [ Sanitizer::STRING, 50 ],
			'token'         => [ Sanitizer::STRING, 255 ],
			'ct'            => Sanitizer::INT,
			'cm'            => Sanitizer::INT,
			'at'            => Sanitizer::INT,
		] );

		if ( 'email_opened' !== ( $data['gemcrm_action'] ?? false ) )
			return;

		$token      = $data['token'] ?? '';
		$contact_id = absint( $data['ct'] ?? 0 );
		$campaign_id = absint( $data['cm'] ?? 0 );
		$log_id = absint( $data['at'] ?? 0 );

		try {
			$qb = QueryBuilder::ins()
				->from( 'gemcrm_campaign_email_logs' )
				->where( 'campaign_id', '=', $campaign_id )
				->where( 'contact_id', '=', $contact_id )
				->where( 'log_id', '=', $log_id )
				->where( 'token', '=', $token );

				
			if ( 0 === $qb->count() ) 
				throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
				
			if ( $qb->count() > 0 ) 
				$qb->update( [
						'is_opened' =>  true,
					] );
		}
		catch( Throwable $e ) {}

		header( 'Content-Type: image/png' );
		$image = imagecreate( 1, 1 );
		$transparent = imagecolorallocatealpha( $image, 0, 0, 0, 127 );
		imagesetpixel( $image, 0, 0, $transparent );

		imagepng( $image );
		imagedestroy( $image );
		exit;
	}

	public static function add_meta( int $contact_id, string $key, string $value, string $type = 'system' ) : ?int {
		if ( ! static::exists( $contact_id ) )
			return null;
		return QueryBuilder::ins()->create( 'gemcrm_contact_meta', [
			'contact_id' => $contact_id,
			'm_key' => $key,
			'm_value' => $value,
			'type' => $type,
			'created_at' => current_time( 'mysql', true  ),
			'updated_at' => current_time( 'mysql', true  ),
		] );
	}
	
	public static function update_meta( int $contact_id, string $key, string $value ) : ?int {
		if ( is_null( $id = static::meta_exists( $contact_id, $key ) ) )
			return static::add_meta( $contact_id, $key, $value );

		QueryBuilder::ins()
			->from( 'gemcrm_contact_meta' )
			->where( 'id', '=', $id )
			->update( [
				'm_value' => $value,
				'created_at' => current_time( 'mysql', true  ),
				'updated_at' => current_time( 'mysql', true  ),
			] );
		return $id;
	}
	
	public static function meta_exists( int $contact_id, string $key ) : ?int {
		if ( ! static::exists( $contact_id ) )
			return null;
		$id = QueryBuilder::ins()
			->from( 'gemcrm_contact_meta' )
			->where( 'contact_id', '=', $contact_id )
			->where( 'm_key', '=', $key )
			->value( 'id');
		return $id;
	}
	
	public static function stats( int $contact_id ) : array {
		$clicks = QueryBuilder::ins()
			->select( [ 'SUM(u.count)' => 'clicks' ] )
			->from( 'gemcrm_urls', 'u' )
			->where( 'u.contact_id', '=', $contact_id )
			->first();
		$total_mail_sent = QueryBuilder::ins()
			->from( 'gemcrm_campaign_email_logs', 'l' )
			->where( 'l.contact_id', '=', $contact_id )
			->where( 'l.status', '=', 'sent' )
			->count();
		$email_open_rate = QueryBuilder::ins()
			->select( [ 'ROUND(
				(COUNT(CASE WHEN l.is_opened = 1 THEN 1 END) / COUNT(*)) * 100, 
				2
			)' => 'email_open_rate' ] )
			->from( 'gemcrm_campaign_email_logs', 'l' )
			->where( 'l.contact_id', '=', $contact_id )
			->first();
		return [
			'clicks' => $clicks['clicks'] ?? 0,
			'email_open_rate' => $email_open_rate['email_open_rate'] ?? 0,
			'total_mail_sent' => $total_mail_sent ?? 0,
		];
	}
	
	public static function email_logs(
		?int $contact_id = null, 
		?int $campaign_id = null,
		?int $log_id = null,
		?string $status = null,
		?bool $is_opened = null,
		?bool $clicked = null,
		?string $email = null,
		int $page = 1,
		int $per_page = 15
	) : ?array {
		$qb = QueryBuilder::ins()
			->select( [ 'l.*', 'SUM(uc.count)' => 'clicks' ] )
			->from( 'gemcrm_campaign_email_logs', 'l' )
			->join( 'gemcrm_urls', 'uc', [
				[ 'uc.campaign_id', '=', 'l.campaign_id' ],
				[ 'uc.contact_id', '=', 'l.contact_id' ],
			], 'LEFT' );

		if ( empty( $contact_id ) && empty( $campaign_id ) )
			return null;

		if ( $contact_id )
			$qb->where( 'l.contact_id', '=', $contact_id );

		if ( $campaign_id )
			$qb->where( 'l.campaign_id', '=', $campaign_id );

		if ( $log_id )
			$qb->where( 'l.log_id', '=', $log_id );
		
		if ( $status )
			$qb->where( 'l.status', '=', $status );

		if ( is_bool( $is_opened ) )
			$qb->where( 'l.is_opened', '=', intval( $is_opened ) );

		if ( is_bool( $clicked ) )
			$qb->having( 
				'SUM(uc.count)', 
				$clicked ? '>' : '=', 
				0 
			);

		if( ! empty( $email ) )
			$qb->where( 'l.email', 'LIKE', "%{$email}%");

		$qb->group_by( [ 'l.id' ] );
		// wp_send_json($qb->dump());
		$data = $qb->paginate( $page, $per_page, 'l.id', true );
		$data['records'] = array_map(
			function( array $log ) : array {
				$log['is_opened'] = boolval( (int) $log['is_opened'] );
				$log['tried'] = absint( $log['tried'] );
				$log['contact_id'] = absint( $log['contact_id'] );
				$log['campaign_id'] = absint( $log['campaign_id'] );
				$log['id'] = absint( $log['id'] );
				$log['clicks'] = absint( $log['clicks'] );
				$log['log_id'] = absint( $log['log_id'] );
				unset( $log['token'] );
				return $log;
			},
			$data['records']
		);
		return $data;
	}
}