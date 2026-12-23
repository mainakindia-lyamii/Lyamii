<?php
// "Continue with Google". Needs a Google client ID and secret in private/config.php.
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';
start_session();

$login    = base_url() . '/login.html';
$id       = cfg_nested('google', 'client_id');
$secret   = cfg_nested('google', 'client_secret');
$redirect = base_url() . '/api/google.php';

if ($id === '' || $secret === '') { redirect($login . '?error=google_not_set_up'); }

if (!isset($_GET['code'])) {
    if (isset($_GET['error'])) { redirect($login . '?error=cancelled'); }
    $state = bin2hex(random_bytes(16));
    $_SESSION['oauth_state_google'] = $state;
    redirect('https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query(array(
        'client_id'     => $id,
        'redirect_uri'  => $redirect,
        'response_type' => 'code',
        'scope'         => 'openid email profile',
        'state'         => $state,
        'prompt'        => 'select_account'
    )));
}

$state = isset($_GET['state']) ? (string)$_GET['state'] : '';
if (empty($_SESSION['oauth_state_google']) || !hash_equals($_SESSION['oauth_state_google'], $state)) {
    redirect($login . '?error=failed');
}
unset($_SESSION['oauth_state_google']);

$tok = json_decode((string)http_post('https://oauth2.googleapis.com/token', array(
    'code'          => (string)$_GET['code'],
    'client_id'     => $id,
    'client_secret' => $secret,
    'redirect_uri'  => $redirect,
    'grant_type'    => 'authorization_code'
)), true);
if (!is_array($tok) || empty($tok['access_token'])) { redirect($login . '?error=failed'); }

$info = json_decode((string)http_get('https://openidconnect.googleapis.com/v1/userinfo', array('Authorization: Bearer ' . $tok['access_token'])), true);
if (!is_array($info) || empty($info['sub']) || empty($info['email']) || empty($info['email_verified'])) {
    redirect($login . '?error=failed');
}

try {
    $pdo   = db();
    $email = strtolower((string)$info['email']);
    $name  = clean_line(isset($info['name']) ? $info['name'] : $email, 80);

    $st = $pdo->prepare('SELECT id, name FROM users WHERE provider = ? AND provider_id = ?');
    $st->execute(array('google', (string)$info['sub']));
    $u = $st->fetch(PDO::FETCH_ASSOC);

    if (!$u) {
        $st = $pdo->prepare('SELECT id, name FROM users WHERE email = ?');
        $st->execute(array($email));
        $u = $st->fetch(PDO::FETCH_ASSOC);
        if ($u) {
            $pdo->prepare('UPDATE users SET provider = ?, provider_id = ? WHERE id = ?')->execute(array('google', (string)$info['sub'], $u['id']));
        } else {
            $pdo->prepare('INSERT INTO users (email, name, pass_hash, provider, provider_id, created_at) VALUES (?, ?, NULL, ?, ?, ?)')
                ->execute(array($email, $name, 'google', (string)$info['sub'], date('c')));
            $u = array('id' => (int)$pdo->lastInsertId(), 'name' => $name);
        }
    }
    login_user($u['id'], $u['name']);
} catch (Exception $e) {
    redirect($login . '?error=failed');
}
redirect(base_url() . '/profile.html');
