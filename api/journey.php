<?php
// Previous tours: add a tour done with us earlier, keep photos, and share one tour by a private link.
//   GET  ?action=photo&id=..[&s=1][&t=link]   a photo, for its owner or for someone with a working link
//   GET  ?action=open&t=link                  one shared tour, for anyone with the link
//   POST ?action=add | remove | upload | photo | unphoto | share    signed-in guests only
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';
require __DIR__ . '/_trips.php';
require __DIR__ . '/_journeys.php';

function stop($msg, $code, $more = array()) { json_out(array('ok' => false, 'error' => $msg) + $more, $code); }
function one($pdo, $sql, $args) { $st = $pdo->prepare($sql); $st->execute($args); return $st->fetch(PDO::FETCH_ASSOC); }
function pick_trip($trips, $id) { foreach ($trips as $t) { if ($t['id'] === $id) { return $t; } } return null; }
function tour_places($t) { $p = $t['route']; foreach ($t['days'] as $d) { if ($d['place'] !== '') { $p[] = $d['place']; } } return array_values(array_unique($p)); }

// The link works only while the guest keeps it on, their email is confirmed and the trip is still theirs.
function by_link($pdo, $token) {
    if (!is_string($token) || !preg_match('/^[a-f0-9]{32}$/', $token)) { return null; }
    $s = one($pdo, 'SELECT s.user_id, s.trip_id, s.notes, u.name, u.email, u.email_verified_at FROM trip_shares s JOIN users u ON u.id = s.user_id WHERE s.token = ?', array($token));
    return $s && !empty($s['email_verified_at']) ? $s : null;
}

function tell_team($subject, $lines) {
    $to = (string)cfg('mail_to', 'namaste@lyamii.in');
    return send_mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', implode("\n", $lines) . "\n");
}

$action = isset($_GET['action']) ? (string)$_GET['action'] : '';

