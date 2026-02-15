<?php
namespace GemCrm;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

class Migration {
	protected ?string $gemcrm_version;
	protected ?string $gemcrm_db_version;
	public function __construct() {
		$this->gemcrm_version    = get_option( 'gemcrm_version' );
		$this->gemcrm_db_version = get_option( 'gemcrm_db_version' );
	}

	public static function init() {
		$self = new self();
		add_action( 'init', [ $self, 'run_migration' ] );
	}

	public function run_migration() {
		if ( empty( $this->gemcrm_db_version ) ) {
			Database\Migrator::init();
			update_option( 'gemcrm_db_version', GEMCRM_DB_VERSION );
			update_option( 'gemcrm_version', GEMCRM_VERSION );
			do_action( 'gemcrm/activate' );
			return;
		}
		if ( GEMCRM_VERSION !== $this->gemcrm_version ) {
			update_option( 'gemcrm_version', GEMCRM_VERSION );
		}
	}
}
