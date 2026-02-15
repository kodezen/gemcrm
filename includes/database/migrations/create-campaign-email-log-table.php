<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateCampaignEmailLogTable extends Migration {
	protected ?string $table = 'gemcrm_campaign_email_logs';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				campaign_id BIGINT UNSIGNED NOT NULL,
				contact_id BIGINT UNSIGNED NOT NULL,
				tried INT UNSIGNED NOT NULL DEFAULT 0,
				status VARCHAR(255) DEFAULT 'draft',
				is_opened TINYINT(1) DEFAULT 0,
				email VARCHAR(255),
				title VARCHAR(255),
				subject VARCHAR(255),
				pre_header VARCHAR(255),
                body longtext,
				token VARCHAR(255),
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				log_id BIGINT UNSIGNED,
				sent_at TIMESTAMP,
                PRIMARY KEY (id),
				KEY gemcrm_email_log_act001 (campaign_id, contact_id, title(40), subject(40), pre_header(40), created_at, sent_at, status)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}