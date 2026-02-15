<?php
namespace GemCrm;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use GemCrm\Classes\RoleManager;
use GemCrm\Database\Models\{
	Profile,
	Group
};
use Throwable;
class Assets {

	public static function init() {
		$self = new self();
		add_action( 'admin_enqueue_scripts', [ $self, 'enqueue_admin_assets' ] );
	}

	public function enqueue_admin_assets() : void {
		$screen = get_current_screen();
		// WP_SEND_JSON( $screen->id );
		if ( 
			'toplevel_page_gemcrm' === $screen->id || 
			false !== stripos( $screen->id, 'gemcrm_page_gemcrm' ) 
		) {
			
			remove_all_actions( 'admin_notices' );
			remove_all_actions( 'all_admin_notices' );
			remove_all_actions( 'user_admin_notices' );
			remove_all_actions( 'network_admin_notices' );
			
			if ( ! did_action( 'wp_enqueue_media' ) ) {
				wp_enqueue_media();
			}
			
			wp_enqueue_style(
				'gemcrm-web-font',
				'https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,100..900;1,100..900&display=swap',
				[],
				null // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion
			);
			wp_enqueue_style( 'gemcrm-app-style', GEMCRM_ASSETS_URI . 'build/backend.css', [], filemtime( GEMCRM_ASSETS_DIR_PATH . 'build/backend.css' ), 'all' );

			wp_enqueue_style( 'gemcrm-app-icons', GEMCRM_ASSETS_URI . 'lib/css/gemcrm-icon/style.css', [], filemtime( GEMCRM_ASSETS_DIR_PATH . 'lib/css/gemcrm-icon/style.css' ), 'all' );

			$dependencies = include GEMCRM_ASSETS_DIR_PATH . sprintf( 'build/backend.%s.asset.php', GEMCRM_VERSION );

			wp_enqueue_script(
				'gemcrm-app-scripts',
				GEMCRM_ASSETS_URI . sprintf( 'build/backend.%s.js', GEMCRM_VERSION ),
				$dependencies['dependencies'],
				$dependencies['version'],
				true
			);

			wp_set_script_translations( 'gemcrm-app-scripts', 'gemcrm', GEMCRM_ROOT_DIR_PATH . 'i18n/languages' );
			wp_localize_script( 'gemcrm-app-scripts', 'GemCrmGlobal', apply_filters(
			'gemcrm/assets/script_data',
				[
					//  Security
					'timestamps'         => time(),
					'is_configured'      => ! empty( get_option( GEMCRM_SETTINGS_NAME ) ),
					'is_permalink_plain' => empty( get_option( 'permalink_structure' ) ),
					'nonce'              => wp_create_nonce( 'wp_rest' ),
					'zen_crm_nonce'    => wp_create_nonce( 'gemcrm_nonce' ),
					'is_pro_active'      => is_plugin_active( 'gemcrm-pro/gemcrm-pro.php' ),
					//  URLs & Paths
					'rest_url'           => esc_url_raw( rest_url() ),
					'admin_url'          => admin_url(),
					'ajaxurl'            => admin_url( 'admin-ajax.php' ),
					'site_url'           => site_url(),
					'plugin_root_url'    => plugins_url( '', GEMCRM_PLUGIN_FILE ),
					'plugin_root_path'   => plugin_dir_path( GEMCRM_PLUGIN_FILE ),
					'current_permalink'  => get_permalink(),
					'is_plain_permalink' => ! get_option( 'permalink_structure' ),

					//  REST API
					'namespace'          => 'gemcrm/v1',
					// 'route_path'         => 'wp-admin',
					'route_path'            => wp_parse_url( admin_url(), PHP_URL_PATH ),
					'is_pro_active'      => is_plugin_active( 'gemcrm-pro/gemcrm-pro.php' ),

					//  Current User
					'current_user_can'    => [
						'manage_options'     => current_user_can( 'manage_options' ),
					],
				]
				
			) );
		}
	}

	public static function secure_load( string $ext, string ...$path_slugs ) : void { 	
		$output = '';
		foreach( $path_slugs as $path ) {
			$path = GEMCRM_ASSETS_DIR_PATH . 'templates/' . $path . '.' . $ext;
			if( file_exists( $path ) )
				$output .= static::wrapper( $ext, file_get_contents( $path ) );
		}

		if( ! empty( $output ) )
			echo wp_kses( $output, [ 'style' => [], 'script' => [] ] );
	}

	private static function wrapper( string $ext, string $content ) : string {
		$wrappers = [
			'css' => 'style',
			'js' => 'script',
		];

		if( empty( $content ) || empty( $wrapper = $wrappers[$ext] ?? '' ) )
			return '';

		return "<{$wrapper}>{$content}</{$wrapper}>";
	}
}