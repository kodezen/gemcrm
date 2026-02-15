<?php
namespace GemCrm\Database\Models\Campaign;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use Closure;
use GemCrm\Classes\Sanitizer;
use GemCrm\Database\Utils\QueryBuilder;
use GemCrm\Database\Utils\Model;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Exceptions\Campaign\{
	GemCrmDelayException,
	GemCrmUnscheduleException
};
use GemCrm\Database\Models\{ Campaign, CampaignLog };
use GemCrm\Helper;
class Sender {
	public string $campaign_class;
	public int $campaign_id;
	public ?int $log_id;
	public array $campaign;
	public int $batch_size = 10;
	public bool $silent_mode = false;
	public Contacts $contacts;
	public ?Closure $logger_cb = null;
	public function __construct( ?int $id = null, int $batch_size = 20,  bool $silent_mode = false ) {
		$campaign_classes = apply_filters( 
			'gemcrm/campaign/classes', 
			[
				'campaign' => Campaign::class
			] 
		);
		$this->silent_mode = $silent_mode;
		$this->campaign = is_null( $id ) ? Campaign::random() : Campaign::single( $id );

		if ( empty( $this->campaign['type'] ) )
			throw new GemCrmException( esc_html__( 'Invalid campaign type.', 'gemcrm' ) );

		$this->campaign_class = $campaign_classes[$this->campaign['type']] ?? '';
		if ( empty( $this->campaign_class ) )
			throw new GemCrmException( esc_html__( 'Invalid campaign class.', 'gemcrm' ) );

		$this->campaign_id = absint( $this->campaign['id'] );
		$this->batch_size = $batch_size;
		$this->log_id = $this->campaign['log_id'] = absint( $this->campaign['log_id'] );

		try {
			if ( ! $this->silent_mode )
				$this->campaign_class::running( $this );
		}
		catch( GemCrmDelayException $e ) {
			$e->delay();
			throw $e;
		}
		catch( GemCrmUnscheduleException $e ) {
			$e->unschedule();
			throw $e;
		}
		
		$this->load_contacts();
		// error_log('log:'.$this->contacts->count().'::'.print_r($this->contacts->qb()->dump(),1));
	}

	public function load_contacts() : void {
		$class = $this->campaign_class::SUBSCRIBER_CLASS; 
		if (
			$class !== Contacts::class && 
			! is_subclass_of( $class, Contacts::class ) 
		)
			throw new GemCrmException( esc_html__( 'Invalid campaign contact class.', 'gemcrm' ) );

		$this->contacts = new $class( $this );
		$this->log( $this->contacts->count() . __( ' contact loaded.', 'gemcrm' ) );
	}

	public function run() : void {
		if ( $this->silent_mode )
			return;
		if ( 
			! in_array( 
				$this->campaign['status'], 
				[ 'pending', 'scheduled', 'processing' ], 
				true 
			) 
		) {
			$this->campaign_class::unschedule( $this->campaign_id );
			$this->log( __( 'Campaign is Unscheduled.', 'gemcrm' ) );
			return;
		}

		if ( 
			in_array( 
				$this->campaign['status'], 
				[ 'pending', 'scheduled' ], 
				true 
			) 
		) {
			$this->log_id = $this->campaign['log_id'] = CampaignLog::create( $this->campaign_id );
			
			$this->campaign_class::mark_as( $this->campaign_id, 'processing', [
				'log_id' => $this->log_id
			] );
			
			$this->log( __( 'loading contacts...', 'gemcrm' ) );
			$this->load_contacts();
		}

		if ( 0 === count( $this->contacts ) ) {
			$this->campaign_class::completed( $this );
			$this->log( __( 'Email send Completed', 'gemcrm' ) );
			return;
		}
		$position = 1;
		foreach( $this->contacts as $contact ) {
			// $this->log( $contact['email'] . ': ' . __( 'sending...', 'gemcrm' ) );
			$sent = $this->compose( $contact, $position );
			$position++;
			if( $sent ) {
				$this->log( $contact['email'] . ': ' . __( 'is sent', 'gemcrm' ) );
			} 
			else {
				$this->log( $contact['email'] . ': ' . __( 'is not sent', 'gemcrm' ) );
			}
			
		}

		QueryBuilder::ins()
			->from( 'gemcrm_email_campaigns' )
			->where( 'id', '=', $this->campaign_id )
			->update( [
				'updated_at' => current_time( 'mysql', true  )
			] );
	}

	public function compose( array $contact, int $position = 0 ) : bool {
		global $gemcrm_settings;
		$sender = new ContactEmailSender( 
			null, 
			$contact, 
			$this->subject( $position ), 
			$this->campaign['body'] . $gemcrm_settings->email->footer ?? '', 
			$this->campaign['pre_header']
		);

		$sender->append_vars([
			'campaign_id' => $this->campaign['id'],
			'log_id' => $this->log_id,
		]);

		if(
			$this->campaign['meta']['set_custom_from_and_replyto'] ?? false 
		) {
			if ( ! empty( $this->campaign['meta']['custom_from'] ?? '' ) )
				$sender->from(
					$this->campaign['meta']['custom_from']['email'],
					$this->campaign['meta']['custom_from']['name']
				);

			if ( ! empty( $this->campaign['meta']['custom_replyto'] ?? '' ) )
				$sender->reply_to(
					$this->campaign['meta']['custom_replyto']['email'],
					$this->campaign['meta']['custom_replyto']['name']
				);
		}

		$sender->as_html();
		return $sender->send( $this->silent_mode );
	}

	public function subject( int $position = 0 ) : ?string  {
		if( 
			( $this->campaign['meta']['enable_ab_testing'] ?? false)  && 
			! empty( $this->campaign['meta']['ab_testing'] ?? [] )
		) {
			$total_priority = 1;
			$ab_testing = $this->normalize_priority(
				$this->campaign['meta']['ab_testing'],
				$batch_contact_count = count( 
					$this->contacts->getIterator()
				)
			);

			if( empty( $ab_testing ) )
				return $this->campaign['subject'];

			foreach ( $ab_testing as $subject ) {
				$total_priority += (int) $subject['priority'];  
			}
			
			$index = 0;
			foreach ( $ab_testing as $subject ) {
				$priority = (int) $subject['priority'];
				$emails_for_subject = round( 
					( $priority / $total_priority ) * $batch_contact_count 
				);
				$index += $emails_for_subject;
				if ( $position <= $index ) 
					return $subject['subject'];
			}
		}
		return $this->campaign['subject'];
	}
	
	public function normalize_priority( array $arr, float $max_priority ) : array {
		$priorities  = array_column( $arr, 'priority' );
		$max_value = max( $priorities );
		$priorities = array_map(
			fn( float $value ) : float => ( $value / $max_value) * $max_priority, 
			$priorities
		);
		$res = [];
		$i = 0;
		foreach( $arr as $key => $elm ) {
			$res[$key]['priority'] = $priorities[$i];
			$res[$key]['subject'] = $elm['subject'];
			$i++;
		}
		return $res;
	}
	
	public function log( string $log ) : void {
		if ( ! is_null( $this->logger_cb ) && is_callable( $this->logger_cb ) ) 
			( $this->logger_cb )( $log );
	}

	public function set_logger( Closure $logger_cb ) : void {
			$this->logger_cb = $logger_cb;
	}
}