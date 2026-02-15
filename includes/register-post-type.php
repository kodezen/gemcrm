<?php
namespace GemCrm;
if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}
use WP_Error;
use WP_REST_Posts_Controller;
use GemCrm\Database\Utils\QueryBuilder;
use GemCrm\Exceptions\GemCrmException;
class RegisterPostType {
    public const EMAIL_TEMPLATE_CPT = GEMCRM_PLUGIN_SLUG . '_templates';
    public const EMAIL_CAMPAIGN_TEMPLATE_CPT = GEMCRM_PLUGIN_SLUG . '_cmp_templates';
	public static function init() : void {
		add_action( 'init', [ __CLASS__, 'register_post_type' ] );
        add_action( 'save_post', [ __CLASS__, 'sync' ], 10, 3 );
        add_filter( 
            'rest_pre_insert_' . static::EMAIL_CAMPAIGN_TEMPLATE_CPT, 
            [ __CLASS__, 'disable_create' ], 
            10, 
            3 
        );
    }

	public static function register_post_type() : void {
        register_post_type( static::EMAIL_TEMPLATE_CPT, [
            'label'               => __( 'Email Templates', 'gemcrm' ),
            'public'              => false, 
            'publicly_queryable'  => false,
            'show_ui'             => false,
            'show_in_menu'        => false,
            'show_in_admin_bar'   => false,
            'show_in_nav_menus'   => false,
            'hierarchical'        => false,
	    	'supports'              => [ 
                'title', 'editor', 'author', 'custom-fields'
            ],
            'show_in_rest'        => true,  
            'rest_base'           => 'email_templates',
	    	'rest_namespace'        => GEMCRM_PLUGIN_SLUG . '/v1',
	    	'rest_controller_class' => WP_REST_Posts_Controller::class,
	    	'capabilities'          => [
	    		'edit_post'          => 'manage_options',
	    		'read_post'          => 'manage_options',
	    		'delete_post'        => 'manage_options',
	    		'delete_posts'       => 'manage_options',
	    		'edit_posts'         => 'manage_options',
	    		'edit_others_posts'  => 'manage_options',
	    		'publish_posts'      => 'manage_options',
	    		'read_private_posts' => 'manage_options',
	    		'create_posts'       => 'manage_options',
	    	],
        ] );

        register_post_meta( static::EMAIL_TEMPLATE_CPT, 'subject', [
            'type'          => 'string',
            'description'   => __( 'Email subject', 'gemcrm' ),
            'single'        => true,
            'show_in_rest'  => true,
            'sanitize_callback' => 'sanitize_text_field',
            'auth_callback' => function() : bool {
                return current_user_can( 'manage_options' );
            }
        ] );

        register_post_meta( static::EMAIL_TEMPLATE_CPT, 'pre_header', [
            'type'          => 'string',
            'description'   => __( 'Email pre-header', 'gemcrm' ),
            'single'        => true,
            'show_in_rest'  => true,
            'sanitize_callback' => 'sanitize_text_field',
            'auth_callback' => function() : bool {
                return current_user_can( 'manage_options' );
            }
        ] );

        
        register_post_type( static::EMAIL_CAMPAIGN_TEMPLATE_CPT, [
            'label'               => __( 'Email Campaign Templates', 'gemcrm' ),
            'public'              => false, 
            'publicly_queryable'  => false,
            'show_ui'             => false,
            'show_in_menu'        => false,
            'show_in_admin_bar'   => false,
            'show_in_nav_menus'   => false,
            'hierarchical'        => false,
	    	'supports'              => [ 
                'editor'
            ],
            'show_in_rest'        => true,  
            'rest_base'           => 'email_campaign_templates',
	    	'rest_namespace'        => GEMCRM_PLUGIN_SLUG . '/v1',
	    	'rest_controller_class' => WP_REST_Posts_Controller::class,
	    	'capabilities'          => [
	    		'edit_post'          => 'manage_options',
	    		'read_post'          => 'manage_options',
	    		'delete_post'        => 'manage_options',
	    		'delete_posts'       => 'manage_options',
	    		'edit_posts'         => 'manage_options',
	    		'edit_others_posts'  => 'manage_options',
	    		'publish_posts'      => 'manage_options',
	    		'read_private_posts' => 'manage_options',
	    		'create_posts'       => 'manage_options',
	    	],
        ] );

	}

    public static function sync( int $post_id, ?object $post, bool $update ) : void {
        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
            return;
        }

        if ( static::EMAIL_CAMPAIGN_TEMPLATE_CPT !== $post->post_type ) {
            return;
        }
        // error_log(json_encode(func_get_args()));
        if ( $update ) {
            $qb = QueryBuilder::ins()
                ->from( 'gemcrm_email_campaigns' )
                ->where( 'template_id', '=', $post_id );
                
            $exists = $qb->count() > 0;

            if ( ! $exists ) {
                wp_delete_post( $post_id, true );
                return;
            }

            $qb->update( [
                'body' => $post->post_content
            ] );
        }
    }

    public static function disable_create( ?object $post, ?object $request ) : ?object {
        if ( ! isset( $request['id'] ) ) 
            return new WP_Error( 
                'rest_gemcrm_cmp_template_creation_disabled',
                __( 'Creation of this post type is disabled via the REST API', 'gemcrm' ), 
                [ 'status' => 403 ] 
            );
        return $post;
    }

    protected static function create_template( ?string $content = null, ?string &$saved = '' ) : int {
        $saved = $content ?: '<!-- wp:paragraph -->
        <p aria-label="Start writing your content here.">Start writing your content here...</p>
        <!-- /wp:paragraph -->
        ';
        $post_id = wp_insert_post( [
            'post_content' => $saved,
            'post_status'  => 'publish',
            'post_type'    => static::EMAIL_CAMPAIGN_TEMPLATE_CPT, 
        ] );

        if ( is_wp_error( $post_id ) )
            throw new GemCrmException( esc_html__( 'Email template creation error.', 'gemcrm' ), 500 );
        return  $post_id;
    }

    public static function sync_template( ?int $template_id = null, array &$data = []  ) : void {
        if ( empty( $template_id ) ) {
            $data['template_id'] = static::create_template( $data['body'] ?? null, $body );
            $data['body'] = $body;
            return;
        }

        $exists = QueryBuilder::ins()
			->select( [ 'p.ID' ] )
			->from( 'posts', 'p' )
			->where( 'p.ID', '=', $template_id )
			->where( 'p.post_type', '=', static::EMAIL_CAMPAIGN_TEMPLATE_CPT )
            ->count( 'p.ID', true, true) ;

        if ( ! $exists ) {
            $data['template_id'] = static::create_template( $data['body'] ?? null, $body );
            $data['body'] = $body;
            return;
        }
    }
}