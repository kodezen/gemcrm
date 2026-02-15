<?php
namespace GemCrm\Api;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}
use Throwable;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Database\Models\{
    Contact,
    Label,
    ListModel,
    Tag,
    Campaign
};
use GemCrm\Api\Common\Permissions;
use GemCrm\Database\Models\Campaign\Sender;

class Dashboard extends Common\Base {
    public function init() : void {
        register_rest_route( $this->namespace, '/dashboard/stats', [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'stats' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ],
        ] );

        register_rest_route( $this->namespace, '/graph',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'get_graph' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
            ]
        ] );

        register_rest_route( $this->namespace, '/ping',  [
            [
                'methods'             => WP_REST_Server::READABLE,
                'callback'            => [ $this, 'ping' ],
                'permission_callback' => [ Permissions::class, 'any_logged_user_can' ],
            ]
        ] );
    }

    public function stats( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $models = apply_filters( 'gemcrm/stats/models', [
                Contact::class => 'contacts',
                Label::class => 'labels',
                ListModel::class => 'lists',
                Tag::class => 'tags',
                Campaign::class => 'campaigns',
            ] );
            $data = [];
            foreach( $models as $model => $slug ) {
                $data[ $slug ] = $model::ins()->qb()->count();
            }
            return new WP_REST_Response(
                $data,
                200 
            );
        } catch ( Throwable $e ) {
            return new WP_REST_Response( $e->getMessage(), 400 );
        }
    }
    
    public function get_graph( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        try {
            return new WP_REST_Response(
               Campaign::graph(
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

    public function ping( WP_REST_Request $request ) : WP_REST_Response {
        $params = $request->get_params();
        try {
            $sender = new Sender();
            $sender->run();
            return new WP_REST_Response( [
                'campaign_id' => $sender->campaign_id,
            ], 200 );
        }
        catch( GemCrmException $e ) {
            return new WP_REST_Response( [
                'campaign_id' => null,
            ], 200 );
        }
    }
}
