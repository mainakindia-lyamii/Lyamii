<?php
// Trips live in one file, private/trips.json. The team page writes it; editing it by hand still works too.
if (!defined('LYAMII')) { http_response_code(403); exit; }

function str_field($a, $k, $max = 200) {
    return is_array($a) && isset($a[$k]) && (is_string($a[$k]) || is_numeric($a[$k])) ? clean_line((string)$a[$k], $max) : '';
}

function valid_date($s) {
    if (!is_string($s) || !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $s, $m)) { return false; }
    return checkdate((int)$m[2], (int)$m[3], (int)$m[1]);
}

function trips_file() { return private_dir() . '/trips.json'; }

// Everything in the file, plus an error text when the file has a typing mistake in it.
function trips_read() {
    $file = trips_file();
    if (!is_file($file)) { return array('data' => array('trips' => array()), 'error' => ''); }
    $raw = (string)file_get_contents($file);
    if (substr($raw, 0, 3) === "\xEF\xBB\xBF") { $raw = substr($raw, 3); }
    if (trim($raw) === '') { return array('data' => array('trips' => array()), 'error' => ''); }
    $data = json_decode($raw, true);
    if (!is_array($data)) { return array('data' => array('trips' => array()), 'error' => json_last_error_msg()); }
    if (!isset($data['trips']) || !is_array($data['trips'])) { $data['trips'] = array(); }
    return array('data' => $data, 'error' => '');
}

// One trip, cleaned, with its status worked out in India time. Null when something needed is missing.
function trip_clean($t) {
    if (!is_array($t) || str_field($t, 'id', 40) === '') { return null; }
    return trip_fields($t);
}

// For the team page: everything a trip with a missing number or date does hold, so that repairing it loses nothing.
function trip_raw($t) {
    $c = trip_fields(array('start' => '2000-01-01', 'end' => '2000-01-01') + $t);
    $c['start'] = valid_date(str_field($t, 'start', 10)) ? str_field($t, 'start', 10) : '';
    $c['end'] = valid_date(str_field($t, 'end', 10)) ? str_field($t, 'end', 10) : '';
    $c['status'] = 'broken';
    return $c;
}

function trip_fields($t) {
    $start = str_field($t, 'start', 10); $end = str_field($t, 'end', 10);
    if (!valid_date($start) || !valid_date($end)) { return null; }
    $tz = new DateTimeZone('Asia/Kolkata');
    $today = new DateTime('today', $tz);
    $s = new DateTime($start, $tz); $e = new DateTime($end, $tz);
    if ($e < $s) { return null; }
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
    return array(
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

// Only call this with an email the guest has confirmed.
function trips_for($email) {
    $email = strtolower(trim((string)$email));
    if ($email === '') { return array(); }
    $r = trips_read();
    $out = array();
    foreach ($r['data']['trips'] as $t) {
        if (strtolower(str_field($t, 'email', 160)) !== $email) { continue; }
        $c = trip_clean($t);
        if ($c) { $out[] = $c; }
    }
    usort($out, function ($a, $b) { return strcmp($a['start'], $b['start']); });
    return $out;
}

function trip_key($t) { return hash('sha256', json_encode($t)); }

// Runs $change on the file's contents while nobody else can write. The old file is kept in private/backups first,
// and the new one replaces it in one step, so a guest never meets a half-written file.
function trips_change($change) {
    $lock = fopen(private_dir() . '/trips.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) { throw new Exception('trips lock'); }
    try {
        $r = trips_read();
        if ($r['error'] !== '') { return array('error' => 'broken'); }
        $data = $r['data'];
        $res = $change($data);
        if (isset($res['error'])) { return $res; }
        $data['trips'] = array_values($data['trips']);
        $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if (!is_string($json) || !is_array(json_decode($json, true))) { throw new Exception('trips encode'); }
        trips_backup('trips');
        $tmp = private_dir() . '/trips.new-' . bin2hex(random_bytes(4)) . '.json';
        if (file_put_contents($tmp, $json . "\n") === false || !rename($tmp, trips_file())) { @unlink($tmp); throw new Exception('trips write'); }
        return $res;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function trips_backup($name) {
    if (!is_file(trips_file())) { return; }
    $dir = private_dir() . '/backups';
    if (!is_dir($dir) && !@mkdir($dir, 0750, true)) { throw new Exception('backup folder'); }
    if (!copy(trips_file(), $dir . '/' . $name . '-' . date('Y-m-d-His') . '-' . bin2hex(random_bytes(2)) . '.json')) { throw new Exception('backup copy'); }
    $all = (array)glob($dir . '/trips-2*.json');
    sort($all);
    while (count($all) > 40) { @unlink(array_shift($all)); }
}
