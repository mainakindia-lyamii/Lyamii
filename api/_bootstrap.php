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
    @ini_set('session.gc_maxlifetime', '14400');   // stay signed in through four quiet hours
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

define('LYAMII_DB_VERSION', 5);

function private_dir() { return __DIR__ . '/../private'; }

function db() {
    static $pdo = null;
    if ($pdo !== null) { return $pdo; }
    $p = new PDO('sqlite:' . private_dir() . '/lyamii.sqlite');
    $p->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $p->exec('PRAGMA busy_timeout = 8000');
    if ((int)$p->query('PRAGMA user_version')->fetchColumn() < LYAMII_DB_VERSION) { db_upgrade($p); }
    $pdo = $p;
    return $pdo;
}

// Runs once after an update. A full copy of the database is kept in private/backups before anything changes.
// If the copy cannot be made, nothing is changed.
function db_upgrade($p) {
    $lock = fopen(private_dir() . '/upgrade.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) { throw new Exception('upgrade lock'); }
    try {
        if ((int)$p->query('PRAGMA user_version')->fetchColumn() >= LYAMII_DB_VERSION) { return; }
        $has = (int)$p->query("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'users'")->fetchColumn();
        if ($has) {
            $dir = private_dir() . '/backups';
            if (!is_dir($dir) && !@mkdir($dir, 0750, true)) { throw new Exception('backup folder'); }
            $copy = $dir . '/lyamii-before-update-' . date('Y-m-d-His') . '.sqlite';
            try { $p->exec('VACUUM INTO ' . $p->quote($copy)); }
            catch (Exception $e) {   // SQLite before 3.27 cannot do that: copy the file while nobody can write
                @unlink($copy);
                $p->exec('PRAGMA wal_checkpoint(TRUNCATE)');
                $p->exec('BEGIN IMMEDIATE');
                $done = copy(private_dir() . '/lyamii.sqlite', $copy);
                $p->exec('ROLLBACK');
                if (!$done) { throw new Exception('backup copy'); }
            }
            if (!is_file($copy) || filesize($copy) < 1) { throw new Exception('backup copy'); }
            $test = new PDO('sqlite:' . $copy);
            if ((int)$test->query('SELECT COUNT(*) FROM users')->fetchColumn() !== (int)$p->query('SELECT COUNT(*) FROM users')->fetchColumn()) { throw new Exception('backup check'); }
            $test = null;
            @chmod($copy, 0640);
        }
        $p->exec('BEGIN IMMEDIATE');
        try {
            foreach (array(
                'CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE, name TEXT, pass_hash TEXT, provider TEXT, provider_id TEXT, created_at TEXT)',
                'CREATE UNIQUE INDEX IF NOT EXISTS idx_provider ON users(provider, provider_id)',
                'CREATE TABLE IF NOT EXISTS profiles (user_id INTEGER PRIMARY KEY, phone TEXT, country TEXT, diet TEXT, interests TEXT, pace TEXT, room TEXT, notes TEXT, updated_at TEXT)',
                'CREATE TABLE IF NOT EXISTS trip_checks (user_id INTEGER, trip_id TEXT, item TEXT, done INTEGER, PRIMARY KEY (user_id, trip_id, item))',
                'CREATE TABLE IF NOT EXISTS tokens (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, purpose TEXT NOT NULL, hash TEXT NOT NULL, email TEXT, tries INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL)',
                'CREATE INDEX IF NOT EXISTS idx_tokens ON tokens(user_id, purpose)',
                'CREATE TABLE IF NOT EXISTS saved_tours (user_id INTEGER, tour TEXT, saved_at TEXT, PRIMARY KEY (user_id, tour))',
                'CREATE TABLE IF NOT EXISTS comics_read (user_id INTEGER, comic TEXT, read_at TEXT, PRIMARY KEY (user_id, comic))',
                'CREATE TABLE IF NOT EXISTS memories (user_id INTEGER, trip_id TEXT, place TEXT, note TEXT, updated_at TEXT, PRIMARY KEY (user_id, trip_id, place))',
                'CREATE TABLE IF NOT EXISTS papers (user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT)',
                'CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT)',
                'CREATE TABLE IF NOT EXISTS team_sessions (hash TEXT PRIMARY KEY, kind TEXT NOT NULL, created_at INTEGER NOT NULL, seen_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)',
                'CREATE TABLE IF NOT EXISTS own_tours (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, data TEXT NOT NULL, created_at TEXT, updated_at TEXT)',
                'CREATE INDEX IF NOT EXISTS idx_own_tours ON own_tours(user_id)',
                'CREATE TABLE IF NOT EXISTS trip_photos (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, trip_id TEXT NOT NULL, place TEXT NOT NULL, caption TEXT NOT NULL, w INTEGER, h INTEGER, bytes INTEGER, created_at TEXT)',
                'CREATE INDEX IF NOT EXISTS idx_trip_photos ON trip_photos(user_id, trip_id)',
                'CREATE TABLE IF NOT EXISTS trip_shares (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, trip_id TEXT NOT NULL, notes INTEGER NOT NULL DEFAULT 1, lyamii INTEGER NOT NULL DEFAULT 0, created_at TEXT, UNIQUE (user_id, trip_id))'
            ) as $q) { $p->exec($q); }
            $cols = array();
            foreach ($p->query('PRAGMA table_info(users)')->fetchAll(PDO::FETCH_ASSOC) as $c) { $cols[] = $c['name']; }
            if (!in_array('email_verified_at', $cols, true)) { $p->exec('ALTER TABLE users ADD COLUMN email_verified_at TEXT'); }
            if (!in_array('session_epoch', $cols, true)) { $p->exec('ALTER TABLE users ADD COLUMN session_epoch INTEGER NOT NULL DEFAULT 0'); }
            $cols = array();
            foreach ($p->query('PRAGMA table_info(profiles)')->fetchAll(PDO::FETCH_ASSOC) as $c) { $cols[] = $c['name']; }
            if (!in_array('country_code', $cols, true)) { $p->exec('ALTER TABLE profiles ADD COLUMN country_code TEXT'); }
            $cols = array();
            foreach ($p->query('PRAGMA table_info(trip_photos)')->fetchAll(PDO::FETCH_ASSOC) as $c) { $cols[] = $c['name']; }
            if (!in_array('front', $cols, true)) { $p->exec('ALTER TABLE trip_photos ADD COLUMN front INTEGER NOT NULL DEFAULT 0'); }   // the one shown on the map for its stop
            // Google has already proved these addresses. Accounts that also have a password confirm once.
            $p->exec("UPDATE users SET email_verified_at = created_at WHERE provider = 'google' AND email IS NOT NULL AND pass_hash IS NULL AND email_verified_at IS NULL");
            $p->exec('PRAGMA user_version = ' . LYAMII_DB_VERSION);
            $p->exec('COMMIT');
        } catch (Exception $e) {
            $p->exec('ROLLBACK');
            throw $e;
        }
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

// Allows at most $max hits per $window seconds for a given key.
function rate_limit($key, $max, $window) {
    $dir = private_dir() . '/rate';
    if (!is_dir($dir)) { @mkdir($dir, 0750, true); }
    $now = time();
    if (random_int(1, 300) === 1) {
        foreach ((array)glob($dir . '/*.json') as $old) { if (@filemtime($old) < $now - 172800) { @unlink($old); } }
    }
    $fh = @fopen($dir . '/' . hash('sha256', $key) . '.json', 'c+');
    if (!$fh) { return true; }
    flock($fh, LOCK_EX);
    $hits = array();
    $old = json_decode((string)stream_get_contents($fh), true);
    if (is_array($old)) { foreach ($old as $t) { if ($t > $now - $window) { $hits[] = $t; } } }
    $ok = count($hits) < $max;
    if ($ok) {
        $hits[] = $now;
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, json_encode($hits));
    }
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $ok;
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

// The signed-in guest. Changing a password or resetting it raises session_epoch, which signs out every other device.
function current_user() {
    start_session();
    if (empty($_SESSION['uid'])) { return null; }
    $st = db()->prepare('SELECT id, name, email, provider, email_verified_at, session_epoch, pass_hash FROM users WHERE id = ?');
    $st->execute(array((int)$_SESSION['uid']));
    $u = $st->fetch(PDO::FETCH_ASSOC);
    if (!$u || (int)$u['session_epoch'] !== (isset($_SESSION['ep']) ? (int)$_SESSION['ep'] : 0)) {
        unset($_SESSION['uid'], $_SESSION['ep'], $_SESSION['at']);
        clear_name_cookie();
        return null;
    }
    return array(
        'id' => (int)$u['id'], 'name' => $u['name'], 'email' => $u['email'], 'provider' => $u['provider'],
        'verified' => $u['email'] !== null && $u['email'] !== '' && !empty($u['email_verified_at']),
        'has_password' => !empty($u['pass_hash'])
    );
}

function login_user($id, $name) {
    start_session();
    $st = db()->prepare('SELECT session_epoch FROM users WHERE id = ?');
    $st->execute(array((int)$id));
    session_regenerate_id(true);
    $_SESSION['uid'] = (int)$id;
    $_SESSION['ep'] = (int)$st->fetchColumn();
    $_SESSION['at'] = time();
    set_name_cookie($name);
}

// Plain-text email. Every value placed in a header is fixed text or a checked address.
function send_mail($to, $subject, $body) {
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) { return false; }
    $from = (string)cfg('mail_from', 'namaste@lyamii.in');
    $h = implode("\r\n", array('From: Lyamii <' . $from . '>', 'Reply-To: ' . (string)cfg('mail_to', $from), 'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit', 'Auto-Submitted: auto-generated'));
    $ok = @mail($to, $subject, $body, $h, '-f' . $from);
    return $ok ? true : (bool)@mail($to, $subject, $body, $h);
}

// A six-digit code sent by email. Only the newest code works, for 30 minutes and five tries.
function make_code($uid, $purpose, $email) {
    $code = (string)random_int(100000, 999999);
    $pdo = db();
    $pdo->prepare('DELETE FROM tokens WHERE (user_id = ? AND purpose = ?) OR expires_at < ?')->execute(array($uid, $purpose, time()));
    $pdo->prepare('INSERT INTO tokens (user_id, purpose, hash, email, expires_at) VALUES (?, ?, ?, ?, ?)')
        ->execute(array($uid, $purpose, password_hash($code, PASSWORD_DEFAULT), $email, time() + 1800));
    return $code;
}

// Returns the token row when the code is right, and uses it up. Counts the try first, so parallel guesses cannot slip past.
function use_code($uid, $purpose, $code) {
    $pdo = db();
    $st = $pdo->prepare('SELECT id, hash, email FROM tokens WHERE user_id = ? AND purpose = ? AND expires_at >= ? ORDER BY id DESC LIMIT 1');
    $st->execute(array($uid, $purpose, time()));
    $t = $st->fetch(PDO::FETCH_ASSOC);
    if (!$t) { return null; }
    $up = $pdo->prepare('UPDATE tokens SET tries = tries + 1 WHERE id = ? AND tries < 5');
    $up->execute(array($t['id']));
    if ($up->rowCount() !== 1 || !password_verify((string)$code, $t['hash'])) { return null; }
    $del = $pdo->prepare('DELETE FROM tokens WHERE id = ?');
    $del->execute(array($t['id']));
    return $del->rowCount() === 1 ? $t : null;
}

function read_json_body() {
    $in = json_decode((string)file_get_contents('php://input'), true);
    return is_array($in) ? $in : array();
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
