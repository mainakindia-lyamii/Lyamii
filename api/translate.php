<?php
// Website translation. Receives English text from the browser, translates it with DeepL or
// Google Cloud Translation, and keeps every result in a shared cache so each sentence is
// translated (and paid for) only once per language.
define('LYAMII', 1);
require __DIR__ . '/_bootstrap.php';

// The 100 languages offered on the website (keep in step with LIST in js/translate.js).
$LANGS = explode(' ', 'zh zh-TW hi es fr ar bn pt ru ur id de ja pa mr te tr ta vi ko it th gu fa pl uk kn ml or my nl ro el hu cs sv he sw ne si km ms fil af am az be bg bs ca ceb cy da eo et eu fi fy ga gd gl ha hr ht hy ig is jv ka kk ku ky lb lo lt lv mg mi mk mn mt ny ps sd sk sl sn so sq sr st su tg tk uz xh yi yo zu');
// Languages DeepL can do. Everything else goes to Google Cloud Translation (which covers all 100).
$DEEPL = array('zh' => 'ZH-HANS', 'zh-TW' => 'ZH-HANT', 'es' => 'ES', 'fr' => 'FR', 'pt' => 'PT-BR', 'ar' => 'AR', 'ru' => 'RU', 'id' => 'ID', 'de' => 'DE', 'ja' => 'JA',
    'tr' => 'TR', 'ko' => 'KO', 'it' => 'IT', 'pl' => 'PL', 'uk' => 'UK', 'nl' => 'NL', 'ro' => 'RO', 'el' => 'EL', 'hu' => 'HU', 'cs' => 'CS', 'sv' => 'SV',
    'bg' => 'BG', 'da' => 'DA', 'et' => 'ET', 'fi' => 'FI', 'lt' => 'LT', 'lv' => 'LV', 'sk' => 'SK', 'sl' => 'SL');
$tc = cfg('translate', array());
if (!is_array($tc)) { $tc = array(); }
$provider  = isset($tc['provider']) ? strtolower((string)$tc['provider']) : '';
$deeplKey  = isset($tc['deepl_key']) ? trim((string)$tc['deepl_key']) : '';
$googleKey = isset($tc['google_key']) ? trim((string)$tc['google_key']) : '';
// Google alone covers all 100 languages. With DeepL, add google_key too so the languages DeepL lacks still work.
$configured = ($provider === 'deepl' && $deeplKey !== '') || $googleKey !== '';
if ($provider !== 'deepl' || $deeplKey === '') { $provider = 'google'; }

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    json_out(array('ok' => true, 'configured' => $configured, 'languages' => $LANGS));
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { json_out(array('ok' => false, 'error' => 'POST only'), 405); }
if (!$configured) { json_out(array('ok' => false, 'error' => 'not_configured'), 503); }

// Only accept requests that come from this website.
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
if ($origin !== '') {
    $oh = (string)parse_url($origin, PHP_URL_HOST);
    $sh = (string)parse_url(base_url(), PHP_URL_HOST);
    if (!($oh === $sh || $oh === 'www.' . $sh || 'www.' . $oh === $sh)) {
        json_out(array('ok' => false, 'error' => 'Not allowed'), 403);
    }
}

$in = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($in) || empty($in['target']) || !in_array($in['target'], $LANGS, true) || empty($in['items']) || !is_array($in['items'])) {
    json_out(array('ok' => false, 'error' => 'Bad request'), 400);
}
$lang = $in['target'];
if (!rate_limit('tr:' . client_ip(), 150, 3600)) {
    json_out(array('ok' => false, 'error' => 'rate_limited'), 429);
}

// Read the items (keep the same order in the answer).
$items = array_slice($in['items'], 0, 60);
$rows = array();
$total = 0;
foreach ($items as $i => $it) {
    $t = (is_array($it) && isset($it['t']) && is_string($it['t'])) ? clean($it['t'], 2500) : '';
    $h = (is_array($it) && !empty($it['h'])) ? 1 : 0;
    $total += strlen($t);
    $rows[$i] = array('t' => $t, 'h' => $h, 'k' => sha1($lang . '|' . $h . '|' . $t), 'dst' => null);
}
if ($total > 40000) { json_out(array('ok' => false, 'error' => 'Too much text'), 413); }

try {
    $pdo = db();
    $pdo->exec('CREATE TABLE IF NOT EXISTS translations (k TEXT PRIMARY KEY, lang TEXT, dst TEXT, created TEXT)');
    $sel = $pdo->prepare('SELECT dst FROM translations WHERE k = ?');
    foreach ($rows as $i => $r) {
        if ($r['t'] === '') { $rows[$i]['dst'] = ''; continue; }
        $sel->execute(array($r['k']));
        $x = $sel->fetch(PDO::FETCH_ASSOC);
        if ($x) { $rows[$i]['dst'] = $x['dst']; }
    }
} catch (Exception $e) {
    $pdo = null;
}

