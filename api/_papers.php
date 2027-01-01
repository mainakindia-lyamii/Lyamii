<?php
// The guest's travel file: passport, visa, flights, health and emergency details.
// It is encrypted (AES-256-GCM) before it is stored. The key is made once and kept in private/details.key,
// so a copy of the database alone cannot be read. Without that key the details cannot be opened again.
if (!defined('LYAMII')) { http_response_code(403); exit; }

// part => field => kind: a number is the longest text allowed, 'date', 'time', 'tick', or a list of choices
function papers_fields() {
    return array(
        'about'    => array('full_name' => 120, 'born' => 'date', 'gender' => array('female', 'male', 'other'), 'nationality' => 60, 'work' => 80, 'languages' => 120, 'address' => 240),
        'passport' => array('number' => 20, 'country' => 60, 'issued' => 'date', 'expires' => 'date', 'place' => 80, 'blank' => 'tick'),
        'visa'     => array('kind' => array('evisa', 'sticker', 'oci', 'none', 'later'), 'number' => 40, 'from' => 'date', 'until' => 'date', 'entries' => array('single', 'double', 'multiple')),
        'flights'  => array('in_no' => 12, 'in_from' => 60, 'in_to' => 60, 'in_date' => 'date', 'in_time' => 'time', 'out_no' => 12, 'out_from' => 60, 'out_date' => 'date', 'out_time' => 'time'),
        'arrival'  => array('stay' => 240, 'done' => 'tick', 'ref' => 40),
        'health'   => array('agree' => 'tick', 'blood' => array('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown'), 'allergies' => 300, 'conditions' => 500, 'vaccines' => 300, 'doctor' => 160, 'letter' => 'tick', 'medicines' => 'medicines'),
        'help'     => array('name' => 80, 'relation' => 40, 'phone' => 30, 'name2' => 80, 'phone2' => 30, 'insurer' => 80, 'policy' => 60, 'insurer_phone' => 30)
    );
}

function papers_value($kind, $v) {
    if ($kind === 'tick') { return $v === true || $v === 1 || $v === '1'; }
    if ($kind === 'medicines') {
        $out = array();
        foreach (array_slice(is_array($v) ? $v : array(), 0, 20) as $m) {
            if (!is_array($m)) { continue; }
            $one = array('name' => str_field($m, 'name', 80), 'dose' => str_field($m, 'dose', 60), 'when' => str_field($m, 'when', 80));
            if ($one['name'] !== '' || $one['dose'] !== '' || $one['when'] !== '') { $out[] = $one; }
        }
        return $out;
    }
    $v = is_string($v) ? $v : '';
    if (is_array($kind)) { return in_array($v, $kind, true) ? $v : ''; }
    if ($kind === 'date') { return valid_date($v) ? $v : ''; }
    if ($kind === 'time') { return preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $v) ? $v : ''; }
    return str_field(array('v' => $v), 'v', $kind);
}

function papers_key($pdo) {
    $file = private_dir() . '/details.key';
    if (!is_file($file)) {
        // Never make a second key while details locked with the first one exist.
        if ((int)$pdo->query('SELECT COUNT(*) FROM papers')->fetchColumn() > 0) { throw new Exception('details.key is missing from the private folder'); }
        // One visitor at a time makes the key. (link() is switched off on many shared hosts, so it is not used here.)
        $gate = @fopen($file . '.lock', 'c');
        if (!$gate || !flock($gate, LOCK_EX)) { throw new Exception('details.key could not be written'); }
        clearstatcache();
        if (!is_file($file)) {
            $tmp = $file . '.new';
            if (@file_put_contents($tmp, bin2hex(random_bytes(32))) !== 64) { @unlink($tmp); throw new Exception('details.key could not be written'); }
            @chmod($tmp, 0600);
            if (!@rename($tmp, $file)) { @unlink($tmp); throw new Exception('details.key could not be written'); }
        }
        flock($gate, LOCK_UN);
        fclose($gate);
        clearstatcache();
    }
    $k = trim((string)file_get_contents($file));
    if (!preg_match('/^[0-9a-f]{64}$/', $k)) { throw new Exception('details.key is damaged'); }
    return hex2bin($k);
}

function papers_lock($pdo, $uid, $data) {
    $iv = random_bytes(12); $tag = '';
    $c = openssl_encrypt(json_encode($data, JSON_UNESCAPED_UNICODE), 'aes-256-gcm', papers_key($pdo), OPENSSL_RAW_DATA, $iv, $tag, 'lyamii-guest-' . $uid);
    if ($c === false) { throw new Exception('details could not be encrypted'); }
    return base64_encode($iv . $tag . $c);
}

function papers_load($pdo, $uid) {
    $st = $pdo->prepare('SELECT data FROM papers WHERE user_id = ?');
    $st->execute(array($uid));
    $d = $st->fetchColumn();
    if ($d === false) { return array(); }
    $raw = base64_decode((string)$d);
    $p = openssl_decrypt(substr($raw, 28), 'aes-256-gcm', papers_key($pdo), OPENSSL_RAW_DATA, substr($raw, 0, 12), substr($raw, 12, 16), 'lyamii-guest-' . $uid);
    $p = $p === false ? null : json_decode($p, true);
    if (!is_array($p)) { throw new Exception('details could not be opened'); }
    return $p;
}

// $change gets the stored details and returns the new ones; two savings at once cannot undo each other.
function papers_change($pdo, $uid, $change) {
    papers_key($pdo);
    $pdo->exec('BEGIN IMMEDIATE');
    try {
        $new = $change(papers_load($pdo, $uid));
        if ($new) { $pdo->prepare('INSERT OR REPLACE INTO papers (user_id, data, updated_at) VALUES (?, ?, ?)')->execute(array($uid, papers_lock($pdo, $uid, $new), date('c'))); }
        else { $pdo->prepare('DELETE FROM papers WHERE user_id = ?')->execute(array($uid)); }
        $pdo->exec('COMMIT');
    } catch (Exception $e) { $pdo->exec('ROLLBACK'); throw $e; }
    return $new;
}

function papers_clean($part, $values) {
    $all = papers_fields(); $out = array();
    foreach ($all[$part] as $k => $kind) {
        $v = papers_value($kind, isset($values[$k]) ? $values[$k] : null);
        if ($v !== '' && $v !== false && $v !== array()) { $out[$k] = $v; }
    }
    if ($part === 'passport' && isset($out['number'])) { $out['number'] = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $out['number'])); if ($out['number'] === '') { unset($out['number']); } }
    foreach (array('phone', 'phone2', 'insurer_phone') as $k) { if ($part === 'help' && isset($out[$k])) { $out[$k] = trim(preg_replace('/[^0-9+() -]/', '', $out[$k])); if ($out[$k] === '') { unset($out[$k]); } } }
    // Health details are kept only while the guest agrees to it.
    if ($part === 'health' && empty($out['agree'])) { return array(); }
    return $out;
}
