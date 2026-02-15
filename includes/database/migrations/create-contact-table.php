<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateContactTable extends Migration {
	protected ?string $table = 'gemcrm_contacts';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				user_id BIGINT UNSIGNED NOT NULL,
				linked_id BIGINT UNSIGNED,
				type VARCHAR(255) DEFAULT 'lead',
				status VARCHAR(255) DEFAULT 'subscribed',
				first_name VARCHAR(255),
				last_name VARCHAR(255),
				email VARCHAR(255),
				phone VARCHAR(255),
				token VARCHAR(255),
                meta longtext,
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
				KEY gemcrm_contact_act_001 (linked_id, status, first_name(40), last_name(40), email(40), phone(15), created_at, updated_at)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}