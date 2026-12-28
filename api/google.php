<?php
// "Continue with Google". Needs a Google client ID and secret in private/config.php.
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';
start_session();

$login    = base_url() . '/login';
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

    $st = $pdo->prepare('SELECT id, name, email, provider, pass_hash, email_verified_at FROM users WHERE provider = ? AND provider_id = ?');
    $st->execute(array('google', (string)$info['sub']));
    $u = $st->fetch(PDO::FETCH_ASSOC);

    if (!$u) {
        $st = $pdo->prepare('SELECT id, name, email, provider, pass_hash, email_verified_at FROM users WHERE email = ?');
        $st->execute(array($email));
        $u = $st->fetch(PDO::FETCH_ASSOC);
        if (!$u) {
            $pdo->prepare('INSERT INTO users (email, name, pass_hash, provider, provider_id, created_at, email_verified_at) VALUES (?, ?, NULL, ?, ?, ?, ?)')
                ->execute(array($email, $name, 'google', (string)$info['sub'], date('c'), date('c')));
            $u = array('id' => (int)$pdo->lastInsertId(), 'name' => $name, 'email' => $email, 'provider' => 'google', 'pass_hash' => null, 'email_verified_at' => date('c'));
        } elseif ($u['provider'] === 'password') {
            $pdo->prepare('UPDATE users SET provider = ?, provider_id = ? WHERE id = ?')->execute(array('google', (string)$info['sub'], $u['id']));
        }
    }
    // Google has now proved who owns this address. If a password was set before anyone proved that, it may belong to
    // somebody else, so it is removed and every other device is signed out. The guest can choose a new one any time.
    if (empty($u['email_verified_at']) && strtolower((string)$u['email']) === $email) {
        $pdo->prepare('UPDATE users SET email_verified_at = ?, pass_hash = NULL, session_epoch = session_epoch + 1 WHERE id = ?')->execute(array(date('c'), $u['id']));
        $pdo->prepare('DELETE FROM tokens WHERE user_id = ?')->execute(array($u['id']));
        if (!empty($u['pass_hash'])) { $_SESSION['note'] = 'password_removed'; }
    }
    login_user($u['id'], $u['name']);
} catch (Exception $e) {
    redirect($login . '?error=failed');
}
redirect(base_url() . '/profile');
