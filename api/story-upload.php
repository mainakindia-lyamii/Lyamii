<?php
// Receives a reader's story (one PDF) from the Blogs page.
// The PDF is saved in private/stories/ (not reachable from the web) and emailed to you as an attachment.
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(array('ok' => false, 'error' => 'POST only'), 405);
}

// Hidden spam trap: real visitors never fill this in.
if (!empty($_POST['website'])) { json_out(array('ok' => true)); }

if (!rate_limit('story:' . client_ip(), 3, 3600)) {
    json_out(array('ok' => false, 'error' => 'Too many uploads from this device. Please try again later or email us.'), 429);
}

$name    = isset($_POST['name']) ? clean_line($_POST['name'], 120) : '';
$email   = isset($_POST['email']) ? clean_line($_POST['email'], 160) : '';
$title   = isset($_POST['title']) ? clean_line($_POST['title'], 160) : '';
$country = isset($_POST['country']) ? clean_line($_POST['country'], 80) : '';
$consent = isset($_POST['consent']) && $_POST['consent'] === 'yes';

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_out(array('ok' => false, 'error' => 'Please add your name and a valid email address.'), 422);
}
if (!$consent) {
    json_out(array('ok' => false, 'error' => 'Please confirm the story is your own writing.'), 422);
}

$max = 10 * 1024 * 1024;
if (empty($_FILES['story']) || !is_array($_FILES['story']) || $_FILES['story']['error'] !== UPLOAD_ERR_OK) {
    $code = isset($_FILES['story']['error']) ? $_FILES['story']['error'] : -1;
    $msg = ($code === UPLOAD_ERR_INI_SIZE || $code === UPLOAD_ERR_FORM_SIZE)
        ? 'That file is too large. Please keep it under 10 MB.'
        : 'Please attach your story as a PDF.';
    json_out(array('ok' => false, 'error' => $msg), 422);
}
$tmp  = $_FILES['story']['tmp_name'];
$size = (int)$_FILES['story']['size'];
if (!is_uploaded_file($tmp) || $size <= 0 || $size > $max) {
    json_out(array('ok' => false, 'error' => 'Please upload a PDF under 10 MB.'), 422);
}

// Check it really is a PDF: the file must start with %PDF- (and match the PDF type if finfo is available).
$fh = fopen($tmp, 'rb');
$head = $fh ? fread($fh, 5) : '';
if ($fh) { fclose($fh); }
$isPdf = ($head === '%PDF-');
if ($isPdf && function_exists('finfo_open')) {
    $fi = finfo_open(FILEINFO_MIME_TYPE);
    $mime = $fi ? finfo_file($fi, $tmp) : '';
    if ($fi) { finfo_close($fi); }
    if ($mime !== '' && $mime !== 'application/pdf') { $isPdf = false; }
}
if (!$isPdf) {
    json_out(array('ok' => false, 'error' => 'That file does not look like a PDF. Please export your story as a PDF and try again.'), 422);
}

// Save with a random name, never the visitor's file name.
$dir = __DIR__ . '/../private/stories';
if (!is_dir($dir)) { @mkdir($dir, 0750, true); }
$slug = preg_replace('/[^a-z0-9]+/', '-', strtolower($name));
$slug = trim(substr($slug, 0, 30), '-');
$file = date('Ymd-His') . '-' . ($slug !== '' ? $slug . '-' : '') . bin2hex(random_bytes(4)) . '.pdf';
$saved = @move_uploaded_file($tmp, $dir . '/' . $file);
if ($saved) {
    $log = @fopen($dir . '/submissions.csv', 'a');
    if ($log) {
        $row = array(date('c'), $name, $email, $title, $country, $file, client_ip());
        foreach ($row as $i => $v) { if (preg_match('/^[=+\-@]/', $v)) { $row[$i] = "'" . $v; } }
        fputcsv($log, $row);
        fclose($log);
    }
}

// Email the story to the team with the PDF attached.
$from = (string)cfg('mail_from', 'namaste@lyamii.in');
$to   = (string)cfg('mail_to', 'namaste@lyamii.in');
$subject = '[Lyamii] Story submission: ' . ($title !== '' ? $title : $name);
$text  = "A reader sent a story for the Lyamii Journal\n" . str_repeat('-', 40) . "\n";
$text .= "Name: $name\nEmail: $email\nCountry: $country\nTitle: $title\nFile: $file (" . round($size / 1048576, 1) . " MB)\n";
$text .= "Consent: the sender confirmed it is their own writing and Lyamii may edit and publish it with credit.\n";
$text .= str_repeat('-', 40) . "\nTime: " . date('Y-m-d H:i:s T') . "\nIP: " . client_ip() . "\n";
$text .= $saved ? "A copy is saved in private/stories/ on the server.\n" : "Warning: the file could not be saved on the server; use this email's attachment.\n";

$data = $saved ? @file_get_contents($dir . '/' . $file) : @file_get_contents($tmp);
$boundary = 'lyamii_' . bin2hex(random_bytes(8));
$headers = array(
    'From: Lyamii Website <' . $from . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="' . $boundary . '"',
    'X-Mailer: Lyamii'
);
$body  = "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n" . $text . "\r\n";
if ($data !== false && $data !== '') {
    $body .= "--$boundary\r\nContent-Type: application/pdf; name=\"$file\"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$file\"\r\n\r\n";
    $body .= chunk_split(base64_encode($data)) . "\r\n";
}
$body .= "--$boundary--\r\n";
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = @mail($to, $encodedSubject, $body, implode("\r\n", $headers), '-f' . $from);
if (!$sent) { $sent = @mail($to, $encodedSubject, $body, implode("\r\n", $headers)); }

if (!$sent && !$saved) {
    json_out(array('ok' => false, 'error' => 'We could not receive your story. Please email it to namaste@lyamii.in.'), 500);
}
json_out(array('ok' => true));
