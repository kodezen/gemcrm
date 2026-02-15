<?php
namespace GemCrm;
if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}
use WP_REST_Server;
use WP_REST_Request;
use GemCrm\Database\Models\Profile;
class RestApiInit {
	/** register rest api */
	protected static array $api_classes = [
		Api\Settings::class,
		Api\Company::class,
		Api\ListController::class,
		Api\Tag::class,
		Api\Label::class,
		Api\Contact::class,
		Api\Campaign::class,
		Api\Import::class,
		Api\Dashboard::class,
	];

	/**
	 * Initialize rest api
	 */
	public static function init() : void {
		add_action( 'rest_api_init', function () : void {
			array_map( function( string $class ) : void {
				if ( ! class_exists( $class ) || ! ( $ins = new $class ) instanceof Api\Common\Base ) return;
				$ins->init();
			}, static::$api_classes );
		} );
	}
}
