<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateCampaignContactTermTable extends Migration {
	protected ?string $table = 'gemcrm_campaign_contact_terms';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				user_id BIGINT UNSIGNED NOT NULL,
				campaign_id BIGINT UNSIGNED NOT NULL,
				term_id BIGINT UNSIGNED NOT NULL,
				type VARCHAR(255) DEFAULT 'list',
				action VARCHAR(255) DEFAULT 'include',
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
				KEY gemcrm_email_term_act (campaign_id, term_id, type, action, created_at)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}