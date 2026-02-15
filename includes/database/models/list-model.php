<?php
namespace GemCrm\Database\Models;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use GemCrm\Classes\Sanitizer;
use GemCrm\Database\Utils\QueryBuilder;
use GemCrm\Database\Utils\Model;
use GemCrm\Exceptions\GemCrmException;
use GemCrm\Helper;
/**
 * Class List
 *
 * Handles list operations: CRUD, queries, permissions, media, etc.
 */
class ListModel extends LabelBase {
	protected static string $type = 'list';
}