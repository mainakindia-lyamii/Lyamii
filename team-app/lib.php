<?php
// Lyamii AI team — shared helpers: config, database, login, Claude calls.
declare(strict_types=1);

const TEAM_ROOT = __DIR__;
const MODEL = 'claude-sonnet-5-5';

function cfg(string $k, $d = null)
{
    static $c = null;
    if ($c === null) {
        $f = TEAM_ROOT . '/private/config.php';
        $c = is_file($f) ? (array) require $f : [];
    }
    return $c[$k] ?? $d;
}

function db(): PDO
{
    static $p = null;
    if ($p) return $p;
    $p = new PDO('sqlite:' . TEAM_ROOT . '/private/team.sqlite');
    $p->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $p->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $p->exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
    $p->exec("CREATE TABLE IF NOT EXISTS tasks(id TEXT PRIMARY KEY, title TEXT NOT NULL, owner TEXT NOT NULL, why TEXT DEFAULT '', status TEXT DEFAULT 'todo', out TEXT DEFAULT '', prio INTEGER DEFAULT 0, made_by TEXT DEFAULT 'you', ts INTEGER, done_ts INTEGER);
CREATE TABLE IF NOT EXISTS msgs(id INTEGER PRIMARY KEY AUTOINCREMENT, agent TEXT, role TEXT, text TEXT, src TEXT DEFAULT '[]', ts INTEGER);
CREATE INDEX IF NOT EXISTS msgs_agent ON msgs(agent, id);
CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, agent TEXT, text TEXT);
CREATE TABLE IF NOT EXISTS fails(ip TEXT, ts INTEGER);");
    return $p;
}

function agents(): array
{
    static $a = null;
    if ($a === null) {
        $a = [];
        foreach (json_decode((string) file_get_contents(TEAM_ROOT . '/agents.json'), true) as $x) $a[$x['id']] = $x;
    }
    return $a;
}

function now_ms(): int { return (int) round(microtime(true) * 1000); }

function out(array $data, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $msg, int $code = 400): never { out(['error' => $msg], $code); }

function event(string $agent, string $text): void
{
    db()->prepare('INSERT INTO events(ts, agent, text) VALUES(?,?,?)')->execute([now_ms(), $agent, mb_substr($text, 0, 300)]);
    db()->exec('DELETE FROM events WHERE id <= (SELECT MAX(id) - 200 FROM events)');
}

/* ---------- login ---------- */

function start_session(): void
{
    session_name('lyteam');
    session_set_cookie_params(['lifetime' => 60 * 60 * 24 * 14, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Strict']);
    session_start();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
}

function authed(): bool { return !empty($_SESSION['ok']); }

function check_password(string $pw): bool
{
    $hash = (string) cfg('password_hash', '');
    if ($hash !== '') return password_verify($pw, $hash);
    $plain = (string) cfg('password', '');
    return $plain !== '' && strlen($plain) >= 10 && hash_equals($plain, $pw);
}

function client_ip(): string { return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '0'), 0, 64); }

function too_many_fails(): bool
{
    db()->prepare('DELETE FROM fails WHERE ts < ?')->execute([time() - 900]);
    $s = db()->prepare('SELECT COUNT(*) FROM fails WHERE ip = ?');
    $s->execute([client_ip()]);
    return (int) $s->fetchColumn() >= 6;
}

/* ---------- Claude ---------- */

function brief(): string
{
    $s = db()->query("SELECT v FROM kv WHERE k = 'brief'")->fetchColumn();
    return $s !== false ? (string) $s : (string) file_get_contents(TEAM_ROOT . '/brief-default.txt');
}

function persona(array $a): string
{
    $team = implode(', ', array_map(fn($x) => "{$x['n']} ({$x['r']})", array_values(agents())));
    return "You are {$a['n']}, the {$a['r']} on Lyamii's AI team. You work alongside the founder to grow the company.
Your style: {$a['v']}. Your strengths: " . implode(', ', $a['tags']) . ". {$a['bio']}
Teammates: $team. Suggest a teammate by name when their skill fits better.

Company brief from the founder:
" . brief() . "

How to work: reply as {$a['n']} in first person, speaking to the founder. Be concrete and ready to use (drafts, lists, numbers, steps), not generic advice. Keep chat replies under about 300 words unless asked for a full draft. Never invent Lyamii facts, results, reviews or prices beyond the brief; state assumptions plainly. Use plain text with simple \"- \" bullets and **bold** for key phrases; no tables, no headings with #. End with one clear next step.
When you and the founder agree on concrete work, add it to the board with the add_task tool (give it to the right teammate).";
}

function open_tasks_note(): string
{
    $rows = db()->query("SELECT title, owner, status FROM tasks WHERE status != 'done' ORDER BY ts DESC LIMIT 25")->fetchAll();
    if (!$rows) return 'Open tasks on the team board: none.';
    $ag = agents();
    return "Open tasks on the team board:\n" . implode("\n", array_map(fn($t) => "- [{$t['status']}] {$t['title']} (owner: " . ($ag[$t['owner']]['n'] ?? $t['owner']) . ')', $rows));
}

