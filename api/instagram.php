<?php
// "Continue with Instagram". Works for Instagram Business or Creator accounts through Meta's
// "Instagram API with Instagram Login". Needs an app ID and secret in private/config.php.
// Instagram does not share an email address, so these accounts have a username only.
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';
start_session();

$login    = base_url() . '/login.html';
$id       = cfg_nested('instagram', 'app_id');
$secret   = cfg_nested('instagram', 'app_secret');
$redirect = base_url() . '/api/instagram.php';

if ($id === '' || $secret === '') { redirect($login . '?error=instagram_not_set_up'); }

if (!isset($_GET['code'])) {
    if (isset($_GET['error'])) { redirect($login . '?error=cancelled'); }
    $state = bin2hex(random_bytes(16));
    $_SESSION['oauth_state_instagram'] = $state;
    redirect('https://www.instagram.com/oauth/authorize?' . http_build_query(array(
        'client_id'     => $id,
        'redirect_uri'  => $redirect,
        'response_type' => 'code',
        'scope'         => 'instagram_business_basic',
        'state'         => $state
    )));
}

$state = isset($_GET['state']) ? (string)$_GET['state'] : '';
if (empty($_SESSION['oauth_state_instagram']) || !hash_equals($_SESSION['oauth_state_instagram'], $state)) {
    redirect($login . '?error=failed');
}
unset($_SESSION['oauth_state_instagram']);

$tok = json_decode((string)http_post('https://api.instagram.com/oauth/access_token', array(
    'client_id'     => $id,
    'client_secret' => $secret,
    'grant_type'    => 'authorization_code',
    'redirect_uri'  => $redirect,
    'code'          => (string)$_GET['code']
)), true);
if (is_array($tok) && isset($tok['data'][0]) && is_array($tok['data'][0])) { $tok = $tok['data'][0]; }
if (!is_array($tok) || empty($tok['access_token'])) { redirect($login . '?error=failed'); }

$me = json_decode((string)http_get('https://graph.instagram.com/me?fields=user_id,username&access_token=' . urlencode($tok['access_token'])), true);
$igId = '';
if (is_array($me)) {
    if (!empty($me['user_id'])) { $igId = (string)$me['user_id']; }
    elseif (!empty($me['id'])) { $igId = (string)$me['id']; }
}
if ($igId === '' || empty($me['username'])) { redirect($login . '?error=failed'); }

try {
    $pdo  = db();
    $name = '@' . clean_line($me['username'], 60);
    $st = $pdo->prepare('SELECT id, name FROM users WHERE provider = ? AND provider_id = ?');
    $st->execute(array('instagram', $igId));
    $u = $st->fetch(PDO::FETCH_ASSOC);
    if (!$u) {
        $pdo->prepare('INSERT INTO users (email, name, pass_hash, provider, provider_id, created_at) VALUES (NULL, ?, NULL, ?, ?, ?)')
            ->execute(array($name, 'instagram', $igId, date('c')));
        $u = array('id' => (int)$pdo->lastInsertId(), 'name' => $name);
    }
    login_user($u['id'], $u['name']);
} catch (Exception $e) {
    redirect($login . '?error=failed');
}
redirect(base_url() . '/profile.html');
