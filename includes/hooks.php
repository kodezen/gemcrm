<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use GemCrm\Database\Models\{ Contact, Url, Campaign };
add_action( 'gemcrm/queue/email_campaign', 'gemcrm_run_email_queue_run' );

add_action( 'admin_notices', 'gemcrm_check_action_scheduler_and_show_notice' );

add_filter( 'gemcrm/command/register', 'gemcrm_pro_register_command' );
add_action( 'gemcrm/activate', 'gemcrm_update_settings' );
add_action( 'template_redirect', [ Contact::class, 'verify' ] );
add_action( 'template_redirect', [ Contact::class, 'unsubscribe' ] );
add_action( 'template_redirect', [ Contact::class, 'update_preferences' ] );
add_action( 'template_redirect', [ Contact::class, 'email_opened' ] );
add_action( 'template_redirect', [ Url::class, 'url_redirect' ] );


add_action( 'init', 'gemcrm_register_contact_sync_action' );
add_action( 'gemcrm/contact/sync', 'gemcrm_contact_sync' );
add_action( 'delete_user', 'gemcrm_delete_contact_on_user_delete' );
add_filter( 
	'comment_form_default_fields', 
	'gemcrm_add_newsletter_checkbox_to_comment_form'
);
add_action(
    'comment_post', 
    'gemcrm_process_newsletter_subscription_on_comment'
);

add_action( 'gemcrm/template/header', 'gemcrm_template_header' );
add_action( 'gemcrm/template/footer', 'gemcrm_template_footer' );
