<?php     if ( ! defined( 'ABSPATH' ) ) exit; ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo esc_html( $title ); ?></title>
    <?php do_action( 'gemcrm/template/header', 'update' ); ?>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Update Preferences</h1>
        </div>

        <div class="content">

            <form method="POST" action="">
                
                <?php wp_nonce_field( 'pref_update_nonce', 'pref_update_nonce_field'); ?>
                <div class="form-group">
                    <label for="first_name">First name:</label>
                    <input type="text" id="first_name" name="first_name" placeholder="Enter your first name" value="<?php echo esc_attr( $data['first_name'] ?? '' ); ?>">
                </div>
                <div class="form-group">
                    <label for="last_name">Last name:</label>
                    <input type="text" id="last_name" name="last_name" placeholder="Enter your last name" value="<?php echo esc_attr( $data['last_name'] ?? '' ); ?>">
                </div>

                <div class="form-group">
                    <input type="submit" value="Update" class="button">
                </div>
            </form>
        </div>
    </div>
    <?php do_action( 'gemcrm/template/footer', 'update' ); ?>
</body>
</html>
