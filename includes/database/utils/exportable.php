<?php
namespace GemCrm\Database\Utils;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use IteratorAggregate;
use ArrayIterator;
use SplFileObject;
class Exportable implements IteratorAggregate
{
	protected Model $model;
	public QueryBuilder $qb;
	protected string $filename;
	protected ?array $cols = null;
	public function __construct( Model $model ) {
		$this->model = $model;
		$this->qb = $this->model->qb();
		$this->filename = preg_replace( '|[\\A-Za-z0-9_]+\\\|', '', get_class( $model ) ) . "export-" . time();
	}

	public function cols( array $selects ) : self {
		$this->cols = $selects;
		return $this->select( 
			array_map( 
				fn( string $col ) : string => (
					explode( ':', $col )[0]
				),
				$selects
			)
		);
	}

	public function select( array $selects ) : self {
		$this->qb->select(
			empty( $this->model->get_alias() ) 
				? $selects 
				: array_map( 
					fn( string $col ) => ( 
						strpos( $col, '.' ) === false 
							? $this->model->get_alias() . '.' . $col : $col 
					), 
					$selects 
				) 
		);
		return $this;
	}

	public function name( string $filename ) : self {
		$this->filename = $filename . '-' . time();
		return $this;
	}

	public function qb( callable $cb ) : self {
		$cb( $this->qb );
		return $this;
	}

	public function as_json() : void {
		header( 'Content-Type: application/json' );
		header( "Content-Disposition: attachment; filename=\"{$this->filename}.json\"" );
		echo wp_json_encode( $this->getIterator() );
		exit;
	}

	public function as_csv() : void {
		header( 'Content-Type: text/csv' );
		header( "Content-Disposition: attachment; filename=\"{$this->filename}.csv\"" );
		$csv = new SplFileObject( 'php://output', 'w' );
		$is_first = true;
		foreach( $this as $record ) {
			if( $is_first ) {
				$csv->fputcsv( static::readable_cols( $record ) );
				$is_first = false;
			}
			$csv->fputcsv( $record );
		}
		exit;
	}

	public static function readable_cols( array $cols ) : array {
		return array_map( 
			fn( string $col ) : string => (
				ucwords( 
					str_replace(
						[ '_', '-' ], 
						' ', 
						$col
					)
				)
			),
			array_keys( $cols )
		);
	}

	public static function flatten_array( 
		array $array, 
		string $separator = ':', 
		string $prefix = ''
	) : array {
		$result = [];
		foreach( $array as $key => $value ) {
			$new_key = $prefix ? $prefix . $separator . $key : $key;

			if ( is_array( $value ) ) {
				$result = array_merge( 
					$result, 
					static::flatten_array(
						$value, $separator, $new_key
					)
				);
			} else {
				$result[$new_key] = $value;
			}
		}
		return $result;
	}

	public function getIterator() : ArrayIterator
	{
		$is_exists = method_exists( 
			...$wrapper = [ get_class( $this->model ), 'export_wrapper' ] 
		);
		$records = [];
		foreach( $this->qb->get() as $record ) {
			$record = static::flatten_array( 
				$is_exists ? $wrapper( $record ) : $record
			);
			$records[] = empty( $this->cols ) ? $record : array_intersect_key(
				$record,
				array_flip( $this->cols )
			);
			// wp_send_json(implode(',',array_keys($k)));
		}
		return new ArrayIterator( $records );
	}

}
