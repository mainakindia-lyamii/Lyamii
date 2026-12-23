<?php
// My profile: the signed-in guest's details, travel preferences, trips and pre-trip checklist.
// Trips are added by the Lyamii team in private/trips.json (see private/trips.example.json).
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';
start_session();

$CHECK_ITEMS = array('passport', 'visa', 'insurance', 'flights', 'health', 'essentials');
$INTERESTS = array('Heritage', 'Food', 'Wildlife', 'Spiritual', 'Crafts', 'Festivals', 'Mountains', 'Beaches', 'Wellness', 'Photography');
$PACES = array('', 'relaxed', 'balanced', 'full');
$ROOMS = array('', 'double', 'twin', 'single');

function profile_tables() {
    $pdo = db();
    $pdo->exec('CREATE TABLE IF NOT EXISTS profiles (
        user_id INTEGER PRIMARY KEY,
        phone TEXT, country TEXT, diet TEXT, interests TEXT, pace TEXT, room TEXT, notes TEXT, updated_at TEXT
    )');
    $pdo->exec('CREATE TABLE IF NOT EXISTS trip_checks (
        user_id INTEGER, trip_id TEXT, item TEXT, done INTEGER,
        PRIMARY KEY (user_id, trip_id, item)
    )');
    return $pdo;
}

function str_field($a, $k, $max = 200) {
    return isset($a[$k]) && (is_string($a[$k]) || is_numeric($a[$k])) ? clean_line((string)$a[$k], $max) : '';
}

function valid_date($s) {
    return is_string($s) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $s) && strtotime($s) !== false;
}

// Trips for one email from private/trips.json, cleaned and sorted, with status worked out in India time.
function trips_for($email) {
    $file = __DIR__ . '/../private/trips.json';
    if ($email === '' || !is_file($file)) { return array(); }
    $data = json_decode((string)file_get_contents($file), true);
    $list = (is_array($data) && isset($data['trips']) && is_array($data['trips'])) ? $data['trips'] : array();
    $tz = new DateTimeZone('Asia/Kolkata');
    $today = new DateTime('today', $tz);
    $out = array();
    foreach ($list as $t) {
        if (!is_array($t) || strtolower(str_field($t, 'email', 160)) !== $email || str_field($t, 'id', 40) === '') { continue; }
        $start = str_field($t, 'start', 10); $end = str_field($t, 'end', 10);
        if (!valid_date($start) || !valid_date($end)) { continue; }
        $s = new DateTime($start, $tz); $e = new DateTime($end, $tz);
        if ($e < $s) { continue; }
        $status = ($today < $s) ? 'upcoming' : (($today > $e) ? 'past' : 'live');
        $days = array();
        if (isset($t['days']) && is_array($t['days'])) {
            foreach ($t['days'] as $d) {
                if (!is_array($d)) { continue; }
                $days[] = array(
                    'day'   => isset($d['day']) ? (int)$d['day'] : count($days) + 1,
                    'title' => str_field($d, 'title', 120),
                    'place' => str_field($d, 'place', 80),
                    'plan'  => str_field($d, 'plan', 600)
                );
            }
        }
        $route = array();
        if (isset($t['route']) && is_array($t['route'])) {
            foreach ($t['route'] as $r) { if (is_string($r) && trim($r) !== '') { $route[] = clean_line($r, 60); } }
        }
        $guide = (isset($t['guide']) && is_array($t['guide'])) ? $t['guide'] : array();
        $tour = str_field($t, 'tour', 120);
        if ($tour !== '' && !preg_match('/^[a-z0-9-]+(\.html)?$/', $tour)) { $tour = ''; }
        $out[] = array(
            'id'         => str_field($t, 'id', 40),
            'title'      => str_field($t, 'title', 120),
            'tour'       => $tour,
            'start'      => $start,
            'end'        => $end,
            'status'     => $status,
            'nights'     => (int)$s->diff($e)->days,
            'day_now'    => $status === 'live' ? (int)$s->diff($today)->days + 1 : 0,
            'days_to_go' => $status === 'upcoming' ? (int)$today->diff($s)->days : 0,
            'travellers' => isset($t['travellers']) ? max(1, (int)$t['travellers']) : 1,
            'route'      => $route,
            'payment'    => str_field($t, 'payment', 80),
            'note'       => str_field($t, 'note', 400),
            'guide'      => array('name' => str_field($guide, 'name', 80), 'phone' => preg_replace('/[^0-9+ ]/', '', str_field($guide, 'phone', 30))),
            'days'       => $days
        );
    }
    usort($out, function ($a, $b) { return strcmp($a['start'], $b['start']); });
    return $out;
}

