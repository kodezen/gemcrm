<?php
namespace GemCrm\Api;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Api\Common\Permissions;
use GemCrm\Database\Models\Campaign as CampaignModel;
use GemCrm\Database\Models\Contact as ContactModel;
class Contact extends Common\Base {
    use Schema\ContactSchema;
    public function init() : void {
        register_rest_route( $this->namespace, '/contacts', [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'contacts' ],
                'permission_callback' => [ Permissions::class, 'even_guest_user_can'  ],
                'args'                => $this->schema(),
            ],
            [
                'methods'             => WP_REST_Server::CREATABLE,
                'callback'            => [ $this, 'create' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
                'args'                => $this->post_schema()
            ],
        ] );
        
        register_rest_route( $this->namespace, '/contact/(?P<id>[0-9]+)',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'get' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ],
            [
                'methods'             => WP_REST_Server::EDITABLE,
                'callback'            => [ $this, 'update' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
                'args'                => $this->schema()
            ],
            [
                'methods'             => WP_REST_Server::DELETABLE,
                'callback'            => [ $this, 'delete' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ],
        ] );
        
        register_rest_route( $this->namespace, '/contact/(?P<id>[0-9]+)/emails',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'get_emails' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ]
        ] );
    }

    public function contacts( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $schema = $this->schema();
            $data = $this->get_params_by_schema( $request, $schema );

            // show only published groups if user is not admin
            if( ! current_user_can( 'manage_options' ) ) {
                $data['status'] = 'published';
            }

            $logged_user_id = get_current_user_id();
            return new WP_REST_Response(
                ContactModel::index( $data ?? [], false, $logged_user_id )
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }
    
    public function create( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $data = $this->get_params_by_schema(
                $request, 
                $this->post_schema(), 
                []
            );

            $logged_user_id = get_current_user_id();
            return new WP_REST_Response(
                ContactModel::create(
                    $data,
                    $logged_user_id
                )
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function get( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $params = $request->get_params();

            // only admin can access group which is not published yet
            $status = current_user_can( 'manage_options' ) ? null : 'published';
            $user_id = get_current_user_id();
            
            $data = ContactModel::by_id( absint( $params['id'] ), $status, $user_id );
            if ( empty( $data ) ) {
                return new WP_REST_Response( [
                    'success' => false,
                    'message' => __( 'Record not found.', 'gemcrm' )
                ], 404 );
            }
            
            return new WP_REST_Response( $data );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function update( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $data = $this->get_params_by_schema( $request, $this->post_schema(), [ 'id'] );
            $id = absint( $data['id'] ?? 0 );
            $actor_user_id = get_current_user_id();

            if ( $data = ContactModel::update( $id, $data, $actor_user_id ) ) {
                return new WP_REST_Response( $data );
            }
            return new WP_REST_Response( [
                'success' => false,
                'message' => __( 'Record not updated.', 'gemcrm' )
            ], 422 );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function delete( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $params = $request->get_params();
            $id = absint( $params['id'] ?? 0 );
            if ( ContactModel::delete( $id, false ) ) {
                return new WP_REST_Response( [
                    'object_id' => $id,
                    'success' => true,
                    'message' =>  __( 'Record is deleted.', 'gemcrm' ) 
                ] );
            }
            return new WP_REST_Response( [
                'object_id' => $id,
                'success' => false,
                'message' => __( 'Record is not deleted.', 'gemcrm' )
            ], 422 );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    protected function parse_var( array $params, string $key ) : ?bool {
        if( ! isset( $params[$key] ) )
            return null;
        else if(  'false' === $params[$key]  )
            return false;
        else if(  'true' === $params[$key]  )
            return true;
        else
            return null;
    }
    
    public function get_emails( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        try {
            return new WP_REST_Response(
                ContactModel::email_logs(
                    absint( $params['id'] ?? 0 ), 
                    absint( $params['campaign_id'] ?? 0 ), 
                    absint( $params['log_id'] ?? 0 ), 
                    sanitize_text_field( $params['status'] ?? '' ),
                    $this->parse_var( $params, 'opened' ),
                    $this->parse_var( $params, 'clicked' ),
                    sanitize_text_field( $params['email'] ?? '' ),  
                    absint( $params['page'] ?? 1 ), 
                    absint( $params['per_page'] ?? 15 )
                ) 
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }
}