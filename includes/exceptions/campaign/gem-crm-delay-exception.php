<?php
namespace GemCrm\Exceptions\Campaign;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use DateTime;
use GemCrm\Database\Models\Campaign\Sender;
class GemCrmDelayException extends GemCrmUnscheduleException  {
    protected DateTime $scheduled_at;
    public function __construct( DateTime $scheduled_at, Sender $sender ) {
        parent::__construct( $sender );
        $this->scheduled_at = $scheduled_at;
    }
    public function delay() : void {
        $this->sender->campaign_class::ins()->qb()
			->where( 'cmp.id', '=', $this->sender->campaign_id )
			->update([
                'scheduled_at' => $this->scheduled_at->format( 'Y-m-d H:i' )
            ]);
        parent::unschedule();
        $this->sender->campaign_class::update_recurring_action_if_changed(
                $this->sender->campaign_id,
				$this->scheduled_at,
				$this->sender->campaign_class::recurring_interval( 
                    $this->sender->campaign 
                )
			);
    }
}