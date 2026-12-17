<?php
// Lyamii AI team — JSON API. Every action except me/login needs a signed-in session and the CSRF token.
declare(strict_types=1);
require __DIR__ . '/lib.php';

@set_time_limit(200);
header('X-Content-Type-Options: nosniff');
start_session();

$a = (string) ($_GET['a'] ?? '');
$in = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($in)) fail('Bad request');
    if ($a !== 'login' && !hash_equals($_SESSION['csrf'], (string) ($_SERVER['HTTP_X_CSRF'] ?? ''))) fail('Your session expired. Reload the page.', 403);
} elseif (!in_array($a, ['me', 'state'], true)) {
    fail('Use POST', 405);
}

if ($a === 'me') out(['auth' => authed(), 'csrf' => $_SESSION['csrf'], 'ready' => cfg('anthropic_api_key', '') !== '', 'setup' => cfg('password_hash', '') === '' && cfg('password', '') === '']);

if ($a === 'login') {
    if (too_many_fails()) fail('Too many tries. Wait 15 minutes and try again.', 429);
    if (!check_password((string) ($in['password'] ?? ''))) {
        db()->prepare('INSERT INTO fails(ip, ts) VALUES(?, ?)')->execute([client_ip(), time()]);
        usleep(400000);
        fail('That password is not right.', 401);
    }
    session_regenerate_id(true);
    $_SESSION['ok'] = 1;
    $_SESSION['csrf'] = bin2hex(random_bytes(16));
    out(['ok' => true, 'csrf' => $_SESSION['csrf']]);
}

if (!authed()) fail('Please sign in.', 401);

if ($a === 'logout') {
    $_SESSION = [];
    session_destroy();
    out(['ok' => true]);
}

$ag = agents();

function threads(): array
{
    $t = [];
    foreach (array_keys(agents()) as $id) {
        $s = db()->prepare('SELECT role, text, src, ts FROM (SELECT * FROM msgs WHERE agent = ? ORDER BY id DESC LIMIT 60) ORDER BY ts, rowid');
        $s->execute([$id]);
        $t[$id] = array_map(fn($m) => ['r' => $m['role'], 't' => $m['text'], 'src' => json_decode($m['src'] ?: '[]', true), 'ts' => (int) $m['ts']], $s->fetchAll());
    }
    return $t;
}
function events_list(): array { return array_reverse(db()->query('SELECT ts, agent, text FROM events ORDER BY id DESC LIMIT 40')->fetchAll()); }

if ($a === 'state') {
    $b = db()->query("SELECT v FROM kv WHERE k = 'brief'")->fetchColumn();
    out(['tasks' => all_tasks(), 'threads' => threads(), 'brief' => brief(), 'briefSaved' => $b !== false, 'events' => events_list(), 'ready' => cfg('anthropic_api_key', '') !== '']);
}

if ($a === 'brief') {
    $t = trim(mb_substr((string) ($in['text'] ?? ''), 0, 8000));
    db()->prepare("INSERT INTO kv(k, v) VALUES('brief', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v")->execute([$t]);
    event('you', 'You updated the company brief');
    out(['ok' => true]);
}

if ($a === 'task_add') {
    $r = add_task((string) ($in['title'] ?? ''), (string) ($in['o'] ?? ''), (string) ($in['why'] ?? ''), in_array($in['by'] ?? '', ['you', 'huddle'], true) ? $in['by'] : 'you', (int) ($in['prio'] ?? 0));
    out(['tasks' => all_tasks(), 'events' => events_list(), 'id' => $r['id']]);
}

if ($a === 'task_set') {
    $id = (string) ($in['id'] ?? '');
    $s = db()->prepare('SELECT * FROM tasks WHERE id = ?');
    $s->execute([$id]);
    $t = $s->fetch();
    if (!$t) fail('That task is gone.', 404);
    $title = isset($in['title']) ? trim(mb_substr((string) $in['title'], 0, 160)) : $t['title'];
    $status = in_array($in['s'] ?? '', ['todo', 'work', 'done'], true) ? $in['s'] : $t['status'];
    $owner = isset($ag[$in['o'] ?? '']) ? $in['o'] : $t['owner'];
    $prio = isset($in['prio']) ? ((int) $in['prio'] ? 1 : 0) : (int) $t['prio'];
    $done = $status === 'done' ? ($t['done_ts'] ?: now_ms()) : null;
    db()->prepare('UPDATE tasks SET title = ?, status = ?, owner = ?, prio = ?, done_ts = ? WHERE id = ?')->execute([$title ?: $t['title'], $status, $owner, $prio, $done, $id]);
    if ($status !== $t['status']) event('you', 'You moved “' . $t['title'] . '” to ' . ['todo' => 'To do', 'work' => 'Working', 'done' => 'Done'][$status]);
    out(['tasks' => all_tasks(), 'events' => events_list()]);
}