$user = null;
try { $user = current_user(); } catch (Exception $e) { $user = null; }
if (!$user) {
    json_out(array('ok' => false, 'error' => 'signed_out'), 401);
}
$uid = (int)$user['id'];
$email = strtolower((string)$user['email']);
$action = isset($_GET['action']) ? (string)$_GET['action'] : 'get';

try {
    $pdo = profile_tables();

    if ($action === 'get' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $st = $pdo->prepare('SELECT created_at FROM users WHERE id = ?');
        $st->execute(array($uid));
        $since = (string)$st->fetchColumn();
        $st = $pdo->prepare('SELECT phone, country, diet, interests, pace, room, notes FROM profiles WHERE user_id = ?');
        $st->execute(array($uid));
        $p = $st->fetch(PDO::FETCH_ASSOC);
        if (!$p) { $p = array('phone' => '', 'country' => '', 'diet' => '', 'interests' => '', 'pace' => '', 'room' => '', 'notes' => ''); }
        $p['interests'] = $p['interests'] === '' || $p['interests'] === null ? array() : explode(',', $p['interests']);
        $st = $pdo->prepare('SELECT trip_id, item FROM trip_checks WHERE user_id = ? AND done = 1');
        $st->execute(array($uid));
        $checks = array();
        foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $c) { $checks[$c['trip_id']][] = $c['item']; }
        json_out(array(
            'ok'      => true,
            'csrf'    => csrf_token(),
            'user'    => array('name' => $user['name'], 'email' => $user['email'], 'provider' => $user['provider'], 'since' => substr($since, 0, 10)),
            'profile' => $p,
            'trips'   => trips_for($email),
            'checks'  => (object)$checks,
            'options' => array('interests' => $INTERESTS)
        ));
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_out(array('ok' => false, 'error' => 'POST only'), 405);
    }
    $in = json_decode((string)file_get_contents('php://input'), true);
    if (!is_array($in)) { $in = array(); }
    if (!csrf_check(isset($in['csrf']) ? $in['csrf'] : '')) {
        json_out(array('ok' => false, 'error' => 'Your session expired. Please refresh the page and try again.'), 403);
    }
    if (!rate_limit('profile:' . $uid, 120, 3600)) {
        json_out(array('ok' => false, 'error' => 'Too many changes in a short time. Please try again later.'), 429);
    }

    if ($action === 'save') {
        $name = str_field($in, 'name', 80);
        if (strlen($name) < 2) { json_out(array('ok' => false, 'error' => 'Please enter your name.'), 422); }
        $interests = array();
        if (isset($in['interests']) && is_array($in['interests'])) {
            foreach ($in['interests'] as $i) { if (in_array($i, $INTERESTS, true)) { $interests[] = $i; } }
        }
        $pace = str_field($in, 'pace', 20); if (!in_array($pace, $PACES, true)) { $pace = ''; }
        $room = str_field($in, 'room', 20); if (!in_array($room, $ROOMS, true)) { $room = ''; }
        $phone = preg_replace('/[^0-9+() -]/', '', str_field($in, 'phone', 30));
        $pdo->prepare('UPDATE users SET name = ? WHERE id = ?')->execute(array($name, $uid));
        $pdo->prepare('INSERT OR REPLACE INTO profiles (user_id, phone, country, diet, interests, pace, room, notes, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute(array($uid, $phone, str_field($in, 'country', 60), str_field($in, 'diet', 200), implode(',', $interests),
                $pace, $room, clean(isset($in['notes']) ? $in['notes'] : '', 800), date('c')));
        set_name_cookie($name);
        json_out(array('ok' => true));
    }

    if ($action === 'check') {
        $trip = str_field($in, 'trip', 40);
        $item = str_field($in, 'item', 20);
        if (!in_array($item, $CHECK_ITEMS, true)) { json_out(array('ok' => false, 'error' => 'Unknown item'), 422); }
        $mine = false;
        foreach (trips_for($email) as $t) { if ($t['id'] === $trip && $t['status'] !== 'past') { $mine = true; } }
        if (!$mine) { json_out(array('ok' => false, 'error' => 'Trip not found'), 404); }
        $pdo->prepare('INSERT OR REPLACE INTO trip_checks (user_id, trip_id, item, done) VALUES (?, ?, ?, ?)')
            ->execute(array($uid, $trip, $item, !empty($in['done']) ? 1 : 0));
        json_out(array('ok' => true));
    }
} catch (Exception $e) {
    json_out(array('ok' => false, 'error' => 'Something went wrong on our side. Please try again soon.'), 500);
}

json_out(array('ok' => false, 'error' => 'Unknown action'), 400);
