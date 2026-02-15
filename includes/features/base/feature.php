<?php

namespace GemCrm\Features\Base;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use Throwable;
abstract class Feature {
    abstract public function init() : void;
}