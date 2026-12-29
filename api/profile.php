<?php
// My profile: the signed-in guest's details, home country, trips, checklist, saved tours, comics and memories.
// Every query is tied to the signed-in guest's own id, and trips are shown only for an email the guest has confirmed.
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';
require __DIR__ . '/_trips.php';
require __DIR__ . '/_papers.php';
require __DIR__ . '/_journeys.php';
start_session();

$CHECK_ITEMS = array('passport', 'visa', 'insurance', 'flights', 'health', 'essentials');
// What a guest can tick off in the suitcase on the Upcoming tour page (DRAW in js/upcoming.js has the same names).
$PACK_ITEMS = array('k-cotton', 'k-jumper', 'k-down', 'k-rain', 'k-scarf', 'k-hat', 'k-slip', 'k-boots', 'k-sun', 'k-bottle', 'k-plug', 'k-bino', 'k-bug', 'k-med', 'k-bank', 'k-swim');
$INTERESTS = array('Heritage', 'Food', 'Wildlife', 'Spiritual', 'Crafts', 'Festivals', 'Mountains', 'Beaches', 'Wellness', 'Photography');
$PACES = array('', 'relaxed', 'balanced', 'full');
$ROOMS = array('', 'double', 'twin', 'single');

function stop($msg, $code) { json_out(array('ok' => false, 'error' => $msg), $code); }

function column($pdo, $sql, $args) {
    $st = $pdo->prepare($sql);
    $st->execute($args);
    return $st->fetchAll(PDO::FETCH_COLUMN);
}

function slug($s) { return is_string($s) && preg_match('/^[a-z0-9][a-z0-9-]{0,79}$/', $s) ? $s : ''; }

function my_trip($trips, $id) {
    foreach ($trips as $t) { if ($t['id'] === $id) { return $t; } }
    return null;
}

function load_profile($pdo, $uid) {
    $st = $pdo->prepare('SELECT phone, country, country_code, diet, interests, pace, room, notes FROM profiles WHERE user_id = ?');
    $st->execute(array($uid));
    $p = $st->fetch(PDO::FETCH_ASSOC);
    if (!$p) { $p = array('phone' => '', 'country' => '', 'country_code' => '', 'diet' => '', 'interests' => '', 'pace' => '', 'room' => '', 'notes' => ''); }
    foreach ($p as $k => $v) { if ($v === null) { $p[$k] = ''; } }
    $p['interests'] = $p['interests'] === '' ? array() : explode(',', $p['interests']);
    return $p;
}

function store_profile($pdo, $uid, $p) {
    $pdo->prepare('INSERT OR REPLACE INTO profiles (user_id, phone, country, country_code, diet, interests, pace, room, notes, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute(array($uid, $p['phone'], $p['country'], $p['country_code'], $p['diet'], implode(',', $p['interests']), $p['pace'], $p['room'], $p['notes'], date('c')));
}

function load_checks($pdo, $uid) {
    $st = $pdo->prepare('SELECT trip_id, item FROM trip_checks WHERE user_id = ? AND done = 1');
    $st->execute(array($uid));
    $out = array();
    foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $c) { $out[$c['trip_id']][] = $c['item']; }
    return $out;
}

function load_memories($pdo, $uid) {
    $st = $pdo->prepare('SELECT trip_id, place, note FROM memories WHERE user_id = ?');
    $st->execute(array($uid));
    $out = array();
    foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $m) { $out[$m['trip_id']][$m['place']] = $m['note']; }
    return $out;
}

/* ---------- calendar file ---------- */
function ics_text($s) { return str_replace(array('\\', ';', ',', "\r", "\n"), array('\\\\', '\\;', '\\,', '', '\\n'), $s); }

// Calendar lines may be at most 75 bytes; longer ones continue on the next line after a space.
function ics_line($s) {
    $out = ''; $line = '';
    foreach (preg_split('//u', $s, -1, PREG_SPLIT_NO_EMPTY) as $ch) {
        if (strlen($line) + strlen($ch) > 73) { $out .= $line . "\r\n "; $line = ''; }
        $line .= $ch;
    }
    return $out . $line . "\r\n";
}

