<?php
// Copy this file to config.php (same folder) on the server and fill it in.
// This folder is blocked from the web by private/.htaccess.
return [
    // FREE option: a Google Gemini API key from https://aistudio.google.com/apikey
    // No card needed. Daily limits apply. On the free tier Google may use what you send to improve its products.
    'gemini_api_key' => '',
    // Optional: pin a model, e.g. 'gemini-2.5-flash'. Leave empty to use the newest Flash model your key can use.
    'gemini_model' => '',

    // PAID option (better answers): an Anthropic API key from console.anthropic.com. Used when no Gemini key is set,
    // or when 'provider' below is 'anthropic'.
    'anthropic_api_key' => '',
    'provider' => '', // '', 'gemini' or 'anthropic'

    // The password for signing in to the dashboard. Use 12+ characters.
    'password' => '',
    // Or, better, a hash made with PHP's password_hash(); then leave 'password' empty.
    'password_hash' => '',
];
