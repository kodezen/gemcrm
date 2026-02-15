<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use GemCrm\Addons\Email\Email;
use GemCrm\Addons\AcademyLms\AcademyLms;
use GemCrm\{ Helper, RewriteRules };
use GemCrm\Database\Utils\QueryBuilder;
use GemCrm\Database\Models\{ Contact };
// use Throwable;
use GemCrm\Classes\Addon\Manager as AddonManager;
use GemCrm\Database\Models\Campaign\Sender;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\AutoSync\{ FromUsers, FromWoocommerceCustomers };
use GemCrm\Commands\EmailSend;
use GemCrm\Assets;
if ( ! function_exists( 'gemcrm_run_email_queue_run' ) ) {
	function gemcrm_run_email_queue_run( int $campaign_id ) : void {
		try {
			( new Sender( absint( $campaign_id ) ) )
				->run();
		}
		catch( \Throwable $e ){
			// error_log($e->getMessage());
		}
	}
}

if ( ! function_exists( 'gemcrm_pro_register_command' ) ) {
	function gemcrm_pro_register_command( array $commands ) : array {
		return [
			EmailSend::CLASS,
		];
	}
} 

if ( ! function_exists( 'gemcrm_check_action_scheduler_and_show_notice' ) ) {
	function gemcrm_check_action_scheduler_and_show_notice() : void {
		if ( ! function_exists( 'as_next_scheduled_action' ) ) {
			?>
			<div class="notice notice-error">
				<p><strong><?php esc_attr_e( 'Action Scheduler not found!', 'gemcrm' ); ?></strong> <?php esc_attr_e( 'The Action Scheduler is not available on your site. Please install and activate it.', 'gemcrm' ); ?></p>
			</div>
			<?php
		}
	}
}

