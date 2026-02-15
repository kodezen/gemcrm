<?php
namespace GemCrm\Commands;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
use WP_CLI;
use GemCrm\Classes\Command\Base;
use GemCrm\Database\Models\Campaign\Sender;
class EmailSend extends Base {

    public static string $name = 'gemcrm';

    /**
     * Run email sender in CLI environment
     *
	 * [--ignore-log]
	 * : Ignore logs
     * 
     * ## EXAMPLES
     *
     *     wp gemcrm run_sender
     *
     * @when after_wp_load
     */
    public function run_sender( array $args, array $assoc_args ) : void {
		$ignore_log = isset( $assoc_args['ignore-log'] ) && $assoc_args['ignore-log'];
        while( true ) {
            try {
                $sender = new Sender();
                if( ! $ignore_log ) 
                    $sender->set_logger( function( string $log ) : void {
                        WP_CLI::log( $log );
                    } );
                $sender->run();
                sleep( 5 );
            }
            catch( \Throwable $e ){
                if( ! $ignore_log ) {
                    WP_CLI::log( $e->getMessage() );
                    WP_CLI::log( __( 'Waiting 5 seconds..', 'gemcrm' ) );
                }
                sleep( 15 );
            }
        }
    }
}
