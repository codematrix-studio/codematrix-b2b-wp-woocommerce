<?php

defined( 'ABSPATH' ) || exit;

/*
 * @hooked WC_Emails::email_header() Output the email header
 */
do_action( 'woocommerce_email_header', $email_heading, $email );

if ( function_exists( 'codematrix_b2b_email_controls' ) && isset( $email->id ) ) {
	echo codematrix_b2b_email_controls()->codematrix_b2b_email_controls_render_custom_content( $email->id, get_defined_vars(), false );
}

/**
 * Show user-defined additional content - this is set in each email's settings.
 */
if ( $additional_content ) {
	echo wp_kses_post( wpautop( wptexturize( $additional_content ) ) );
}

/*
 * @hooked WC_Emails::email_footer() Output the email footer
 */
do_action( 'woocommerce_email_footer', $email );
