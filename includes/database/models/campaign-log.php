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
 * Class log.
 *
 * Handles log. operations: CRUD, queries, permissions, media, etc.
 */
class CampaignLog extends Model {

	protected string $table = 'gemcrm_campaign_logs';
	protected ?string $alias = 'l';
	
	public static function schema() : array {
		return [
				'id'           => Sanitizer::INT,
				'status'   => Sanitizer::STRING,
				'title'   => Sanitizer::STRING,
				'campaign_id'  => Sanitizer::INT,
				'attempt_number'  => Sanitizer::INT,
				'started_at'   => Sanitizer::STRING,
				'completed_at'   => Sanitizer::STRING,
			];
	}
	/**
	 * Format and sanitize log data.
	 *
	 * @param array $log
	 * @return array
	 */
	public static function wrapper( array $log ) : array {
		
		$log['title'] = 'SCHEDULE ID: #' . $log['id'] . ', [' . $log['started_at'] . ']';
		$log['status'] = empty( $log['completed_at'] ?? null )
					? 'in-progress' : 'completed';
		return apply_filters( 
			'gemcrm/log/wrapper/single', 
			Sanitizer::sanitize( $log, static::schema() )
		);
	}

	/**
	 * Apply wrapper to a list of logs.
	 *
	 * @param array $logs
	 * @return array
	 */
	public static function collection_wrapper( ?array $logs ) : array {
		$data = [];
		foreach ( $logs as $log ) {
			$data[] = static::wrapper( $log );
		}
		return apply_filters( 'gemcrm/log/wrapper/collection', $data );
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

		$rules = apply_filters( "gemcrm/log/index/sanitization_rules", [
			'page'         => Sanitizer::INT,
			'per_page'     => Sanitizer::INT,
			'campaign_id'  => Sanitizer::INT,
		] );

		$params = Sanitizer::sanitize( $params, $rules );
		$params = apply_filters( "gemcrm/log/index/query", $params );
	
		$page =  $params['page'] ?? 0;
		$per_page =  $params['per_page'] ?? 15;
		$campaign_id =  $params['campaign_id'] ?? false;
	
		if ( $per_page > 100 ) {
			throw new GemCrmException( esc_html__( 'The maximum value of per_page is 100.', 'gemcrm' ) );
		}
	
		if ( $campaign_id ) {
			$qb->where( 'l.campaign_id', 'LIKE', $campaign_id );
		}

		$qb->order_by( 'l.started_at', 'DESC' );
		// wp_send_json($qb->dump());
		// Pagination
		$data = $qb->paginate( $page, $per_page );
	
		$data['records'] = static::collection_wrapper( $data['records'] ?? [] );
	
		return $data;
	}

	public static function exists( int $campaign_id ) : bool {
		return static::ins()->qb()->where( 'l.campaign_id', '=', $campaign_id )->count() > 0;
	}

	public static function get( int $campaign_id, ?int $log_id = null ) : bool {
		$qb = static::ins()
			->qb()
			->where( 'l.campaign_id', '=', $campaign_id );
		if ( ! is_null( $log_id ) )
			$qb->where( 'l.id', '=', $log_id );

		if ( empty( $data = $qb->first() ) ) {
			throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
		}
		return static::wrapper( $data );
	}

	public static function attempt_count( int $campaign_id ) : int {
		return static::ins()
			->qb()
			->where( 'l.campaign_id', '=', $campaign_id )
			->count();
	}

	public static function create( int $campaign_id ) : ?int {
		$attempt = static::attempt_count( $campaign_id );
		return static::ins()->insert( [
			'campaign_id' => $campaign_id,
			'attempt_number' => $attempt + 1,
			'started_at' => current_time( 'mysql', true  ),
		] );
	}

	public static function update( int $campaign_id, int $log_id ) : ?int {
		static::ins()->qb()
			->where( 'l.id', '=', $log_id )
			->update( [
				'completed_at' => current_time( 'mysql', true  ),
			] );
			return $log_id;
	}

}