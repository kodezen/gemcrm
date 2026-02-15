<?php
/**
 * Plugin Name:     GemCRM
 * Plugin URI:      https://gemcrm.net/
 * Description:     GemCRM is a lightweight CRM solution designed to simplify customer relationship management with intuitive tools for tracking leads, contacts, and sales.
 * Version:         0.0.3
 * Author:          kodezen
 * Author URI:      http://kodezen.com/
 * License:         GPL-3.0+
 * License URI:     http://www.gnu.org/licenses/gpl-3.0.txt
 * Text Domain:     gemcrm
 * Domain Path:     /i18n/languages/
 *
 * Requires PHP: 7.4
 * Requires at least: 6.8
 * Tested up to: 6.8
 *
 * @package GemCrm
 */

use GemCrm\ActionQueue;
use GemCrm\Exceptions\GemCrmException;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class GemCrm {

	private function __construct() {
		$this->define_constants();
		$this->set_global_settings();
		$this->load_dependency();
		register_activation_hook( __FILE__, [ $this, 'activate' ] );
		register_deactivation_hook( __FILE__, [ $this, 'deactivate' ] );
		add_action( 'plugins_loaded', [ $this, 'on_plugins_loaded' ] );
		add_action( 'gemcrm_loaded', [ $this, 'init_plugin' ] );
	}

	public static function init() {
		static $instance = false;

		if ( ! $instance ) {
			$instance = new self();
		}

		return $instance;
	}
	public function define_constants() {
		/**
		 * Defines CONSTANTS for Whole plugins.
		 */
		define( 'GEMCRM_VERSION', '0.0.3' );
		define( 'GEMCRM_DB_VERSION', '0.0.1' );
		define( 'GEMCRM_SETTINGS_NAME', 'gemcrm_settings' );
		define( 'GEMCRM_ROLES_OPTION_NAME', 'gemcrm_roles' );
		define( 'GEMCRM_PLUGIN_FILE', __FILE__ );
		define( 'GEMCRM_PLUGIN_BASENAME', plugin_basename( __FILE__ ) );
		define( 'GEMCRM_PLUGIN_SLUG', 'gemcrm' );
		define( 'GEMCRM_PLUGIN_ROOT_URI', plugins_url( '/', __FILE__ ) );
		define( 'GEMCRM_ROOT_DIR_PATH', plugin_dir_path( __FILE__ ) );
		define( 'GEMCRM_APP_ROUTE_QUERY_VAR', 'gemcrm_app_route' );
		define( 'GEMCRM_INCLUDES_DIR_PATH', GEMCRM_ROOT_DIR_PATH . 'includes/' );
		define( 'GEMCRM_TEMPLATES_DIR_PATH', GEMCRM_ROOT_DIR_PATH . 'templates/' );
		define( 'GEMCRM_ASSETS_DIR_PATH', GEMCRM_ROOT_DIR_PATH . 'assets/' );
		define( 'GEMCRM_ADDONS_DIR_PATH', GEMCRM_ROOT_DIR_PATH . 'addons/' );
		define( 'GEMCRM_ASSETS_URI', GEMCRM_PLUGIN_ROOT_URI . 'assets/' );
		define( 'GEMCRM_TEMPLATE_DEBUG_MODE', false );
	}

	/**
	 * When WP has loaded all plugins, trigger the `gemcrm_loaded` hook.
	 *
	 * This ensures `gemcrm_loaded` is called only after all other plugins
	 * are loaded, to avoid issues caused by plugin directory naming changing
	 *
	 * @since 1.0.0
	 */
	public function on_plugins_loaded() {
		do_action( 'gemcrm_loaded' );
	}

	/**
	 * Initialize the plugin
	 *
	 * @return void
	 */
	public function init_plugin() {
		// Init action.
		do_action( 'gemcrm_before_init' );
		$this->dispatch_hooks();
		$this->load_addons();
		$this->load_commands();
		// Init action.
		do_action( 'gemcrm_init' );
	}

	/**
	 * Initialize the plugin
	 *
	 * @return void
	 */
	public function load_addons() {
		$addon_manager = new GemCrm\Classes\Addon\Manager;
		$addon_manager->boot_active_addons();
	}

	public function load_commands() {
		GemCrm\Classes\Command\Register::init();
	}

	public function dispatch_hooks() {
		GemCrm\Migration::init();
		GemCrm\Admin::get_instance();
		GemCrm\Assets::init();
		GemCrm\RestApiInit::init();
		GemCrm\RegisterPostType::init();
		GemCrm\AdminDashboard::init();
		GemCrm\Features::init();
	}

	public function load_dependency() {
		// Autoload prefixed packages.
		if ( file_exists( GEMCRM_ROOT_DIR_PATH . 'vendor/prefixed/autoload.php' ) ) {
			require_once GEMCRM_ROOT_DIR_PATH . 'vendor/prefixed/autoload.php';
		}

		// Autoload other packages.
		if ( file_exists( GEMCRM_ROOT_DIR_PATH . 'vendor/autoload.php' ) ) {
			require_once GEMCRM_ROOT_DIR_PATH . 'vendor/autoload.php';
		}

		require_once GEMCRM_INCLUDES_DIR_PATH . 'autoload.php';
		require_once GEMCRM_INCLUDES_DIR_PATH . 'functions.php';
		require_once GEMCRM_INCLUDES_DIR_PATH . 'hooks.php';
	}

	public function set_global_settings() {
		$GLOBALS['gemcrm_settings'] = json_decode( get_option( GEMCRM_SETTINGS_NAME, '{}' ) );
	}

	/**
	 * Get queue instance.
	 *
	 * @return ActionQueue
	 * @throws GemCrmException
	 */
	public function queue(): ActionQueue {
		return ActionQueue::get_instance();
	}

	public function activate() {
		GemCrm\Installer::init();
	}

	public function deactivate() {
	}
}

/**
 * Initializes the main plugin
 *
 * @return \GemCrm
 */
function gemcrm_start() {
	return GemCrm::init();
}
// ini_set('display_errors', 'on');
// error_reporting(E_ALL);
// Plugin Start
gemcrm_start();