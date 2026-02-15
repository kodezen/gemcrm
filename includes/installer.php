<?php
namespace GemCrm;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

class Installer {
	protected string $gemcrm_version;
	public function __construct() {
		$this->gemcrm_version = get_option( 'gemcrm_version' );
		$this->save_option();
	}
	public static function init() {
		Database\Migrator::init();
		update_option( 'gemcrm_db_version', GEMCRM_DB_VERSION );

		/**
		 * Flush the rewrite rules after install or update.
		 */
		do_action( 'gemcrm/flush_rewrite_rules' );
		do_action( 'gemcrm/activate' );
	}
	public function save_option() {
		if ( ! $this->gemcrm_version ) {
			add_option( 'gemcrm_version', GEMCRM_VERSION );
		}

		if ( ! get_option( 'gemcrm_first_install_time' ) ) {
			add_option( 'gemcrm_first_install_time', time() );
		}
	}
}
