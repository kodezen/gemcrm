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
use Throwable;
use ActionScheduler;
use ActionScheduler_Store;
use DateTime;
use GemCrm\RegisterPostType;
/**
 * Class Campaign
 *
 * Handles email_campaign operations: CRUD, queries, permissions, media, etc.
 */
class Campaign extends Model {
	public const TYPE = 'campaign';
	public const SUBSCRIBER_CLASS = Campaign\Contacts::class;
	protected ?int $parent_id = null;
	protected string $table = 'gemcrm_email_campaigns';
	protected ?string $alias = 'cmp';
	protected static array $labels = [ 
		'draft', 'pending', 
		'scheduled', 'archived', 
		'processing',   'purged', 'incomplete',
	];

	public function qb() : ?QueryBuilder {
		$this->qb = parent::qb()->where( 'cmp.type', '=', static::TYPE );
		if ( ! is_null( $this->parent_id ) )
			$this->qb->where( 'cmp.parent_id', '=', $this->parent_id );
		return $this->qb;
	}

	public function insert( array $data ) {
		$data['parent_id'] = $this->parent_id;
		$data['type'] = static::TYPE;
		return parent::insert( $data );
	}

	/**
	 * Check if a email_campaign exists by ID.
	 *
	 * @param int $id
	 * @return bool
	 */
	public static function exists( int $id ) : bool {
		return $qb = static::ins()->qb()->where( 'cmp.id', '=', $id )->count() > 0;
	}
	
	public static function schema() : array {
		return array_merge( 
			[
				'id'                  => Sanitizer::INT,
				'user_id'             => Sanitizer::INT,
				'template_id'         => Sanitizer::INT,
				'log_id'         	  => Sanitizer::INT,
				
				'status'              => [ Sanitizer::STRING, 50 ],
				'type'                => [ Sanitizer::STRING, 50 ],
				'title'               => [ Sanitizer::STRING, 255 ],
				'subject'             => [ Sanitizer::STRING, 255 ],
				'pre_header'          => [ Sanitizer::STRING, 255 ],
				'scheduled_at'        => [ Sanitizer::STRING, 255 ],
				'end_at'              => [ Sanitizer::STRING, 255 ],
				'body'                => Sanitizer::HTML,
				'body_rendered'       => Sanitizer::HTML,

				'meta.enable_ab_testing'     => Sanitizer::BOOL,
				'meta.ab_testing.*.subject'  => [ Sanitizer::STRING, 255 ],
				'meta.ab_testing.*.priority' => Sanitizer::INT,

				'meta.set_custom_from_and_replyto' => Sanitizer::BOOL,
				'meta.custom_from.name' => [ Sanitizer::STRING, 255 ],
				'meta.custom_from.email' => Sanitizer::STRING,
				'meta.custom_replyto.name' => [ Sanitizer::STRING, 255 ],
				'meta.custom_replyto.email' => Sanitizer::STRING,

				'meta.enable_utm_params' => Sanitizer::BOOL,
				'meta.utm_params.source' => [ Sanitizer::STRING, 255 ],
				'meta.utm_params.medium' => [ Sanitizer::STRING, 255 ],
				'meta.utm_params.name' => [ Sanitizer::STRING, 255 ],
				'meta.utm_params.term' => [ Sanitizer::STRING, 255 ],
				'meta.utm_params.content' => [ Sanitizer::STRING, 255 ],

				'created_at'          => [ Sanitizer::STRING, 255 ],
				'updated_at'          => [ Sanitizer::STRING, 255 ],
				'creator.name'      => [ Sanitizer::STRING, 255 ],
				'creator.email'     => [ Sanitizer::STRING, 255 ],
			], 
			static::prefix_schema( 'included_lists.*.', ListModel::class ),
			static::prefix_schema( 'excluded_lists.*.', ListModel::class ),
			static::prefix_schema( 'included_tags.*.', Tag::class ),
			static::prefix_schema( 'excluded_tags.*.', Tag::class ),
			static::prefix_schema( 'labels.*.', Label::class ),
		);
	}
	/**
	 * Format and sanitize email_campaign data.
	 *
	 * @param array $email_campaign
	 * @return array
	 */
	public static function wrapper( array $email_campaign ) : array {
		$email_campaign['meta']  = json_decode( $email_campaign['meta'] ?? '{}', true );
		$email_campaign['included_lists'] = json_decode( '[' . ( $email_campaign['included_lists'] ?? '' ) . ']', true );
		$email_campaign['excluded_lists'] = json_decode( '[' . ( $email_campaign['excluded_lists'] ?? '' ) . ']', true );
		$email_campaign['included_tags'] = json_decode( '[' . ( $email_campaign['included_tags'] ?? '' ) . ']', true );
		$email_campaign['excluded_tags'] = json_decode( '[' . ( $email_campaign['excluded_tags'] ?? '' ) . ']', true );
		$email_campaign['labels'] = json_decode( '[' . ( $email_campaign['labels'] ?? '' ) . ']', true );
		$email_campaign['creator'] = json_decode(  $email_campaign['creator'] ?? '' , true );
		$email_campaign['log_id'] = absint( $email_campaign['log_id'] ?? 0 );

		$email_campaign['body_rendered'] = apply_filters(
			'the_content',
			$email_campaign['body'] ?? '' 
		);

		return apply_filters( 
			'gemcrm/email_campaign/wrapper/single', 
			Sanitizer::sanitize( $email_campaign, static::schema() )
		);
	}

