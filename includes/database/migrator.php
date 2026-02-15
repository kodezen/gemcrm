<?php
namespace GemCrm\Database;
use GemCrm\Database\Utils\Migration;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * @class Migrator
 */
class Migrator {
	protected array $migrations = [
		Migrations\CreateCompanyTable::class,
		Migrations\CreateLabelTable::class,
		Migrations\CreateContactTable::class,
		Migrations\CreateContactRelationTable::class,
		Migrations\CreateCampaignTable::class,
		Migrations\CreateCampaignContactTermTable::class,
		Migrations\CreateCampaignEmailLogTable::class,
		Migrations\CreateLabelCampaignRelationTable::class,
		Migrations\CreateContactMetaTable::class,
		Migrations\CreateUrlTable::class,
		Migrations\CreateUrlClickLogTable::class,
		Migrations\CreateCampaignLogTable::class,
	];

	public static function init() : void {
		( new static )->migrate_all();
	}

	public function migrate_all() : void {
		array_map( fn( string $class ) => $this->migrate( new $class ), $this->migrations );
	}

	protected function migrate( Migration $migration ) : void {
		$migration->migrate();
	}
}