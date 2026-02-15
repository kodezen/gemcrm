<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateContactMetaTable extends Migration {
	protected ?string $table = 'gemcrm_contact_meta';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				user_id BIGINT UNSIGNED NOT NULL,
				contact_id BIGINT UNSIGNED NOT NULL,
				m_key VARCHAR(255),
				m_value VARCHAR(255) DEFAULT '',
				type VARCHAR(255) DEFAULT 'system',
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
				KEY gemcrm_email_cm_act (contact_id, m_key(40), m_value(40), updated_at, created_at)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}