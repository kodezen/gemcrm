<?php
namespace GemCrm\Database\Utils;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use Throwable;
use GemCrm\Exceptions\GemCrmException;
class Importable
{
	protected Model $model;
	public function __construct( Model $model ) {
		$this->model = $model;
	}

	public function from_json( array $records, array $allowed_cols = [] ) : object {
		$is_check_method_exists = method_exists( 
			...$check = [ get_class( $this->model ), 'import_before_create' ]
		);
		$i = 0;
		foreach( $records as $record ) {
			$keys = array_keys( $record );
			$col_elm_count = count( $keys );
			if ( 0 === $col_elm_count )
				continue;

			if (
				! empty( $allowed_cols ) &&
				0 === count( $diff = array_diff( $cols, $allowed_cols ) )
			)
				continue;

			try {
				$this->model::create( 
					$is_check_method_exists
							? $check( $record )
							: $record
				);
				$i++;
			}
			catch( Throwable $e ) {}
		}

		return new class( count( $records ), $i ) {
			public int $total;
			public int $imported;
			public function __construct( int $total, int $imported ) {
				$this->total = $total;
				$this->imported = $imported;
			}
		};
	}

	public function from_csv( string $csv, array $allowed_cols = [] ) : object {
		$records = explode( "\n", $csv );
		$cols = [];
		$col_elm_count = 0;
		$is_first = true;
		$is_check_method_exists = method_exists( 
			...$check = [ get_class( $this->model ), 'import_before_create' ]
		);
		$i = 0;
		// print_r($records);exit;
		foreach( $records as $row ) {
			$row = str_getcsv( $row );
			if ( true === $is_first ) {
				$cols = $row;
				$col_elm_count = count( $cols );
				$is_first = false;
				if ( 0 === $col_elm_count )
					throw new GemCrmException( esc_html__( 'CSV is empty', 'gemcrm' ), 422 );

				if (
					! empty( $allowed_cols ) &&
					0 === count( $diff = array_diff( $cols, $allowed_cols ) )
				)
            		// translators: %s is column
					throw new GemCrmException( esc_html( sprintf( __( 'Invalid columns: %s', 'gemcrm' ), implode( $diff ) ) ), 422 );

				continue;
			}

			$record = static::unflatten_array(
				array_combine( 
					$cols, 
					array_pad( $row, $col_elm_count, '' ) 
				)
			);
			try {
				$this->model::create( 
					$is_check_method_exists
							? $check( $record )
							: $record
				);
				$i++;
			}
			catch( Throwable $e ) {}
		}

		return new class( count( $records ), $i ) {
			public int $total;
			public int $imported;
			public function __construct( int $total, int $imported ) {
				$this->total = 0 < $total ? $total - 1 : 0;
				$this->imported = $imported;
			}
		};
	}

	public static function readable_snake_case( string $col ) : string {
		return strtolower( 
			str_replace(
				' ',
				'_', 
				$col
			)
		);
	}

	public static function unflatten_array( array $array, string $separator = ':' ) : array {
		$result = [];
		foreach ( $array as $key => $value ) {
			$keys = explode( $separator, $key );
			$temp = &$result;

			foreach ( $keys as $part ) {
				$part = static::readable_snake_case( $part );
				if ( ! isset( $temp[$part] ) ) {
					$temp[$part] = [];
				}
				$temp = &$temp[$part];
			}

			$temp = $value; 
		}

		return $result;
	}
}