function ics_for($t) {
    $ev = array(array('trip', $t['start'], $t['end'], $t['title'] . ' with Lyamii', implode(', ', $t['route'])));
    foreach ($t['days'] as $d) {
        if ($d['day'] < 1 || $d['day'] > $t['nights'] + 1) { continue; }
        $on = date('Y-m-d', strtotime($t['start'] . ' +' . ($d['day'] - 1) . ' days'));
        $ev[] = array('day' . $d['day'], $on, $on, 'Day ' . $d['day'] . ': ' . ($d['title'] !== '' ? $d['title'] : $d['place']), $d['plan'], $d['place']);
    }
    $o = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Lyamii//My trip//EN\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n";
    foreach ($ev as $e) {
        $o .= "BEGIN:VEVENT\r\n" . ics_line('UID:' . substr(hash('sha256', $t['id'] . '|' . $e[0]), 0, 24) . '@lyamii.in')
            . 'DTSTAMP:' . gmdate('Ymd\THis\Z') . "\r\n"
            . 'DTSTART;VALUE=DATE:' . str_replace('-', '', $e[1]) . "\r\n"
            . 'DTEND;VALUE=DATE:' . date('Ymd', strtotime($e[2] . ' +1 day')) . "\r\n"
            . ics_line('SUMMARY:' . ics_text($e[3]))
            . ($e[4] !== '' ? ics_line('DESCRIPTION:' . ics_text($e[4])) : '')
            . (!empty($e[5]) ? ics_line('LOCATION:' . ics_text($e[5])) : '')
            . "TRANSP:TRANSPARENT\r\nEND:VEVENT\r\n";
    }
    return $o . "END:VCALENDAR\r\n";
}

function send_download($type, $name, $body) {
    header('Content-Type: ' . $type);
    header('Content-Disposition: attachment; filename="' . $name . '"');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo $body;
    exit;
}

$user = null;
try { $user = current_user(); } catch (Exception $e) { error_log('Lyamii profile: ' . $e->getMessage()); stop('Something went wrong on our side. Please try again soon.', 500); }
if (!$user) { stop('signed_out', 401); }
$uid = $user['id'];
$action = isset($_GET['action']) ? (string)$_GET['action'] : 'get';

