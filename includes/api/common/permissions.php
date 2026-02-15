<?php
namespace GemCrm\Api\Common;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use WP_Error;
use WP_REST_Request;
class Permissions {
    
    /**
     * Middleware of all permission callback except setting
     */
    public static function authorization( bool $can_acces ) : bool {
        global $gemcrm_settings;
        return $can_acces;
    }
    
   /**
     * Check if the current user is a site administrator.
     * @return bool True if the user is a site admin, false otherwise.
     */
    public static function admin_can() : bool {
        return static::authorization( current_user_can( 'manage_options' ) );
    }

    /**
     * Check if any user is currently logged in.
     *
     * Use this to allow access to features restricted to authenticated users,
     * regardless of their role.
     *
     * @return bool True if a user is logged in, false otherwise.
     */
    public static function any_logged_user_can() : bool {
        return static::authorization( ! empty( get_current_user_id() ) );
    }
    
    /**
     * Check if the action is allowed for guests (unauthenticated users).
     *
     * Use this when certain actions or views are intended to be accessible
     * by both logged-in users and guests.
     *
     * @return bool Always true. Intended to represent open access.
     */
    public static function even_guest_user_can() : bool {
        return static::authorization( true );
    }

    /**
     * Determine if the current user has permission to update settings.
     * @return bool True if the user can update settings, false otherwise.
     */
    public static function can_update_settings() : bool {
        return current_user_can( 'manage_options' );
    }
}