try {
    $pdo = db();

    if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'photo') {
        $id = isset($_GET['id']) && is_string($_GET['id']) ? $_GET['id'] : '';
        $p = preg_match('/^[a-f0-9]{24}$/', $id) ? one($pdo, 'SELECT id, user_id, trip_id FROM trip_photos WHERE id = ?', array($id)) : null;
        $ok = false;
        if ($p && isset($_GET['t'])) { $s = by_link($pdo, $_GET['t']); $ok = $s && (int)$s['user_id'] === (int)$p['user_id'] && $s['trip_id'] === $p['trip_id']; }
        elseif ($p) { $u = current_user(); $ok = $u && $u['id'] === (int)$p['user_id']; }
        if (session_status() === PHP_SESSION_ACTIVE) { session_write_close(); }   // photos load side by side
        $f = $ok ? photo_files($p['user_id'], $p['id']) : array('', '');
        $f = empty($_GET['s']) ? $f[0] : $f[1];
        if ($f === '' || !is_file($f)) { http_response_code(404); header('Cache-Control: no-store'); exit; }
        header('Content-Type: image/jpeg');
        header('Content-Length: ' . filesize($f));
        // The browser may keep a copy, but must ask each time: a link that was switched off closes at once.
        $tag = '"' . $p['id'] . (empty($_GET['s']) ? '' : 's') . '"';
        header('Cache-Control: private, no-cache');
        header('ETag: ' . $tag);
        if (isset($_SERVER['HTTP_IF_NONE_MATCH']) && strpos($_SERVER['HTTP_IF_NONE_MATCH'], trim($tag, '"')) !== false) { http_response_code(304); header_remove('Content-Length'); header_remove('Content-Type'); exit; }
        header('X-Content-Type-Options: nosniff');
        header('X-Robots-Tag: noindex');
        header('Content-Disposition: ' . (empty($_GET['dl']) ? 'inline' : 'attachment') . '; filename="lyamii-photo.jpg"');
        readfile($f);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'open') {
        if (!rate_limit('open:' . client_ip(), 300, 3600)) { stop('Too many visits in a short time. Please try again later.', 429); }
        $s = by_link($pdo, isset($_GET['t']) ? $_GET['t'] : '');
        $uid = $s ? (int)$s['user_id'] : 0;
        $t = $s ? pick_trip(guest_trips($pdo, array('id' => $uid, 'email' => $s['email'], 'verified' => true)), $s['trip_id']) : null;
        if (!$t || $t['status'] !== 'past') { stop('This link isn’t working any more. The traveller may have switched it off.', 404); }
        $notes = array();
        if ($s['notes']) {
            $st = $pdo->prepare('SELECT place, note FROM memories WHERE user_id = ? AND trip_id = ?');
            $st->execute(array($uid, $t['id']));
            foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $m) { $notes[$m['place']] = $m['note']; }
        }
        $name = preg_split('/\s+/', trim((string)$s['name']));
        // Never the email, surname, booking number, exact dates, guide or daily plan.
        json_out(array('ok' => true, 'name' => $name[0], 'notes' => (object)$notes, 'photos' => photos_load($pdo, $uid, $t['id']),
            'trip' => array('id' => 'shared', 'title' => $t['title'], 'tour' => $t['tour'], 'start' => substr($t['start'], 0, 7) . '-01', 'end' => substr($t['end'], 0, 7) . '-01',
                'rough' => true, 'nights' => $t['nights'], 'travellers' => 1, 'status' => 'past', 'route' => $t['route'] ? $t['route'] : tour_places($t), 'days' => array())));
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { stop('POST only', 405); }
    $user = current_user();
    if (!$user) { stop('signed_out', 401); }
    $uid = $user['id'];
    $in = $action === 'upload' ? $_POST : read_json_body();
    if ($action === 'upload' && !$_POST) { stop('That photo is too large for our server.', 413); }
    if (!csrf_check(isset($in['csrf']) ? $in['csrf'] : '')) { stop('Your session expired. Please refresh the page and try again.', 403); }
    if (!rate_limit('journey:' . $uid, 400, 3600)) { stop('Too many changes in a short time. Please try again later.', 429); }
    session_write_close();

    if ($action === 'add') {   // with an id it changes that tour
        list($t, $bad) = own_clean($in);
        if ($bad) { stop('Please check the marked fields.', 422, array('fields' => $bad)); }
        $id = isset($in['id']) && is_string($in['id']) ? $in['id'] : '';
        if ($id !== '') {
            $st = $pdo->prepare('UPDATE own_tours SET data = ?, updated_at = ? WHERE id = ? AND user_id = ?');
            $st->execute(array(json_encode($t, JSON_UNESCAPED_UNICODE), date('c'), $id, $uid));
            if ($st->rowCount() !== 1) { stop('Tour not found', 404); }
        } else {
            $have = one($pdo, 'SELECT COUNT(*) AS n FROM own_tours WHERE user_id = ?', array($uid));
            if ((int)$have['n'] >= OWN_TOURS_MAX) { stop('That’s a lot of tours! Please write to us and we’ll add the rest.', 422); }
            $id = 'MY-' . strtoupper(bin2hex(random_bytes(6)));
            $pdo->prepare('INSERT INTO own_tours (id, user_id, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?)')->execute(array($id, $uid, json_encode($t, JSON_UNESCAPED_UNICODE), date('c'), date('c')));
            if (rate_limit('tell:' . $uid, 10, 86400)) {
                tell_team('[Lyamii] ' . clean_line($user['name'], 60) . ' added a past tour', array('A guest added a tour they did with Lyamii to their profile.', '',
                    'Guest: ' . $user['name'], 'Email: ' . $user['email'] . ($user['verified'] ? ' (confirmed)' : ' (not confirmed yet)'), 'Tour: ' . $t['title'],
                    'When: ' . ($t['rough'] ? date('F Y', strtotime($t['start'])) : $t['start'] . ' to ' . $t['end']), 'Places: ' . implode(', ', $t['route']),
                    'Travellers: ' . $t['travellers'], 'Guide: ' . $t['guide']['name'], 'Booking number: ' . $t['booking'], '', 'Their notes and photos are private and are not part of this email.'));
            }
        }
        json_out(array('ok' => true, 'id' => $id, 'trip' => pick_trip(own_load($pdo, $uid), $id)));
    }

    $trips = guest_trips($pdo, $user);

    if ($action === 'remove') {
        $t = pick_trip($trips, str_field($in, 'trip', 40));
        if (!$t || empty($t['own'])) { stop('Tour not found', 404); }
        $gone = array_column(photos_load($pdo, $uid, $t['id']), 'id');
        $pdo->beginTransaction();
        foreach (array('memories', 'trip_photos', 'trip_shares') as $x) { $pdo->prepare('DELETE FROM ' . $x . ' WHERE user_id = ? AND trip_id = ?')->execute(array($uid, $t['id'])); }
        $pdo->prepare('DELETE FROM own_tours WHERE user_id = ? AND id = ?')->execute(array($uid, $t['id']));
        $pdo->commit();
        photo_unlink($uid, $gone);
        json_out(array('ok' => true));
    }

    if ($action === 'upload') {
        $t = pick_trip($trips, str_field($in, 'trip', 40));
        if (!$t || $t['status'] === 'upcoming') { stop('Tour not found', 404); }
        $place = str_field($in, 'place', 80);
        if ($place !== '' && !in_array($place, tour_places($t), true)) { $place = ''; }
        if (!function_exists('imagecreatefromstring')) { error_log('Lyamii journey: the GD extension is off'); stop('Photos can’t be added right now. Please write to us.', 500); }
        $f = isset($_FILES['photo']) && is_array($_FILES['photo']) ? $_FILES['photo'] : null;
        if (!$f || is_array($f['error']) || $f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) { stop($f && in_array($f['error'], array(UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE), true) ? 'That photo is too large for our server.' : 'The photo didn’t arrive. Please try again.', 422); }
        if ($f['size'] > 6 * 1048576) { stop('Please choose a photo under 6 MB.', 422); }
        $i = @getimagesize($f['tmp_name']);
        if (!$i || !in_array($i[2], array(IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP), true)) { stop('Please choose a photo (JPG, PNG or WebP).', 422); }
        if ($i[0] < 40 || $i[1] < 40 || $i[0] * $i[1] > 14000000) { stop('That photo has an unusual size. Please try another one.', 422); }
        $dir = photos_dir($uid);
        if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) { throw new Exception('photo folder'); }
        $room = @disk_free_space($dir);
        if ($room !== false && $room > 0 && $room < 300 * 1048576) { error_log('Lyamii journey: disk almost full'); stop('We can’t take more photos right now. Please write to us.', 507); }
        // Drawn again from its pixels: whatever else was in the file (where it was taken, hidden data) is left behind.
        $src = @imagecreatefromstring((string)file_get_contents($f['tmp_name']));
        if (!$src) { stop('We couldn’t open that photo. Please try another one.', 422); }
        $id = bin2hex(random_bytes(12)); $files = photo_files($uid, $id); $size = array();
        foreach (array(2048, 560) as $n => $max) {
            $k = min(1, $max / max($i[0], $i[1])); $w = max(1, (int)round($i[0] * $k)); $h = max(1, (int)round($i[1] * $k));
            $out = imagecreatetruecolor($w, $h);
            imagefill($out, 0, 0, imagecolorallocate($out, 255, 255, 255));
            imagecopyresampled($out, $src, 0, 0, 0, 0, $w, $h, $i[0], $i[1]);
            imageinterlace($out, true);
            if (!imagejpeg($out, $files[$n], $n ? 78 : 84)) { photo_unlink($uid, array($id)); throw new Exception('photo write'); }
            @chmod($files[$n], 0640);
            if (!$n) { $size = array($w, $h); }
        }
        $front = $place !== '' && !empty($in['front']);   // chosen as this stop's picture on the map
        $row = array('id' => $id, 'place' => $place, 'caption' => '', 'w' => $size[0], 'h' => $size[1], 'front' => $front);
        $full = '';
        $pdo->exec('BEGIN IMMEDIATE');   // two uploads at once cannot both take the last space
        try {
            $n = one($pdo, 'SELECT COUNT(*) AS a, SUM(trip_id = ?) AS t FROM trip_photos WHERE user_id = ?', array($t['id'], $uid));
            if ((int)$n['t'] >= PHOTOS_PER_TRIP) { $full = 'This tour already has ' . PHOTOS_PER_TRIP . ' photos. Remove one to add another.'; }
            elseif ((int)$n['a'] >= PHOTOS_PER_GUEST) { $full = 'Your account is full at ' . PHOTOS_PER_GUEST . ' photos. Remove some to add more.'; }
            elseif (!$user['verified'] && (int)$n['a'] >= PHOTOS_UNCONFIRMED) { $full = 'Confirm your email to add more than ' . PHOTOS_UNCONFIRMED . ' photos.'; }
            else {
                if ($front) { $pdo->prepare('UPDATE trip_photos SET front = 0 WHERE user_id = ? AND trip_id = ? AND place = ?')->execute(array($uid, $t['id'], $place)); }
                $pdo->prepare('INSERT INTO trip_photos (id, user_id, trip_id, place, caption, w, h, bytes, created_at, front) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')->execute(array($id, $uid, $t['id'], $place, '', $size[0], $size[1], filesize($files[0]) + filesize($files[1]), date('c'), $front ? 1 : 0));
            }
            $pdo->exec('COMMIT');
        } catch (Exception $e) { $pdo->exec('ROLLBACK'); photo_unlink($uid, array($id)); throw $e; }
        if ($full !== '') { photo_unlink($uid, array($id)); stop($full, 422, array('full' => true)); }
        json_out(array('ok' => true, 'photo' => $row));
    }

    if ($action === 'photo' || $action === 'unphoto') {
        $id = str_field($in, 'id', 24);
        $p = one($pdo, 'SELECT id, trip_id FROM trip_photos WHERE id = ? AND user_id = ?', array($id, $uid));
        if (!$p) { stop('Photo not found', 404); }
        if ($action === 'unphoto') {
            $pdo->prepare('DELETE FROM trip_photos WHERE id = ? AND user_id = ?')->execute(array($id, $uid));
            photo_unlink($uid, array($id));
            json_out(array('ok' => true));
        }
        $t = pick_trip($trips, $p['trip_id']);
        $place = str_field($in, 'place', 80);
        if (!$t || ($place !== '' && !in_array($place, tour_places($t), true))) { $place = ''; }
        $front = $place !== '' && !empty($in['front']) ? 1 : 0;
        if ($front) { $pdo->prepare('UPDATE trip_photos SET front = 0 WHERE user_id = ? AND trip_id = ? AND place = ?')->execute(array($uid, $p['trip_id'], $place)); }
        $pdo->prepare('UPDATE trip_photos SET caption = ?, place = ?, front = ? WHERE id = ? AND user_id = ?')->execute(array(str_field($in, 'caption', 200), $place, $front, $id, $uid));
        json_out(array('ok' => true));
    }

    if ($action === 'share') {   // {trip, on, notes, lyamii}
        if (!$user['verified']) { stop('Please confirm your email first. Then you can share your tours.', 403); }
        $t = pick_trip($trips, str_field($in, 'trip', 40));
        if (!$t || $t['status'] !== 'past') { stop('Tour not found', 404); }
        $was = one($pdo, 'SELECT token, lyamii FROM trip_shares WHERE user_id = ? AND trip_id = ?', array($uid, $t['id']));
        $on = !empty($in['on']); $notes = !empty($in['notes']) ? 1 : 0; $ly = $on && !empty($in['lyamii']) ? 1 : 0; $token = $was ? $was['token'] : bin2hex(random_bytes(16));
        if (!$on) { $pdo->prepare('DELETE FROM trip_shares WHERE user_id = ? AND trip_id = ?')->execute(array($uid, $t['id'])); }
        elseif ($was) { $pdo->prepare('UPDATE trip_shares SET notes = ?, lyamii = ? WHERE user_id = ? AND trip_id = ?')->execute(array($notes, $ly, $uid, $t['id'])); }
        else { $pdo->prepare('INSERT INTO trip_shares (token, user_id, trip_id, notes, lyamii, created_at) VALUES (?, ?, ?, ?, ?, ?)')->execute(array($token, $uid, $t['id'], $notes, $ly, date('c'))); }
        $had = $was && $was['lyamii'] ? 1 : 0;
        if ($had !== $ly && rate_limit('tell-share:' . $uid, 20, 86400)) {
            tell_team('[Lyamii] ' . clean_line($user['name'], 60) . ($ly ? ' says you may show their tour' : ' no longer wants their tour shown'), $ly
                ? array('This guest ticked: "Lyamii may show this tour, its photos and my first name on its website and social media."', '', 'Guest: ' . $user['name'], 'Email: ' . $user['email'], 'Tour: ' . $t['title'], 'See it: ' . base_url() . '/journey?t=' . $token, 'Said yes on: ' . date('j F Y, H:i T'), '', 'They can take this back at any time. You will get an email if they do.')
                : array('This guest took back their permission. Please remove their tour, photos and name from the website and social media.', '', 'Guest: ' . $user['name'], 'Email: ' . $user['email'], 'Tour: ' . $t['title']));
        }
        json_out(array('ok' => true, 'share' => $on ? array('token' => $token, 'notes' => (bool)$notes, 'lyamii' => (bool)$ly) : null));
    }
} catch (Exception $e) {
    error_log('Lyamii journey: ' . $e->getMessage());
    stop('Something went wrong on our side. Please try again soon.', 500);
}

stop('Unknown action', 400);