try {
    $pdo = db();
    // The one gate for trip details: no confirmed email, no trips from us. Tours the guest typed in themselves are always theirs.
    $trips = guest_trips($pdo, $user);

    if ($_SERVER['REQUEST_METHOD'] === 'GET' && in_array($action, array('get', 'export', 'ics', 'papers'), true)) {
        if ($action === 'ics') {
            $t = my_trip($trips, isset($_GET['trip']) && is_string($_GET['trip']) ? $_GET['trip'] : '');
            if (!$t) { stop('Trip not found', 404); }
            send_download('text/calendar; charset=utf-8', 'lyamii-trip.ics', ics_for($t));
        }
        // The travel file is asked for on its own, and never before the email is confirmed.
        if ($action === 'papers') {
            header('Cache-Control: no-store');
            json_out($user['verified'] ? array('ok' => true, 'papers' => (object)papers_load($pdo, $uid)) : array('ok' => true, 'locked' => true));
        }
        $since = substr((string)current(column($pdo, 'SELECT created_at FROM users WHERE id = ?', array($uid))), 0, 10);
        $mine = array(
            'user'     => array('name' => $user['name'], 'email' => $user['email'], 'provider' => $user['provider'], 'since' => $since,
                'verified' => $user['verified'], 'has_password' => $user['has_password']),
            'profile'  => load_profile($pdo, $uid),
            'trips'    => $trips,
            'checks'   => (object)load_checks($pdo, $uid),
            'saved'    => column($pdo, 'SELECT tour FROM saved_tours WHERE user_id = ? ORDER BY saved_at DESC', array($uid)),
            'comics'   => column($pdo, 'SELECT comic FROM comics_read WHERE user_id = ? ORDER BY read_at DESC', array($uid)),
            'memories' => (object)load_memories($pdo, $uid),
            'photos'   => (object)photos_load($pdo, $uid),
            'shares'   => (object)shares_load($pdo, $uid)
        );
        if ($action === 'export') {
            if (!rate_limit('export:' . $uid, 20, 3600)) { stop('Too many downloads. Please try again later.', 429); }
            // A travel file that can't be opened must not keep the guest from the rest of their data.
            try { $file = !$user['verified'] ? 'Confirm your email first, then download again to include it.' : (object)papers_load($pdo, $uid); }
            catch (Exception $e) { error_log('Lyamii travel file: ' . $e->getMessage()); $file = 'We could not open your travel file. Please write to us.'; }
            send_download('application/json; charset=utf-8', 'my-lyamii-data.json', json_encode(
                array('about' => 'Everything Lyamii keeps in your account, downloaded on ' . date('j F Y') . '. Your password is stored only in scrambled form and is not included.') + $mine + array('travel_file' => $file),
                JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        }
        $sent = $user['verified'] ? array() : column($pdo, "SELECT email FROM tokens WHERE user_id = ? AND purpose = 'confirm' AND tries < 5 AND expires_at >= ? ORDER BY id DESC LIMIT 1", array($uid, time()));
        $note = isset($_SESSION['note']) ? $_SESSION['note'] : '';
        unset($_SESSION['note']);
        json_out(array('ok' => true, 'csrf' => csrf_token(), 'note' => $note, 'code_to' => $sent ? $sent[0] : '', 'uid' => substr(hash('sha256', 'lyamii-guest-' . $uid), 0, 16), 'options' => array('interests' => $INTERESTS)) + $mine);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { stop('POST only', 405); }
    $in = read_json_body();
    if (!csrf_check(isset($in['csrf']) ? $in['csrf'] : '')) { stop('Your session expired. Please refresh the page and try again.', 403); }
    if (!rate_limit('profile:' . $uid, 240, 3600)) { stop('Too many changes in a short time. Please try again later.', 429); }

    // Only the fields that were sent are changed, so each small form can save its own part.
    if ($action === 'save') {
        $p = load_profile($pdo, $uid);
        if (isset($in['name'])) {
            $name = str_field($in, 'name', 80);
            if (strlen($name) < 2) { stop('Please enter your name.', 422); }
            $pdo->prepare('UPDATE users SET name = ? WHERE id = ?')->execute(array($name, $uid));
            set_name_cookie($name);
        }
        if (isset($in['phone'])) { $p['phone'] = preg_replace('/[^0-9+() -]/', '', str_field($in, 'phone', 30)); }
        if (isset($in['country']) && str_field($in, 'country', 60) !== $p['country']) { $p['country'] = str_field($in, 'country', 60); $p['country_code'] = ''; }
        if (isset($in['diet'])) { $p['diet'] = str_field($in, 'diet', 200); }
        if (isset($in['notes'])) { $p['notes'] = clean($in['notes'], 800); }
        if (isset($in['pace'])) { $v = str_field($in, 'pace', 20); $p['pace'] = in_array($v, $PACES, true) ? $v : ''; }
        if (isset($in['room'])) { $v = str_field($in, 'room', 20); $p['room'] = in_array($v, $ROOMS, true) ? $v : ''; }
        if (isset($in['interests']) && is_array($in['interests'])) {
            $p['interests'] = array();
            foreach ($INTERESTS as $i) { if (in_array($i, $in['interests'], true)) { $p['interests'][] = $i; } }
        }
        store_profile($pdo, $uid, $p);
        json_out(array('ok' => true));
    }

    // One part of the travel file at a time: {part, values}, or {part, erase: true}; part "all" erases everything.
    if ($action === 'papers') {
        if (!$user['verified']) { stop('Please confirm your email first. Then only you can open these details.', 403); }
        $part = str_field($in, 'part', 20);
        $all = papers_fields();
        if (!empty($in['erase'])) {
            if ($part === 'all') { $pdo->prepare('DELETE FROM papers WHERE user_id = ?')->execute(array($uid)); json_out(array('ok' => true)); }
            if (!isset($all[$part])) { stop('Unknown part', 422); }
            papers_change($pdo, $uid, function ($d) use ($part) { unset($d[$part]); return $d; });
            json_out(array('ok' => true));
        }
        if (!isset($all[$part]) || !isset($in['values']) || !is_array($in['values'])) { stop('Unknown part', 422); }
        $new = papers_clean($part, $in['values']);
        papers_change($pdo, $uid, function ($d) use ($part, $new) { if ($new) { $d[$part] = $new; } else { unset($d[$part]); } return $d; });
        json_out(array('ok' => true, 'values' => (object)$new));
    }

    if ($action === 'country') {
        $code = str_field($in, 'code', 2);
        if (!preg_match('/^[A-Z]{2}$/', $code)) { stop('Unknown country', 422); }
        $p = load_profile($pdo, $uid);
        $p['country'] = str_field($in, 'name', 60);
        $p['country_code'] = $code;
        store_profile($pdo, $uid, $p);
        json_out(array('ok' => true));
    }

    if ($action === 'check') {
        $item = str_field($in, 'item', 20);
        if (!in_array($item, $CHECK_ITEMS, true) && !in_array($item, $PACK_ITEMS, true)) { stop('Unknown item', 422); }
        $t = my_trip($trips, str_field($in, 'trip', 40));
        if (!$t || $t['status'] === 'past') { stop('Trip not found', 404); }
        $pdo->prepare('INSERT OR REPLACE INTO trip_checks (user_id, trip_id, item, done) VALUES (?, ?, ?, ?)')
            ->execute(array($uid, $t['id'], $item, !empty($in['done']) ? 1 : 0));
        json_out(array('ok' => true));
    }

    // {add: [...], remove: [...]} and the answer is always the full list.
    if ($action === 'saved') {
        $ins = $pdo->prepare('INSERT OR IGNORE INTO saved_tours (user_id, tour, saved_at) VALUES (?, ?, ?)');
        $del = $pdo->prepare('DELETE FROM saved_tours WHERE user_id = ? AND tour = ?');
        $room = 200 - (int)current(column($pdo, 'SELECT COUNT(*) FROM saved_tours WHERE user_id = ?', array($uid)));
        foreach (array_slice(isset($in['add']) && is_array($in['add']) ? $in['add'] : array(), 0, max(0, $room)) as $s) { if (slug($s) !== '') { $ins->execute(array($uid, $s, date('c'))); } }
        foreach (array_slice(isset($in['remove']) && is_array($in['remove']) ? $in['remove'] : array(), 0, 200) as $s) { if (slug($s) !== '') { $del->execute(array($uid, $s)); } }
        json_out(array('ok' => true, 'saved' => column($pdo, 'SELECT tour FROM saved_tours WHERE user_id = ? ORDER BY saved_at DESC', array($uid))));
    }

    if ($action === 'comics') {
        $ins = $pdo->prepare('INSERT OR IGNORE INTO comics_read (user_id, comic, read_at) VALUES (?, ?, ?)');
        $del = $pdo->prepare('DELETE FROM comics_read WHERE user_id = ? AND comic = ?');
        $room = 300 - (int)current(column($pdo, 'SELECT COUNT(*) FROM comics_read WHERE user_id = ?', array($uid)));
        foreach (array_slice(isset($in['add']) && is_array($in['add']) ? $in['add'] : array(), 0, max(0, $room)) as $s) { if (slug($s) !== '') { $ins->execute(array($uid, $s, date('c'))); } }
        foreach (array_slice(isset($in['remove']) && is_array($in['remove']) ? $in['remove'] : array(), 0, 300) as $s) { if (slug($s) !== '') { $del->execute(array($uid, $s)); } }
        json_out(array('ok' => true, 'comics' => column($pdo, 'SELECT comic FROM comics_read WHERE user_id = ? ORDER BY read_at DESC', array($uid))));
    }

    if ($action === 'memory') {
        $t = my_trip($trips, str_field($in, 'trip', 40));
        if (!$t || $t['status'] === 'upcoming') { stop('Trip not found', 404); }
        $place = str_field($in, 'place', 80);
        $known = $t['route'];
        foreach ($t['days'] as $d) { $known[] = $d['place']; }
        $long = story_keys();   // the story of the whole tour, and the four small questions
        if ($place === '' || (!isset($long[$place]) && !in_array($place, $known, true))) { stop('Place not found', 404); }
        $note = clean(isset($in['note']) ? $in['note'] : '', isset($long[$place]) ? $long[$place] : 600);
        if ($note === '') {
            $pdo->prepare('DELETE FROM memories WHERE user_id = ? AND trip_id = ? AND place = ?')->execute(array($uid, $t['id'], $place));
        } else {
            $pdo->prepare('INSERT OR REPLACE INTO memories (user_id, trip_id, place, note, updated_at) VALUES (?, ?, ?, ?, ?)')->execute(array($uid, $t['id'], $place, $note, date('c')));
        }
        json_out(array('ok' => true));
    }
} catch (Exception $e) {
    error_log('Lyamii profile: ' . $e->getMessage());
    stop('Something went wrong on our side. Please try again soon.', 500);
}

stop('Unknown action', 400);
