<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateUrlClickLogTable extends Migration {
	protected ?string $table = 'gemcrm_url_click_logs';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				url_id BIGINT UNSIGNED NOT NULL,
				ip VARCHAR(255),
				user_agent VARCHAR(255),
				updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
				KEY gemcrm_email_clt_act (url_id, updated_at)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}