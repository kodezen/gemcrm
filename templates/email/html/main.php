<?php     if ( ! defined( 'ABSPATH' ) ) exit; ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo esc_html( $this->subject() ); ?></title>
    <?php do_action( 'gemcrm/template/header', 'email' ); ?>
</head>
<body>
    <div class="container">
        <div style="width: 0; height: 0; font-size: 0; line-height: 0;  visibility: hidden; display: none; mso-hide: all; opacity: 0; overflow: hidden;">
            <?php echo esc_html( $this->pre_header ); ?>
        </div>

        
        <?php echo wp_kses_post( $this->template() ); ?>
    </div>
    <?php do_action( 'gemcrm/template/footer', 'email' ); ?>
</body>
</html>
