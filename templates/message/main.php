<?php     if ( ! defined( 'ABSPATH' ) ) exit; ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo esc_html( $title ); ?></title>
    <?php do_action( 'gemcrm/template/header', 'main' ); ?>
</head>
<body>
    <div class="container">
        <?php echo wp_kses_post( $content ); ?>
    </div>
    <?php do_action( 'gemcrm/template/footer', 'main' ); ?>
</body>
</html>