// What still needs the translation service?
$need = array('0' => array(), '1' => array());
$chars = 0;
foreach ($rows as $i => $r) {
    if ($r['dst'] === null) { $need[(string)$r['h']][] = $i; $chars += strlen($r['t']); }
}

if ($chars > 0) {
    // Daily safety limit so costs can never run away.
    $usageFile = __DIR__ . '/../private/translate-usage.json';
    $today = date('Y-m-d');
    $use = array('d' => $today, 'c' => 0);
    if (is_file($usageFile)) {
        $old = json_decode((string)@file_get_contents($usageFile), true);
        if (is_array($old) && isset($old['d']) && $old['d'] === $today) { $use = $old; }
    }
    $limit = isset($tc['daily_chars']) ? (int)$tc['daily_chars'] : 500000;
    if ($use['c'] + $chars > $limit) { json_out(array('ok' => false, 'error' => 'budget'), 429); }

    foreach (array('0', '1') as $mode) {
        $idx = $need[$mode];
        for ($off = 0; $off < count($idx); $off += 40) {
            $chunk = array_slice($idx, $off, 40);
            $texts = array();
            foreach ($chunk as $i) { $texts[] = $rows[$i]['t']; }
            $useDeepl = ($provider === 'deepl' && isset($DEEPL[$lang]));
            if (!$useDeepl && $googleKey === '') { json_out(array('ok' => false, 'error' => 'language_unavailable'), 503); }
            $out = $useDeepl
                ? tr_deepl($texts, $lang, $mode === '1', $deeplKey, $DEEPL[$lang], isset($tc['pt_variant']) ? (string)$tc['pt_variant'] : 'PT-BR')
                : tr_google($texts, $lang, $mode === '1', $googleKey);
            if (!is_array($out) || count($out) !== count($texts)) {
                json_out(array('ok' => false, 'error' => 'provider_failed'), 502);
            }
            foreach ($chunk as $n => $i) {
                $rows[$i]['dst'] = (string)$out[$n];
                if ($pdo) {
                    try {
                        $pdo->prepare('INSERT OR REPLACE INTO translations (k, lang, dst, created) VALUES (?, ?, ?, ?)')
                            ->execute(array($rows[$i]['k'], $lang, $rows[$i]['dst'], date('c')));
                    } catch (Exception $e) { /* cache is optional */ }
                }
            }
        }
    }
    $use['c'] += $chars;
    @file_put_contents($usageFile, json_encode($use), LOCK_EX);
}

$result = array();
foreach ($rows as $r) { $result[] = ($r['dst'] === null) ? '' : $r['dst']; }
json_out(array('ok' => true, 't' => $result));

function tr_post($url, $payload, $headers) {
    $body = json_encode($payload);
    $hdr = array_merge(array('Content-Type: application/json'), $headers);
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, array(CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 25, CURLOPT_HTTPHEADER => $hdr));
        $res = curl_exec($ch);
        curl_close($ch);
    } else {
        $ctx = stream_context_create(array('http' => array('method' => 'POST', 'header' => implode("\r\n", $hdr), 'content' => $body, 'timeout' => 25, 'ignore_errors' => true)));
        $res = @file_get_contents($url, false, $ctx);
    }
    return ($res === false || $res === null) ? null : json_decode($res, true);
}

function tr_deepl($texts, $lang, $html, $key, $target, $pt) {
    $free = (substr($key, -3) === ':fx');
    $url = $free ? 'https://api-free.deepl.com/v2/translate' : 'https://api.deepl.com/v2/translate';
    $payload = array('text' => array_values($texts), 'target_lang' => ($lang === 'pt' && $pt === 'PT-PT') ? 'PT-PT' : $target, 'source_lang' => 'EN');
    if ($html) { $payload['tag_handling'] = 'html'; }
    $res = tr_post($url, $payload, array('Authorization: DeepL-Auth-Key ' . $key));
    if (!is_array($res) || empty($res['translations'])) { return null; }
    $out = array();
    foreach ($res['translations'] as $t) { $out[] = isset($t['text']) ? $t['text'] : ''; }
    return $out;
}

function tr_google($texts, $lang, $html, $key) {
    $special = array('zh' => 'zh-CN', 'zh-TW' => 'zh-TW');
    $target = isset($special[$lang]) ? $special[$lang] : $lang;
    $url = 'https://translation.googleapis.com/language/translate/v2?key=' . urlencode($key);
    $res = tr_post($url, array('q' => array_values($texts), 'source' => 'en', 'target' => $target, 'format' => $html ? 'html' : 'text'), array());
    if (!is_array($res) || empty($res['data']['translations'])) { return null; }
    $out = array();
    foreach ($res['data']['translations'] as $t) { $out[] = isset($t['translatedText']) ? $t['translatedText'] : ''; }
    return $out;
}
