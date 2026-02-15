<?php
namespace GemCrm\AutoSync;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use GemCrm\Database\Models\Contact;
use GemCrm\Database\Utils\QueryBuilder;
class FromUsers {
	protected QueryBuilder $qb;
	protected string $status ='subscribed' ;
	protected int $batch_size;
	protected array $company_ids = [];
	protected array $tag_ids = [];
	protected array $list_ids = [];
	public function __construct( int $batch_size = 50 ) {
		$this->batch_size = $batch_size;
		$this->set_qb();
	}

	public function qb() : object {
		return $this->qb;
	} 
	
	public function set_data( 
		?array $lists = null,
		?array $tags = null,
		?string $status = null,
		?array $company_ids = null
	) : self {
		if ( is_array( $lists ) ) 
			$this->list_ids = $lists;
		if ( is_array( $tags ) ) 
			$this->tag_ids = $tags;
		if ( is_string( $status ) ) 
			$this->status = $status;
		if ( is_array( $company_ids ) ) 
			$this->company_ids = $company_ids;
		$this->set_qb();
		return $this;
	}

	protected function import_contact( array $user ) : void {
		Contact::create( [
			'linked_id'     => absint( $user['ID'] ),
			'status'        => $this->status,
			'first_name'    => get_user_meta( $user['ID'], 'first_name', true) ? : $user['display_name'],
			'last_name'     => get_user_meta( $user['ID'], 'last_name', true),
			'email'         => $user['user_email'],
			'company_ids'   => $this->company_ids,
			'tag_ids'       => $this->tag_ids,
			'list_ids'      => $this->list_ids,
		] );
	}

	public function user( int $user_id ) : self {
		$this->qb->where( 'u.ID', '=', $user_id );
		return $this;
	}

	public function import() : void {
		foreach( $this->qb->limit( $this->batch_size )->get() as $user ) {
			$this->import_contact( $user );
		}
	}

	protected function set_qb() : void {
		$this->qb = QueryBuilder::ins()
		 	->select( [ 
				'u.ID',
				'u.user_email',
				'u.display_name',
				'u.user_email'  
			] )
			->from( 'users', 'u' )
			->join_( 'gemcrm_contacts', 'ct', function( QueryBuilder $q ) : void {
					$q->where_column( 'ct.linked_id', '=', 'u.id' ); 
				}, 'LEFT' )
			->where_null( 'ct.linked_id' );
	}

}
