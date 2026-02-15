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
use GemCrm\Database\Utils\Importable;

class Import extends Common\Base {
    use Schema\ContactSchema;
    
    public array $handlers = [
        'contact' => [ Contact::class, 'csv' ],
        'label'   => [ Label::class, 'csv' ],
        'list'    => [ ListModel::class, 'csv' ],
        'tag'     => [ Tag::class, 'csv' ],
        'campaign'=> [ Campaign::class, 'json' ],
    ];

    public function init() : void {
        register_rest_route( $this->namespace, '/import/(?P<class>[a-z0-9_\-]+)', [
            [
                'methods'             => WP_REST_Server::CREATABLE,
                'callback'            => [ $this, 'handle' ],
                'permission_callback' => [ Permissions::class, 'admin_can' ],
                'args'                => $this->post_schema(),
            ],
        ] );
    }

    public function handle( WP_REST_Request $request ) : WP_REST_Response {
        try {
            $this->handlers = apply_filters( 
                'gemcrm/import/handlers', 
                $this->handlers 
            );

            $class = $request->get_param( 'class' ); 
            
            if ( ! isset( $this->handlers[ $class ] ) ) {
                return new WP_REST_Response( [ 'message' => __('Invalid class parameter', 'gemcrm' ) ], 400 );
            }

            [ $model, $type ] = $this->handlers[ $class ];
            
            $file = $request->get_file_params();
            if ( ! isset( $file['file'] ) ) {
                return new WP_REST_Response( [ 'message' => __( 'No file uploaded.', 'gemcrm' ) ], 400 );
            }

            $uploaded_file = $file['file'];
            
            $mime_type = $uploaded_file['type'];
            
            if ( ! in_array( $type, [ 'csv', 'json' ] ) ) {
                return new WP_REST_Response( [ 'message' => __( 'Invalid file type. Expected text/csv.', 'gemcrm' ) ], 400 );
            }

            if ( $type === 'csv' && $mime_type !== 'text/csv' ) {
                return new WP_REST_Response( [ 'message' => __( 'Invalid MIME type. Expected text/csv.', 'gemcrm' ) ], 400 );
            } elseif ( $type === 'json' && $mime_type !== 'application/json' ) {
                return new WP_REST_Response( [ 'message' => __( 'Invalid MIME type. Expected application/json.', 'gemcrm' ) ], 400 );
            }

            $import_ins = new Importable( $model::ins() );
            
            if( 
                ! method_exists( 
                    ...$handler = [ $this, "handle_{$type}" ] 
                ) 
            )
                return new WP_REST_Response( [ 'message' =>__( 'Handler not found.', 'gemcrm' ) ], 400 );

            return new WP_REST_Response( $handler( $import_ins, $uploaded_file ) , 200 );
        } catch ( Throwable $e ) {
            return new WP_REST_Response( [ 'message' => $e->getMessage() ], 400 );
        }
    }

    private function handle_csv( Importable $import, array $file ) : ?object {
        return $import->from_csv( file_get_contents( $file['tmp_name'] ) );
    }

    private function handle_json( Importable $import, array $file ) : ?object {
        $data = json_decode( file_get_contents( $file['tmp_name'] ), true );
        return $import->from_json( $data ?? [] );

    }
}
