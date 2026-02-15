<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateCampaignTable extends Migration {
	protected ?string $table = 'gemcrm_email_campaigns';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				user_id BIGINT UNSIGNED NOT NULL,
				parent_id BIGINT UNSIGNED,
				template_id BIGINT UNSIGNED,
				status VARCHAR(255) DEFAULT 'draft',
				type VARCHAR(255) DEFAULT 'campaign',
				title VARCHAR(255),
				subject VARCHAR(255),
				pre_header VARCHAR(255),
                body longtext,
                meta longtext,
				scheduled_at TIMESTAMP,
				log_id BIGINT UNSIGNED,
				end_at TIMESTAMP NULL DEFAULT NULL,
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
				KEY gemcrm_email_campaign_act001 (user_id, title(40), subject(40), pre_header(40), scheduled_at, end_at, created_at, updated_at, status)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}