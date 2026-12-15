<?php
// Quick check that your hosting is ready. Open /api/health.php in your browser after uploading.
// Add ?send=1 to email a test message to yourself. DELETE this file when you are done testing.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$cfgFile = __DIR__ . '/../private/config.php';
$out = array(
    'php_version'         => PHP_VERSION,
    'php_new_enough'      => version_compare(PHP_VERSION, '7.3.0', '>='),
    'mail_function'       => function_exists('mail'),
    'sqlite_available'    => extension_loaded('pdo_sqlite'),
    'curl_available'      => function_exists('curl_init'),
    'private_writable'    => is_writable(__DIR__ . '/../private'),
    'config_found'        => is_file($cfgFile)
);

if ($out['config_found']) {
    $c = require $cfgFile;
    $out['mail_to_set']      = !empty($c['mail_to']);
    $out['google_ready']     = !empty($c['google']['client_id']) && !empty($c['google']['client_secret']);
    $tc = isset($c['translate']) && is_array($c['translate']) ? $c['translate'] : array();
    $out['translate_ready'] = (isset($tc['provider']) && $tc['provider'] === 'deepl' && !empty($tc['deepl_key'])) || (isset($tc['provider']) && $tc['provider'] === 'google' && !empty($tc['google_key']));
    $out['instagram_ready']  = !empty($c['instagram']['app_id']) && !empty($c['instagram']['app_secret']);

    if (isset($_GET['send']) && $out['mail_function']) {
        $to   = (string)$c['mail_to'];
        $from = isset($c['mail_from']) ? (string)$c['mail_from'] : 'no-reply@lyamii.in';
        $ok = @mail($to, 'Lyamii website test email', "If you can read this, enquiry emails will reach you.\n", "From: Lyamii Website <" . $from . ">\r\nContent-Type: text/plain; charset=UTF-8", '-f' . $from);
        $out['test_email_accepted_by_server'] = (bool)$ok;
        $out['note'] = 'Check your inbox (and spam) for the test email.';
    }
}
echo json_encode($out);
