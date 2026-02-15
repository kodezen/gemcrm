<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateCompanyTable extends Migration {
	protected ?string $table = 'gemcrm_companies';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				user_id BIGINT UNSIGNED NOT NULL,
				status VARCHAR(255) DEFAULT 'draft',
				name VARCHAR(255),
				email VARCHAR(255),
				phone VARCHAR(255),
				logo_id BIGINT,
				website VARCHAR(255),
				owner VARCHAR(255),
				type VARCHAR(255),
				industry VARCHAR(255),
				add_addr_info TINYINT(1) DEFAULT 0,
				add_custom_data TINYINT(1) DEFAULT 0,
                meta longtext,
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
				KEY gemcrm_list_act (user_id, name(40), owner(40), type(40), created_at, updated_at)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}