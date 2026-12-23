<?php
// Receives enquiries from the website forms and emails them to you.
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(array('ok' => false, 'error' => 'POST only'), 405);
}

$in = $_POST;
if (empty($in)) {
    $decoded = json_decode((string)file_get_contents('php://input'), true);
    if (is_array($decoded)) { $in = $decoded; }
}

// Hidden spam trap: real visitors never fill this in.
if (!empty($in['website'])) { json_out(array('ok' => true)); }

if (!rate_limit('enq:' . client_ip(), 8, 3600)) {
    json_out(array('ok' => false, 'error' => 'Too many messages from this device. Please try later or message us on WhatsApp.'), 429);
}

$labels = array(
    'enquiry'    => 'Trip enquiry',
    'plan'       => 'Plan my trip',
    'notify'     => 'Notify me',
    'newsletter' => 'Newsletter signup',
    'review'     => 'Guest review (check before publishing)',
    'contact'    => 'Contact',
    'partner'    => 'Partnership enquiry (DMC)',
    'order'      => 'Shop order request'
);
$type = isset($in['type']) ? clean_line($in['type'], 30) : 'enquiry';
if (!isset($labels[$type])) { $type = 'enquiry'; }

$name    = isset($in['name']) ? clean_line($in['name'], 120) : '';
$contact = isset($in['contact']) ? clean_line($in['contact'], 160) : (isset($in['email']) ? clean_line($in['email'], 160) : '');

if ($type === 'newsletter') {
    if (!filter_var($contact, FILTER_VALIDATE_EMAIL)) {
        json_out(array('ok' => false, 'error' => 'Please enter a valid email address.'), 422);
    }
} else {
    if ($name === '' || $contact === '') {
        json_out(array('ok' => false, 'error' => 'Please add your name and an email or phone number.'), 422);
    }
}

$skip = array('type', 'website', 'csrf');
$lines = array();
foreach ($in as $k => $v) {
    if (!is_string($k) || in_array($k, $skip, true)) { continue; }
    if (!preg_match('/^[A-Za-z0-9_ -]{1,40}$/', $k)) { continue; }
    if (is_array($v)) {
        $parts = array();
        foreach ($v as $x) { if (is_scalar($x)) { $parts[] = (string)$x; } }
        $v = implode(', ', $parts);
    }
    if (!is_scalar($v)) { continue; }
    $v = clean((string)$v, 2000);
    if ($v === '') { continue; }
    $lines[] = ucfirst(str_replace('_', ' ', $k)) . ': ' . $v;
}

// Keep newsletter sign-ups even if the email cannot be sent.
$saved = false;
if ($type === 'newsletter') {
    $fh = @fopen(__DIR__ . '/../private/subscribers.csv', 'a');
    if ($fh) {
        // A leading = + - @ would run as a formula in a spreadsheet.
        $cell = preg_match('/^[=+\-@]/', $contact) ? "'" . $contact : $contact;
        $saved = fputcsv($fh, array(date('c'), $cell)) !== false;
        fclose($fh);
    }
}

// Keep a copy of every other message too: a server can accept an email that later lands in spam or is lost.
// If the email itself fails, the visitor is still sent to their own email app, as before.
// Download private/enquiries.csv from the Hostinger File Manager. The web cannot open it.
if ($type !== 'newsletter') {
    $fh = @fopen(__DIR__ . '/../private/enquiries.csv', 'a');
    if ($fh) {
        $row = array(date('c'), $labels[$type], $name, $contact, implode(' | ', $lines));
        foreach ($row as $i => $cell) {
            if (preg_match('/^[=+\-@\t\r]/', $cell)) { $row[$i] = "'" . $cell; }
        }
        if (flock($fh, LOCK_EX)) {
            fputcsv($fh, $row);
            flock($fh, LOCK_UN);
        }
        fclose($fh);
    }
}

$from = (string)cfg('mail_from', 'namaste@lyamii.in');
$to   = (string)cfg('mail_to', 'namaste@lyamii.in');

$subject = '[Lyamii] ' . $labels[$type] . ($name !== '' ? ': ' . $name : ': ' . $contact);
$body  = $labels[$type] . " received from the website\n";
$body .= str_repeat('-', 40) . "\n";
$body .= implode("\n", $lines) . "\n";
$body .= str_repeat('-', 40) . "\n";
$body .= 'Time: ' . date('Y-m-d H:i:s T') . "\n";
$body .= 'IP: ' . client_ip() . "\n";

$headers = array(
    'From: Lyamii Website <' . $from . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: Lyamii'
);
if (filter_var($contact, FILTER_VALIDATE_EMAIL)) {
    $headers[] = 'Reply-To: ' . $contact;
}

$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = @mail($to, $encodedSubject, $body, implode("\r\n", $headers), '-f' . $from);
if (!$sent) { $sent = @mail($to, $encodedSubject, $body, implode("\r\n", $headers)); }

if (!$sent && !$saved) {
    json_out(array('ok' => false, 'error' => 'We could not send your message. Please email us or use WhatsApp.'), 500);
}
json_out(array('ok' => true));
