<?php
// What a guest adds to finished tours: tours they did with us before this website, photos, and a link to share.
// Photos live in private/photos/<guest>/, which the web cannot open. Only api/journey.php hands them out.
if (!defined('LYAMII')) { http_response_code(403); exit; }

define('PHOTOS_PER_TRIP', 60);
define('PHOTOS_PER_GUEST', 240);
define('PHOTOS_UNCONFIRMED', 20);
define('OWN_TOURS_MAX', 40);

// Longer pieces of writing about a whole tour. They sit in the memories table next to the lines about each place.
function story_keys() { return array('*story' => 4000, '*meal' => 600, '*person' => 600, '*surprise' => 600, '*tip' => 600); }

function own_load($pdo, $uid) {
    $st = $pdo->prepare('SELECT id, data FROM own_tours WHERE user_id = ?');
    $st->execute(array($uid));
    $out = array();
    foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $r) {
        $d = json_decode((string)$r['data'], true);
        $t = is_array($d) ? trip_fields($d) : null;
        if (!$t) { continue; }
        $out[] = array_merge($t, array('id' => $r['id'], 'status' => 'past', 'day_now' => 0, 'days_to_go' => 0, 'own' => true, 'rough' => !empty($d['rough']), 'booking' => str_field($d, 'booking', 40)));
    }
    return $out;
}

// Every trip this guest may see: the ones we booked (only for a confirmed email) and the ones they added.
function guest_trips($pdo, $user) {
    $all = array_merge($user['verified'] ? trips_for($user['email']) : array(), own_load($pdo, $user['id']));
    usort($all, function ($a, $b) { return strcmp($a['start'], $b['start']); });
    return $all;
}

function photos_dir($uid) { return private_dir() . '/photos/' . (int)$uid; }

function photos_load($pdo, $uid, $trip = null) {
    $st = $pdo->prepare('SELECT id, trip_id, place, caption, w, h, front FROM trip_photos WHERE user_id = ?' . ($trip === null ? '' : ' AND trip_id = ?') . ' ORDER BY created_at, rowid');
    $st->execute($trip === null ? array($uid) : array($uid, $trip));
    $out = array();
    foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $p) {
        $out[$p['trip_id']][] = array('id' => $p['id'], 'place' => $p['place'], 'caption' => $p['caption'], 'w' => (int)$p['w'], 'h' => (int)$p['h'], 'front' => (bool)$p['front']);
    }
    return $trip === null ? $out : (isset($out[$trip]) ? $out[$trip] : array());
}

function photo_files($uid, $id) { return array(photos_dir($uid) . '/' . $id . '.jpg', photos_dir($uid) . '/' . $id . '-s.jpg'); }

function photo_unlink($uid, $ids) { foreach ($ids as $id) { foreach (photo_files($uid, $id) as $f) { if (is_file($f)) { @unlink($f); } } } }

function shares_load($pdo, $uid) {
    $st = $pdo->prepare('SELECT trip_id, token, notes, lyamii FROM trip_shares WHERE user_id = ?');
    $st->execute(array($uid));
    $out = array();
    foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $s) { $out[$s['trip_id']] = array('token' => $s['token'], 'notes' => (bool)$s['notes'], 'lyamii' => (bool)$s['lyamii']); }
    return $out;
}

// When an account is deleted: every photo file of this guest goes too.
function photos_wipe($uid) {
    $dir = photos_dir($uid);
    if (!is_dir($dir)) { return; }
    foreach ((array)glob($dir . '/*.jpg') as $f) { @unlink($f); }
    @rmdir($dir);
}

// Checks the form for a tour the guest adds. Gives back array(data, wrong fields).
function own_clean($in) {
    $f = isset($in['tour']) && is_array($in['tour']) ? $in['tour'] : array();
    $bad = array(); $today = new DateTime('today', new DateTimeZone('Asia/Kolkata')); $now = $today->format('Y-m-d');
    $title = str_field($f, 'title', 120);
    if ($title === '') { $bad['title'] = 'Give the tour a name.'; }
    $rough = !empty($f['rough']);
    $start = str_field($f, 'start', 10); $end = str_field($f, 'end', 10);
    if ($rough) {
        $days = isset($f['days']) ? (int)$f['days'] : 0;
        if (!preg_match('/^(\d{4})-(\d{2})$/', substr($start, 0, 7), $m) || !checkdate((int)$m[2], 1, (int)$m[1])) { $bad['start'] = 'Choose the month and year.'; }
        elseif (substr($start, 0, 7) > substr($now, 0, 7)) { $bad['start'] = 'That month hasn’t come yet.'; }
        elseif ($m[1] < '1990') { $bad['start'] = 'Please check the year.'; }
        if ($days < 1 || $days > 120) { $bad['days'] = 'Type how many days, from 1 to 120.'; }
        if (!$bad) { $start = $m[1] . '-' . $m[2] . '-01'; $end = date('Y-m-d', strtotime($start . ' +' . ($days - 1) . ' days')); }
    } else {
        if (!valid_date($start) || $start < '1990-01-01') { $bad['start'] = 'Choose the first day.'; }
        if (!valid_date($end)) { $bad['end'] = 'Choose the last day.'; }
        elseif ($end > $now) { $bad['end'] = 'This page is for finished tours. The last day can’t be after today.'; }
        elseif (valid_date($start) && $end < $start) { $bad['end'] = 'The last day is before the first day.'; }
        elseif (valid_date($start) && strtotime($end) - strtotime($start) > 120 * 86400) { $bad['end'] = 'That is more than 120 days. Please check the dates.'; }
    }
    $route = array();
    foreach (array_slice(isset($f['route']) && is_array($f['route']) ? $f['route'] : array(), 0, 40) as $r) { if (is_string($r) && clean_line($r, 60) !== '') { $route[] = clean_line($r, 60); } }
    if (!$route) { $bad['route'] = 'Add at least one place.'; }
    $tour = str_field($f, 'tour', 120);
    if (!preg_match('/^[a-z0-9-]+$/', $tour)) { $tour = ''; }
    return array(array('title' => $title, 'tour' => $tour, 'start' => $start, 'end' => $end, 'rough' => $rough, 'route' => $route,
        'travellers' => max(1, min(99, isset($f['travellers']) ? (int)$f['travellers'] : 1)),
        'guide' => array('name' => str_field($f, 'guide', 80)), 'booking' => str_field($f, 'booking', 40)), $bad);
}
