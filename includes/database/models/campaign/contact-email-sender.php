<?php
namespace GemCrm\Database\Models\Campaign;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use GemCrm\Classes\EmailSender;
use GemCrm\Database\Models\{ Url, Contact as ContactModel };
use GemCrm\Database\Utils\QueryBuilder;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Database\Models\Campaign;
class ContactEmailSender extends EmailSender {
	public function __construct( ?int $id, ?array $vars, string $subject, string $body, ?string $pre_header = null ) {
		parent::__construct( $subject, $body, $pre_header );
		$this->vars = empty( $vars ) ? ContactModel::ins()
			->qb()
			->where( 'ct.id', '=', $id )
			->first() : $vars;
		if ( empty( $this->vars ) ) {
			throw new GemCrmException( esc_html( __( 'Record not found.', 'gemcrm' ) ), 404 );
		}
		else {
			$this->vars['meta'] = json_decode( $this->vars['meta'], true );
		}
		
		$this->to = $this->vars['email'];
	}
	
	public function append_vars( array $vars ) : self {
		$this->vars = array_merge( $this->vars, $vars );
		return $this;
	}

	protected function vars() : array {
		global $gemcrm_settings;
		$result = [];
		foreach ( $this->vars as $key => $sub_arr ) {
			if ( is_array( $sub_arr ) ) {
				foreach ( $sub_arr as $sub_key => $value ) {
					if ( 
						is_null( $value ) || 
						is_array( $value ) ||
						is_object( $value ) 
					)  continue;
					$result["contact.{$key}.{$sub_key}"] = $value;
				}
			} else {
				$result["contact.{$key}"] = $sub_arr;
			}
		}
		
		$result['unsubscribe_link']        = site_url() . '?gemcrm_action=unsubscribe&token=' . ( $this->vars['token'] ?? 0 ) . '&ct=' . $this->vars['id'];
		$result['update_preferences_link'] = site_url() . '?gemcrm_action=update_preferences&token=' . ( $this->vars['token'] ?? 0 ) . '&ct=' . $this->vars['id'];

		return $result;
	}

	protected function template() : string {
		$template = preg_replace_callback(
    		'/<a\s+[^>]*href=["\']([^"\']+)["\'][^>]*>/i',
			function( array $matches ) : string {
				if ( false !== strpos( $matches[0], '?gemcrm_action=' ) )
					return $matches[0];

				$campaign_id = $this->vars['campaign_id'] ?? 0;
				$new_url = site_url() . '?gemcrm_action=redirect&ct=' . $this->vars['id'] . '&cm=' . $campaign_id . '&at=' . ( $this->vars['log_id'] ?? 0 ) . '&url=' . urlencode( $matches[1] );
				
				Url::add( 
					$matches[1], 
					$this->vars['id'], 
					$campaign_id,
					$this->vars['log_id'] ?? 0,
					true
				);
				return str_replace( $matches[1], $new_url, $matches[0] );
			},
			parent::template()
		);

		if ( ! empty( $this->vars['campaign_id'] ?? 0 ) ) {
			$img_url = site_url() . '?gemcrm_action=email_opened&ct=' . $this->vars['id'] . '&cm=' . $this->vars['campaign_id'] . '&at=' . $this->vars['log_id'] . '&token=' . ( $this->vars['token'] ?? 0 );
			$template .= "<img src=\"{$img_url}\"/></body>";
		}
		return $template;
	}
	
	public function send( bool $ignore_logs = false) : bool {
		$is_sent = parent::send();
		if ( $ignore_logs )
			return $is_sent;
		
		$status = 'sent';
		if ( ! $is_sent )
			$status = 'not_sent';
		// error_log( $this->to. ' : ' . $status );
		Campaign::update_email_log(
			absint( $this->vars['campaign_id'] ),
			absint( $this->vars['id'] ),
			absint( $this->vars['log_id'] ?? null ),
			[
				'status' => $status,
				'subject' =>  $this->subject(),
				'body' =>  $this->template(),
				'email' =>  $this->to,
				'title' =>  $this->subject(),
				'pre_header' =>  $this->pre_header,
				'token' =>  $this->vars['token'],
			],
			true
		);
		return $is_sent;
	}
}