if ( ! function_exists( 'gemcrm_update_settings' ) ) {
	function gemcrm_update_settings() : void {
		if ( empty( get_option( GEMCRM_SETTINGS_NAME ) ) ) {
			update_option( GEMCRM_SETTINGS_NAME, json_encode( [
				'general' => [		
					"wp_user_sync" => false,
					'wp_user_sync_lists'=> [],
					'wp_user_sync_tags'=> [],
					'wp_user_sync_status'=> 'subscribed',

					"woo_customer_sync" => false,
					'woo_customer_lists'=> [],
					'woo_customer_tags'=> [],
					'woo_customer_status'=> 'subscribed',

					"del_users_on_del_from_wp" => false,
					"role_based_tag_mapping" => false,
					"role_based_tag_mapping_settings" => [
						[
							'role' => 'author',
							'tags_added' => [],
							'tags_removed' => [],
						]
					],
					"add_comment_author_in_contact" => false,
					"add_comment_author_in_contact_settings" => [
						'checkbox_label' => 'Subscribe to newsletter',
						'autocheck_subscription' => false,
						'do_not_show_checkbox_if_already_subscribed' => true,
						'email_confirmation' => true,
						'lists' => [],
						'tags' => [],
					],
					"create_contact_on_signup" => [
						'status' => false,
						'contact_status' => 'subscribed',
						'tags' => [],
						'lists' => [],
						'companies' => [],
					],
				],
				'business' => [
					'name' => '',
					'address' => '',
					'admin_email' => '{{admin_email}}',
				],
				'email' => [
					'from' => [
						'name' => get_bloginfo( 'name' ),
						'email' => get_option( 'admin_email' ),
					],
					'reply' => [
						'name' => null,
						'email' => null,
					],
					'max_retry' => 3,
					'max_email_limit_per_sec' => 12,
					'footer' => wp_kses_post( '
						<div style="font-size: 12px; color: #666; text-align: center; margin-top: 20px;">
							<p>
								<a href="{{unsubscribe_link}}" style="color: #999; text-decoration: none;">Unsubscribe</a> | 
								<a href="{{update_preferences_link}}" style="color: #999; text-decoration: none;">Update Preferences</a>
							</p>
							<p>
								&copy; ' . gmdate('Y') . ' <a href="' . get_home_url() . '" style="color: #999; text-decoration: none;">' . get_bloginfo('name') . '</a>. All rights reserved.
							</p>
						</div>

					' ),
				],
				'additional_fields' => [
					'status' => true,
					'fields' => [
						[
							'name' => 'field-name',
							'label' => 'Label name',
							'type' => 'text', // vcan be date, password, email, number, textarea, select
							// 'options' = [ # only required if type === 'select
							// 	'opt-val' => 'Opt label'
							// ]
							'default' => '',
						]
					],
				],
				'double_opt_in_email_settings' => [
					'subject' => '',
					'pre_header' => '',
					'body' => Contact::default_email_template(),
					'template' => 'simple_boxed',
					'after_confirmation' => [
						'type' => 'show_message',
						'message_content' => Contact::default_email_confirmation_template()
						],
						'compliance_settings' => [
							'annonymous_ip_for_associate_contact' => true,
							'delete_conn_contacts_if_user_deleted' => true,
							'include_contact_info_ondata_export' => false,
							'one_click_unsubscribe' => true,
							'use_gravatar_photo_for_contact' => false,
						]
				]

			] ) );

			$GLOBALS['gemcrm_settings'] = json_decode( get_option( GEMCRM_SETTINGS_NAME, '{}' ) );
			
		}
		
        $addon_manager = new AddonManager();
		$addons_to_activate = $addon_manager->get_pre_activated();
		foreach( $addons_to_activate as $addon_key => $path ) {
        	try {
				$addon_manager->activate_addon( $addon_key );
        	} catch ( Throwable $e ) {}
		}
	}
} 

if ( ! function_exists( 'gemcrm_woo_customer_sync' ) ) {
	function gemcrm_woo_customer_sync() : void {
		global $gemcrm_settings;
		$status = isset(  $gemcrm_settings->general->woo_customer_sync ) ?
			boolval( $gemcrm_settings->general->woo_customer_sync ) : false;
		if ( false === $status )
			return;
		
		$lists = isset(  $gemcrm_settings->general->woo_customer_lists ) ?
			$gemcrm_settings->general->woo_customer_lists : false;
		$tags = isset(  $gemcrm_settings->general->woo_customer_tags ) ?
			$gemcrm_settings->general->woo_customer_tags : false;
		$status = isset(  $gemcrm_settings->general->woo_customer_status ) ?
			$gemcrm_settings->general->woo_customer_status : false;
		( new FromWoocommerceCustomers() )
			->set_data( 
				is_array( $lists ) ? $lists : [], 
				is_array( $tags ) ? $tags : [],
				$status 
			)
			->import();
	}
}

if ( ! function_exists( 'gemcrm_contact_sync' ) ) {
	function gemcrm_contact_sync() : void {
		global $gemcrm_settings;
		gemcrm_woo_customer_sync();
		$status = isset(  $gemcrm_settings->general->wp_user_sync ) ?
			boolval( $gemcrm_settings->general->wp_user_sync ) : false;
		if ( false === $status )
			return;
		
		$lists = isset(  $gemcrm_settings->general->wp_user_sync_lists ) ?
			$gemcrm_settings->general->wp_user_sync_lists : false;
		$tags = isset(  $gemcrm_settings->general->wp_user_sync_tags ) ?
			$gemcrm_settings->general->wp_user_sync_tags : false;
		$status = isset(  $gemcrm_settings->general->wp_user_sync_status ) ?
			$gemcrm_settings->general->wp_user_sync_status : false;
		( new FromUsers() )
			->set_data( 
				is_array( $lists ) ? $lists : [], 
				is_array( $tags ) ? $tags : [],
				$status 
			)
			->import();
	}
}

if ( ! function_exists( 'gemcrm_delete_contact_on_user_delete' ) ) {
	function gemcrm_delete_contact_on_user_delete( ?int $user_id ) : void {
		global $gemcrm_settings;
		$status = isset(  $gemcrm_settings->general->del_users_on_del_from_wp ) ?
			boolval( $gemcrm_settings->general->del_users_on_del_from_wp ) : false;
		if ( false === $status )
			return;

		try {
			$contact_id = (int) Contact::ins()
				->qb()
				->where( 'ct.linked_id', '=', $user_id )
				->value( 'ct.id' );
			Contact::delete( $contact_id );
		}
		catch( GemCrmException $e ) {}
	}
}

if ( ! function_exists( 'gemcrm_register_contact_sync_action' ) ) {
	function gemcrm_register_contact_sync_action() : void {
		if ( ! function_exists( 'as_next_scheduled_action' ) )
			return;

		if ( ! as_next_scheduled_action( 'gemcrm/contact/sync' ) ) {
			as_schedule_recurring_action(
				time(),
				3600,
				'gemcrm/contact/sync',
				[],
				0
			);
		}
	}
}

if ( ! function_exists( 'gemcrm_add_newsletter_checkbox_to_comment_form' ) ) {
	function gemcrm_add_newsletter_checkbox_to_comment_form( ?array $fields ) : array {
		global $gemcrm_settings;
		$status = isset(  $gemcrm_settings->general->add_comment_author_in_contact ) ?
			boolval( $gemcrm_settings->general->add_comment_author_in_contact ) : false;
		if ( false === $status )
			return $fields;
		$settings = $gemcrm_settings->general->add_comment_author_in_contact_settings ?? new stdClass;
		$checkbox_label = $settings->checkbox_label ?? __( 'Subscribe to Newsletter', 'gemcrm' );
		$autocheck_subscription = $settings->autocheck_subscription ?? false;

		$not_show_checkbox = $settings->do_not_show_checkbox_if_already_subscribed ?? false;
		if (
			$not_show_checkbox &&
			0 < Contact::ins()->qb()->where( 
				'linked_id', '=', get_current_user_id()
				)->count() 
		)
			return $fields;

		$fields['gemcrm_newsletter_checkbox'] = '<p class="gemcrm-comment-form-newsletter"><label for="gemcrm_newsletter_checkbox">' . 
			'<input type="checkbox" id="gemcrm_newsletter_checkbox" name="gemcrm_newsletter_checkbox" value="1" ' . ( $autocheck_subscription ? 'checked' : '' ) . '/> ' .
			$checkbox_label . '</label></p>';
		return $fields;
	}
}

if ( ! function_exists( 'gemcrm_process_newsletter_subscription_on_comment' ) ) {
	function gemcrm_process_newsletter_subscription_on_comment( int $comment_id ) : void  {
		global $gemcrm_settings;
		$status = isset(  $gemcrm_settings->general->add_comment_author_in_contact ) ?
			boolval( $gemcrm_settings->general->add_comment_author_in_contact ) : false;
		if ( false === $status )
			return;

		$email_confirmation = $settings->email_confirmation ?? false;
		$lists = $settings->lists ?? [];
		$tags = $settings->tags ?? [];
		$status = $email_confirmation ? 'pending' : 'subscribed';

		$key = 'gemcrm_newsletter_checkbox';
		// phpcs:ignore  WordPress.Security.NonceVerification.Missing 
		if ( boolval( $_POST[ $key ] ?? false ) ) {
			$user_id = get_current_user_id();
			
			if ( $user_id ) {
				( new FromUsers() )
					->set_data( $lists, $tags, $status )
					->user( $user_id )
					->import();
			} else {
				$comment = get_comment( $comment_id );
				$user_email = $comment->comment_author_email;
				Contact::create( [
					'status'        => $status,
					'first_name'    => $comment->comment_author,
					'email'         => $comment->comment_author_email,
					// 'company_ids'   => $this->company_ids,
					'tag_ids'       => $tags,
					'list_ids'      => $lists,
				] );
			}
		}
	}
}

if ( ! function_exists( 'gemcrm_template_header' ) ) {
	function gemcrm_template_header( string $template ) : void {
		Assets::secure_load( 'css', 'main' );
	}
}

if ( ! function_exists( 'gemcrm_template_footer' ) ) {
	function gemcrm_template_footer( string $template ) : void {
		if( 'unsubscribe' === $template )
			Assets::secure_load( 'js', 'unsubscribe' );
	}
}