    public static function export_wrapper( array $email_campaign ) : array {
		$email_campaign['meta']  = json_decode( $email_campaign['meta'] ?? '{}', true );
		return $email_campaign;
	}

    public static function import_before_create( array $email_campaign ) : array {
		unset( $email_campaign['status'] );
		return $email_campaign;
	}

	/**
	 * Apply wrapper to a list of email_campaigns.
	 *
	 * @param array $email_campaigns
	 * @return array
	 */
	public static function collection_wrapper( ?array $email_campaigns ) : array {
		$data = [];
		foreach ( $email_campaigns as $email_campaign ) {
			$data[] = static::wrapper( $email_campaign );
		}
		return apply_filters( 'gemcrm/email_campaign/wrapper/collection', $data );
	}

	/**
	 * Join user-related info to email_campaign query.
	 *
	 * @param QueryBuilder $qb
	 * @param int|null $user_id
	 * @return void
	 */
	public static function add_user_info_query( QueryBuilder $qb, ?int $user_id ) : void {
		$selects = [ 
			'cmp.*', 
			'creator' => fn( QueryBuilder $u ) : QueryBuilder => $u->select( [
					'JSON_OBJECT("name", u.display_name, "email", u.user_email)'
				])
				 ->from(
				 'users', 'u' 
				 )
				 ->where_column( 'cmp.user_id', '=', 'u.ID' ),
			
			'included_lists' => fn( QueryBuilder $l ) : QueryBuilder => $l->select( [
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
					$l1->select( [ 'ctr1.term_id' ] )
						->from( 'gemcrm_campaign_contact_terms', 'ctr1' )
						->where( 'ctr1.type', '=', 'list' )
						->where( 'ctr1.action', '=', 'include' )
						->where_column( 'ctr1.campaign_id', '=', 'cmp.id' )
				 ) )
			, 
			
			'excluded_lists' => fn( QueryBuilder $l ) : QueryBuilder => $l->select( [
					"GROUP_CONCAT(JSON_OBJECT(
						'id', lse.id,
						'user_id', lse.user_id,
						'status', lse.status,
						'type', lse.type,
						'title', lse.title,
						'slug', lse.slug,
						'internal_subtitle', lse.internal_subtitle,
						'use_gdo_setting', lse.use_gdo_setting,
						'meta', lse.meta,
						'created_at', lse.created_at,
						'updated_at', lse.updated_at
					))"
				])
				 ->from( 'gemcrm_labels', 'lse' )
				 ->where_in_subquery( 'lse.id', fn( QueryBuilder $l1 ) : QueryBuilder => (
					$l1->select( [ 'ctr2.term_id' ] )
						->from( 'gemcrm_campaign_contact_terms', 'ctr2' )
						->where( 'ctr2.type', '=', 'list' )
						->where( 'ctr2.action', '=', 'exclude' )
						->where_column( 'ctr2.campaign_id', '=', 'cmp.id' )
				 ) )
			, 

