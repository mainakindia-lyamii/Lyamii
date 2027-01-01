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

// An enquiry we cannot answer is a lost guest: ask again if the contact is neither an email nor a phone number.
if ($type === 'enquiry' || $type === 'plan') {
    $digits = strlen(preg_replace('/\D/', '', $contact));
    $okMail = filter_var($contact, FILTER_VALIDATE_EMAIL) !== false;
    if (!$okMail && (strpos($contact, '@') !== false || $digits < 7)) {
        json_out(array('ok' => false, 'error' => 'Please check your email address or phone number, so we can reply to you.'), 422);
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

// Tell the guest we have their enquiry. Fixed text only (nothing they typed except a plain name), and at most
// two a day to one address, so the form cannot be used to send messages to strangers.
// To switch it off, add 'confirm_guest' => false to private/config.php.
$confirmed = false;
if ($sent && ($type === 'enquiry' || $type === 'plan') && cfg('confirm_guest', true)
    && filter_var($contact, FILTER_VALIDATE_EMAIL) && rate_limit('confirm:' . strtolower($contact), 2, 86400)) {
    $first = preg_split('/\s+/', $name);
    $first = preg_match("/^[\\p{L}\\p{M}'\x{2019}-]{1,30}$/u", $first[0]) ? $first[0] : '';
    $text = 'Dear ' . ($first !== '' ? $first : 'traveller') . ",\n\n"
        . "Thank you for writing to Lyamii. Your enquiry has reached us, and a person in our team will read it.\n\n"
        . "What happens next\n"
        . "1. We check your dates and wishes.\n"
        . "2. Within 24 hours we send you a day-by-day plan with a price.\n"
        . "3. You change whatever you like. There is nothing to pay until you are happy and decide to book.\n\n"
        . "Want a quicker start, or forgot to mention something?\n"
        . "Reply to this email, or message us on WhatsApp: https://wa.me/917319234506\n\n"
        . "Useful while you wait\n"
        . 'When to go: ' . base_url() . "/best-time-to-visit-india\n"
        . 'India e-Visa, step by step: ' . base_url() . "/india-e-visa-guide\n\n"
        . "Warm regards,\nThe Lyamii team\n" . base_url() . "\n+91 73192 34506\n\n"
        . "You received this because someone entered this address in the enquiry form on our website. If it was not you, please ignore it.\n";
    $h = array('From: Lyamii <' . $from . '>', 'Reply-To: ' . $to, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit', 'Auto-Submitted: auto-replied', 'X-Auto-Response-Suppress: All');
    $confirmed = @mail($contact, 'We have your enquiry - Lyamii', $text, implode("\r\n", $h), '-f' . $from);
}
json_out(array('ok' => true, 'confirmed' => $confirmed));
