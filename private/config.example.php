<?php
// Lyamii settings TEMPLATE. The website does not read this file.
// To use it: in Hostinger File Manager, rename it to config.php, then fill in only what you need.
// Never paste these values into a chat or email. Leave a key empty ('') if you don't use it.
return array(
    'site_url'     => 'https://lyamii.in',
    'mail_to'      => 'namaste@lyamii.in',   // where enquiries arrive
    'mail_from'    => 'namaste@lyamii.in',   // must be a mailbox on lyamii.in
    'confirm_guest' => true,                // email guests a short confirmation after an enquiry
    'session_name' => 'lyamii_sid',

    // Google sign-in (optional): from console.cloud.google.com > Credentials
    'google' => array('client_id' => '', 'client_secret' => ''),

    // Instagram sign-in (optional): from developers.facebook.com
    'instagram' => array('app_id' => '', 'app_secret' => ''),

    // Site translation (optional): provider is 'deepl' or 'google'
    'translate' => array('provider' => '', 'deepl_key' => '', 'google_key' => '', 'daily_chars' => 500000),
);
