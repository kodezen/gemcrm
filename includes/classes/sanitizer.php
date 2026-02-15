<?php
namespace GemCrm\Classes;
use GemCrm\Exceptions\GemCrmException;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
class Sanitizer {
    public const INT       = 'absint';
    public const FLOAT     = 'floatval';
    public const BOOL      = 'boolval';
    public const STRING    = 'sanitize_text_field';
    public const EMAIL     = 'sanitize_email';
    public const URL       = 'esc_url_raw';
    public const USERNAME  = 'sanitize_user';
    public const KEY       = 'sanitize_key';
    public const TITLE     = 'sanitize_title';
    public const FILE_NAME = 'sanitize_file_name';
    public const HTML      = 'wp_kses_post';
    public const META      = 'sanitize_meta';

    public static function sanitize( array $input, array $rules, int $default_char_limit = 5000 ): array {
        $sanitized = [];
        foreach ( $rules as $path => $conf ) {
            $sanitizer = is_array( $conf ) ? $conf[0] : $conf;
            $conf      = is_array( $conf ) ? $conf : [ $conf, $default_char_limit ];
            if ( ! is_callable( $sanitizer ) ) {
                continue;
            }
    
            $path_parts = explode( '.', $path );
            static::apply_deep_sanitizer( $input, $sanitized, $path_parts, $conf );
        }
        return $sanitized;
    }
    
    protected static function apply_deep_sanitizer( array $input, array &$output, array $path_parts, array $conf ) : void {
        $key = array_shift( $path_parts );
        [ $sanitizer, $char_limit ] = $conf;
        if ( $key === '*' ) {
            if ( ! is_array( $input ) ) {
                return;
            }

            foreach ( $input as $index => $value ) {
                if ( 0 === count( $path_parts ) ) {
                    $output[$index] = $sanitizer( $value );
                    if ( is_string( $output[$index] ) ) {
                        static::verify_char_limit(
                            $output[$index], 
                            $index, 
                            $char_limit 
                        );
                    }
                } else {
                    if ( ! isset( $output[$index] ) ) {
                        $output[$index] = [];
                    }
                
                    static::apply_deep_sanitizer( $value, $output[$index], $path_parts, $conf );
                }
            }
        } elseif ( isset( $input[$key] ) ) {
            if ( 0 === count( $path_parts ) ) {
                $output[$key] = $sanitizer( $input[$key] );
                if ( is_string( $output[$key] ) ) {
                    static::verify_char_limit(
                        $output[$key], 
                        $key, 
                        $char_limit 
                    );
                }
            }
            else {
                if ( ! isset( $output[$key] ) ) {
                    $output[$key] = [];
                }
                
                if ( is_iterable( $input[$key] ) )
                    static::apply_deep_sanitizer( $input[$key], $output[$key], $path_parts, $conf );
            }
        }
    }
    
	public static function verify_char_limit( ?string $string, string $name, int $limit = 5000 ) : void {
		if ( empty( $string ) ) {
			return;
		}

		if ( function_exists( 'mb_strlen' ) ) {
			$len = mb_strlen( $string, 'UTF-8' );
		}
		else {
			$len = strlen( $string );
		}

		if ( $len > $limit ) {
			throw new GemCrmException(  
				sprintf( 
					// translators: %1$s: The item (e.g., username, title, etc.) whose length is too big. 
					esc_html__( '%1$s length is bigger.', 'gemcrm' ), 
					esc_html( $name )
				), 
				422 
			);
		}

	}
}
