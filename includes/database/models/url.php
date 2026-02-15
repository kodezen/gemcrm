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
 * Class Url.
 *
 * Handles Url. operations: CRUD, queries, permissions, media, etc.
 */
class Url extends Model {

	protected string $table = 'gemcrm_urls';
	protected ?string $alias = 'url';
	
	public static function schema() : array {
		return [
				'id'           => Sanitizer::INT,
				'url_id'   => Sanitizer::INT,
				'campaign_id'  => Sanitizer::INT,
				'count'        => Sanitizer::INT,
				'url'          => Sanitizer::STRING,
				'created_at'   => Sanitizer::STRING,
				'updated_at'   => Sanitizer::STRING,
			];
	}
	/**
	 * Format and sanitize url data.
	 *
	 * @param array $url
	 * @return array
	 */
	public static function wrapper( array $url ) : array {
		return apply_filters( 
			'gemcrm/url/wrapper/single', 
			Sanitizer::sanitize( $url, static::schema() )
		);
	}

	/**
	 * Apply wrapper to a list of urls.
	 *
	 * @param array $urls
	 * @return array
	 */
	public static function collection_wrapper( ?array $urls ) : array {
		$data = [];
		foreach ( $urls as $url ) {
			$data[] = static::wrapper( $url );
		}
		return apply_filters( 'gemcrm/url/wrapper/collection', $data );
	}

	/**
	 * Join user-related info to url query.
	 *
	 * @param QueryBuilder $qb
	 * @param int|null $user_id
	 * @return void
	 */
	public static function add_user_info_query( QueryBuilder $qb ) : void {
		$selects = [ 
			'url.*', 
		];
		$qb->select( $selects );
	}

	/**
	 * Get url by ID.
	 *
	 * @param int $url_id
	 * @param string|null $status
	 * @param callable|null $cb
	 * @param int|null $user_id
	 * @return array|null
	 *
	 * @throws GemCrmException
	 */
	public static function by_id( int $id ) : ?array {
		$qb = static::ins()->qb();

		static::add_user_info_query( $qb );

		$qb->where( 'url.id', '=', $id );

		
		if ( empty( $data = $qb->first() ) ) {
			throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
		}
		return static::wrapper( $data );
	}

