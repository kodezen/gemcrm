<?php
namespace GemCrm\Exceptions\Campaign;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use Exception;
use GemCrm\Database\Models\Campaign\Sender;
class GemCrmUnscheduleException extends Exception  {
    public Sender $sender;
    public function __construct( Sender $sender ) {
        parent::__construct( 'Unscheduling...' );
        $this->sender = $sender;
    }

    public function unschedule() : void {
        $this->sender->campaign_class::unschedule( $this->sender->campaign_id );
    }
}