<?php
// Sends email from your own mailbox through Hostinger's mail server. Not meant to be opened directly.
if (!defined('LYAMII')) { http_response_code(403); exit; }

function smtp_ready() {
    return cfg_nested('smtp', 'user') !== '' && cfg_nested('smtp', 'pass') !== '';
}

// Sends one command and checks the reply code. Pass null to only read a reply.
function smtp_cmd($fp, $cmd, $expect) {
    if ($cmd !== null && @fwrite($fp, $cmd . "\r\n") === false) { throw new RuntimeException('connection lost'); }
    $last = '';
    do {
        $line = fgets($fp, 1024);
        if ($line === false) { throw new RuntimeException('no reply from mail server'); }
        $last = $line;
    } while (isset($line[3]) && $line[3] === '-');
    if ((int)substr($last, 0, 3) !== $expect) { throw new RuntimeException('mail server said: ' . trim($last)); }
}

function mime_b64($s) { return '=?UTF-8?B?' . base64_encode($s) . '?='; }

// Returns true when the mail server accepts the message. Problems go to the PHP error log.
function smtp_send($to, $subject, $text, $html, $extra = array()) {
    $user = cfg_nested('smtp', 'user');
    $host = cfg_nested('smtp', 'host') ?: 'smtp.hostinger.com';
    $port = (int)(cfg_nested('smtp', 'port') ?: 465);
    if (!smtp_ready() || !filter_var($to, FILTER_VALIDATE_EMAIL)) { return false; }

    $domain = substr(strrchr($user, '@'), 1);
    $b = 'lyamii-' . bin2hex(random_bytes(12));
    $msg = array_merge(array(
        'Date: ' . date('r'),
        'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . $domain . '>',
        'From: Lyamii <' . $user . '>',
        'To: <' . $to . '>',
        'Subject: ' . mime_b64($subject),
        'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' . $b . '"'
    ), $extra, array(''));
    foreach (array('plain' => $text, 'html' => $html) as $kind => $part) {
        $msg[] = '--' . $b;
        $msg[] = 'Content-Type: text/' . $kind . '; charset=UTF-8';
        $msg[] = 'Content-Transfer-Encoding: base64';
        $msg[] = '';
        $msg[] = rtrim(chunk_split(base64_encode($part), 76, "\r\n"));
    }
    $msg[] = '--' . $b . '--';

    $fp = null;
    try {
        $fp = @stream_socket_client('ssl://' . $host . ':' . $port, $no, $err, 10);
        if (!$fp) { throw new RuntimeException('could not connect to ' . $host . ' ' . $err); }
        stream_set_timeout($fp, 15);
        smtp_cmd($fp, null, 220);
        smtp_cmd($fp, 'EHLO ' . $domain, 250);
        smtp_cmd($fp, 'AUTH LOGIN', 334);
        smtp_cmd($fp, base64_encode($user), 334);
        smtp_cmd($fp, base64_encode(cfg_nested('smtp', 'pass')), 235);
        smtp_cmd($fp, 'MAIL FROM:<' . $user . '>', 250);
        smtp_cmd($fp, 'RCPT TO:<' . $to . '>', 250);
        smtp_cmd($fp, 'DATA', 354);
        smtp_cmd($fp, implode("\r\n", $msg) . "\r\n.", 250);
        @fwrite($fp, "QUIT\r\n");
        fclose($fp);
        return true;
    } catch (RuntimeException $e) {
        if ($fp) { fclose($fp); }
        error_log('Lyamii auto-reply failed: ' . $e->getMessage());
        return false;
    }
}

// Thank-you email to the person who enquired. Edit the wording here.
// It never repeats what was typed in the form (apart from a plain first name), so nobody
// can use the form to send their own text or links to a stranger from your address.
function send_auto_reply($type, $name, $email) {
    if (!smtp_ready() || !filter_var($email, FILTER_VALIDATE_EMAIL)) { return false; }
    // Never answer our own mailboxes.
    $own = strrchr(cfg_nested('smtp', 'user'), '@');
    if (strcasecmp(strrchr($email, '@'), $own) === 0) { return false; }
    // One reply per address a day, and a daily ceiling to protect the mailbox.
    if (!rate_limit('reply:' . strtolower($email), 1, 86400)) { return false; }
    if (!rate_limit('reply-all', (int)(cfg_nested('smtp', 'daily_max') ?: 80), 86400)) { return false; }

    $first = '';
    if (preg_match('/^[\p{L}\p{M}\'’-]{1,30}(?=\s|$)/u', $name, $m)) { $first = $m[0]; }
    $hello = $first !== '' ? 'Namaste ' . $first . ',' : 'Namaste,';

    if ($type === 'notify') {
        $subject = 'You’re on our list | Lyamii';
        $paras = array(
            'Thank you for your interest in Lyamii. We have your details and will let you know as soon as there is news.',
            'If you have a question in the meantime, just reply to this email or message us on WhatsApp.'
        );
    } else {
        $subject = 'We’ve received your enquiry | Lyamii';
        $paras = array(
            'Thank you for writing to Lyamii. Your enquiry has reached us, and one of us will read it personally.',
            'We reply within 24 hours, usually the same day (India time, GMT+5:30).',
            'If you’d like to add anything, such as dates, places or who is travelling with you, just reply to this email or message us on WhatsApp.'
        );
    }
    $wa = 'https://wa.me/917319234506';
    $note = 'You’re receiving this because this email address was entered in a form on lyamii.in. If that wasn’t you, please ignore it.';

    $text = $hello . "\n\n" . implode("\n\n", $paras) . "\n\nWhatsApp: " . $wa
          . "\n\nWarmly,\nTeam Lyamii\n" . base_url() . "\n\n" . $note . "\n";

    $p = '';
    foreach (array_merge(array($hello), $paras) as $x) {
        $p .= '<p style="margin:0 0 16px">' . htmlspecialchars($x, ENT_QUOTES, 'UTF-8') . '</p>';
    }
    $html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>'
          . '<body style="margin:0;padding:24px 12px;background:#f6f7f5;font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#14181a">'
          . '<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e3e6e2">'
          . '<tr><td style="padding:28px 28px 0"><a href="' . base_url() . '" style="font-size:26px;font-weight:bold;color:#3d8120;text-decoration:none">Lyamii</a></td></tr>'
          . '<tr><td style="padding:20px 28px 28px">' . $p
          . '<p style="margin:24px 0"><a href="' . $wa . '" style="display:inline-block;background:#3d8120;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:6px">Message us on WhatsApp</a></p>'
          . '<p style="margin:0">Warmly,<br>Team Lyamii</p></td></tr>'
          . '<tr><td style="padding:16px 28px;border-top:1px solid #e3e6e2;font-size:13px;color:#5d6670">' . $note . '</td></tr>'
          . '</table></body></html>';

    return smtp_send($email, $subject, $text, $html, array('Auto-Submitted: auto-replied', 'X-Auto-Response-Suppress: All'));
}
