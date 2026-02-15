<?php
namespace GemCrm;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use Throwable;
class AdminDashboard {
	public const SLUG = 'gemcrm';
	protected array $menus;

	public static function init() : void {
		$ins = new static();
		add_action( 'admin_menu', [ $ins, 'admin_menu' ] );
		add_action( 'admin_enqueue_scripts', [ $ins, 'enqueue_menu_data' ] );
	}

	public function enqueue_menu_data() : void {
		wp_localize_script(
			'gemcrm-app-scripts',
			'GemCrmMenuLinks', 
			$this->get_admin_menus()
		);
	}

	public function get_toplevel_menu_title() : string {
		return apply_filters(
			'gemcrm/admin/toplevel_menu/title',
			__( 'GemCRM', 'gemcrm' )
		);
	}

	public function get_toplevel_page_title() : string {
		return apply_filters(
			'gemcrm/admin/toplevel_page/title',
			__( 'GemCRM', 'gemcrm' )
		);
	}

	public function get_toplevel_menu_icon_url() : string {
		return apply_filters(
			'gemcrm/admin/toplevel/menu/icon',
			plugins_url( 
				'assets/images/toplavel_menu.svg', 
				GEMCRM_PLUGIN_FILE 
			)
		);
	}

	public function admin_menu() : void {
		add_menu_page(
			$this->get_toplevel_menu_icon_url(), 
			$this->get_toplevel_page_title(), 
			'manage_options', 
			static::SLUG, 
			[ $this, 'load_main_template' ], 
			$this->get_toplevel_menu_icon_url(), 
			2 
		);

		foreach ( $this->get_admin_menus() as $item_key => $item ) {
			add_submenu_page( 
				$item['parent_slug'], 
				$item['page_title'] ?? $item['title'], 
				$item['title'], 
				$item['capability'] ?? 'manage_options', 
				$item_key, 
				[ $this, 'load_main_template' ]
			);
		}
	}

	public function load_main_template() : void {
		echo '<div id="gemcrm-wrap" class="gemcrmw-wrap">' . wp_kses_post(
			 $this->preloader() 
		) . '</div>';
	}

	public function preloader() : string {
		return '';
	}

	/**
	 * List of admin menu
	 */
	public function get_admin_menus() : array {
		$this->menus[ static::SLUG ]              = [
			'parent_slug' => static::SLUG,
			'title'       => __( 'Dashboard', 'gemcrm' ),
			'capability'  => 'manage_options',
		];
		$this->menus[ static::SLUG . '-contacts' ] = [
			'parent_slug' => static::SLUG,
			'title'       => __( 'Contacts', 'gemcrm' ),
			'capability'  => 'manage_options',
			'sub_items'   => [
				[
					'slug'  => '',
					'title' => __( 'All Contacts', 'gemcrm' ),
				],
				//some confusing here, need to check later
				// [
				// 	'slug'  => 'cmp',
				// 	'title' => __( 'Companies', 'gemcrm' ),
				// ],
				[
					'slug'  => 'lists',
					'title' => __( 'Lists', 'gemcrm' ),
				],
				[
					'slug'       => 'tags',
					'title'      => __( 'Tags', 'gemcrm' ),
				],
			],
		];

		$this->menus[ static::SLUG . '-campaigns' ] = [
			'parent_slug' => static::SLUG,
			'title'       => __( 'Campaigns', 'gemcrm' ),
			'capability'  => 'manage_options',
			'sub_items'   => [
				[
					'slug'  => '',
					'title' => __( 'All Campaign', 'gemcrm' ),
				],
				[
					'slug'  => 'rcmg',
					'title' => __( 'Recurring Campaign', 'gemcrm' ),
				],
				[
					'slug'  => 'email-sequences',
					'title' => __( 'Email Sequences', 'gemcrm' ),
				],
				[
					'slug'       => 'email-templates',
					'title'      => __( 'Email Templates', 'gemcrm' ),
				],
			],
		];

		$this->menus[ static::SLUG . '-automations' ] = [
			'parent_slug' => static::SLUG,
			'title'       => __( 'Automations', 'gemcrm' ),
			'capability'  => 'manage_options',
		];

		$this->menus[ static::SLUG . '-settings' ] = [
			'parent_slug' => static::SLUG,
			'title'       => __( 'Settings', 'gemcrm' ),
			'capability'  => 'manage_options',
		];

		return apply_filters( 
			'gemcrm/admin_menus', 
			$this->menus, 
			static::SLUG 
		);
	}
}