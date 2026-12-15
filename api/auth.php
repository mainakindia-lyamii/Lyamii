<?php
// Email + password accounts: register, login, logout, and "who am I".
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';
start_session();

$action = isset($_GET['action']) ? (string)$_GET['action'] : 'me';

if ($action === 'me') {
    $user = null;
    try { $user = current_user(); } catch (Exception $e) { $user = null; }
    json_out(array(
        'ok'        => true,
        'user'      => $user,
        'csrf'      => csrf_token(),
        'providers' => array(
            'google'    => (cfg_nested('google', 'client_id') !== '' && cfg_nested('google', 'client_secret') !== ''),
            'instagram' => (cfg_nested('instagram', 'app_id') !== '' && cfg_nested('instagram', 'app_secret') !== '')
        )
    ));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(array('ok' => false, 'error' => 'POST only'), 405);
}

$in = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($in)) { $in = $_POST; }

if (!csrf_check(isset($in['csrf']) ? $in['csrf'] : '')) {
    json_out(array('ok' => false, 'error' => 'Your session expired. Please refresh the page and try again.'), 403);
}

try {
    if ($action === 'register') {
        if (!rate_limit('reg:' . client_ip(), 8, 3600)) {
            json_out(array('ok' => false, 'error' => 'Too many attempts. Please try again later.'), 429);
        }
        $name  = clean_line(isset($in['name']) ? $in['name'] : '', 80);
        $email = strtolower(clean_line(isset($in['email']) ? $in['email'] : '', 160));
        $pass  = isset($in['password']) && is_string($in['password']) ? $in['password'] : '';
        if (strlen($name) < 2) { json_out(array('ok' => false, 'error' => 'Please enter your name.'), 422); }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { json_out(array('ok' => false, 'error' => 'Please enter a valid email address.'), 422); }
        if (strlen($pass) < 8 || strlen($pass) > 200) { json_out(array('ok' => false, 'error' => 'Your password needs at least 8 characters.'), 422); }

        $pdo = db();
        $st = $pdo->prepare('SELECT id FROM users WHERE email = ?');
        $st->execute(array($email));
        if ($st->fetch()) {
            json_out(array('ok' => false, 'error' => 'That email is already registered. Try signing in.'), 409);
        }
        $st = $pdo->prepare('INSERT INTO users (email, name, pass_hash, provider, provider_id, created_at) VALUES (?, ?, ?, ?, NULL, ?)');
        $st->execute(array($email, $name, password_hash($pass, PASSWORD_DEFAULT), 'password', date('c')));
        $id = (int)$pdo->lastInsertId();
        login_user($id, $name);
        json_out(array('ok' => true, 'user' => array('id' => $id, 'name' => $name, 'email' => $email, 'provider' => 'password')));
    }

    if ($action === 'login') {
        $email = strtolower(clean_line(isset($in['email']) ? $in['email'] : '', 160));
        $pass  = isset($in['password']) && is_string($in['password']) ? $in['password'] : '';
        if (!rate_limit('login:' . client_ip() . ':' . $email, 10, 900)) {
            json_out(array('ok' => false, 'error' => 'Too many attempts. Please wait a few minutes and try again.'), 429);
        }
        $st = db()->prepare('SELECT id, name, email, pass_hash, provider FROM users WHERE email = ?');
        $st->execute(array($email));
        $u = $st->fetch(PDO::FETCH_ASSOC);
        if (!$u || empty($u['pass_hash']) || !password_verify($pass, $u['pass_hash'])) {
            json_out(array('ok' => false, 'error' => 'That email and password do not match. If you joined with Google or Instagram, use that button instead.'), 401);
        }
        login_user($u['id'], $u['name']);
        json_out(array('ok' => true, 'user' => array('id' => (int)$u['id'], 'name' => $u['name'], 'email' => $u['email'], 'provider' => $u['provider'])));
    }

    if ($action === 'logout') {
        $_SESSION = array();
        session_destroy();
        clear_name_cookie();
        json_out(array('ok' => true));
    }
} catch (Exception $e) {
    json_out(array('ok' => false, 'error' => 'Something went wrong on our side. Please try again soon.'), 500);
}

json_out(array('ok' => false, 'error' => 'Unknown action'), 400);
