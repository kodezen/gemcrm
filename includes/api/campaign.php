<?php
namespace GemCrm\Api;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Database\Models\Contact as ContactModel;
use GemCrm\Database\Models\Campaign as CampaignModel;
use GemCrm\Database\Models\CampaignLog;
use GemCrm\Database\Models\Label;
use GemCrm\Api\Common\Permissions;
class Campaign extends Common\Base {
    use Schema\CampaignSchema;
    public string $campaign_class = CampaignModel::class;
    public string $prefix = '';
    public function init() : void {
        register_rest_route( $this->namespace, $this->prefix.'/campaigns', [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'campaigns' ],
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
        
        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'get' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ],
            [
                'methods'             => WP_REST_Server::EDITABLE,
                'callback'            => [ $this, 'update' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
                'args'                => $this->post_schema()
            ],
            [
                'methods'             => WP_REST_Server::DELETABLE,
                'callback'            => [ $this, 'delete' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ],
        ] );

        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)/label/(?P<label_id>[0-9]+)/attach',  [
            [
                'methods'             => WP_REST_Server::CREATABLE,
                'callback'            => [ $this, 'attach_label' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ],
        ] );

        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)/label/(?P<label_id>[0-9]+)/detach',  [
            [
                'methods'             => WP_REST_Server::CREATABLE,
                'callback'            => [ $this, 'detach_label' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ],
        ] );
        
        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)/log/(?P<log_id>(all|[0-9]+))/emails',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'get_emails' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ]
        ] );
        
        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)/contacts',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'contacts' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ]
        ] );
        
        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)/test-email',  [
            [
                'methods'             => WP_REST_Server::CREATABLE,
                'callback'            => [ $this, 'send_test_email' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ]
        ] );
        
        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)/log/(?P<log_id>[0-9]+)/contact/(?P<contact_id>[0-9]+)/send-email',  [
            [
                'methods'             => WP_REST_Server::CREATABLE,
                'callback'            => [ $this, 'send_email' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ]
        ] );
        
        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)/log/(?P<log_id>(all|[0-9]+))/links',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'links' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ]
        ] );
        
        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)/logs',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'logs' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ]
        ] );
        
        register_rest_route( $this->namespace, $this->prefix.'/campaign/(?P<id>[0-9]+)/log/(?P<log_id>(all|[0-9]+))/stats',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'stats' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ]
        ] );
    }

    public function campaigns( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $schema = $this->schema();
            $data = $this->get_params_by_schema( $request, $schema );

            // show only published groups if user is not admin
            if( ! current_user_can( 'manage_options' ) ) {
                $data['status'] = 'published';
            }

            $logged_user_id = get_current_user_id();
            return new WP_REST_Response(
                $this->campaign_class::index( $data ?? [], $logged_user_id )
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
                $this->campaign_class::create(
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
            $user_id = get_current_user_id();
            
            $data = $this->campaign_class::by_id( absint( $params['id'] ), $user_id );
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

            if ( $data = $this->campaign_class::update( $id, $data, $actor_user_id ) ) {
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
            if ( $this->campaign_class::delete( $id ) ) {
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

    public function attach_label( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $params = $request->get_params();
            $id = absint( $params['id'] ?? 0 );
            $label_id = absint( $params['label_id'] ?? 0 );
            Label::attach_label( $id, $label_id );
            return new WP_REST_Response( [
                'success' => true,
                'message' =>  __( 'Label is attached.', 'gemcrm' ) 
            ] );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function detach_label( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $params = $request->get_params();
            $id = absint( $params['id'] ?? 0 );
            $label_id = absint( $params['label_id'] ?? 0 );
            Label::detach_label( $id, $label_id );
            return new WP_REST_Response( [
                'success' => true,
                'message' =>  __( 'Label is detached.', 'gemcrm' ) 
            ] );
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
            $log_id = 'all' === ( $params['log_id'] ?? 'all' ) ? null : $params['log_id'];
            return new WP_REST_Response(
                ContactModel::email_logs(
                    null,
                    absint( $params['id'] ?? 0 ),  
                    absint( $log_id ), 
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

    public function get_graph( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        try {
            return new WP_REST_Response(
                $this->campaign_class::graph(
                    absint( $params['campaign_id'] ?? 0 ), 
                    absint( $params['contact_id'] ?? 0 ), 
                    sanitize_text_field( $params['from'] ?? '' ), 
                    sanitize_text_field( $params['to'] ?? '' ), 
                    sanitize_text_field( $params['status'] ?? 'sent' )
                ) 
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function contacts( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        try {
            return new WP_REST_Response(
                $this->campaign_class::contacts(
                    absint( $params['id'] ?? 0 ), 
                    absint( $params['page'] ?? 1 ),
                    absint( $params['per_page'] ?? 15 ),
                    sanitize_text_field( $params['email'] ?? '' )
                )
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function send_test_email( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        try {
            return new WP_REST_Response(
                $this->campaign_class::send_test_email(
                    absint( $params['id'] ?? 0 ), 
                    sanitize_text_field( $params['email'] ?? '' )
                )
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function send_email( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        try {
            return new WP_REST_Response(
                $this->campaign_class::send_email(
                    absint( $params['id'] ?? 0 ), 
                    absint( $params['contact_id'] ?? 0 ),
                    absint( $params['log_id'] ?? 0 )
                )
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function links( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        $log_id = 'all' === ( $params['log_id'] ?? 'all' ) ? null : $params['log_id'];
        try {
            return new WP_REST_Response(
                $this->campaign_class::links(
                    absint( $params['id'] ?? 0 ), 
                    absint( $log_id ), 
                    absint( $params['page'] ?? 1 ),
                    absint( $params['per_page'] ?? 15 )
                )
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function logs( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        try {
            return new WP_REST_Response(
                CampaignLog::index( [
                    'campaign_id' => absint( $params['id'] ?? 0 ), 
                    'page'        => absint( $params['page'] ?? 1 ), 
                    'per_page'    => absint( $params['per_page'] ?? 15 ), 
                ] )
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }

    public function stats( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        $log_id = 'all' === ( $params['log_id'] ?? 'all' ) ? null : $params['log_id'];
        try {
            return new WP_REST_Response(
                $this->campaign_class::stats(
                    absint( $params['id'] ?? 0 ), 
                    absint( $log_id )
                )
            );
        }
        catch( GemCrmException $e ) {
            return $e->as_rest_response();
        }
    }
}