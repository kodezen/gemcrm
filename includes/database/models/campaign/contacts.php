<?php
namespace GemCrm\Database\Models\Campaign;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use GemCrm\Database\Utils\QueryBuilder;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Database\Models\Campaign;
use Countable;
use IteratorAggregate;
use ArrayIterator;
class Contacts implements IteratorAggregate, Countable  {
	protected Sender $sender;
	protected array $inclue_ids;
	protected array $exclue_ids;
	protected QueryBuilder $contacts;
	protected array $contacts_cached;
	protected int $contacts_count;
	public function __construct( Sender $sender ) {
		$this->sender = $sender;
		$this->set_includes();
		$this->set_excludes();
		$this->set_contacts_qb();
		$this->contacts_cached = $this->contacts->get();
		$this->contacts_count = $this->contacts->count();
		// file_put_contents(__DIR__.'/f.txt',print_r($this->contacts->dump(),1));
	}

	/**
	 * Getcontact of this campaign
	 * filters
	 * - include list/tag contacts if defined
	 * -- if not defined: selects all 
	 * - exclude list/tag contacts if defined
	 *  -- if not defined: do nothing
	 */
	public function getIterator() : ArrayIterator {
		return new ArrayIterator( $this->contacts_cached );
	}

	public function count() : int {
		return $this->contacts_count;
	}

	protected function set_includes() : void {
		$this->inclue_ids = QueryBuilder::ins()
			->from( 'gemcrm_campaign_contact_terms', 'ctr' )
			->where( 'ctr.campaign_id', '=', $this->sender->campaign_id )
			->where( 'ctr.action', '=', 'include' )
			->values( 'ctr.term_id' );
	}

	protected function set_excludes() : void {
		$this->exclue_ids = QueryBuilder::ins()
			->from( 'gemcrm_campaign_contact_terms', 'ctr' )
			->where( 'ctr.campaign_id', '=', $this->sender->campaign_id )
			->where( 'ctr.action', '=', 'exclude' )
			->values( 'ctr.term_id' );
	}

	public function ignore_sent() : self {
		$this->set_contacts_qb( true );
		return $this;
	}

	public function qb() : QueryBuilder {
		return $this->contacts;
	}

	public function set_contacts_qb( bool $ignore_sent = false ) : void {
		$qb = QueryBuilder::ins()
			->select( [ 'c.*' ] )
			->from( 'gemcrm_contacts', 'c' );

		if ( false === $ignore_sent )
			$qb->join_( 'gemcrm_campaign_email_logs', 'cl', function( QueryBuilder $q ) : void {
				$q
					->where_column( 'cl.contact_id', '=', 'c.id' )
					->where( 'cl.campaign_id', '=', $this->sender->campaign_id )
					->where( 'cl.log_id', '=', $this->sender->log_id )
					->where_group( function( QueryBuilder $q_ ) : void {
						global $gemcrm_settings;
						$max_try = absint( $gemcrm_settings->email->max_retry ?? 3 );
						$q_->where( 'cl.status', '=', 'sent' )
							->or_where( 'cl.tried', '>=', $max_try );
					} );
			}, 'LEFT' )
				->where_null( 'cl.contact_id' );

			if ( 0 < count( $this->inclue_ids ) )
				$qb->join_( 'gemcrm_contact_relations', 'cr', function( QueryBuilder $q ) : void {
						$q
							->where_column( 'cr.contact_id', '=', 'c.id' )
							->where_in( 'cr.type', [ 'list', 'tag' ] )
							->where_in( 'cr.target_id', $this->inclue_ids ); 
					}, 'LEFT' )
					->where_not_null( 'cr.contact_id' );

			if ( 0 < count( $this->exclue_ids ) ) 
				$qb->join_( 'gemcrm_contact_relations', 'cr1', function( QueryBuilder $q ) : void {
						$q
							->where_column( 'cr1.contact_id', '=', 'c.id' )
							->where_in( 'cr1.type', [ 'list', 'tag' ] )
							->where_not_in( 'cr1.target_id', $this->exclue_ids ); 
					}, 'LEFT' )
					->where_not_null( 'cr1.contact_id' );

			$qb
				->where( 'c.status', '=', 'subscribed' )
				->limit( $this->sender->batch_size )
				->group_by( [ 'c.id' ] );
			$this->contacts = $qb;
			// print_r($this->contacts->dump());exit;
			// error_log(print_r($this->contacts->dump(),1));
	}
}