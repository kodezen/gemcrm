<?php

namespace GemCrm\Features;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use Throwable;
use GemCrm\Classes\Sanitizer;
use GemCrm\Database\Models\Contact;
class CreateContactFromSignup extends Base\Feature {
    public function init() : void {
        add_action( 'user_register', [ $this, 'add_contact'  ], 10, 2 );
        add_filter( 'gemcrm/settings/schema', [ $this, 'setting_schema' ] );
        add_filter( 'gemcrm/settings/sanitization_rules', [ $this, 'setting_rules' ] );
    }

    public function add_contact( int $user_id, array $user ) : void {
		global $gemcrm_settings;
		$status = isset(  $gemcrm_settings->general->wp_user_sync->status ) ?
			boolval( $gemcrm_settings->general->wp_user_sync->status ) : false;
		if ( false === $status )
			return;
        
        try {
            Contact::create( [
                'linked_id'     => $user_id,
                'status'        => $gemcrm_settings
                                    ->general
                                    ->wp_user_sync
                                    ->contact_status ?? 'subscribed',
                'first_name'    => $user['first_name'] ?? $user['user_login'],
                'last_name'     => $user['first_name'] ?? '',
                'email'         => $user['user_email'],
                'company_ids'   => $gemcrm_settings
                                    ->general->wp_user_sync->companies ?? [],
                'tag_ids'       => $gemcrm_settings
                                    ->general->wp_user_sync->tags ?? [],
                'list_ids'      => $gemcrm_settings
                                    ->general->wp_user_sync->lists ?? [],
            ] );
        }
        catch( Throwable $e ) {}
    }

    public function setting_schema( array $schema ) : array {
        $schema['general']['properties'] = array_merge(
            $schema['general']['properties'],
            [
                'create_contact_on_signup' => [
                    'required'    => true,
                    'description' => __( 'Settings related to create contact on signup.', 'gemcrm' ),
                    'properties' => [
                        'status' => [
                            'type'        => 'boolean',
                            'description' => __( 'Enable create contact on signup.', 'gemcrm' ),
                            'required'    => true,
                        ],
                        'contact_status' => [
                            'type'        => 'string',
                            'description' => __( 'The contact status.', 'gemcrm' ),
                            'required'    => true,
                        ],
                        'tags' => [
                            'type'        => 'array',
                            'items'       => [
                                'type'        => 'string',
                                'description' => __( 'Tags to be added', 'gemcrm' ),
                            ],
                            'description' => __( 'Tags to be added when the contact is created.', 'gemcrm' ),
                            'required'    => true,
                        ],
                        'lists' => [
                            'type'        => 'array',
                            'items'       => [
                                'type'        => 'string',
                                'description' => __( 'lists to be added', 'gemcrm' ),
                            ],
                            'description' => __( 'lists to be added when the contact is created.', 'gemcrm' ),
                            'required'    => true,
                        ],
                        'companies' => [
                            'type'        => 'array',
                            'items'       => [
                                'type'        => 'string',
                                'description' => __( 'companies to be added', 'gemcrm' ),
                            ],
                            'description' => __( 'companies to be added when the contact is created.', 'gemcrm' ),
                            'required'    => true,
                        ],
                    ],
                ],
            ]
        );
        return $schema;
    }

    public function setting_rules( array $rules ) : array {
        return array_merge(
            $rules,
            [
                'general.create_contact_on_signup.status'     => Sanitizer::BOOL,
                'general.create_contact_on_signup.contact_status' => Sanitizer::STRING,
                'general.create_contact_on_signup.tags.*'      => Sanitizer::INT,
                'general.create_contact_on_signup.lists.*'     => Sanitizer::INT,
                'general.create_contact_on_signup.companies.*' => Sanitizer::INT,
            ]
        );
    }
}