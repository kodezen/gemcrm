<?php
namespace GemCrm\AutoSync;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use GemCrm\Database\Models\Contact;
use GemCrm\Database\Utils\QueryBuilder;
use GemCrm\Exceptions\GemCrmException;
class FromWoocommerceCustomers extends FromUsers {
	
	protected function revise_attached_labels( 
		int $contact_id,
		string $type,
		array $label_ids 
	) : void {
		
		if( empty( $label_ids ) )
			return;

		$validated_ids = QueryBuilder::ins()->from( 'gemcrm_labels', 'lb' )
			->where_in( 'lb.id', array_map( 'intval', $label_ids ) )
			->values( 'lb.id' );

		if( empty( $validated_ids ) )
			return;

		$attached = QueryBuilder::ins()->from( 'gemcrm_contact_relations' )
			->where( 'type', '=', $type )
			->where( 'contact_id', '=', $contact_id )
			->values( 'target_id' );
			
		$need_to_attch = array_diff( $validated_ids, $attached );
		
		foreach( $need_to_attch as $target_id ) {
			QueryBuilder::ins()->create( 'gemcrm_contact_relations', [
				'type' => $type,
				'contact_id' => $contact_id,
				'target_id' => $target_id,
			] );
		}
	}
	protected function import_contact( array $user ) : void {
		try{
			parent::import_contact( $user );
		}
		catch( GemCrmException $e ) {
			static::revise_attached_labels(
				absint( $user['contact_id'] ),
				'list',
				$this->list_ids
			);
			static::revise_attached_labels(
				absint( $user['contact_id'] ),
				'tag',
				$this->tag_ids
			);
		}
	}

	protected function set_qb() : void {
		
		if(
			! empty(
				$label_ids = array_merge(
					$this->tag_ids,
					$this->list_ids
				)
			)
		)
			$validated_ids = QueryBuilder::ins()->from( 'gemcrm_labels', 'lb' )
				->where_in( 'lb.id', array_map( 'intval', array_merge(
									$this->tag_ids,
									$this->list_ids
								) ) )
				->values( 'lb.id' );
		else
			$validated_ids = [];

		$this->qb = QueryBuilder::ins()
		 	->select( [ 
				'u.ID',
				'u.user_email',
				'u.display_name',
				'u.user_email',
				'ct.id' => 'contact_id' 
			] )
			->from( 'users', 'u' )
			->join_( 'gemcrm_contacts', 'ct', function( QueryBuilder $q ) : void {
					$q->where_column( 'ct.linked_id', '=', 'u.id' ); 
				}, 'LEFT' )
			->join_( 'gemcrm_contact_relations', 'cr', function( QueryBuilder $q ) use( $validated_ids ) : void {
					$q->where_column( 'cr.contact_id', '=', 'ct.id' ); 
					if(
						! empty(
							$validated_ids
						)
					)
						$q->where_in( 'cr.target_id', $validated_ids ); 

				}, 'LEFT' )
			->join_( 'usermeta', 'um', function( QueryBuilder $q ) : void {
					$q->where_column( 'um.user_id', '=', 'u.id' ); 
				}, 'INNER' )
			->where( 'um.meta_key', '=', 'wp_capabilities')
			->where( 'um.meta_value', 'LIKE', '%customer%')
			->group_by( [ 'u.ID' ] )
			->having( 'COUNT(ct.linked_id)', '=', 0 );
			if(
				! empty(
					$validated_ids
				)
			)
				$this->qb
					->or_having( 'COUNT(DISTINCT cr.target_id)', '<', count( $validated_ids ) );

	}

}
