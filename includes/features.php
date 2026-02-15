<?php

namespace GemCrm;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Features\CreateContactFromSignup;
class Features {
	protected static $features = [
		CreateContactFromSignup::class,
	];

	public static function init() : void {
		foreach( static::$features as $feature ) {
			if( is_subclass_of( $feature, Features\Base\Feature::class ) ) 
				( new $feature )
					->init();
		}
	}
}