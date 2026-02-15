<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateCampaignLogTable extends Migration {
	protected ?string $table = 'gemcrm_campaign_logs';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				campaign_id BIGINT UNSIGNED NOT NULL,
				attempt_number BIGINT UNSIGNED NOT NULL,
				started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				completed_at TIMESTAMP NULL DEFAULT NULL,
				PRIMARY KEY (id),
				KEY gemcrm_log_act (campaign_id, attempt_number, started_at, completed_at)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}