if ($a === 'task_del') {
    db()->prepare('DELETE FROM tasks WHERE id = ?')->execute([(string) ($in['id'] ?? '')]);
    out(['tasks' => all_tasks()]);
}

if ($a === 'task_restore') {
    $t = $in['task'] ?? null;
    if (!is_array($t) || !isset($ag[$t['o'] ?? ''])) fail('Nothing to restore');
    db()->prepare('INSERT OR REPLACE INTO tasks(id, title, owner, why, status, out, prio, made_by, ts, done_ts) VALUES(?,?,?,?,?,?,?,?,?,?)')
        ->execute([preg_replace('/[^a-f0-9]/', '', (string) $t['id']) ?: bin2hex(random_bytes(6)), mb_substr((string) $t['title'], 0, 160), $t['o'], mb_substr((string) ($t['why'] ?? ''), 0, 240), in_array($t['s'] ?? '', ['todo', 'work', 'done'], true) ? $t['s'] : 'todo', mb_substr((string) ($t['out'] ?? ''), 0, 60000), (int) ($t['prio'] ?? 0), mb_substr((string) ($t['by'] ?? 'you'), 0, 20), (int) ($t['ts'] ?? now_ms()), $t['done'] ?? null]);
    out(['tasks' => all_tasks()]);
}

if ($a === 'clear') {
    $id = (string) ($in['agent'] ?? '');
    if (!isset($ag[$id])) fail('Unknown teammate');
    db()->prepare('DELETE FROM msgs WHERE agent = ?')->execute([$id]);
    out(['ok' => true]);
}

$tools = [
    ['name' => 'add_task', 'description' => 'Add a task to the Lyamii team board. Use it when you and the founder agree on concrete work to track.', 'strict' => true,
     'inputSchema' => ['type' => 'object', 'additionalProperties' => false, 'required' => ['title', 'owner', 'why'], 'properties' => [
        'title' => ['type' => 'string', 'description' => 'Short task title starting with a verb'],
        'owner' => ['type' => 'string', 'enum' => array_keys($ag), 'description' => 'Teammate id who owns it'],
        'why' => ['type' => 'string', 'description' => 'One line on why it matters']]]],
    ['name' => 'list_tasks', 'description' => 'List the tasks currently on the team board.', 'inputSchema' => ['type' => 'object', 'properties' => new stdClass()]],
];

if ($a === 'chat') {
    $id = (string) ($in['agent'] ?? '');
    $text = trim(mb_substr((string) ($in['text'] ?? ''), 0, 6000));
    if (!isset($ag[$id]) || $text === '') fail('Write a message first.');
    $me = $ag[$id];
    db()->prepare('INSERT INTO msgs(agent, role, text, ts) VALUES(?,?,?,?)')->execute([$id, 'u', $text, now_ms()]);
    $s = db()->prepare('SELECT role, text FROM (SELECT * FROM msgs WHERE agent = ? ORDER BY id DESC LIMIT 16) ORDER BY id');
    $s->execute([$id]);
    $hist = [];
    foreach ($s->fetchAll() as $m) {
        $role = $m['role'] === 'u' ? 'user' : 'assistant';
        if ($hist && end($hist)['role'] === $role) { $hist[count($hist) - 1]['content'] .= "\n\n" . $m['text']; continue; }
        $hist[] = ['role' => $role, 'content' => $m['text']];
    }
    while ($hist && $hist[0]['role'] !== 'user') array_shift($hist);
    $t = $tools;
    if (!empty($in['web'])) $t[] = ['type' => 'web_search_20260318', 'name' => 'web_search', 'maxUses' => 4];
    $added = 0;
    $r = ask_claude(persona($me), open_tasks_note(), $hist, $t, function ($name, $input) use ($id, &$added) {
        if ($name === 'add_task') {
            if ($added >= 5) return 'Board limit for this reply reached.';
            add_task((string) ($input['title'] ?? ''), (string) ($input['owner'] ?? $id), (string) ($input['why'] ?? ''), $id);
            $added++;
            return 'Added to the board.';
        }
        if ($name === 'list_tasks') return json_encode(array_map(fn($x) => ['title' => $x['title'], 'owner' => $x['o'], 'status' => $x['s']], array_slice(all_tasks(), 0, 40)));
        return 'Unknown tool';
    }, 'low', 8000);
    db()->prepare('INSERT INTO msgs(agent, role, text, src, ts) VALUES(?,?,?,?,?)')->execute([$id, 'a', $r['text'], json_encode($r['src']), now_ms()]);
    db()->prepare('DELETE FROM msgs WHERE agent = ? AND id <= (SELECT MAX(id) - 200 FROM msgs WHERE agent = ?)')->execute([$id, $id]);
    out(['msg' => ['r' => 'a', 't' => $r['text'], 'src' => $r['src'], 'ts' => now_ms()], 'tasks' => all_tasks(), 'events' => events_list()]);
}