	public static function by_url( string $url, int $contact_id, int $campaign_id, int $log_id ) : ?array {
		$qb = static::ins()->qb();

		static::add_user_info_query( $qb );

		$qb
			->where( 'url.url', '=', $url )
			->where( 'url.contact_id', '=', $contact_id )
			->where( 'url.campaign_id', '=', $campaign_id )
			->where( 'url.log_id', '=', $log_id );
			
		if ( empty( $data = $qb->first() ) ) {
			throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
		}
		return static::wrapper( $data );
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
    public static function index( array $params ) : array {
		global $gemcrm_settings;
		$qb = static::ins()->qb();
	
		static::add_user_info_query( $qb );

		$rules = apply_filters( "gemcrm/url/index/sanitization_rules", [
			'page'         => Sanitizer::INT,
			'per_page'     => Sanitizer::INT,
			'campaign_id'  => Sanitizer::INT,
			'contact_id'   => Sanitizer::INT,
			'search'       => Sanitizer::STRING,
			'status'       => Sanitizer::STRING,
			'search_col'   => Sanitizer::STRING,
			'order'        => Sanitizer::STRING,
			'order_by'     => Sanitizer::STRING,
		] );

		$params = Sanitizer::sanitize( $params, $rules );
		$params = apply_filters( "gemcrm/url/index/query", $params );
	
		$page =  $params['page'] ?? 0;
		$per_page =  $params['per_page'] ?? 15;
		$campaign_id =  $params['campaign_id'] ?? false;
		$contact_id =  $params['contact_id'] ?? false;
		$search =  $params['search'] ?? '';
		$order =  $params['order'] ?? 'desc';
		$order_by =  $params['order_by'] ?? 'created_at';
	
		if ( $per_page > 100 ) {
			throw new GemCrmException( esc_html__( 'The maximum value of per_page is 100.', 'gemcrm' ) );
		}
		
		if ( ! in_array( strtoupper( $order ), [ 'ASC', 'DESC' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order direction.', 'gemcrm' ) );
		}
		if ( ! in_array( $order_by, [ 'url', 'id', 'campaign_id', 'contact_id', 'created_at', 'updated_at', 'count' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order column.', 'gemcrm' ) );
		}
	
	
		// Optional: Search
		if ( $search ) {
			$qb->where( 'url.url', 'LIKE', "%{$search}%" );
		}
		
		if ( $campaign_id ) {
			$qb->where( 'url.campaign_id', 'LIKE', $campaign_id );
		}

		if ( $contact_id ) {
			$qb->where( 'url.contact_id', 'LIKE', $contact_id );
		}

		$qb->order_by( $order_by, strtoupper( $order ) );
        $qb->group_by( [ 'url.id' ] );
		// wp_send_json($qb->dump());
		// Pagination
		$data = $qb->paginate( $page, $per_page, 'url.id', true );
	
		// Wrapping results
		$data['records'] = static::collection_wrapper( $data['records'] ?? [] );
	
		return $data;
	}

	public static function get_id( string $url ) : bool {
		return static::ins()->qb()->where( 'url.url', '=', $url )->value( 'url.id' );
	}

	public static function exists( string $url ) : bool {
		return $qb = static::ins()->qb()->where( 'url.url', '=', $url )->count() > 0;
	}

	public static function id_exists( int $id ) : bool {
		return $qb = static::ins()->qb()->where( 'url.id', '=', $id )->count() > 0;
	}

	public static function add( string $url, int $contact_id, int $campaign_id, int $log_id, bool $initial = false ) : void {
		try {
			$data = static::by_url( $url, $contact_id, $campaign_id, $log_id );
			$id = $data['id'];
			static::ins()->qb()
				->where( 'url.id', '=', $data['id'] )
				->update( [
					'count' => $initial ? 0 : $data['count'] + 1,
					'updated_at' => current_time( 'mysql', true  ),
				] );
		}
		catch ( GemCrmException $e ) {
			static::ins()->insert( [
				'contact_id'  => $contact_id,
				'campaign_id' => $campaign_id,
				'log_id' => $log_id,
				'url' => $url,
				'count' => 0,
				'created_at' => current_time( 'mysql', true  ),
				'updated_at' => current_time( 'mysql', true  ),
			] );
		}
	}

	public static function update( string $url, int $contact_id, int $campaign_id, int $log_id ) : void {
		try {
			$data = static::by_url( $url, $contact_id, $campaign_id, $log_id );
			$id = $data['id'];

			QueryBuilder::ins()->create( 'gemcrm_url_click_logs', [
				'url_id' => $id,
				'ip' => '',
				'user_agent' => isset( $_SERVER['HTTP_USER_AGENT'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ) : '',
				'updated_at' => current_time( 'mysql', true  ),
			] );

			static::ins()->qb()
				->where( 'url.id', '=', $id )
				->update( [
					'count' => $data['count'] + 1,
					'updated_at' => current_time( 'mysql', true  ),
				] );
		}
		catch ( GemCrmException $e ) {}
	}

	public static function url_redirect() : void {
		global $gemcrm_settings;
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended 
		$data = Sanitizer::sanitize( $_GET, [
			'gemcrm_action' => [ Sanitizer::STRING, 50 ],
			'ct'            => Sanitizer::INT,
			'cm'            => Sanitizer::INT,
			'at'            => Sanitizer::INT,
			'url'           => Sanitizer::STRING,
		] );

		if ( 'redirect' !== ( $data['gemcrm_action'] ?? false ) )
			return;

		$contact_id   = absint( $data['ct'] ?? 0 );
		$campaignt_id = absint( $data['cm'] ?? 0 );
		$log_id = absint( $data['at'] ?? 0 );
		$url = $data['url'] ?? '';
		try{
			$data = Campaign::single( $campaignt_id );
			$is_enable_utm = $data['meta']['enable_utm_params'] ?? false;
			$_utm_params = $data['meta']['utm_params'];
			
			$utm_params = [];
			foreach( $_utm_params as $key => $val ) {
				$utm_params['utm_' . $key] = $val;
			}

			static::update( $url, $contact_id, $campaignt_id, $log_id );

			if ( $is_enable_utm )
				$url .= ( false !== strpos( $url, '?' ) ? '&' : '?' ) . http_build_query( $utm_params );
		}
		catch( Throwable $e ) {}

		wp_redirect( $url );
		exit;
	}
}