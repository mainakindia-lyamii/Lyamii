<?php
// Shared helpers for the Lyamii API. Not meant to be opened directly.
if (!defined('LYAMII')) { http_response_code(403); exit; }

// Settings live in private/config.php. If that file is missing, the site still works
// with these safe defaults, so enquiries keep reaching namaste@lyamii.in.
$LYAMII_DEFAULTS = array(
    'site_url'  => 'https://lyamii.in',
    'mail_to'   => 'namaste@lyamii.in',
    'mail_from' => 'namaste@lyamii.in'
);
$LYAMII_CONFIG_FILE = __DIR__ . '/../private/config.php';
$LYAMII_CONFIG = is_file($LYAMII_CONFIG_FILE) ? require $LYAMII_CONFIG_FILE : array();
$LYAMII_CONFIG = array_merge($LYAMII_DEFAULTS, is_array($LYAMII_CONFIG) ? $LYAMII_CONFIG : array());

function cfg($key, $default = null) {
    global $LYAMII_CONFIG;
    return isset($LYAMII_CONFIG[$key]) ? $LYAMII_CONFIG[$key] : $default;
}

function cfg_nested($a, $b) {
    $v = cfg($a, array());
    return (is_array($v) && isset($v[$b])) ? (string)$v[$b] : '';
}

function base_url() {
    return rtrim((string)cfg('site_url', 'https://lyamii.in'), '/');
}

function json_out($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data);
    exit;
}

function redirect($url) {
    header('Location: ' . $url, true, 302);
    exit;
}

function cut($s, $n) {
    return function_exists('mb_substr') ? mb_substr($s, 0, $n, 'UTF-8') : substr($s, 0, $n);
}

function clean($s, $max = 2000) {
    if (!is_string($s)) { return ''; }
    $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', $s);
    return cut(trim($s), $max);
}

function clean_line($s, $max = 200) {
    return str_replace(array("\r", "\n"), ' ', clean($s, $max));
}

function client_ip() {
    return isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '0.0.0.0';
}

function is_https() {
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') { return true; }
    return isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https';
}

function start_session() {
    if (session_status() === PHP_SESSION_ACTIVE) { return; }
    session_name((string)cfg('session_name', 'lyamii_sid'));
    session_set_cookie_params(array(
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => is_https(),
        'httponly' => true,
        'samesite' => 'Lax'
    ));
    session_start();
}

function csrf_token() {
    start_session();
    if (empty($_SESSION['csrf'])) { $_SESSION['csrf'] = bin2hex(random_bytes(16)); }
    return $_SESSION['csrf'];
}

function csrf_check($token) {
    start_session();
    return !empty($_SESSION['csrf']) && is_string($token) && hash_equals($_SESSION['csrf'], $token);
}

function db() {
    static $pdo = null;
    if ($pdo !== null) { return $pdo; }
    $pdo = new PDO('sqlite:' . __DIR__ . '/../private/lyamii.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        name TEXT,
        pass_hash TEXT,
        provider TEXT,
        provider_id TEXT,
        created_at TEXT
    )');
    $pdo->exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_provider ON users(provider, provider_id)');
    return $pdo;
}

// Allows at most $max hits per $window seconds for a given key.
function rate_limit($key, $max, $window) {
    $dir = __DIR__ . '/../private/rate';
    if (!is_dir($dir)) { @mkdir($dir, 0750, true); }
    $file = $dir . '/' . hash('sha256', $key) . '.json';
    $now = time();
    $hits = array();
    if (is_file($file)) {
        $old = json_decode((string)@file_get_contents($file), true);
        if (is_array($old)) {
            foreach ($old as $t) { if ($t > $now - $window) { $hits[] = $t; } }
        }
    }
    if (count($hits) >= $max) { return false; }
    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
    return true;
}

function set_name_cookie($name) {
    $parts = explode(' ', trim((string)$name));
    $first = cut($parts[0], 30);
    setcookie('lyamii_name', $first, array(
        'expires'  => 0,
        'path'     => '/',
        'secure'   => is_https(),
        'httponly' => false,
        'samesite' => 'Lax'
    ));
}

function clear_name_cookie() {
    setcookie('lyamii_name', '', array('expires' => time() - 3600, 'path' => '/'));
}

function current_user() {
    start_session();
    if (empty($_SESSION['uid'])) { return null; }
    $st = db()->prepare('SELECT id, name, email, provider FROM users WHERE id = ?');
    $st->execute(array((int)$_SESSION['uid']));
    $u = $st->fetch(PDO::FETCH_ASSOC);
    return $u ? $u : null;
}

function login_user($id, $name) {
    start_session();
    session_regenerate_id(true);
    $_SESSION['uid'] = (int)$id;
    set_name_cookie($name);
}

function http_post($url, $fields, $headers = array()) {
    $body = http_build_query($fields);
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, array(
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $body,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 15,
            CURLOPT_HTTPHEADER     => array_merge(array('Content-Type: application/x-www-form-urlencoded'), $headers)
        ));
        $out = curl_exec($ch);
        curl_close($ch);
        return ($out === false) ? null : $out;
    }
    $ctx = stream_context_create(array('http' => array(
        'method'        => 'POST',
        'header'        => "Content-Type: application/x-www-form-urlencoded\r\n" . implode("\r\n", $headers),
        'content'       => $body,
        'timeout'       => 15,
        'ignore_errors' => true
    )));
    $out = @file_get_contents($url, false, $ctx);
    return ($out === false) ? null : $out;
}

function http_get($url, $headers = array()) {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, array(
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 15,
            CURLOPT_HTTPHEADER     => $headers
        ));
        $out = curl_exec($ch);
        curl_close($ch);
        return ($out === false) ? null : $out;
    }
    $ctx = stream_context_create(array('http' => array(
        'method'        => 'GET',
        'header'        => implode("\r\n", $headers),
        'timeout'       => 15,
        'ignore_errors' => true
    )));
    $out = @file_get_contents($url, false, $ctx);
    return ($out === false) ? null : $out;
}