if ($a === 'run') {
    $s = db()->prepare('SELECT * FROM tasks WHERE id = ?');
    $s->execute([(string) ($in['id'] ?? '')]);
    $t = $s->fetch();
    if (!$t) fail('That task is gone.', 404);
    $me = $ag[$t['owner']] ?? $ag['aarav'];
    db()->prepare("UPDATE tasks SET status = 'work' WHERE id = ?")->execute([$t['id']]);
    $ask = "Complete this task now: \"{$t['title']}\"" . ($t['why'] ? " (why: {$t['why']})" : '') . '.'
        . ($t['out'] ? "\n\nYour previous attempt is below. Improve on it.\n\n{$t['out']}" : '')
        . "\n\nDeliver the finished work itself, ready to use, in up to about 600 words. No preamble.";
    $r = ask_claude(persona($me), open_tasks_note(), [['role' => 'user', 'content' => $ask]], [], null, 'medium', 16000);
    db()->prepare("UPDATE tasks SET status = 'done', out = ?, done_ts = ? WHERE id = ?")->execute([$r['text'], now_ms(), $t['id']]);
    event($me['id'], "{$me['n']} finished “{$t['title']}”");
    out(['tasks' => all_tasks(), 'events' => events_list()]);
}

if ($a === 'huddle') {
    $list = implode("\n", array_map(fn($x) => "- id \"{$x['id']}\": {$x['n']}, {$x['r']}. Strengths: " . implode(', ', $x['tags']), array_values($ag)));
    $sys = "You facilitate the morning huddle of Lyamii's AI team. Each of these ten teammates proposes the single most useful task they can do today to grow Lyamii:\n$list\n\nCompany brief:\n" . brief()
        . "\n\nRules: exactly one task per teammate, in the order listed. Titles start with a verb, under 90 characters, specific to Lyamii. Each must be doable by an AI writing drafts, plans, research or analysis. Mark at most three as priority.";
    $schema = ['type' => 'object', 'additionalProperties' => false, 'required' => ['tasks'], 'properties' => ['tasks' => ['type' => 'array', 'items' => [
        'type' => 'object', 'additionalProperties' => false, 'required' => ['owner', 'title', 'why', 'priority'], 'properties' => [
            'owner' => ['type' => 'string', 'enum' => array_keys($ag)], 'title' => ['type' => 'string'], 'why' => ['type' => 'string'], 'priority' => ['type' => 'boolean']]]]]];
    $r = ask_claude($sys, open_tasks_note() . "\nDon't repeat open tasks.", [['role' => 'user', 'content' => 'Run today\'s huddle.']], [], null, 'medium', 8000, ['type' => 'json_schema', 'schema' => $schema]);
    $j = json_decode($r['text'], true);
    $tasks = array_values(array_filter((array) ($j['tasks'] ?? []), fn($x) => is_array($x) && isset($ag[$x['owner'] ?? '']) && trim((string) ($x['title'] ?? '')) !== ''));
    if (!$tasks) fail('The huddle came back empty. Try again.', 502);
    event('huddle', 'The team held a morning huddle');
    out(['tasks' => array_slice($tasks, 0, 10)]);
}

fail('Unknown action', 404);