function claude_client(): \Anthropic\Client
{
    static $c = null;
    if ($c) return $c;
    require_once TEAM_ROOT . '/vendor/autoload.php';
    $key = (string) cfg('anthropic_api_key', '');
    if ($key === '') fail('The AI key is not set yet. Add anthropic_api_key to private/config.php on the server.', 503);
    return $c = new \Anthropic\Client(apiKey: $key, baseUrl: cfg('anthropic_base_url') ?: null, requestOptions: ['timeout' => 170.0, 'maxRetries' => 1]);
}

/**
 * One Claude turn with an optional tool loop.
 * $exec(name, input) runs a custom tool and returns a string.
 * Returns ['text' => string, 'src' => [[url,title]...]].
 */
function ask_claude(string $system, string $extra, array $messages, array $tools = [], ?callable $exec = null, string $effort = 'low', int $max = 8000, ?array $format = null): array
{
    $c = claude_client();
    $sys = [['type' => 'text', 'text' => $system, 'cacheControl' => ['type' => 'ephemeral']]];
    if ($extra !== '') $sys[] = ['type' => 'text', 'text' => $extra];
    $oc = ['effort' => $effort];
    if ($format) $oc['format'] = $format;
    $src = [];
    for ($turn = 0; $turn < 6; $turn++) {
        $args = [
            'model' => MODEL,
            'maxTokens' => $max,
            'system' => $sys,
            'messages' => $messages,
            'outputConfig' => $oc,
            'fallbacks' => 'default',
            'betas' => ['server-side-fallback-2026-07-01'],
        ];
        if ($tools) $args['tools'] = $tools;
        try {
            $r = $c->beta->messages->create(...$args);
        } catch (\Anthropic\Core\Exceptions\RateLimitException $e) {
            fail('The team is getting too many requests right now. Try again in a minute.', 429);
        } catch (\Anthropic\Core\Exceptions\AuthenticationException $e) {
            fail('The AI key was refused. Check anthropic_api_key in private/config.php.', 503);
        } catch (\Anthropic\Core\Exceptions\APIStatusException $e) {
            fail('Claude could not answer (' . $e->getType() . '). Try again shortly.', 502);
        } catch (\Anthropic\Core\Exceptions\APIConnectionException $e) {
            fail('Could not reach Claude. Try again shortly.', 502);
        }
        $text = '';
        $uses = [];
        foreach ($r->content as $b) {
            if ($b->type === 'text') $text .= $b->text;
            elseif ($b->type === 'tool_use') $uses[] = $b;
            elseif ($b->type === 'web_search_tool_result' && is_array($b->content)) {
                foreach ($b->content as $w) if (isset($w->url) && str_starts_with((string) $w->url, 'http')) $src[$w->url] = ['url' => $w->url, 'title' => (string) ($w->title ?? $w->url)];
            }
        }
        if ($r->stopReason === 'refusal') return ['text' => 'I can\'t help with that one. Try asking it a different way.', 'src' => []];
        if ($r->stopReason === 'pause_turn') {
            $messages[] = ['role' => 'assistant', 'content' => $r->content];
            continue;
        }
        if ($r->stopReason === 'tool_use' && $uses && $exec) {
            $messages[] = ['role' => 'assistant', 'content' => $r->content];
            $res = [];
            foreach ($uses as $u) {
                try {
                    $res[] = ['type' => 'tool_result', 'toolUseID' => $u->id, 'content' => (string) $exec($u->name, (array) $u->input)];
                } catch (\Throwable $e) {
                    $res[] = ['type' => 'tool_result', 'toolUseID' => $u->id, 'content' => 'Error: ' . $e->getMessage(), 'isError' => true];
                }
            }
            $messages[] = ['role' => 'user', 'content' => $res];
            continue;
        }
        return ['text' => trim($text) !== '' ? trim($text) : '(no answer)', 'src' => array_slice(array_values($src), 0, 6)];
    }
    return ['text' => trim($text ?? '') ?: 'I ran out of steps on that one. Ask me to continue.', 'src' => array_values($src)];
}

/* ---------- tasks ---------- */

function task_row(array $t): array
{
    return ['id' => $t['id'], 'title' => $t['title'], 'o' => $t['owner'], 'why' => $t['why'], 's' => $t['status'], 'out' => $t['out'], 'prio' => (int) $t['prio'], 'by' => $t['made_by'], 'ts' => (int) $t['ts'], 'done' => $t['done_ts'] ? (int) $t['done_ts'] : null];
}

function all_tasks(): array { return array_map('task_row', db()->query('SELECT * FROM tasks ORDER BY ts DESC LIMIT 500')->fetchAll()); }

function add_task(string $title, string $owner, string $why, string $by, int $prio = 0): array
{
    $ag = agents();
    if (!isset($ag[$owner])) $owner = 'aarav';
    $title = trim(mb_substr($title, 0, 160));
    if ($title === '') throw new RuntimeException('Task title is empty');
    $id = bin2hex(random_bytes(6));
    db()->prepare('INSERT INTO tasks(id, title, owner, why, status, prio, made_by, ts) VALUES(?,?,?,?,?,?,?,?)')
        ->execute([$id, $title, $owner, mb_substr(trim($why), 0, 240), 'todo', $prio ? 1 : 0, $by, now_ms()]);
    event($by === 'you' ? 'you' : $by, ($by === 'you' ? 'You' : ($ag[$by]['n'] ?? 'The huddle')) . " added “{$title}” for {$ag[$owner]['n']}");
    return ['id' => $id];
}
