<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateLabelTable extends Migration {
	protected ?string $table = 'gemcrm_labels';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				user_id BIGINT UNSIGNED NOT NULL,
				status VARCHAR(255) DEFAULT 'draft',
				type VARCHAR(255) DEFAULT 'list',
				title VARCHAR(255),
				slug VARCHAR(255),
				internal_subtitle VARCHAR(255),
				use_gdo_setting TINYINT(1) DEFAULT 0,
                meta longtext,
				created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
				KEY gemcrm_label_act (user_id, title(40), slug(40), internal_subtitle(40), created_at, updated_at, status)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}