			'included_tags' => fn( QueryBuilder $t ) : QueryBuilder => $t->select( [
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
					$t1->select( [ 'ctr3.term_id' ] )
						->from( 'gemcrm_campaign_contact_terms', 'ctr3' )
						->where( 'ctr3.type', '=', 'tag' )
						->where( 'ctr3.action', '=', 'include' )
						->where_column( 'ctr3.campaign_id', '=', 'cmp.id' )
				 ) )
			, 
			'excluded_tags' => fn( QueryBuilder $t ) : QueryBuilder => $t->select( [
					"GROUP_CONCAT(JSON_OBJECT(
						'id', tg2.id,
						'user_id', tg2.user_id,
						'status', tg2.status,
						'type', tg2.type,
						'title', tg2.title,
						'slug', tg2.slug,
						'internal_subtitle', tg2.internal_subtitle,
						'use_gdo_setting', tg2.use_gdo_setting,
						'meta', tg2.meta,
						'created_at', tg2.created_at,
						'updated_at', tg2.updated_at
					))"
				])
				 ->from( 'gemcrm_labels', 'tg2' )
				 ->where_in_subquery( 'tg2.id', fn( QueryBuilder $t1 ) : QueryBuilder => (
					$t1->select( [ 'ctr4.term_id' ] )
						->from( 'gemcrm_campaign_contact_terms', 'ctr4' )
						->where( 'ctr4.type', '=', 'tag' )
						->where( 'ctr4.action', '=', 'exclude' )
						->where_column( 'ctr4.campaign_id', '=', 'cmp.id' )
				 ) )
			, 
			'labels' => fn( QueryBuilder $t ) : QueryBuilder => $t->select( [
					"GROUP_CONCAT(JSON_OBJECT(
						'id', lbl1.id,
						'user_id', lbl1.user_id,
						'status', lbl1.status,
						'type', lbl1.type,
						'title', lbl1.title,
						'slug', lbl1.slug,
						'meta', lbl1.meta,
						'created_at', lbl1.created_at,
						'updated_at', lbl1.updated_at
					))"
				])
				 ->from( 'gemcrm_labels', 'lbl1' )
				 ->where_in_subquery( 'lbl1.id', fn( QueryBuilder $t1 ) : QueryBuilder => (
					$t1->select( [ 'clr.label_id' ] )
						->from( 'gemcrm_label_campaign_relations', 'clr' )
						->where_column( 'clr.campaign_id', '=', 'cmp.id' )
				 ) )
			, 
		];
		$qb->select( $selects );
	}

	/**
	 * Get email_campaign by ID.
	 *
	 * @param int $email_campaign_id
	 * @param string|null $status
	 * @param callable|null $cb
	 * @param int|null $user_id
	 * @return array|null
	 *
	 * @throws GemCrmException
	 */
	public static function by_id( int $email_campaign_id, ?int $user_id = null, bool $exclude_stats = false ) : ?array {
		$qb = static::ins()->qb();

		static::add_user_info_query( $qb, $user_id );

		$qb->where( 'cmp.id', '=', $email_campaign_id );
		
		if ( empty( $data = $qb->first() ) ) {
			throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
		}
		return $exclude_stats ? static::wrapper( $data ) : array_merge(
			static::wrapper( $data ),
			[
				'contact_count' => static::contact_count( $email_campaign_id )
			],
		);
	}

	public static function random() : ?array {
		$qb = QueryBuilder::ins()
			->select( [ 'cmp.*' ] )
			->from( 'gemcrm_email_campaigns', 'cmp' );
		$qb->where( 'cmp.status', '=', 'processing' );
		$qb->order_by( 'updated_at', 'ASC' );
		if ( empty( $data = $qb->first() ) ) {
			throw new GemCrmException( esc_html( __( 'No scheduled campaign found.', 'gemcrm' ) ), 404 );
		}
		$data['meta']  = json_decode( $data['meta'] ?? '{}', true );
		$data['body_rendered'] = apply_filters(
			'the_content',
			$data['body'] ?? '' 
		);
		return $data;
	}

	public static function single( int $email_campaign_id ) : ?array {
		$qb = QueryBuilder::ins()
			->select( [ 'cmp.*' ] )
			->from( 'gemcrm_email_campaigns', 'cmp' );
		$qb->where( 'cmp.id', '=', $email_campaign_id );
		if ( empty( $data = $qb->first() ) ) {
			throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
		}
		$data['meta']  = json_decode( $data['meta'] ?? '{}', true );
		$data['body_rendered'] = apply_filters(
			'the_content',
			$data['body'] ?? '' 
		);
		return $data;
	}

	/**
	 * Campaign index query with filters, ordering, pagination.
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

		$rules = apply_filters( "gemcrm/email_campaign/index/sanitization_rules", [
			'page'         => Sanitizer::INT,
			'per_page'     => Sanitizer::INT,
			'search'       => Sanitizer::STRING,
			'status'       => Sanitizer::STRING,
			'search_col'   => Sanitizer::STRING,
			'order'        => Sanitizer::STRING,
			'order_by'     => Sanitizer::STRING,
			'label_ids.*'  => Sanitizer::INT,
			'export'       => Sanitizer::BOOL,
			'cols'         => Sanitizer::STRING,
		] );

		$params = Sanitizer::sanitize( $params, $rules );
		$params = apply_filters( "gemcrm/email_campaign/index/query", $params );
	
		$page =  $params['page'] ?? 0;
		$per_page =  $params['per_page'] ?? 15;
		$search =  $params['search'] ?? '';
		$status =  $params['status'] ?? '';
		$order =  $params['order'] ?? 'desc';
		$order_by =  $params['order_by'] ?? 'created_at';
		$search_col = $params['search_col'] ?? 'title';
		$label_ids = $params['label_ids'] ?? false;
		$export = $params['export'] ?? false;
		$cols = $params['cols'] ?? false;
	
		if ( $per_page > 100 ) {
			throw new GemCrmException( esc_html__( 'The maximum value of per_page is 100.', 'gemcrm' ) );
		}
		if ( ! in_array( $search_col, [ 'created_at', 'updated_at', 'title', 'subject', 'pre_header', 'body', 'scheduled_at' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid search column.', 'gemcrm' ) );
		}
		if ( $status && ! in_array( $status, static::$labels, true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid email_campaign status.', 'gemcrm' ) );
		}
		if ( ! in_array( strtoupper( $order ), [ 'ASC', 'DESC' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order direction.', 'gemcrm' ) );
		}
		if ( ! in_array( $order_by, [ 'created_at', 'updated_at', 'title', 'subject', 'pre_header', 'body', 'scheduled_at' ], true ) ) {
			throw new GemCrmException( esc_html__( 'Invalid order column.', 'gemcrm' ) );
		}

		if ( $label_ids ) {
			$qb
			->join( 
				'gemcrm_label_campaign_relations', 
				'cr', 
				'cr.campaign_id = cmp.id'
			)
			->where_in( 'cr.label_id', $label_ids );
		}

		// Optional: Status
		if ( $status ) {
			$qb->where( 'cmp.status', '=', $status );
		}
	
		// Optional: Search
		if ( $search ) {
			$qb->where( 'cmp.' . $search_col, 'LIKE', "%{$search}%" );
		}

		$qb->order_by( $order_by, strtoupper( $order ) );
        $qb->group_by( [ 'cmp.id' ] );
		// wp_send_json($qb->dump());
		// Pagination
		$data = $qb->paginate( $page, $per_page, 'cmp.id', true );
	
		// Wrapping results
		$data['records'] = static::collection_wrapper( $data['records'] ?? [] );
	
		if ( $export ) {
			$export = static::ins()->export();
			$export->qb = $qb;
			$export->select( [ 'cmp.*' ] );
			$export->as_json();
		}
		return $data;
	}

	public static function mark_as( int $email_campaign_id, string $status, array $data = [] ) : void {
		if( ! in_array( $status, static::$labels ) )
			throw new GemCrmException( esc_html__( 'Invalid status.', 'gemcrm' ) );

		static::ins()->qb()
			->where( 'cmp.id', '=', $email_campaign_id )
			->update( array_merge( [
				'status' => $status
			], $data ) );
		
		do_action(
			"gemcrm/email_campaign/mark_as", 
			$email_campaign_id,
			$status
		);
	}
	
	public static function running( Campaign\Sender $sender ) : void {
		// 
	}

	public static function completed( Campaign\Sender $sender ) : void {
		static::mark_as( $sender->campaign_id, 'archived' );
		static::unschedule( $sender->campaign_id );

		CampaignLog::update( $sender->campaign_id, $sender->log_id );
	}

	public static function recurring_interval( array $data ) : float {
		return 60;
	}

	protected static function add_start_and_end_datetime(
		?int $delay = null, 
		?string $time_range_start = null, 
		?string $time_range_end = null, 
		?array $allowed_days = [], 
		bool $specific_days_only = false
	) : DateTime {
		$current_date = new DateTime();

		if ( $delay ) {
			$current_date->modify( "+{$delay} days" );
		}

		if ( $time_range_start && $time_range_end ) {
			$start_date = new DateTime( $time_range_start );
			$end_date = new DateTime( $time_range_end );

			if ( $current_date < $start_date ) {
				return $start_date; 
			} elseif ( $current_date > $end_date ) {
				return $end_date;
			} else {
				return $current_date;
			}
		}

		if ( $specific_days_only && ! empty( $allowed_days ) ) {
			$current_day = $current_date->format( 'D' );

			if ( ! in_array( $current_day, $allowed_days ) ) {
				$days_of_week = [ 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun' ];
				$current_day_index = array_search( $current_day, $days_of_week );
				$allowed_day_index = null;

				foreach ( $days_of_week as $index => $day ) {
					if ( in_array( $day, $allowed_days ) && $index > $current_day_index ) {
						$allowed_day_index = $index;
						break;
					}
				}

				if ( $allowed_day_index !== null ) {
					$days_to_add = (
						$allowed_day_index - $current_day_index + 7
					) % 7;
					$current_date->modify( "+{$days_to_add} days" );
				}
			}
		}

		return $current_date;
	}

	public static function unschedule( int $id ) : void {
		$hook = 'gemcrm/queue/email_campaign';
		$args = [
			'campaign_id' => $id,
		];
		$q_args = [
			'hook'     => $hook,
			'args'     => $args,
			'orderby'  => 'date',
			'order'    => 'DESC',
			'status'   => ActionScheduler_Store::STATUS_RUNNING
		] ;
		try {
			if( 
				$action_id = ActionScheduler::store()
					->query_action( $q_args )
			)
				ActionScheduler::store()->delete_action( $action_id );
		}
		catch ( Throwable $e ) {}
	}

	public static function update_recurring_action_if_changed(
		int $id, 
		DateTime $new_date_time, 
		float $interval= 60
	) : void {
		$hook = 'gemcrm/queue/email_campaign';
		$args = [
			'campaign_id' => $id,
		];
		$actions = as_get_scheduled_actions( [
			'hook'     => $hook,
			'args'     => $args,
			'status'   => ActionScheduler_Store::STATUS_PENDING,
			'per_page' => 1,
		] );

		if ( empty( $actions ) ) {
			as_schedule_recurring_action(
				$new_date_time->getTimestamp(),
				$interval,
				$hook,
				$args
			);
			return;
		}

		$action = reset( $actions );
		$schedule = $action->get_schedule();
		if ( ! $schedule )
			return;

		$old_timestamp = $schedule->next()->getTimestamp();
		// var_dump( $old_timestamp );
		$new_timestamp = $new_date_time->getTimestamp();
		if ( $old_timestamp !== $new_timestamp ) {
			as_unschedule_action( $hook, $args );
			as_schedule_recurring_action(
				$new_timestamp,
				$interval,
				$hook,
				$args
			);
		}
	}

	protected static function prepare_schema( 
		?int $email_campaign_id, 
		array $data, 
		?int $actor_user_id = null
	) : array {
		return [
			'status'              => [ Sanitizer::STRING, 50 ],
			'type'                => [ Sanitizer::STRING, 50 ],
			'title'               => [ Sanitizer::STRING, 255 ],
			'subject'             => [ Sanitizer::STRING, 255 ],
			'pre_header'          => [ Sanitizer::STRING, 255 ],
			'scheduled_at'        => [ Sanitizer::STRING, 255 ],
			'body'                => [ Sanitizer::HTML, 200000 ],

			'include_tag_ids.*'           => Sanitizer::INT,
			'include_list_ids.*'          => Sanitizer::INT,
			'exclude_tag_ids.*'           => Sanitizer::INT,
			'exclude_list_ids.*'          => Sanitizer::INT,
			'label_ids.*'                 => Sanitizer::INT,

			'meta.enable_ab_testing'     => Sanitizer::BOOL,
			'meta.ab_testing.*.subject'  => [ Sanitizer::STRING, 255 ],
			'meta.ab_testing.*.priority' => Sanitizer::INT,

			'meta.set_custom_from_and_replyto' => Sanitizer::BOOL,
			'meta.custom_from.name' => [ Sanitizer::STRING, 255 ],
			'meta.custom_from.email' => Sanitizer::STRING,
			'meta.custom_replyto.name' => [ Sanitizer::STRING, 255 ],
			'meta.custom_replyto.email' => Sanitizer::STRING,

			'meta.enable_utm_params' => Sanitizer::BOOL,
			'meta.utm_params.source' => [ Sanitizer::STRING, 255 ],
			'meta.utm_params.medium' => [ Sanitizer::STRING, 255 ],
			'meta.utm_params.name' => [ Sanitizer::STRING, 255 ],
			'meta.utm_params.term' => [ Sanitizer::STRING, 255 ],
			'meta.utm_params.content' => [ Sanitizer::STRING, 255 ],
		];
	}

	protected static function prepare_data( 
		?int $email_campaign_id, 
		array $data, 
		?array $old_data 
	) : ?array {
		RegisterPostType::sync_template( $old_data['template_id'] ?? null, $data );
		return $data;
	}

	protected static function prepare( ?int $email_campaign_id, array $data, ?int $actor_user_id = null, ?array &$asso_ids = [], ?array &$label_ids = [] ) : ?array {
		$data = Sanitizer::sanitize( $data, static::prepare_schema( 
			$email_campaign_id, 
			$data, 
			$actor_user_id
		) );

		$asso_ids = array_intersect_key(
			$data,
			array_flip( $asso_keys = [
				'include_tag_ids',
				'include_list_ids',
				'exclude_tag_ids',
				'exclude_list_ids',
			] )
		);
		$label_ids = $data['label_ids'] ?? [];
		unset( $data['label_ids'] );
		foreach( $asso_keys as $asso_key ) {
			unset( $data[$asso_key] );
		}

		$old_data = empty( $email_campaign_id ) ? [] : static::by_id( $email_campaign_id, null, true );

		if(  empty( $email_campaign_id ) && empty( $data['title'] ) )
			throw new GemCrmException( esc_html__( 'Campaign title is required.', 'gemcrm' ), 400 );

		// if( 
		// 	! empty( $email_campaign_id ) && 
		// 	empty( $old_data['subject'] ) && 
		// 	empty( $data['subject'] ) 
		// )
		// 	throw new GemCrmException( esc_html__( 'Email subject is required.', 'gemcrm' ), 400 );

		if ( isset( $data['status'] ) && ! in_array( $data['status'], [ 'pending', 'draft', 'scheduled' ], true ) ) 
			throw new GemCrmException( esc_html__( 'Invalid email_campaign status.', 'gemcrm' ) );

		$data = static::default_data( $data, $old_data );
		$data['updated_at'] = current_time( 'mysql', true  );

		if ( 
			empty( $old_data['scheduled_at'] ) || 
			'pending' === strtolower( $data['status'] ?? '' )
		)
			$data['scheduled_at'] = current_time( 'mysql', true  );

		if ( empty( $email_campaign_id ) ) {
			$data['user_id']    = empty( $actor_user_id ) ? get_current_user_id() : $actor_user_id;
			$data['created_at'] = current_time( 'mysql', true  );
		}

		$data = static::prepare_data( 
			$email_campaign_id, 
			$data, 
			$old_data 
		);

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
	
	public static function attach_sub_items( int $email_campaign_id, array $assoc_ids ) : void {
		$asso_keys = [
			'include_tag_ids'  => [ Tag::class, 'include' ],
			'include_list_ids' => [ ListModel::class, 'include' ],
			'exclude_tag_ids'  => [ Tag::class, 'exclude' ],
			'exclude_list_ids' => [ ListModel::class, 'exclude' ],
		];
		
		foreach( $assoc_ids as $key => $ids ) {
			if ( ! empty( $info = $asso_keys[$key] ?? '' ) ) {
				$info[0]::attach_to_campaign( $email_campaign_id, $info[1], $ids );
			}
		}
	}
	public static function sync_labels( int $campaign_id, array $label_ids ) : void {
		if( empty( $label_ids ) )
			return;
		
		QueryBuilder::ins()
			->from( 'gemcrm_label_campaign_relations' )
			->where( 'campaign_id', '=', $campaign_id )
			->delete();
		
		$label_ids = QueryBuilder::ins()
			->from( 'gemcrm_labels' )
			->where_in( 'id', $label_ids )
			->values( 'id' );
			// wp_send_json($label_ids);
		foreach( $label_ids as $label_id ) {
			QueryBuilder::ins()
				->create( 'gemcrm_label_campaign_relations', [
					'campaign_id' => $campaign_id,
					'label_id'    => $label_id,
				] );
		}
		
	}
	public static function create( array $data, ?int $actor_user_id = null ) : ?array {
		$asso_ids = [];
		// Insert email_campaign
		$id = static::ins()->insert(
			static::prepare( null, $data, $actor_user_id, $asso_ids, $label_ids )
		);

		if ( empty( $id ) ) {
			throw new GemCrmException( esc_html__( 'Could not create email_campaign.', 'gemcrm' ), 500 );
		}

		static::attach_sub_items( $id, $asso_ids );
		static::sync_labels( $id, $label_ids );

		do_action(
			"gemcrm/email_campaign/created", 
			$id = intval( $id ), 
			$data_ = static::by_id( $id )
		);

		if ( in_array( $data_['status'], [ 'pending', 'scheduled' ], true ) )
			static::update_recurring_action_if_changed(
				$id,
				new DateTime( $data_['scheduled_at'] ),
				static::recurring_interval( $data_ )
			);
		else
			static::unschedule( $id );

		return $data_;
	}
	
	/**
	 * Update an existing email_campaign.
	 *
	 * @param int $email_campaign_id
	 * @param array $data
	 * @param int|null $user_id
	 * @param bool $is_created
	 * @return int|null
	 *
	 * @throws GemCrmException
	 */
	public static function update( int $email_campaign_id, array $data, ?int $user_id = null ) : ?array {
		$asso_ids = [];
		$data = static::prepare( $email_campaign_id, $data, $user_id, $asso_ids, $label_ids );
		unset( $data['body_rendered'] );
		$is_updated =  static::ins()->qb()
			->where( 'cmp.id', '=', $email_campaign_id )
			->update(
				$data
			);

		if ( empty( $is_updated ) ) {
			throw new GemCrmException( esc_html__( 'Could not find email_campaign.', 'gemcrm' ), 500 );
		}
		
		static::attach_sub_items( $email_campaign_id, $asso_ids );
		static::sync_labels( $email_campaign_id, $label_ids );

		do_action(
			"gemcrm/email_campaign/updated", 
			$email_campaign_id, 
			$data_ = static::by_id(  $email_campaign_id )
		);

		if ( in_array( $data['status'], [ 'pending', 'scheduled' ], true ) )
			static::update_recurring_action_if_changed(
				$email_campaign_id,
				new DateTime( $data_['scheduled_at'] ),
				static::recurring_interval( $data_ )
			);
		else
			static::unschedule( $email_campaign_id );

		return $data_;

	}

	/**
	 * Delete a email_campaign and related media.
	 *
	 * @param int $email_campaign_id
	 * @return bool
	 *
	 * @throws GemCrmException
	 */
    public static function delete( int $email_campaign_id ) : bool {
		// 2nd: delete 
        $deleted = static::ins()->qb()
            ->where( 'cmp.id', '=', $email_campaign_id )
			->delete();
		if ( ! $deleted ) {
			throw new GemCrmException( esc_html__( 'Data can\'t be deleted.', 'gemcrm' ), 400 );
		}
		
		QueryBuilder::ins()->from( 'gemcrm_campaign_contact_terms' )
			->where( 'campaign_id', '=', $email_campaign_id )
			->delete();

		QueryBuilder::ins()->from( 'gemcrm_campaign_email_logs' )
			->where( 'campaign_id', '=', $email_campaign_id )
			->delete();
		static::unschedule( $email_campaign_id );
		// Post-delete hook
		do_action( 'gemcrm/email_campaign/deleted', $email_campaign_id, $old_data );
		
		return $deleted;
    }

	/**
	 * Return default email_campaign data with fallback meta values.
	 *
	 * @param array $data
	 * @param int|null $category_id
	 * @return array
	 */
    public static function default_data( array $data, ?array $old = null ) : array {
        if ( ! empty( $old ) )
			unset(
				$old['creator'],
				$old['labels'],
				$old['included_lists'],
				$old['excluded_lists'],
				$old['included_tags'],
				$old['excluded_tags']
			);

		return apply_filters( 
			'gemcrm/email_campaign/default_data', 
			wp_parse_args( $data, ! empty( $old ) ? $old : [
				'status'       => 'draft',
				'type'         => 'campaign',
				'title'        => '',
				'subject'      => '',
				'pre_header'   => '',
				'scheduled_at' => '',
				'body'         => '',

				'meta' => [
					'enable_ab_testing' => false,
					'ab_testing' => [],

					'set_custom_from_and_replyto' => false,
					'custom_from' => [
						'name'  => '',
						'email' => '',
					],
					'custom_replyto' => [
						'name'  => '',
						'email' => '',
					],

					'enable_utm_params' => false,
					'utm_params' => [
						'source'  => '',
						'medium'  => '',
						'name'    => '',
						'term'    => '',
						'content' => '',
					],
				],
			] ) 
		);
    }

    public static function update_email_log( 
		int $campaign_id, 
		int $contact_id, 
		int $log_id, 
		array $data, 
		bool $tried = false
	) : bool {
		$allowed_fields = [
			'status', 'is_opened', 
			'email', 'title', 'subject', 
			'body', 'token'
		];
		$data = array_intersect_key(
			$data,
			array_flip( $allowed_fields )
		);
		$data['campaign_id'] = $campaign_id;
		$data['contact_id']  = $contact_id;
		$data['log_id']  = $log_id;
		
		if ( 'sent' === ( $data['status'] ?? '' ) )
			$data['sent_at'] = current_time( 'mysql', true  );
		else 
			unset( $data['sent_at'] );

		$qb = QueryBuilder::ins()
			->from( 'gemcrm_campaign_email_logs' )
			->where( 'campaign_id', '=', $campaign_id )
			->where( 'contact_id', '=', $contact_id )
			->where( 'log_id', '=', $log_id );

		if ( $tried && 'sent' !== ( $data['status'] ?? '' ) )
			$data['tried'] = absint( $qb->value( 'tried' ) ) + 1;
		if ( $qb->count() > 0 ) {
			return $qb->update( $data );
		}
		$data['created_at'] = current_time( 'mysql', true  );
		return QueryBuilder::ins()->create( 'gemcrm_campaign_email_logs', $data );
	}

	public static function contact_count(  int $campaign_id ): ?int {
		$sender = new Campaign\Sender( $campaign_id, 10, true );
		return $sender->contacts
			->ignore_sent()
			->qb()
			->count( 'c.id', true );
	}

	public static function stats( int $campaign_id, ?int $log_id = null ) : array {
		if( ! empty( $log_id ) ) {
			$log_exists = CampaignLog::ins()->qb()
				->where( 'l.id', '=', $log_id )
				->where( 'l.campaign_id', '=', $campaign_id )
				->count() > 0;

			if( ! $log_exists )
				throw new GemCrmException( esc_html__( 'Invalid campaign/log id.', 'gemcrm' ), 400 );
		}
		$add_log_id = fn( QueryBuilder $q ) : QueryBuilder => (
			! empty( $log_id ) ? $q->where( 'log_id', '=', $log_id ) : $q
		);

		$clicked_email_counts = ( 
			$add_log_id(
				QueryBuilder::ins()
					->select( [ 
						'COUNT(CASE WHEN u.count > 1 THEN 1 END)' => 'clicked_email_count',
						'COUNT(CASE WHEN u.count = 0 THEN 1 END)' => 'unclicked_email_count',
						'SUM(u.count)' => 'click_count',
					] )
					->from( 'gemcrm_urls', 'u' )
					->where( 'u.campaign_id', '=', $campaign_id )
			)
			->first() );
		// var_dump($campaign_id);
		$contact_count = static::contact_count( $campaign_id );
		$total_mail_sent =  $add_log_id(
				QueryBuilder::ins()
					->from( 'gemcrm_campaign_email_logs', 'l' )
					->where( 'l.campaign_id', '=', $campaign_id )
					->where( 'l.status', '=', 'sent' )
			)
			->count();

		$email_open_stats = $add_log_id(
				QueryBuilder::ins()
					->select( [ 
						'ROUND(
							(COUNT(CASE WHEN l.is_opened = 1 THEN 1 END) / COUNT(*)) * 100, 
							2
						)' => 'open_rate',
						'COUNT(CASE WHEN l.is_opened = 1 THEN 1 END)' => 'opended', 
						'COUNT(CASE WHEN l.is_opened = 0 THEN 1 END)' => 'not_opended', 
					] )
					->from( 'gemcrm_campaign_email_logs', 'l' )
					->where( 'l.campaign_id', '=', $campaign_id )
			)
			->first();

		$pending_count = $contact_count > $total_mail_sent ? $contact_count - $total_mail_sent : 0;
		return [
			'clicked_counts' => $clicked_email_counts,
			'email_open_stats' => $email_open_stats,
			'total_mail_sent' => $total_mail_sent ?? 0,
			'contact_count' => $contact_count,
			'pending_count' => $pending_count,
		];
	}

	public static function graph(
		?int $campaign_id = null, 
		?int $contact_id = null, 
		?string $from = null, 
		?string $to = null,
		?string $status = null
	) : ?array {
		$qb = QueryBuilder::ins()
			->select( [ 
				'COUNT(*)' => 'total',
				'DATE(created_at)' => 'date_string',
				] )
			->from( 'gemcrm_campaign_email_logs', 'l' );


		if ( $from &&  $to )
			$qb->where_between( 'l.created_at', [ $from, $to ] );
		else if ( $from && ! $to )
			$qb->where( 'l.created_at', '>=', $from );
		else if ( $to && ! $from )
			$qb->where( 'l.created_at', '<=', $to );


		if ( $status )
			$qb->where( 'l.status', '=', $status );
		if ( ! empty( $campaign_id ) )
			$qb->where( 'l.campaign_id', '=', $campaign_id );
		if ( ! empty( $contact_id ) )
			$qb->where( 'l.contact_id', '=', $contact_id );

		$qb->order_by( 'l.id', 'ASC' );
		$qb->group_by( [ 'date_string' ] );
		// wp_send_json($qb->dump());
		return $qb->get();
	}
	
	public static function contacts( int $campaign_id, int $page = 1, int $per_page = 15, ?string $email = null ) : array {
		$sender_ins = new Campaign\Sender( $campaign_id, 10, true );
		$contact_qb = $sender_ins
			->contacts
			->ignore_sent()
			->qb();

		if( ! empty( $email ) )
			$contact_qb->where( 'c.email', 'LIKE', "%{$email}%");
		
		// wp_send_json($sender_ins->log_id);
		return $contact_qb->paginate( $page, $per_page );
	}

	public static function send_test_email( int $campaign_id, string $email ) : bool {
		if ( empty( $email ) )
			throw new GemCrmException( esc_html__( 'Email field is required.', 'gemcrm' ), 400 );
		$contact = [
			'id' => 0,
			'user_id' => 0,
			'status' => 'subscribed',
			'first_name' => 'John',
			'last_name' => 'Doe',
			'phone' => '76876876876',
			'email' => $email,
			'meta' => json_encode( [
				'add_addr_info' => false,
				'addr_line_1'   => '123 Street Name',
				'addr_line_2'   => 'ADDR LINE 2',
				'city'          => 'CITY NAME',
				'state'         => 'CTNM',
				'zip'           => '00000',
				'country'       => 'COUNTRY NAME',
			] ),
			'created_at' => '2025-12-31 03:37:00',
			'updated_at' => '2026-01-05 06:28:42',
		];

		return ( new Campaign\Sender( $campaign_id, 10, true ) )
			->compose( $contact );
	}

	public static function send_email( int $campaign_id, int $contact_id, int $log_id ) : bool {
		$sender =  new Campaign\Sender( $campaign_id, 10, true );
		$contact = $sender->contacts->ignore_sent()->qb()
			->where( 'c.id', '=', $contact_id )
			->first();

		if ( empty( $contact ) )
			throw new GemCrmException( esc_html__( 'Invalid campaign/contact id.', 'gemcrm' ), 400 );

		$log_exists = CampaignLog::ins()->qb()
			->where( 'l.id', '=', $log_id )
			->where( 'l.campaign_id', '=', $campaign_id )
			->count() > 0;

		if( ! $log_exists )
			throw new GemCrmException( esc_html__( 'Invalid campaign/log id.', 'gemcrm' ), 400 );

		$sender->log_id = $log_id;
		return $sender->compose( $contact );
	}

	public static function links( int $campaign_id, ?int $log_id, int $page = 1, int $per_page = 15 ) : array {
		$qb = QueryBuilder::ins()
			->select( [ 'u.url', 'u.log_id', 'SUM(u.count)' => 'clicks' ] )
			->from( 'gemcrm_urls', 'u' )
			->where( 'u.campaign_id', '=', $campaign_id )
			->group_by( [ 'u.url', 'u.log_id' ] )
			->having( 'SUM(u.count)', '>', 0 )
			->order_by( 'clicks', 'DESC' );

		if ( $log_id ) {
			$log_exists = CampaignLog::ins()->qb()
				->where( 'l.id', '=', $log_id )
				->where( 'l.campaign_id', '=', $campaign_id )
				->count() > 0;

			if( ! $log_exists )
				throw new GemCrmException( esc_html__( 'Invalid campaign/log id.', 'gemcrm' ), 400 );

			$qb->where( 'u.log_id', '=', $log_id );
		}

		return ( function( array $links ) : array {
			$links['records'] = array_map( function( array $link ) : array {
				$link['clicks'] = absint( $link['clicks'] );
				$link['log_id'] = absint( $link['log_id'] );
				return $link;
			}, $links['records'] );
			return $links;
		} )( $qb->paginate( $page, $per_page ) );
	}

	// public static function links( int $campaign_id, bool $open, bool $add, int ...$tag_ids ) : array {
	// 	$qb = QueryBuilder::ins()
	// 		->from( 'gemcrm_campaign_email_logs', 'l' )
	// 		->join( 'gemcrm_contact_relations', 'r', 'r.contact_id = l.contact_id' )
	// 		->where( 'l.campaign_id', '=', $campaign_id )
	// 		->where( 'l.is_opened', ( $open ? '=' : '!=' ), 1 )
	// 		->get();
	// }
}