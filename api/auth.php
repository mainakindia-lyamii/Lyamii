<?php
// Accounts: who am I, register, sign in, sign out, confirm email, forgotten password, change password, delete account.
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';
require __DIR__ . '/_trips.php';
require __DIR__ . '/_journeys.php';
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

function stop($msg, $code) { json_out(array('ok' => false, 'error' => $msg), $code); }

function email_in($in) {
    $email = strtolower(clean_line(isset($in['email']) ? $in['email'] : '', 160));
    return filter_var($email, FILTER_VALIDATE_EMAIL) ? $email : '';
}

function pass_in($in, $key = 'password') {
    return isset($in[$key]) && is_string($in[$key]) ? $in[$key] : '';
}

function check_new_password($p) {
    if (strlen($p) < 8) { stop('Your password needs at least 8 characters.', 422); }
    if (strlen($p) > 200) { stop('Please use a password of 200 characters or fewer.', 422); }
}

function first_name($n) {
    $p = preg_split('/\s+/', trim((string)$n));
    return preg_match("/^[\\p{L}\\p{M}'\x{2019}-]{1,30}$/u", (string)$p[0]) ? $p[0] : 'traveller';
}

function send_confirm_code($uid, $name, $email) {
    if (!rate_limit('code-u:' . $uid, 5, 3600) || !rate_limit('code-e:' . $email, 8, 86400) || !rate_limit('code-ip:' . client_ip(), 30, 86400)) { return 'limit'; }
    $code = make_code($uid, 'confirm', $email);
    $sent = send_mail($email, 'Your Lyamii confirmation code', 'Dear ' . first_name($name) . ",\n\n"
        . 'Your code is ' . $code . "\n\n"
        . "Type it on your My profile page to confirm this is your email. It works for 30 minutes.\n\n"
        . "We ask because your trips are shown to whoever owns this address, and nobody else.\n\n"
        . "Did you not create a Lyamii account? Then please ignore this email, and never give the code to anyone. Lyamii will never ask you for it.\n\n"
        . "Warm regards,\nThe Lyamii team\n" . base_url() . "\n");
    if (!$sent) { db()->prepare("DELETE FROM tokens WHERE user_id = ? AND purpose = 'confirm'")->execute(array($uid)); }   // never say a code is on its way when it is not
    return $sent ? 'sent' : 'failed';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { stop('POST only', 405); }

$in = read_json_body();
if (!csrf_check(isset($in['csrf']) ? $in['csrf'] : '')) { stop('Your session expired. Please refresh the page and try again.', 403); }

try {
    $pdo = db();

    if ($action === 'register') {
        if (!rate_limit('reg:' . client_ip(), 8, 3600)) { stop('Too many attempts. Please try again later.', 429); }
        $name  = clean_line(isset($in['name']) ? $in['name'] : '', 80);
        $email = email_in($in);
        $pass  = pass_in($in);
        if (strlen($name) < 2) { stop('Please enter your name.', 422); }
        if ($email === '') { stop('Please enter a valid email address.', 422); }
        check_new_password($pass);
        $st = $pdo->prepare('SELECT id FROM users WHERE email = ?');
        $st->execute(array($email));
        if ($st->fetch()) { stop('That email is already registered. Sign in, or use “Forgot your password?”', 409); }
        $pdo->prepare('INSERT INTO users (email, name, pass_hash, provider, provider_id, created_at) VALUES (?, ?, ?, ?, NULL, ?)')
            ->execute(array($email, $name, password_hash($pass, PASSWORD_DEFAULT), 'password', date('c')));
        $id = (int)$pdo->lastInsertId();
        login_user($id, $name);
        send_confirm_code($id, $name, $email);
        json_out(array('ok' => true, 'user' => array('id' => $id, 'name' => $name, 'email' => $email, 'provider' => 'password', 'verified' => false)));
    }

    if ($action === 'login') {
        $email = email_in($in);
        $pass  = pass_in($in);
        if (!rate_limit('login:' . client_ip() . ':' . $email, 10, 900) || !rate_limit('login-ip:' . client_ip(), 60, 900)) {
            stop('Too many attempts. Please wait a few minutes and try again.', 429);
        }
        $st = $pdo->prepare('SELECT id, name, email, pass_hash, provider, email_verified_at FROM users WHERE email = ?');
        $st->execute(array($email));
        $u = $st->fetch(PDO::FETCH_ASSOC);
        // Always do the same work, so the time taken does not reveal which emails have accounts.
        $hash = ($u && !empty($u['pass_hash'])) ? $u['pass_hash'] : '$2y$10$abcdefghijklmnopqrstuuWkuXx7YOvYqXz1BXj4iZCuGcCk1XQwW';
        $good = password_verify($pass, $hash);
        if (!$u || empty($u['pass_hash']) || !$good) {
            stop('That email and password do not match. If you joined with Google or Instagram, use that button instead.', 401);
        }
        login_user($u['id'], $u['name']);
        json_out(array('ok' => true, 'user' => array('id' => (int)$u['id'], 'name' => $u['name'], 'email' => $u['email'], 'provider' => $u['provider'], 'verified' => !empty($u['email_verified_at']))));
    }

    // Always gives the same answer, whether or not the address has an account.
    if ($action === 'forgot') {
        $email = email_in($in);
        if ($email === '') { stop('Please enter a valid email address.', 422); }
        if (!rate_limit('forgot-ip:' . client_ip(), 12, 3600)) { stop('Too many attempts. Please try again later.', 429); }
        $st = $pdo->prepare('SELECT id, name FROM users WHERE email = ?');
        $st->execute(array($email));
        $u = $st->fetch(PDO::FETCH_ASSOC);
        if ($u && rate_limit('forgot-e:' . $email, 4, 3600)) {
            $raw = bin2hex(random_bytes(32));
            $pdo->prepare("DELETE FROM tokens WHERE (user_id = ? AND purpose = 'reset') OR expires_at < ?")->execute(array($u['id'], time()));
            $pdo->prepare("INSERT INTO tokens (user_id, purpose, hash, email, expires_at) VALUES (?, 'reset', ?, ?, ?)")
                ->execute(array($u['id'], hash('sha256', $raw), $email, time() + 3600));
            send_mail($email, 'Choose a new Lyamii password', 'Dear ' . first_name($u['name']) . ",\n\n"
                . "Open this link to choose a new password. It works once, for one hour:\n\n"
                . base_url() . '/login#reset=' . $raw . "\n\n"
                . "Did you not ask for this? Then you can ignore this email. Your password stays as it is.\n\n"
                . "Warm regards,\nThe Lyamii team\n" . base_url() . "\n");
        }
        json_out(array('ok' => true));
    }

    if ($action === 'reset') {
        if (!rate_limit('reset-ip:' . client_ip(), 20, 3600)) { stop('Too many attempts. Please try again later.', 429); }
        $raw = isset($in['token']) && is_string($in['token']) ? $in['token'] : '';
        $pass = pass_in($in);
        check_new_password($pass);
        $st = $pdo->prepare("SELECT t.id, t.user_id, u.name, u.email FROM tokens t JOIN users u ON u.id = t.user_id AND u.email = t.email WHERE t.purpose = 'reset' AND t.hash = ? AND t.expires_at >= ?");
        $st->execute(array(hash('sha256', $raw), time()));
        $t = $st->fetch(PDO::FETCH_ASSOC);
        $del = $pdo->prepare('DELETE FROM tokens WHERE id = ?');
        if ($t) { $del->execute(array($t['id'])); }
        if (!$t || $del->rowCount() !== 1) { stop('This link has expired or was already used. Please ask for a new one.', 410); }
        // Opening the link proves the guest owns the address, so the email counts as confirmed.
        $pdo->prepare('UPDATE users SET pass_hash = ?, session_epoch = session_epoch + 1, email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?')
            ->execute(array(password_hash($pass, PASSWORD_DEFAULT), date('c'), $t['user_id']));
        $pdo->prepare('DELETE FROM tokens WHERE user_id = ?')->execute(array($t['user_id']));
        login_user($t['user_id'], $t['name']);
        json_out(array('ok' => true));
    }

    if ($action === 'logout') {
        $_SESSION = array();
        session_destroy();
        setcookie(session_name(), '', array('expires' => time() - 3600, 'path' => '/'));
        clear_name_cookie();
        json_out(array('ok' => true));
    }

    /* ---------- from here on: signed-in guests only ---------- */
    $me = current_user();
    if (!$me) { stop('Please sign in first.', 401); }
    $uid = $me['id'];

    if ($action === 'send_code') {
        if ($me['verified']) { json_out(array('ok' => true, 'verified' => true)); }
        $email = isset($in['email']) && $in['email'] !== '' ? email_in($in) : strtolower((string)$me['email']);
        if ($email === '') { stop('Please enter a valid email address.', 422); }
        $r = send_confirm_code($uid, $me['name'], $email);
        if ($r === 'limit') { stop('We’ve sent several codes already. Please look in your spam folder, or try again in an hour.', 429); }
        if ($r === 'failed') { stop('We couldn’t send the email just now. Please try again soon, or write to support@lyamii.in.', 502); }
        json_out(array('ok' => true, 'email' => $email));
    }

    if ($action === 'confirm') {
        if (!rate_limit('confirm-u:' . $uid, 15, 3600)) { stop('Too many tries. Please wait an hour and ask for a new code.', 429); }
        $code = preg_replace('/\D/', '', isset($in['code']) && is_scalar($in['code']) ? (string)$in['code'] : '');
        $t = strlen($code) === 6 ? use_code($uid, 'confirm', $code) : null;
        if (!$t) { stop('That code isn’t right, or it has run out. Check the newest email, or ask for a new code.', 422); }
        $st = $pdo->prepare('SELECT id FROM users WHERE email = ? AND id <> ?');
        $st->execute(array($t['email'], $uid));
        if ($st->fetch()) { stop('Another Lyamii account already uses this email. Please sign in to that one.', 409); }
        $pdo->prepare('UPDATE users SET email = ?, email_verified_at = ? WHERE id = ?')->execute(array($t['email'], date('c'), $uid));
        $pdo->prepare('DELETE FROM tokens WHERE user_id = ?')->execute(array($uid));
        session_regenerate_id(true);
        json_out(array('ok' => true));
    }

    if ($action === 'password') {
        if (!$me['has_password']) { stop('Your account has no password yet. We can email you a link to choose one.', 409); }
        if (!rate_limit('pw:' . $uid, 8, 3600)) { stop('Too many attempts. Please try again later.', 429); }
        $st = $pdo->prepare('SELECT pass_hash FROM users WHERE id = ?');
        $st->execute(array($uid));
        if (!password_verify(pass_in($in, 'current'), (string)$st->fetchColumn())) { stop('Your current password isn’t right.', 422); }
        $new = pass_in($in);
        check_new_password($new);
        $pdo->prepare('UPDATE users SET pass_hash = ?, session_epoch = session_epoch + 1 WHERE id = ?')->execute(array(password_hash($new, PASSWORD_DEFAULT), $uid));
        $pdo->prepare('DELETE FROM tokens WHERE user_id = ?')->execute(array($uid));
        login_user($uid, $me['name']);
        if ($me['verified']) {
            send_mail($me['email'], 'Your Lyamii password was changed', 'Dear ' . first_name($me['name']) . ",\n\nYour password was changed just now, and your other devices were signed out.\n\n"
                . "If this was not you, choose a new password straight away:\n" . base_url() . "/login#forgot\n\nThe Lyamii team\n" . base_url() . "\n");
        }
        json_out(array('ok' => true));
    }

    if ($action === 'delete') {
        if (!rate_limit('del:' . $uid, 8, 3600)) { stop('Too many attempts. Please try again later.', 429); }
        if ($me['has_password']) {
            $st = $pdo->prepare('SELECT pass_hash FROM users WHERE id = ?');
            $st->execute(array($uid));
            if (!password_verify(pass_in($in), (string)$st->fetchColumn())) { stop('That password isn’t right.', 422); }
        } else {
            if (strtolower(trim(pass_in($in, 'word'))) !== 'delete') { stop('Please type the word delete to confirm.', 422); }
            if (empty($_SESSION['at']) || $_SESSION['at'] < time() - 900) { stop('For your safety, please sign out, sign in again and then delete your account.', 403); }
        }
        $pdo->beginTransaction();
        foreach (array('profiles', 'trip_checks', 'tokens', 'saved_tours', 'comics_read', 'memories', 'papers', 'own_tours', 'trip_photos', 'trip_shares') as $t) {
            $pdo->prepare('DELETE FROM ' . $t . ' WHERE user_id = ?')->execute(array($uid));
        }
        $pdo->prepare('DELETE FROM users WHERE id = ?')->execute(array($uid));
        $pdo->commit();
        photos_wipe($uid);
        $_SESSION = array();
        session_destroy();
        clear_name_cookie();
        json_out(array('ok' => true));
    }
} catch (Exception $e) {
    error_log('Lyamii auth: ' . $e->getMessage());
    stop('Something went wrong on our side. Please try again soon.', 500);
}

stop('Unknown action', 400);
