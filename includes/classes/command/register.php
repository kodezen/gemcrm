<?php
namespace GemCrm\Classes\Command;
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
class Register {
    public array $commands = [];

    public static function init() : void {
        if ( defined( 'WP_CLI' ) && WP_CLI ) {
            $ins = new static;
            $ins->commands = array_merge(
                apply_filters( 'gemcrm/command/register', $ins->commands ),
                $ins->commands
            );
            foreach ( $ins->commands as $command ) {
                if ( is_subclass_of( $command, Base::CLASS ) ) {
                    \WP_CLI::add_command( $command::$name, $command );
                }
            }
        }

    }
}
