<?php     if ( ! defined( 'ABSPATH' ) ) exit; ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo esc_html( $title ); ?></title>
    <?php do_action( 'gemcrm/template/header', 'unsubscribe' ); ?>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Quick Feedback</h1>
        </div>

        <div class="content">
            <div class="gemcrm-content-paragraph">
                <p>We are sorry to see you go! Please let us know why you want to unsubscribe.</p>
            </div>

            <form method="POST" action="">
                
                <?php wp_nonce_field( 'unsubs_nonce', 'unsubs_nonce_field'); ?>
                <div class="form-group">
                    <!-- <label>Why are you unsubscribing?</label> -->
                    <div class="form-group-child">
                        <input type="radio" id="reason1" name="unsubscribe_reason" value="Too many emails" required>
                        <label for="reason1">Too many emails</label>
                    </div>
                    <div class="form-group-child">
                        <input type="radio" id="reason2" name="unsubscribe_reason" value="Not relevant to me">
                        <label for="reason2">Not relevant to me</label>
                    </div>
                    <div class="form-group-child">
                        <input type="radio" id="reason3" name="unsubscribe_reason" value="Found a better service">
                        <label for="reason3">Found a better service</label>
                    </div>
                    <div class="form-group-child">
                        <input type="radio" id="reason4" name="unsubscribe_reason" value="Other">
                        <label for="reason4">Other</label>
                    </div>
                </div>
                <br>
                <div class="form-group" id="custom-reason-group" style="display:none; marginTop: 12px;">
                    <label class="gemcrm-label-specify" for="custom_reason">Please specify:</label>
                    <input type="text" id="custom_reason" name="custom_reason" placeholder="Enter your reason">
                </div>

                <div class="form-group">
                    <input type="submit" value="Unsubscribe" class="button">
                </div>
            </form>
        </div>
    </div>

    <?php do_action( 'gemcrm/template/footer', 'unsubscribe' ); ?>
</body>
</html>
