<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateUrlTable extends Migration {
	protected ?string $table = 'gemcrm_urls';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				contact_id BIGINT UNSIGNED,
				campaign_id BIGINT UNSIGNED,
				log_id BIGINT UNSIGNED,
				count BIGINT UNSIGNED NOT NULL DEFAULT 0,
				url VARCHAR(255),
				created_at TIMESTAMP,
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
				KEY gemcrm_email_url_act (contact_id, campaign_id, count, url(40), updated_at, created_at)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}