<?php
namespace GemCrm\Database\Migrations;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CreateContactRelationTable extends Migration {
	protected ?string $table = 'gemcrm_contact_relations';

	public function up(): string
	{
		return "
            CREATE TABLE {$this->table} (
				id BIGINT AUTO_INCREMENT,
				type VARCHAR(255) DEFAULT 'list',
				contact_id BIGINT,
				target_id BIGINT,
                PRIMARY KEY (id)
            ) {$this->charsetCollate};
		";
	}

	public function down(): string
	{
		return '';
    }
}