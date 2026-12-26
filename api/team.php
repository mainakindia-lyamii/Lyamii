<?php
// The Lyamii team page: its own sign-in, separate from guest accounts, and the form that edits private/trips.json.
// Signing in needs the team password and a code sent to the Lyamii mailbox (the code can be skipped on a trusted device).
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';
require __DIR__ . '/_trips.php';

define('TEAM_COOKIE', 'lyamii_team');
define('TRUST_COOKIE', 'lyamii_team_device');

function stop($msg, $code, $more = array()) { json_out(array('ok' => false, 'error' => $msg) + $more, $code); }

function team_cookie($name, $value, $life) {
    setcookie($name, $value, array('expires' => $life ? time() + $life : 0, 'path' => '/api/', 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Strict'));
}

function team_open($name, $kind, $life, $keep) {
    $raw = bin2hex(random_bytes(32));
    db()->prepare('INSERT INTO team_sessions (hash, kind, created_at, seen_at, expires_at) VALUES (?, ?, ?, ?, ?)')
        ->execute(array(hash('sha256', $raw), $kind, time(), time(), time() + $life));
    team_cookie($name, $raw, $keep ? $life : 0);
}

function team_has($name, $kind) {
    if (empty($_COOKIE[$name]) || !is_string($_COOKIE[$name])) { return false; }
    $h = hash('sha256', $_COOKIE[$name]);
    $st = db()->prepare('SELECT seen_at FROM team_sessions WHERE hash = ? AND kind = ? AND expires_at >= ?');
    $st->execute(array($h, $kind, time()));
    $seen = $st->fetchColumn();
    if ($seen === false || ($kind === 'open' && $seen < time() - 7200)) { return false; }   // two quiet hours sign you out
    if ($seen < time() - 60) { db()->prepare('UPDATE team_sessions SET seen_at = ? WHERE hash = ?')->execute(array(time(), $h)); }
    return true;
}

function team_drop($name) {
    if (!empty($_COOKIE[$name]) && is_string($_COOKIE[$name])) { db()->prepare('DELETE FROM team_sessions WHERE hash = ?')->execute(array(hash('sha256', $_COOKIE[$name]))); }
    team_cookie($name, '', -86400);
}

function setting($k) {
    $st = db()->prepare('SELECT v FROM settings WHERE k = ?');
    $st->execute(array($k));
    $v = $st->fetchColumn();
    return $v === false ? '' : (string)$v;
}

// The code goes to the Lyamii mailbox. If email ever fails, the same code waits in private/team-code.txt,
// which only someone signed in to Hostinger can open.
function team_code() {
    $to = (string)cfg('mail_to', 'namaste@lyamii.in');
    $code = make_code(0, 'team', $to);
    @file_put_contents(private_dir() . '/team-code.txt', 'Lyamii team page code: ' . $code . "\nWorks until " . gmdate('H:i', time() + 1800) . " UTC. Delete this file if you did not ask for a code.\n");
    @chmod(private_dir() . '/team-code.txt', 0600);
    send_mail($to, 'Your Lyamii team page code', "Your code for the Lyamii team page is " . $code . "\n\nIt works for 30 minutes.\n\n"
        . "Did nobody in your team ask for this? Then someone else tried to open the page. They cannot get in without this code. Do not share it.\n");
}

function team_code_ok($code) {
    $code = preg_replace('/\D/', '', is_scalar($code) ? (string)$code : '');
    if (strlen($code) !== 6 || !use_code(0, 'team', $code)) { return false; }
    @unlink(private_dir() . '/team-code.txt');
    return true;
}

function next_id($trips) {
    $y = date('Y'); $n = 0;
    foreach ($trips as $t) { if (preg_match('/^LY-(\d{4})-(\d{1,5})$/', str_field($t, 'id', 40), $m) && $m[1] === $y) { $n = max($n, (int)$m[2]); } }
    return 'LY-' . $y . '-' . str_pad((string)($n + 1), 3, '0', STR_PAD_LEFT);
}

$action = isset($_GET['action']) ? (string)$_GET['action'] : 'state';
// Other websites cannot send this header, so they cannot act through a signed-in team member's browser.
if (empty($_SERVER['HTTP_X_LYAMII_TEAM'])) { stop('Not allowed', 403); }
if ($action !== 'state' && $_SERVER['REQUEST_METHOD'] !== 'POST') { stop('POST only', 405); }
$in = read_json_body();
$ip = client_ip();

try {
    if ($action === 'state') {
        json_out(array('ok' => true, 'ready' => setting('team_hash') !== '', 'in' => team_has(TEAM_COOKIE, 'open'), 'mailbox' => (string)cfg('mail_to', 'namaste@lyamii.in')));
    }

    // First set-up, and also the way back in after a forgotten team password.
    if ($action === 'code') {
        if (!rate_limit('team-code-ip:' . $ip, 4, 3600) || !rate_limit('team-code-all', 20, 86400)) { stop('Several codes were sent already. Please use the newest one, or try again in an hour.', 429); }
        team_code();
        json_out(array('ok' => true));
    }

    if ($action === 'setup') {
        if (!rate_limit('team-setup:' . $ip, 12, 3600)) { stop('Too many tries. Please wait an hour.', 429); }
        $p = isset($in['password']) && is_string($in['password']) ? $in['password'] : '';
        if (strlen($p) < 12 || strlen($p) > 200) { stop('Please choose a team password of at least 12 characters. A short sentence works well.', 422); }
        if (!team_code_ok(isset($in['code']) ? $in['code'] : '')) { stop('That code isn’t right, or it has run out. Use the newest email, or ask for a new code.', 422); }
        db()->prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('team_hash', ?)")->execute(array(password_hash($p, PASSWORD_DEFAULT)));
        db()->exec('DELETE FROM team_sessions');
        team_open(TEAM_COOKIE, 'open', 36000, false);
        json_out(array('ok' => true));
    }

    if ($action === 'login') {
        if (!rate_limit('team-login:' . $ip, 10, 900)) { stop('Too many tries. Please wait 15 minutes.', 429); }
        $h = setting('team_hash');
        if ($h === '' || !password_verify(isset($in['password']) && is_string($in['password']) ? $in['password'] : '', $h)) { stop('That isn’t the team password.', 401); }
        db()->prepare('DELETE FROM team_sessions WHERE expires_at < ?')->execute(array(time()));
        if (team_has(TRUST_COOKIE, 'device')) {
            team_open(TEAM_COOKIE, 'open', 36000, false);
            json_out(array('ok' => true, 'in' => true));
        }
        if (!rate_limit('team-2nd', 40, 86400)) { stop('Too many sign-ins today. Please try again tomorrow, or open private/team-code.txt in Hostinger for the last code.', 429); }
        team_code();
        team_open(TEAM_COOKIE, 'half', 1800, false);
        json_out(array('ok' => true, 'in' => false));
    }

    if ($action === 'verify') {
        if (!rate_limit('team-verify:' . $ip, 12, 3600)) { stop('Too many tries. Please wait an hour.', 429); }
        if (!team_has(TEAM_COOKIE, 'half')) { stop('Please enter the team password again.', 401); }
        if (!team_code_ok(isset($in['code']) ? $in['code'] : '')) { stop('That code isn’t right, or it has run out.', 422); }
        team_drop(TEAM_COOKIE);
        team_open(TEAM_COOKIE, 'open', 36000, false);
        if (!empty($in['trust'])) { team_open(TRUST_COOKIE, 'device', 2592000, true); }
        json_out(array('ok' => true));
    }

    if ($action === 'logout') { team_drop(TEAM_COOKIE); json_out(array('ok' => true)); }

    /* ---------- from here on: signed-in team only ---------- */
    if (!team_has(TEAM_COOKIE, 'open')) { stop('signed_out', 401); }

    if ($action === 'trips') {
        $r = trips_read();
        $emails = array(); $list = array();
        foreach ($r['data']['trips'] as $t) {
            if (!is_array($t)) { continue; }
            $e = strtolower(str_field($t, 'email', 160));
            $emails[$e] = 'none';
            $c = trip_clean($t);
            $list[] = array('key' => trip_key($t), 'email' => $e, 'good' => (bool)$c && $e !== '', 'trip' => $c ? $c : array(
                'id' => str_field($t, 'id', 40), 'title' => str_field($t, 'title', 120), 'start' => str_field($t, 'start', 10), 'end' => str_field($t, 'end', 10),
                'tour' => '', 'route' => array(), 'days' => array(), 'guide' => array('name' => '', 'phone' => ''), 'travellers' => 1, 'payment' => '', 'note' => '', 'status' => 'broken'));
        }
        $st = db()->prepare('SELECT email_verified_at FROM users WHERE email = ?');
        foreach ($emails as $e => $x) { $st->execute(array($e)); $row = $st->fetch(PDO::FETCH_ASSOC); if ($row) { $emails[$e] = empty($row['email_verified_at']) ? 'unconfirmed' : 'confirmed'; } }
        foreach ($list as $i => $x) { $list[$i]['guest'] = $emails[$x['email']]; }
        json_out(array('ok' => true, 'trips' => $list, 'broken' => $r['error'], 'next' => next_id($r['data']['trips']), 'site' => base_url()));
    }

    if (!rate_limit('team-write', 400, 3600)) { stop('Too many changes in a short time. Please try again later.', 429); }

    if ($action === 'save') {
        $f = isset($in['trip']) && is_array($in['trip']) ? $in['trip'] : array();
        $key = isset($in['key']) && is_string($in['key']) ? $in['key'] : '';
        $email = strtolower(str_field($f, 'email', 160));
        $title = str_field($f, 'title', 120);
        $start = str_field($f, 'start', 10); $end = str_field($f, 'end', 10);
        $bad = array();
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { $bad['email'] = 'Enter the guest’s email address.'; }
        if ($title === '') { $bad['title'] = 'Give the trip a name.'; }
        if (!valid_date($start)) { $bad['start'] = 'Choose the first day.'; }
        if (!valid_date($end)) { $bad['end'] = 'Choose the last day.'; }
        elseif (valid_date($start) && $end < $start) { $bad['end'] = 'The last day is before the first day.'; }
        elseif (valid_date($start) && strtotime($end) - strtotime($start) > 120 * 86400) { $bad['end'] = 'That is more than 120 days. Please check the dates.'; }
        $id = str_field($f, 'id', 40);
        if ($id !== '' && $key === '' && !preg_match('/^[A-Za-z0-9][A-Za-z0-9 ._\/-]*$/', $id)) { $bad['id'] = 'Use letters, numbers and dashes only.'; }
        if ($bad) { stop('Please check the marked fields.', 422, array('fields' => $bad)); }
        $total = (int)round((strtotime($end) - strtotime($start)) / 86400) + 1;
        $tour = str_field($f, 'tour', 120);
        if (!preg_match('/^[a-z0-9-]+(\.html)?$/', $tour)) { $tour = ''; }
        $route = array();
        foreach (array_slice(isset($f['route']) && is_array($f['route']) ? $f['route'] : array(), 0, 40) as $r) { if (is_string($r) && clean_line($r, 60) !== '') { $route[] = clean_line($r, 60); } }
        $days = array();
        foreach (array_slice(isset($f['days']) && is_array($f['days']) ? $f['days'] : array(), 0, $total) as $i => $d) {
            $row = array('day' => $i + 1, 'title' => str_field($d, 'title', 120), 'place' => str_field($d, 'place', 80), 'plan' => str_field($d, 'plan', 600));
            if ($row['title'] !== '' || $row['place'] !== '' || $row['plan'] !== '') { $days[] = $row; }
        }
        $g = isset($f['guide']) && is_array($f['guide']) ? $f['guide'] : array();
        $new = array('id' => $id, 'email' => $email, 'title' => $title, 'tour' => $tour, 'start' => $start, 'end' => $end,
            'travellers' => max(1, min(99, isset($f['travellers']) ? (int)$f['travellers'] : 1)), 'route' => $route,
            'payment' => str_field($f, 'payment', 80), 'note' => str_field($f, 'note', 400),
            'guide' => array('name' => str_field($g, 'name', 80), 'phone' => trim(preg_replace('/[^0-9+ ]/', '', str_field($g, 'phone', 30)))), 'days' => $days);
        $res = trips_change(function (&$data) use ($new, $key) {
            $at = -1;
            foreach ($data['trips'] as $i => $t) { if ($key !== '' && trip_key($t) === $key) { $at = $i; } }
            if ($key !== '' && $at < 0) { return array('error' => 'moved'); }
            if ($at >= 0) {
                $old = $data['trips'][$at];
                if (str_field($old, 'id', 40) !== '') { $new['id'] = $old['id']; }     // a booking number never changes: checklists and memories hang on it
                foreach ($old as $k => $v) { if (!array_key_exists($k, $new)) { $new[$k] = $v; } }   // keep anything added by hand
            }
            if ($new['id'] === '') { $new['id'] = next_id($data['trips']); }
            foreach ($data['trips'] as $i => $t) { if ($i !== $at && str_field($t, 'id', 40) === (string)$new['id']) { return array('error' => 'same_id'); } }
            if ($at >= 0) { $data['trips'][$at] = $new; } else { $data['trips'][] = $new; }
            return array('id' => $new['id'], 'key' => trip_key($new));
        });
    } elseif ($action === 'delete') {
        $key = isset($in['key']) && is_string($in['key']) ? $in['key'] : '';
        $res = trips_change(function (&$data) use ($key) {
            foreach ($data['trips'] as $i => $t) { if (trip_key($t) === $key) { unset($data['trips'][$i]); return array('gone' => true); } }
            return array('error' => 'moved');
        });
    } else {
        stop('Unknown action', 400);
    }
    if (isset($res['error'])) {
        $say = array(
            'moved'   => 'Someone changed this trip while you had it open. Please reload the list and try again.',
            'same_id' => 'Another trip already has this booking number.',
            'broken'  => 'The trips file has a typing mistake in it, so nothing was changed. Fix private/trips.json first.');
        stop($say[$res['error']], 409, $res['error'] === 'same_id' ? array('fields' => array('id' => 'Already used by another trip.')) : array());
    }
    json_out(array('ok' => true) + $res);
} catch (Exception $e) {
    error_log('Lyamii team: ' . $e->getMessage());
    stop('Something went wrong on our side. Nothing was changed. Please try again.', 500);
}
