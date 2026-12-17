<?php
// Copy this file to config.php (same folder) on the server and fill it in.
// This folder is blocked from the web by private/.htaccess.
return [
    // Your Anthropic API key, from console.anthropic.com > API keys.
    // Billed by Anthropic per use. It does not touch your Claude chat or coding limits.
    'anthropic_api_key' => '',

    // The password for signing in to the dashboard. Use 12+ characters.
    // Either set a plain password here (10+ characters)...
    'password' => '',
    // ...or, better, a hash made with PHP's password_hash() and leave 'password' empty.
    'password_hash' => '',
];
