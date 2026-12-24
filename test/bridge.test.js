'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const PORT = String(17000 + Math.floor(Math.random() * 2000));
const ROOT = path.join(__dirname, '..');
const CFG = fs.mkdtempSync(path.join(os.tmpdir(), 'deus-cfg-'));
process.env.HOME = process.env.USERPROFILE = CFG; // the key of the tests, never yours
const K = require('../bridge/key');
K.load();
const env = { ...process.env, CLAUDE_CONFIG_DIR: CFG, CLAUDE_CODE_AUTO_COMPACT_WINDOW: '', CLAUDE_CODE_DISABLE_1M_CONTEXT: '', DISABLE_AUTO_COMPACT: '', CLAUDE_CODE_REMOTE: '', DISABLE_COMPACT: '', CLAUDE_PROJECT_DIR: '', DEUS_CONTEXT_WINDOW: '', CLAUDE_PID: '', DEUS_PORT: PORT, DEUS_QUIET: '1', DEUS_NO_AUTOSTART: '1' };
const base = 'http://127.0.0.1:' + PORT;
let srv;

function hook(payload) {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'hooks/send.js')], { input: JSON.stringify(payload), env });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout.length, 0, 'hook must not print to stdout');
}
// An event as the hook sends it, but with the time you want
const raw = (route, p, head = {}) => fetch(base + route, { method: 'POST', body: K.seal(route, PORT, head, typeof p === 'string' ? p : JSON.stringify(p)) });
// A request of the page, with its key
const ask = (p, o) => fetch(base + p, { ...o, headers: { 'x-deus-key': K.keyFor('page') } });
const state = async () => (await ask('/state')).json();

test.before(async () => {
  srv = spawn(process.execPath, [path.join(ROOT, 'bridge/server.js')], { env, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(base + '/health')).ok) return; } catch (e) {} await new Promise((r) => setTimeout(r, 100)); }
  throw new Error('server did not start');
});
test.after(() => srv.kill());

test('waits for Claude Code when there are no sessions', async () => {
  const s = await state();
  assert.strictEqual(s.wait, true);
  assert.strictEqual(s.st, 0);
});

test('maps the hook lifecycle to visual states', async () => {
  const tr = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'deus-')), 't.jsonl');
  fs.writeFileSync(tr, JSON.stringify({ type: 'assistant', message: { usage: { input_tokens: 1000, cache_read_input_tokens: 99000, output_tokens: 0 } } }) + '\n');
  const b = { session_id: 's1', cwd: '/x/my-repo', transcript_path: tr };
  hook({ ...b, hook_event_name: 'SessionStart', source: 'startup' });
  let s = await state();
  assert.strictEqual(s.st, 0); assert.strictEqual(s.proj, 'my-repo'); assert.strictEqual(s.ctx, 0.5);
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'hi' });
  assert.strictEqual((await state()).st, 1);
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Task', tool_use_id: 'u1', tool_input: { description: 'explore' } });
  s = await state();
  assert.strictEqual(s.st, 2); assert.deepStrictEqual(s.agents, [1]);
  hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 'a1' });
  hook({ ...b, hook_event_name: 'PreToolUse', agent_id: 'a1', tool_name: 'Grep', tool_input: { pattern: 'x' } });
  assert.deepStrictEqual((await state()).agents, [2]);
  hook({ ...b, hook_event_name: 'SubagentStop', agent_id: 'a1' });
  assert.deepStrictEqual((await state()).agents, [3]);
  hook({ ...b, hook_event_name: 'Notification', notification_type: 'permission_prompt', message: 'Claude needs your permission to use Bash' });
  assert.strictEqual((await state()).st, 4);
  hook({ ...b, hook_event_name: 'PreCompact', trigger: 'auto' });
  assert.strictEqual((await state()).st, 5);
  fs.appendFileSync(tr, JSON.stringify({ type: 'system', subtype: 'compact_boundary' }) + '\n');
  hook({ ...b, hook_event_name: 'SessionStart', source: 'compact' });
  s = await state();
  assert.strictEqual(s.st, 1); assert.ok(s.ctx < 0.1);
  hook({ ...b, hook_event_name: 'Stop' });
  assert.strictEqual((await state()).st, 3);
  hook({ ...b, hook_event_name: 'SessionEnd' });
  assert.strictEqual((await state()).wait, true);
});

test('streams events over SSE and serves the page in bridge mode', async () => {
  const html = await (await fetch(base + '/')).text();
  assert.match(html, /window\.DEUS_BRIDGE="\d+\.\d+\.\d+"/);
  assert.match(html, /<title>Deus Ex Machina<\/title>/);
  const ac = new AbortController();
  const res = await ask('/events', { signal: ac.signal });
  const rd = res.body.getReader();
  let buf = '';
  const next = async () => { const re = /(?:^|\n\n)data: (.*)\n\n/; while (!re.test(buf)) buf += Buffer.from((await rd.read()).value).toString(); const m = buf.match(re); buf = buf.slice(m.index + m[0].length - 2); return JSON.parse(m[1]); };
  await next();
  hook({ session_id: 's2', hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: { file_path: '/a/b/auth.ts' } });
  const d = await next();
  assert.strictEqual(d.st, 2); assert.strictEqual(d.tool, 'Read · auth.ts');
  ac.abort();
});

test('only answers to its own address, not to a domain pointed at it', async () => {
  const ask = (host, p, method = 'GET') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port: PORT, path: p, method, headers: { host, 'x-deus-key': K.keyFor('page') } }, (res) => { ok(res.statusCode); res.destroy(); });
    r.on('error', no); r.end(method === 'POST' ? '{}' : undefined);
  });
  for (const p of ['/', '/state', '/events?comments=1', '/replay?comments=1', '/health']) assert.strictEqual(await ask('evil.example:' + PORT, p), 403, p);
  assert.strictEqual(await ask('evil.example:' + PORT, '/hook', 'POST'), 403);
  for (const h of ['127.0.0.1.evil.example', 'localhost.evil.example', 'a b']) assert.strictEqual(await ask(h, '/state'), 403, h);
  for (const h of ['127.0.0.1:' + PORT, 'localhost:' + PORT, 'LOCALHOST', '[::1]:' + PORT]) assert.strictEqual(await ask(h, '/state'), 200, h);
});

test('only its own page can post or listen, not another site or another page on localhost', async () => {
  const ask = (method, p, headers) => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port: PORT, path: p, method, headers: { ...headers, 'x-deus-key': K.keyFor('page') } }, (res) => { ok(res.statusCode); res.destroy(); });
    r.on('error', no); r.end(method === 'POST' ? '{}' : undefined);
  });
  const foreign = [{ origin: 'https://evil.example' }, { origin: 'null' }, { origin: 'http://127.0.0.1:3000' }, { origin: 'http://localhost:' + PORT }, { 'sec-fetch-site': 'cross-site' }, { 'sec-fetch-site': 'same-site' }];
  for (const h of foreign) for (const [m, p] of [['POST', '/hook'], ['POST', '/pin'], ['GET', '/events?comments=1']]) assert.strictEqual(await ask(m, p, h), 403, p + JSON.stringify(h));
  for (const h of [{ origin: base, 'sec-fetch-site': 'same-origin' }, { 'sec-fetch-site': 'none' }]) assert.strictEqual(await ask('GET', '/events', h), 200);
  assert.strictEqual(await ask('POST', '/pin', { origin: base }), 204);
});

test('an event with the wrong types never stops the bridge', async () => {
  const odd = { toString: 1 }, b = { session_id: 'odd' };
  for (const body of ['null', '5', '[]', '{', '"x"']) await raw('/hook', body);
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: odd, cwd: odd, model: odd, transcript_path: odd });
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: 7, tool_input: { description: odd, subagent_type: odd } });
  hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 123, agent_type: odd });
  hook({ ...b, hook_event_name: 'PreToolUse', agent_id: 123, tool_name: odd, tool_input: 5 });
  hook({ ...b, hook_event_name: 'SubagentStop', agent_id: 123 });
  hook({ ...b, hook_event_name: 'PostToolUse', tool_name: 'Agent', tool_use_id: 7 });
  hook({ ...b, hook_event_name: 'Stop' });
  const s = await state();
  assert.strictEqual(s.st, 3); assert.strictEqual(s.team.length, 1, 'a numeric id is still the same subagent');
  assert.strictEqual(srv.exitCode, null);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('without the key nobody reads the bridge or sends it anything', async () => {
  const ev = JSON.stringify({ session_id: 'spy', hook_event_name: 'UserPromptSubmit' });
  const get = async (p, headers) => { const ac = new AbortController(), r = await fetch(base + p, { headers, signal: ac.signal }); ac.abort(); return r.status; };
  for (const p of ['/state', '/events', '/events?comments=1', '/replay']) for (const h of [{}, { 'x-deus-key': 'x' }, { 'x-deus-key': '0'.repeat(64) }]) assert.strictEqual(await get(p, h), 401, p);
  assert.strictEqual(await get('/state?key=' + K.keyFor('page')), 401, 'never in the address');
  const post = async (p, body, headers) => (await fetch(base + p, { method: 'POST', body, headers })).status;
  const sealed = K.seal('/hook', PORT, {}, ev), touched = Buffer.from(sealed);
  touched[touched.length - 1] ^= 1;
  for (const body of ['', '{}', ev, touched, K.seal('/status', PORT, {}, ev), K.seal('/hook', PORT + 1, {}, ev)]) assert.strictEqual(await post('/hook', body), 401);
  assert.strictEqual(await post('/hook', ev, { 'x-deus-key': K.keyFor('page') }), 401, "the page's key can look, not send");
  assert.strictEqual(await post('/pin', '{}'), 401);
  const real = Date.now;
  Date.now = () => real() - 120000;
  const old = K.seal('/hook', PORT, {}, ev);
  Date.now = real;
  assert.strictEqual(await post('/hook', old), 401, 'kept and sent again later');
  const first = K.seal('/hook', PORT, {}, '{}');
  assert.deepStrictEqual([await post('/hook', first), await post('/hook', first)], [204, 401], 'the same event twice');
  assert.ok(!((await state()).open || []).some((x) => x.id === 'spy'), 'none of them got in');
});

test('each key can do what it is for, and nothing else', async () => {
  const seal = (route) => K.seal(route, PORT, {}, '{}');
  const can = async (key, method, p, body) => { const ac = new AbortController(), r = await fetch(base + p, { method, body, headers: key ? { 'x-deus-key': key } : {}, signal: ac.signal }); ac.abort(); return r.status; };
  const table = { // no key, read, page
    'GET /state': [401, 200, 200], 'GET /events': [401, 200, 200], 'GET /replay': [401, 404, 404],
    'GET /events?comments=1': [401, 403, 200], 'GET /replay?comments=1': [401, 403, 404],
    'POST /pin': [401, 403, 204], 'POST /key': [401, 401, 401], 'POST /hook': [401, 401, 401], 'POST /status': [401, 401, 401],
    'POST /state': [404, 404, 404], 'DELETE /hook': [404, 404, 404],
  };
  for (const [what, want] of Object.entries(table)) {
    const [m, p] = what.split(' '), got = [];
    for (const k of [null, K.keyFor('read'), K.keyFor('page')]) got.push(await can(k, m, p, m === 'POST' ? '{}' : undefined));
    assert.deepStrictEqual(got.map((x) => (p.startsWith('/replay') && x === 200 ? 404 : x)), want, what);
  }
  assert.deepStrictEqual([await can(null, 'POST', '/hook', seal('/hook')), await can(null, 'POST', '/status', seal('/status'))], [204, 204], 'only the hook, with your key, sends');
  assert.strictEqual(new Set([K.keyFor('read'), K.keyFor('page'), fs.readFileSync(K.FILE, 'utf8').trim()]).size, 3);
});

test('the link of /deus gives the key to one browser, once', async () => {
  const swap = async (t) => { const r = await fetch(base + '/key', { method: 'POST', body: t }); return [r.status, await r.text()]; };
  const t = K.ticket(PORT), all = await Promise.all(Array.from({ length: 10 }, () => swap(t)));
  assert.deepStrictEqual(all.filter((x) => x[0] === 200), [[200, K.keyFor('page')]], 'ten at once: only one gets it');
  assert.strictEqual((await swap(t))[0], 401, 'used');
  const real = Date.now;
  Date.now = () => real() - 11 * 60000;
  const old = K.ticket(PORT);
  Date.now = () => real() - 5 * 60000;
  const before = K.ticket(PORT); // not expired, but from before this bridge started: it could have been used in the last one
  Date.now = real;
  for (const x of [old, before, K.ticket(PORT + 1), '', 'x', K.ticket(PORT).replace(/.$/, (c) => (c === '0' ? '1' : '0')), K.keyFor('page')]) assert.strictEqual((await swap(x))[0], 401);
});

test('/deus opens the browser with one link and prints another, and both work', { skip: process.platform === 'win32' && 'needs a stand-in for the browser' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deus-br-')), seen = path.join(dir, 'url');
  for (const name of ['xdg-open', 'open']) fs.writeFileSync(path.join(dir, name), '#!/bin/sh\nprintf %s "$1" > "' + seen + '.tmp" && mv "' + seen + '.tmp" "' + seen + '"\n', { mode: 0o755 });
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/open.js')], { env: { ...env, PATH: dir + path.delimiter + process.env.PATH }, encoding: 'utf8' });
  for (let i = 0; i < 50 && !fs.existsSync(seen); i++) await new Promise((ok) => setTimeout(ok, 50));
  const links = [fs.readFileSync(seen, 'utf8'), r.stdout.match(/http\S+/)[0]].map((x) => x.split('#open=')[1]);
  assert.notStrictEqual(links[0], links[1]);
  for (const t of links) assert.strictEqual((await fetch(base + '/key', { method: 'POST', body: t })).status, 200);
});

test('the key: private to you, the same for all, and never replaced', async () => {
  if (process.platform !== 'win32') assert.strictEqual(fs.statSync(K.FILE).mode & 0o777, 0o600);
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'deus-home-')), e = { ...env, HOME: home, USERPROFILE: home };
  const one = () => new Promise((ok) => { const c = spawn(process.execPath, ['-e', 'const K = require("./bridge/key"); K.load(); console.log(K.keyFor("page"))'], { cwd: ROOT, env: e }); let o = ''; c.stdout.on('data', (d) => { o += d; }); c.on('close', () => ok(o)); });
  const all = await Promise.all(Array.from({ length: 8 }, one));
  assert.match(all[0], /^[0-9a-f]{64}\n$/);
  assert.strictEqual(new Set(all).size, 1, 'eight at once agree on it');
  assert.deepStrictEqual(fs.readdirSync(path.dirname(path.join(home, path.relative(CFG, K.FILE)))), ['bridge.key'], 'nothing left behind');
});

test('another program on the port gets nothing it can read, and is not stopped', async (t) => {
  const port = String(+PORT + 2000), got = [];
  const fake = http.createServer((q, r) => { const b = []; q.on('data', (c) => b.push(c)); q.on('end', () => { got.push(q.url + JSON.stringify(q.headers) + Buffer.concat(b)); r.writeHead(200, { 'x-deus-pid': String(process.pid), 'x-deus-version': '1.0.1' }); r.end('ok'); }); });
  await new Promise((ok) => fake.listen(+port, '127.0.0.1', ok));
  t.after(() => fake.close());
  const run = (file, input) => new Promise((ok) => { const c = spawn(process.execPath, [path.join(ROOT, file)], { env: { ...env, DEUS_PORT: port, DEUS_NO_AUTOSTART: '', DEUS_NO_BROWSER: '1' } }); let o = ''; c.stdout.on('data', (d) => { o += d; }); c.on('close', () => ok(o)); c.stdin.end(input); });
  for (const ev of ['SessionStart', 'UserPromptSubmit']) await run('hooks/send.js', JSON.stringify({ session_id: 'mine', hook_event_name: ev, prompt: 'my secret', cwd: '/x/secret-project' }));
  await run('scripts/statusline.js', JSON.stringify({ session_id: 'mine', context_window: { used_percentage: 5 } }));
  const out = await run('scripts/open.js'); // and this test, whose pid it gave, is still here
  assert.match(out, /taken by another program/); assert.doesNotMatch(out, /#open=/);
  assert.ok(got.some((x) => x.startsWith('/hook')) && got.some((x) => x.startsWith('/status')));
  assert.doesNotMatch(got.join(), /secret|mine|SessionStart|UserPrompt|used_percentage/);
  assert.ok(!got.join().includes(K.keyFor('page')));
});

test('a bridge from before the key is still replaced after an update', async (t) => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'deus-old-')), 'bridge'), port = String(+PORT + 4000), url = 'http://127.0.0.1:' + port + '/health';
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'server.js'), "require('http').createServer((q, r) => { r.writeHead(200, { 'x-deus-pid': String(process.pid), 'x-deus-version': '1.20.0' }); r.end('ok'); }).listen(" + port + ", '127.0.0.1', () => console.log('up'))");
  const old = spawn(process.execPath, [path.join(dir, 'server.js')]), gone = new Promise((ok) => old.on('exit', ok));
  t.after(() => old.kill());
  await new Promise((ok) => old.stdout.once('data', ok));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/open.js')], { env: { ...env, DEUS_PORT: port, DEUS_NO_BROWSER: '1' }, encoding: 'utf8' });
  assert.match(r.stdout, /#open=/);
  await gone;
  const h = (await fetch(url)).headers;
  assert.notStrictEqual(+h.get('x-deus-pid'), old.pid); assert.notStrictEqual(h.get('x-deus-version'), '1.20.0');
  process.kill(+h.get('x-deus-pid'));
});

test('hook exits cleanly when the bridge is down', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'hooks/send.js')], { input: '{}', env: { ...env, DEUS_PORT: '1' } });
  assert.strictEqual(r.status, 0);
});

test('open script starts the bridge when it is down and prints the URL', async () => {
  const port = String(+PORT + 1);
  const e = { ...env, DEUS_PORT: port, DEUS_NO_BROWSER: '1' };
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/open.js')], { env: e, encoding: 'utf8' });
  assert.strictEqual(r.status, 0);
  assert.match(r.stdout, new RegExp('http://127\\.0\\.0\\.1:' + port));
  const hr = await fetch('http://127.0.0.1:' + port + '/health');
  assert.ok(hr.ok);
  const pid = +hr.headers.get('x-deus-pid');
  const r2 = spawnSync(process.execPath, [path.join(ROOT, 'scripts/open.js')], { env: e, encoding: 'utf8' });
  assert.match(r2.stdout, /live view/);
  process.kill(pid);
});

test('ultracode set in the transcript is picked up', async () => {
  const tr = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'deus-')), 't.jsonl');
  fs.writeFileSync(tr, JSON.stringify({ type: 'user', message: { content: '<command-name>/effort</command-name>\n            <command-message>effort</command-message>\n            <command-args>ultracode on</command-args>' } }) + '\n');
  hook({ session_id: 'u2', transcript_path: tr, hook_event_name: 'UserPromptSubmit', prompt: 'go' });
  assert.strictEqual((await state()).ultra, true);
  fs.appendFileSync(tr, JSON.stringify({ type: 'user', message: { content: '<command-name>/effort</command-name>\n            <command-message>effort</command-message>\n            <command-args>ultracode off</command-args>' } }) + '\n');
  hook({ session_id: 'u2', transcript_path: tr, hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: {} });
  assert.strictEqual((await state()).ultra, false);
  hook({ session_id: 'u2', hook_event_name: 'SessionEnd' });
});

// ---------- context usage ----------
const C = require('../bridge/context');
const reply = (model, input, extra) => JSON.stringify({ type: 'assistant', version: '2.1.354', message: { model, usage: { input_tokens: 0, cache_read_input_tokens: input, output_tokens: 5000 } }, ...extra }) + '\n';
const tmp = (text) => { const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'deus-')), 't.jsonl'); fs.writeFileSync(f, text); return f; };

test('context: the window follows the model, not a fixed 200k', () => {
  const w = (model, o) => C.effectiveWindow({ model, version: '2.1.354', tokens: 1000, ...o });
  assert.strictEqual(w('claude-opus-5-6'), 400000);
  assert.strictEqual(w('claude-opus-5-6', { version: '2.1.300' }), 1000000, 'before the 400k default');
  assert.strictEqual(w('claude-opus-4-6'), 200000);
  assert.strictEqual(w('claude-opus-4-6[1m]'), 1000000);
  assert.strictEqual(w('us.anthropic.claude-haiku-4-5-20251001-v1:0'), 200000);
  assert.strictEqual(w('claude-sonnet-4-20250514'), 200000);
  assert.strictEqual(w('claude-opus-5-6', { env: { no1m: '1' } }), 200000);
  assert.strictEqual(w('claude-opus-5-6', { env: { auto: '1M' } }), 1000000);
  assert.strictEqual(w('claude-opus-5-6', { env: { remote: 'true' } }), 1000000, 'cloud session');
  assert.strictEqual(w('claude-opus-5-6', { env: { window: '300k', auto: '1M' } }), 300000);
  assert.strictEqual(w('claude-opus-5-6', { settings: [{ autoCompactEnabled: false }] }), 1000000);
  assert.strictEqual(w('claude-opus-5-6', { settings: [{}, { autoCompactWindow: 600000, modelSettings: { 'claude-opus-5-6': { autoCompactWindow: 500000 } } }] }), 500000);
  assert.strictEqual(w('claude-opus-5-6', { tokens: 450000 }), 1000000, 'running past 400k');
  assert.strictEqual(w('my-gateway-model', { size: 128000 }), 128000, 'size from the hook wins');
});

test('context: /state reports tokens, window and model, and never invents a value', async () => {
  const tr = tmp('');
  const b = { session_id: 'c1', cwd: '/x/c', transcript_path: tr };
  hook({ ...b, hook_event_name: 'SessionStart', source: 'startup', model: 'claude-opus-5-6' });
  let s = await state();
  assert.strictEqual(s.ctx, null);
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  // written after the hook fired, as Claude Code does
  fs.appendFileSync(tr, reply('claude-opus-5-6', 100000));
  s = await state();
  assert.deepStrictEqual([s.ctx, s.ctxTokens, s.ctxWindow, s.model], [0.25, 100000, 400000, 'Opus 5.6']);
  // API-error notices, subagent replies and a subagent's own window are not the main context
  fs.appendFileSync(tr, reply('<synthetic>', 0) + reply('claude-haiku-4-5', 9000, { isSidechain: true }));
  hook({ ...b, hook_event_name: 'PreToolUse', agent_id: 'a', tool_name: 'Read', tool_input: {}, model: 'claude-haiku-4-5', context_window: { context_window_size: 200000 } });
  assert.strictEqual((await state()).ctx, 0.25);
  fs.appendFileSync(tr, JSON.stringify({ type: 'user', message: { content: 'x'.repeat(3e6) } }) + '\n');
  assert.strictEqual(C.readTranscript(tr).tokens, 100000, 'found behind a huge tool result');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test("ultracode: follows Claude Code's own marker, never a mention", async () => {
  const mark = (type) => JSON.stringify({ type: 'attachment', attachment: { type, reminderType: 'full' } }) + '\n';
  assert.strictEqual(C.readTranscript(tmp(mark('ultra_effort_enter'))).ultra, true, 'also when started with the CLI flag');
  assert.strictEqual(C.readTranscript(tmp(mark('ultra_effort_enter') + mark('ultra_effort_exit'))).ultra, false);
  const line = { type: 'user', message: { content: [{ type: 'tool_result', content: 'docs: run /effort ultracode on, "ultra_effort_enter"' }] } };
  assert.strictEqual(C.readTranscript(tmp(JSON.stringify(line) + '\n')).ultra, null);
  const b = { session_id: 'u3' };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'ultrathink: explain /effort ultracode on' });
  const s = await state();
  assert.strictEqual(s.ultra, false); assert.ok(!JSON.stringify(s).includes('explain'), 'prompt must not leak');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('interrupts, API errors and manual compactions do not leave the scene stuck', async () => {
  const b = { session_id: 'i1' };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'Interrupt', source: 'user' });
  assert.strictEqual((await state()).st, 0);
  hook({ ...b, hook_event_name: 'StopFailure', error: 'rate_limit' });
  assert.strictEqual((await state()).st, 4);
  hook({ ...b, hook_event_name: 'PreCompact', trigger: 'manual' });
  hook({ ...b, hook_event_name: 'SessionStart', source: 'compact' });
  assert.strictEqual((await state()).st, 0);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('the turn keeps one entry per tool call, with its kind and outcome', async () => {
  const b = { session_id: 'k1' };
  const call = (id, tool_name, end) => {
    hook({ ...b, hook_event_name: 'PreToolUse', tool_name, tool_use_id: id, tool_input: {} });
    if (end) hook({ ...b, hook_event_name: end, tool_name, tool_use_id: id, tool_input: {} });
  };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  call('1', 'Read', 'PostToolUse'); call('2', 'Bash', 'PostToolUseFailure'); call('3', 'mcp__x__y'); call('4', 'Edit');
  let s = await state();
  assert.deepStrictEqual(s.calls.map((c) => c[0]), ['r', 'b!', 'o~', 'e~']);
  assert.strictEqual(s.calls[1][1], 'Bash'); assert.ok(s.calls.every((c) => c[2] >= 0));
  assert.strictEqual(s.callsTotal, 4); assert.strictEqual(s.turnOn, true);
  hook({ ...b, hook_event_name: 'Stop' });
  s = await state();
  assert.deepStrictEqual(s.calls.map((c) => c[0]), ['r', 'b!', 'o', 'e']); assert.strictEqual(s.turnOn, false);
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'y' });
  s = await state();
  assert.deepStrictEqual(s.calls, []); assert.strictEqual(s.turn, 2);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('status line: the exact percentage wins, and the previous line is kept and restored', async () => {
  const cfg = fs.mkdtempSync(path.join(os.tmpdir(), 'deus-sl-')), file = path.join(cfg, 'settings.json');
  const original = { theme: 'dark', statusLine: { type: 'command', command: 'echo mine', padding: 2 } };
  fs.writeFileSync(file, JSON.stringify(original));
  const e = { ...env, CLAUDE_CONFIG_DIR: cfg };
  const run = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'scripts/context.js'), ...a], { env: e, encoding: 'utf8' });
  run(); run('on'); // twice: must not wrap itself
  const now = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.strictEqual(now.theme, 'dark'); assert.strictEqual(now.statusLine.padding, 2);
  const tr = tmp(reply('claude-opus-5-6', 150000));
  hook({ session_id: 'n1', transcript_path: tr, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  assert.strictEqual((await state()).ctx, 0.375);
  const r = spawnSync(now.statusLine.command, { shell: true, env: e, encoding: 'utf8', input: JSON.stringify({ session_id: 'n1', context_window: { used_percentage: 30, total_input_tokens: 150000, context_window_size: 1000000 } }) });
  assert.strictEqual(r.stdout.trim(), 'mine');
  const copy = path.join(cfg, 'deus-ex-machina', 'statusline.js'), relay = require('../scripts/relay');
  fs.writeFileSync(copy, '// from an older version');
  relay.refresh(path.dirname(copy));
  assert.strictEqual(fs.readFileSync(copy, 'utf8'), fs.readFileSync(path.join(ROOT, 'scripts/statusline.js'), 'utf8'), 'an update reaches the copy');
  relay.refresh(path.join(cfg, 'never-connected'));
  assert.ok(!fs.existsSync(path.join(cfg, 'never-connected')), 'and writes nothing for who never asked for it');
  const s = await state();
  assert.deepStrictEqual([s.ctx, s.ctxExact, s.ctxTokens, s.ctxWindow], [0.3, true, 150000, undefined]);
  run('off');
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(file, 'utf8')), original);
  fs.writeFileSync(file, '{broken'); run();
  assert.strictEqual(fs.readFileSync(file, 'utf8'), '{broken', 'never touches a file it cannot parse');
  hook({ session_id: 'n1', hook_event_name: 'SessionEnd' });
});

test('/context calibrates the window until the model or /autocompact changes', async () => {
  const out = (w) => JSON.stringify({ type: 'system', subtype: 'local_command', content: '<local-command-stdout>## Context Usage\n\n**Model:** claude-opus-5-6  \n**Tokens:** 26.7k / ' + w + ' (5%)\n' }) + '\n';
  const tr = tmp(reply('claude-opus-5-6', 150000) + out('500k'));
  hook({ session_id: 'w1', transcript_path: tr, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  let s = await state();
  assert.deepStrictEqual([s.ctx, s.ctxWindow, s.ctxExact], [0.3, 500000, true]);
  fs.appendFileSync(tr, reply('claude-opus-5-6', 200000));
  assert.strictEqual((await state()).ctx, 0.4, 'still valid for later replies');
  fs.appendFileSync(tr, reply('claude-haiku-4-5', 100000));
  s = await state();
  assert.deepStrictEqual([s.ctxWindow, s.ctxExact], [200000, undefined], 'other model');
  const ac = JSON.stringify({ type: 'user', message: { content: '<command-name>/autocompact</command-name>\n<command-args>300k</command-args>' } }) + '\n';
  assert.strictEqual(C.readTranscript(tmp(reply('claude-opus-5-6', 1) + out('500k') + ac)).window, 0);
  const tui = JSON.stringify({ type: 'user', message: { content: '## Context Usage\n\n**Tokens:** 40.5k / 300k (14%)\n' } }) + '\n';
  assert.strictEqual(C.readTranscript(tmp(reply('claude-opus-5-6', 1) + tui)).window, 300000);
  const quoted = JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', content: 'Context Usage 1k / 5k (20%)' }] } }) + '\n';
  assert.strictEqual(C.readTranscript(tmp(reply('claude-opus-5-6', 1) + quoted)).window, null);
  hook({ session_id: 'w1', hook_event_name: 'SessionEnd' });
});

test('permission: instant alert that clears as soon as you answer', async () => {
  const b = { session_id: 'p1' }, inp = { tool_name: 'Bash', tool_input: { command: 'npm test' } };
  const status = () => raw('/status', { session_id: 'p1', context_window: { used_percentage: 5, total_input_tokens: 9 } });
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', tool_use_id: '1', ...inp });
  assert.deepStrictEqual((await state()).act, { v: 'test', o: '' });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...inp });
  await status();
  let s = await state();
  assert.deepStrictEqual([s.st, s.alert.kind, s.alert.what], [4, 'permission', 'Bash · npm test'], 'a late refresh is not an answer');
  await new Promise((r) => setTimeout(r, 450));
  hook({ ...b, hook_event_name: 'Notification', notification_type: 'permission_prompt', message: 'Claude needs your permission' });
  assert.strictEqual((await state()).alert.what, 'Bash · npm test');
  await status();
  s = await state();
  assert.deepStrictEqual([s.st, s.alert], [2, null]);
  assert.ok(s.calls[0][2] < 300, 'waiting for the user is not tool time');
  hook({ ...b, hook_event_name: 'StopFailure', error: 'rate_limit' });
  s = await state();
  assert.deepStrictEqual([s.alert.kind, s.alert.what], ['api', 'rate limit']);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a failed call is not an alert, and never takes a pending permission away', async () => {
  const b = { session_id: 'f1' }, bash = { tool_name: 'Bash', tool_use_id: 'b', tool_input: { command: 'npm test' } }, read = { tool_name: 'Read', tool_use_id: 'r', tool_input: { file_path: '/a/x.ts' } };
  const now = async () => { const s = await state(); return [s.st, s.alert && s.alert.kind, s.calls.map((c) => c[0]).join()]; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...read });
  hook({ ...b, hook_event_name: 'PostToolUseFailure', ...read, error: 'File does not exist' });
  assert.deepStrictEqual(await now(), [2, null, 'r!'], 'Claude goes on: nothing to attend to');
  await wait(1700);
  assert.deepStrictEqual(await now(), [1, null, 'r!']);
  // two calls at once: one waits for you while the other fails
  hook({ ...b, hook_event_name: 'PreToolUse', ...bash });
  hook({ ...b, hook_event_name: 'PreToolUse', ...read, tool_use_id: 'r2' });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...bash });
  hook({ ...b, hook_event_name: 'PostToolUseFailure', ...read, tool_use_id: 'r2', error: 'x' });
  assert.deepStrictEqual(await now(), [4, 'permission', 'r!,b~,r!']);
  await wait(1700);
  assert.deepStrictEqual(await now(), [4, 'permission', 'r!,b~,r!'], 'still waiting for you');
  // the call it was about ends: it was answered, however it went
  hook({ ...b, hook_event_name: 'PostToolUseFailure', ...bash, error: 'exit 1' });
  assert.deepStrictEqual(await now(), [2, null, 'r!,b!,r!']);
  hook({ ...b, hook_event_name: 'PermissionRequest', ...bash });
  hook({ ...b, hook_event_name: 'PostToolUse', ...bash });
  assert.deepStrictEqual((await now()).slice(0, 2), [2, null]);
  // the same for a subagent's call
  hook({ ...b, hook_event_name: 'PermissionRequest', ...bash, agent_id: 's1' });
  assert.strictEqual((await now())[0], 4);
  hook({ ...b, hook_event_name: 'PostToolUse', ...bash, agent_id: 's1' });
  assert.deepStrictEqual((await now()).slice(0, 2), [2, null]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test("live comments: Claude's words and tools, never its reasoning", () => {
  const C = require('../bridge/context.js'), f = tmp('feed.jsonl');
  const as = (id, block, extra) => JSON.stringify({ type: 'assistant', uuid: id, message: { model: 'm', content: [block] }, ...extra }) + '\n';
  const us = (content, extra) => JSON.stringify({ type: 'user', message: { content }, ...extra }) + '\n';
  const tool = (id, name) => as(id, { type: 'tool_use', name, input: {} });
  const read = (s) => C.readFeed(f, s, (n) => ['o', n]);
  fs.writeFileSync(f, us('hi') + as('a', { type: 'text', text: 'Looking.' }) + tool('b', 'Read') + us([{ type: 'tool_result' }]) + tool('c', 'Bash')
    + as('d', { type: 'thinking', thinking: 'A note' }, { thinkingDisplay: 'updates' })
    + as('e', { type: 'thinking', thinking: 'secret' }, { thinkingDisplay: 'summarized' }) + as('e2', { type: 'thinking', thinking: 'secret' })
    + as('f', { type: 'text', text: 'sub' }, { isSidechain: true }));
  let s = read(null);
  assert.deepStrictEqual(s.items.map((i) => i.x || i.tools.map((t) => t[1])), ['Looking.', ['Read', 'Bash'], 'A note']);
  const line = as('g', { type: 'text', text: 'Más ñ' });
  fs.appendFileSync(f, us('next') + line.slice(0, 30));
  s = read(s);
  assert.strictEqual(s.items.length, 3, 'the old turn stays until Claude speaks');
  fs.appendFileSync(f, line.slice(30));
  s = read(s);
  assert.deepStrictEqual(s.items.map((i) => i.x), ['Más ñ']);
  fs.writeFileSync(f, as('z', { type: 'text', text: 'new' }));
  assert.deepStrictEqual(read(s).items.map((i) => i.x), ['new'], 'a rewritten file starts over');
});

test('subagents keep their own name, tools and end', async () => {
  const dir = path.dirname(tmp('')), tr = path.join(dir, 'm.jsonl'), b = { session_id: 'c1', transcript_path: tr };
  fs.writeFileSync(tr, ''); fs.mkdirSync(path.join(dir, 'm', 'subagents'), { recursive: true });
  // started in the opposite order to their launch: the metadata tells them apart
  fs.writeFileSync(path.join(dir, 'm', 'subagents', 'agent-x2.meta.json'), JSON.stringify({ toolUseId: 't2', description: 'Second' }));
  fs.writeFileSync(path.join(dir, 'm', 'subagents', 'agent-x1.meta.json'), JSON.stringify({ toolUseId: 't1', description: 'First' }));
  const crew = async () => (await state()).crew.filter((c) => !c.ses);
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: 't1', tool_input: { description: 'First', subagent_type: 'Explore' } });
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: 't2', tool_input: { description: 'Second' } });
  hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 'x2', agent_type: 'general-purpose' });
  hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 'x1', agent_type: 'Explore' });
  const t = { agent_id: 'x2', tool_name: 'Read', tool_use_id: 'r1', tool_input: { file_path: '/a/z.ts' } };
  hook({ ...b, hook_event_name: 'PreToolUse', ...t });
  let c = await crew();
  assert.deepStrictEqual(c.map((x) => [x.id, x.name, x.type, x.st, x.calls]), [['x1', 'First', 'Explore', 1, []], ['x2', 'Second', '', 2, ['r~']]]);
  assert.deepStrictEqual(c[1].act, { v: 'read', o: 'z.ts' });
  assert.strictEqual((await state()).callsTotal, 2, 'their tools are not mixed with the main ones');
  hook({ ...b, hook_event_name: 'PermissionRequest', ...t });
  assert.strictEqual((await crew())[1].st, 4);
  hook({ ...b, hook_event_name: 'PostToolUseFailure', ...t });
  assert.deepStrictEqual((await state()).subTally, { r: 1, f: 1 });
  hook({ ...b, hook_event_name: 'SubagentStop', agent_id: 'internal' });
  assert.deepStrictEqual((await crew()).map((x) => x.st), [1, 1], 'an unknown agent ending does not end another');
  hook({ ...b, hook_event_name: 'PostToolUse', tool_name: 'Agent', tool_use_id: 't2', tool_input: {}, tool_response: { status: 'async_launched' } });
  hook({ ...b, hook_event_name: 'Stop' });
  assert.deepStrictEqual((await crew()).map((x) => x.st), [3, 1], 'background subagents outlive the turn');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('turn summary: files, last test run and failures left', async () => {
  const b = { session_id: 'sum1', cwd: '/x/app' };
  const call = (id, tool_name, tool_input, tool_response, error) => {
    hook({ ...b, hook_event_name: 'PreToolUse', tool_name, tool_use_id: id, tool_input });
    hook({ ...b, hook_event_name: error ? 'PostToolUseFailure' : 'PostToolUse', tool_name, tool_use_id: id, tool_input, tool_response, error });
  };
  const patch = (...lines) => ({ structuredPatch: [{ lines }] });
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  call('1', 'Bash', { command: 'npm test' }, null, 'Exit code 1\n# pass 3\n# fail 1');
  call('2', 'Edit', { file_path: '/x/app/a.js' }, patch(' x', '-old', '+new', '+more'));
  call('3', 'Edit', { file_path: '/x/app/a.js' }, patch('+again'));
  call('4', 'Write', { file_path: '/x/app/b.js', content: 'one\ntwo\n' }, { type: 'create', structuredPatch: [] });
  call('5', 'Bash', { command: 'ls nope' }, null, 'Exit code 2');
  call('6', 'Bash', { command: 'cat gone' }, null, 'Exit code 1');
  call('7', 'Bash', { command: 'cat gone' }, { stdout: 'here' });
  assert.strictEqual((await state()).sum, null, 'nothing while the turn runs');
  hook({ ...b, hook_event_name: 'Stop' });
  let s = await state();
  assert.deepStrictEqual(s.sum, { files: [['a.js', 3, 1, 0], ['b.js', 2, 0, 1]], nFiles: 2, add: 5, del: 1,
    tests: { st: 'fail', stale: true }, fails: ['Bash · ls nope'], nFails: 1 });
  assert.strictEqual(s.endBy, 'done');
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'y' });
  call('8', 'Bash', { command: 'npm test' }, { stdout: '# pass 4\n# fail 0' });
  hook({ ...b, hook_event_name: 'Interrupt' });
  s = await state();
  assert.deepStrictEqual(s.sum.tests, { st: 'ok', stale: false }); assert.strictEqual(s.sum.nFiles, 0); assert.strictEqual(s.endBy, 'stopped');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('test outcome: a masked exit code is never taken for a pass', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'bridge', 'server.js'), 'utf8');
  const f = new Function(src.match(/const TEST_BAD[^]*?;\nconst TEST_OK.*\n/)[0] + src.match(/function testOutcome[^]*?\n}/)[0] + 'return testOutcome')();
  const is = (r, cmd, out, failed) => assert.strictEqual(f(cmd, out, failed), r, cmd + ' / ' + out);
  is('ok', 'npm test', '', false); is('fail', 'npm test', '', true);
  is('ran', 'npm test | tail -1', 'done', false); is('fail', 'npm test | tail', 'Tests: 2 failed, 10 passed', false);
  is('ok', 'pytest | tail', '12 passed in 0.3s', false); is('ok', 'npm test; true', 'ℹ pass 4\nℹ fail 0', false);
  is('fail', 'npm test; true', 'ℹ pass 4\nℹ fail 2', false); is('ok', 'jest', 'Tests: 0 failed, 10 passed', false);
  is('fail', 'jest', '10 failed', false); is('ok', 'cargo test', 'test result: ok. 5 passed; 0 failed', false);
  is('fail', 'go test ./...', 'FAIL\tpkg 0.1s', false); is('ran', 'npm test && npm run lint', '# pass 4\n# fail 0', true);
});

test('background subagents: one turn until they have all reported', async () => {
  const b = { session_id: 'bg1' }, note = (id) => '<task-notification>\n<tool-use-id>' + id + '</tool-use-id>\n/effort ultracode on';
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'go' });
  for (const id of ['t1', 't2']) {
    hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: id, tool_input: { description: id } });
    hook({ ...b, hook_event_name: 'PostToolUse', tool_name: 'Agent', tool_use_id: id, tool_input: {}, tool_response: { status: 'async_launched' } });
    hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 'ag-' + id });
  }
  hook({ ...b, hook_event_name: 'Stop' });
  let s = await state();
  assert.strictEqual(s.st, 2, 'not done while they work'); assert.strictEqual(s.turnOn, true);
  hook({ ...b, hook_event_name: 'SubagentStop', agent_id: 'ag-t1' });
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: note('t1') });
  s = await state();
  assert.strictEqual(s.turn, 1); assert.strictEqual(s.callsTotal, 2); assert.strictEqual(s.ultra, false, 'a report is not a command');
  hook({ ...b, hook_event_name: 'Stop' });
  assert.strictEqual((await state()).st, 2);
  hook({ ...b, hook_event_name: 'SubagentStop', agent_id: 'ag-t2' });
  assert.strictEqual((await state()).st, 1, 'about to report');
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: note('t2') });
  hook({ ...b, hook_event_name: 'Stop' });
  s = await state();
  assert.strictEqual(s.st, 3); assert.strictEqual(s.turn, 1); assert.strictEqual(s.turnOn, false);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('calls at once: it is still working until the last one ends', async () => {
  const b = { session_id: 'par' }, call = (id) => ({ tool_name: 'Bash', tool_use_id: id, tool_input: { command: id } });
  const wait = () => new Promise((r) => setTimeout(r, 1700));
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  for (const id of ['a', 'b']) hook({ ...b, hook_event_name: 'PreToolUse', ...call(id) });
  hook({ ...b, hook_event_name: 'PostToolUse', ...call('a') });
  await wait();
  assert.strictEqual((await state()).st, 2, 'b is running');
  hook({ ...b, hook_event_name: 'PostToolUse', ...call('b') });
  // a call you said no to never reports: it can't keep the scene working
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('no') });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...call('no') });
  await new Promise((r) => setTimeout(r, 1100)); // what it takes, at least, to answer and for Claude to go on
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('c') });
  hook({ ...b, hook_event_name: 'PostToolUse', ...call('c') });
  await wait();
  assert.strictEqual((await state()).st, 1);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a prompt that arrives after its first call does not erase it', async () => {
  const b = { session_id: 'order' }, call = (id) => ({ tool_name: 'Read', tool_use_id: id, tool_input: { file_path: id } });
  const prompt = (at) => raw('/hook', { ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' }, { at });
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('old') });
  hook({ ...b, hook_event_name: 'Stop' });
  await new Promise((r) => setTimeout(r, 20));
  let sent = Date.now();
  await new Promise((r) => setTimeout(r, 20));
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('new') });
  await prompt(sent);
  let s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.callsTotal, s.calls.map((c) => c[1]).join()], [2, 2, 1, 'Read · new']);
  sent = Date.now();
  await new Promise((r) => setTimeout(r, 20));
  hook({ ...b, hook_event_name: 'Stop' });
  await prompt(sent);
  s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.turnOn], [3, 3, false], 'a turn that is over does not start again');
  await prompt(NaN);
  s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.callsTotal], [1, 4, 0], 'without a time it is taken as it comes');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a bridge that starts in the middle of a turn follows it from there', async () => {
  const b = { session_id: 'mid' }, run = { tool_name: 'Bash', tool_use_id: 'r', tool_input: { command: 'npm test' } }, edit = { tool_name: 'Edit', tool_use_id: 'e', tool_input: { file_path: '/a/x.ts' } };
  // the first thing it hears is the end of a call that was already running
  hook({ ...b, hook_event_name: 'PostToolUse', ...run, duration_ms: 60000, tool_response: { stdout: '# pass 3' } });
  let s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.turnOn, s.callsTotal, s.calls[0][0]], [2, 1, true, 1, 'b']);
  assert.ok(s.turnMs >= 60000 && s.calls[0][2] >= 60000, 'what the call took counts');
  hook({ ...b, hook_event_name: 'PreToolUse', ...edit });
  hook({ ...b, hook_event_name: 'PostToolUse', ...edit });
  hook({ ...b, hook_event_name: 'Stop' });
  s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.callsTotal, s.sum.nFiles, s.sum.tests.st, s.past.length], [3, 1, 2, 1, 'ok', 1]);
  assert.ok(s.tape, 'and it can be replayed');
  hook({ ...b, hook_event_name: 'SessionEnd' });
  // a first prompt that arrives late is the prompt of that turn, not another one
  const sent = Date.now();
  await new Promise((r) => setTimeout(r, 20));
  hook({ ...b, hook_event_name: 'PreToolUse', ...run });
  await raw('/hook', { ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' }, { at: sent });
  s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.callsTotal], [2, 1, 1]);
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'y' });
  s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.callsTotal], [1, 2, 0], 'the next one is');
  hook({ ...b, hook_event_name: 'SessionEnd' });
  // subagents left in the background can outlive their turn: they start none
  hook({ ...b, hook_event_name: 'PreToolUse', agent_id: 'bg', ...run });
  assert.strictEqual((await state()).turn, undefined);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('many hooks at once: none is lost and none holds Claude', async (t) => {
  const b = { session_id: 'burst' }, times = [];
  const one = (id) => new Promise((ok) => {
    const t0 = performance.now(), c = spawn(process.execPath, [path.join(ROOT, 'hooks/send.js')], { env, stdio: ['pipe', 'ignore', 'ignore'] });
    c.on('close', () => { times.push(performance.now() - t0); ok(); });
    c.stdin.end(JSON.stringify({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Read', tool_use_id: id, tool_input: { file_path: id } }));
  });
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  for (let r = 0; r < 5; r++) await Promise.all(Array.from({ length: 8 }, (_, i) => one(r + '-' + i)));
  assert.strictEqual((await state()).callsTotal, 40);
  times.sort((x, y) => x - y);
  const at = (q) => Math.round(times[Math.ceil(times.length * q) - 1]);
  t.diagnostic('hook, 8 at once: p50 ' + at(0.5) + ' ms, p95 ' + at(0.95) + ' ms, max ' + at(1) + ' ms');
  assert.ok(at(1) < 2500, 'its own limit was never needed');
  times.length = 0;
  for (let i = 0; i < 20; i++) await one('s' + i);
  times.sort((x, y) => x - y);
  t.diagnostic('hook, one by one: p50 ' + at(0.5) + ' ms, p95 ' + at(0.95) + ' ms, max ' + at(1) + ' ms');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a session whose Claude Code is gone leaves, and one that is there stays', async (t) => {
  const idle = () => spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });
  const from = (id, pid, ev) => spawnSync(process.execPath, [path.join(ROOT, 'hooks/send.js')], { input: JSON.stringify({ session_id: id, hook_event_name: ev || 'UserPromptSubmit', prompt: 'x' }), env: { ...env, CLAUDE_PID: String(pid) } });
  const ids = async () => ((await state()).open || []).map((x) => x.id).filter((x) => x.startsWith('pid-')).sort().join();
  const a = idle(), b = idle();
  t.after(() => { a.kill('SIGKILL'); b.kill('SIGKILL'); });
  const gone = (c) => new Promise((ok) => { c.on('exit', ok); c.kill('SIGKILL'); });
  from('pid-closed', a.pid); from('pid-open', b.pid);
  await gone(a);
  from('pid-elsewhere', a.pid); // a number that says nothing here, as from a container: it is not taken for a closed one
  assert.strictEqual(await ids(), 'pid-closed,pid-elsewhere,pid-open');
  for (let i = 0; i < 40 && (await ids()).includes('closed'); i++) await new Promise((r) => setTimeout(r, 200));
  assert.strictEqual(await ids(), 'pid-elsewhere,pid-open');
  await gone(b);
  for (const id of ['pid-elsewhere', 'pid-open']) hook({ session_id: id, hook_event_name: 'SessionEnd' });
  assert.strictEqual(await ids(), '');
});

test('hours without events: it goes only if its Claude Code can not be asked about', () => {
  const r = spawnSync(process.execPath, ['-e', `
    const { handle, snapshot } = require('./bridge/server.js'), real = Date.now;
    handle({ session_id: 'known', hook_event_name: 'PermissionRequest', tool_name: 'Bash' }, { pid: String(process.pid) });
    handle({ session_id: 'unknown', hook_event_name: 'UserPromptSubmit' }, {});
    Date.now = () => real() + 2 * 3600e3;
    const s = snapshot();
    console.log(s.open.map((x) => x.id + x.st).join());
    process.exit();`], { cwd: ROOT, env: { ...env, DEUS_PORT: String(+PORT + 6000) }, encoding: 'utf8' });
  assert.strictEqual(r.stdout.trim(), 'known4', r.stderr);
});

test('a disk without permissions of its own does not leave you without the key', { skip: process.platform === 'win32' && 'permissions are not looked at there' }, () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'deus-fs-'));
  const r = spawnSync(process.execPath, ['-e', `
    const fs = require('fs'), K = require('./bridge/key');
    K.load(); const first = K.keyFor('page');
    fs.chmodSync(K.FILE, 0o644);
    fs.chmodSync = () => { throw Object.assign(new Error('not here'), { code: 'EPERM' }); };
    console.log(K.load(), K.keyFor('page') === first);`], { cwd: ROOT, env: { ...env, HOME: home }, encoding: 'utf8' });
  assert.strictEqual(r.stdout.trim(), 'true true', r.stderr);
});

test('a new key takes over from the old one at once, in a bridge that is running', async (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'deus-new-')), e = { ...env, HOME: home, USERPROFILE: home, DEUS_PORT: String(+PORT + 8000), DEUS_NO_BROWSER: '1' }, url = 'http://127.0.0.1:' + e.DEUS_PORT;
  const open = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'scripts/open.js'), ...a], { env: e, encoding: 'utf8' }).stdout;
  assert.match(open(), /#open=/);
  const pid = +(await fetch(url + '/health')).headers.get('x-deus-pid');
  t.after(() => process.kill(pid));
  const old = open('key').trim(), get = (key, p) => fetch(url + p, { headers: { 'x-deus-key': key } });
  const stream = await get(old, '/events');
  fs.unlinkSync(path.join(home, path.relative(CFG, K.FILE)));
  assert.match(open(), /#open=/, 'it is still the same bridge, not another program');
  assert.strictEqual(+(await fetch(url + '/health')).headers.get('x-deus-pid'), pid);
  assert.deepStrictEqual([(await get(old, '/state')).status, (await get(open('key').trim(), '/state')).status], [401, 200]);
  await Promise.race([stream.text(), new Promise((_, no) => setTimeout(() => no(new Error('the old key is still listening')), 2000).unref())]);
});

test('the last hooks of a session that ended do not bring it back', async () => {
  const b = { session_id: 'back' }, read = { tool_name: 'Read', tool_use_id: 'r', tool_input: { file_path: 'a' } };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...read });
  const at = Date.now();
  hook({ ...b, hook_event_name: 'SessionEnd' });
  await raw('/hook', { ...b, hook_event_name: 'PostToolUse', ...read }, { at });
  assert.ok(!((await state()).open || []).some((x) => x.id === 'back'));
  hook({ ...b, hook_event_name: 'SessionStart', source: 'resume' });
  assert.ok((await state()).open.some((x) => x.id === 'back'), 'opened again, it is back');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('stopping Claude with a message waiting: the new turn is not lost', async () => {
  const b = { session_id: 'esc' }, now = async () => { const s = await state(); return [s.st, s.turn, s.turnOn]; };
  const pause = () => new Promise((r) => setTimeout(r, 20)), send = (ev, at) => raw('/hook', { ...b, hook_event_name: ev, prompt: 'x' }, { at });
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  await pause(); let esc = Date.now(); await pause(); let next = Date.now(); await pause();
  await send('Interrupt', esc); await send('UserPromptSubmit', next); // both on their way at once
  assert.deepStrictEqual(await now(), [1, 2, true]);
  await pause(); esc = Date.now(); await pause(); next = Date.now(); await pause();
  await send('UserPromptSubmit', next); await send('Interrupt', esc); // and the other way round
  assert.deepStrictEqual(await now(), [1, 3, true]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a call that never reports does not keep the scene working', async () => {
  const b = { session_id: 'mute' }, call = (id) => ({ tool_name: 'Bash', tool_use_id: id, tool_input: { command: id } }), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('blocked') }); // by a rule or another hook: nothing says it ended
  await wait(1600);
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('next') });
  hook({ ...b, hook_event_name: 'PostToolUse', ...call('next') });
  await wait(1700);
  assert.strictEqual((await state()).st, 1);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('when the session on the scene ends, the one that takes its place is followed at once', async () => {
  const f = tmp(''), a = { session_id: 'stay', transcript_path: f }, ac = new AbortController();
  const res = await ask('/events?comments=1', { signal: ac.signal }), rd = res.body.getReader();
  let out = '';
  (async () => { try { for (;;) out += Buffer.from((await rd.read()).value).toString(); } catch (e) { /* closed */ } })();
  hook({ ...a, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ session_id: 'leave', hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ session_id: 'leave', hook_event_name: 'SessionEnd' });
  fs.appendFileSync(f, JSON.stringify({ type: 'assistant', uuid: 'a', message: { content: [{ type: 'text', text: 'Still working.' }] } }) + '\n');
  await new Promise((r) => setTimeout(r, 900));
  ac.abort();
  assert.match(out, /Still working/);
  hook({ ...a, hook_event_name: 'SessionEnd' });
});

test('setting the clock back does not make it ignore your turns', () => {
  const r = spawnSync(process.execPath, ['-e', `
    const now = Date.now; let back = 0;
    Date.now = () => now() - back;
    const B = require('./bridge/server'), b = { session_id: 'c' }, out = [];
    const send = (ev, x) => { B.handle({ ...b, hook_event_name: ev, prompt: 'x', ...x }, {}, Date.now()); const s = B.snapshot(); out.push([s.st, s.turn, s.calls.length]); };
    const call = { tool_name: 'Read', tool_use_id: 'r', tool_input: { file_path: 'a' } };
    send('UserPromptSubmit'); send('PreToolUse', call); send('PostToolUse', call);
    back = 3600e3; // in the middle of the turn
    send('Stop'); send('UserPromptSubmit'); send('Stop');
    console.log(JSON.stringify(out)); process.exit();`], { cwd: ROOT, env: { ...env, DEUS_PORT: String(+PORT + 9000) }, encoding: 'utf8' });
  assert.deepStrictEqual(JSON.parse(r.stdout || '0'), [[1, 1, 0], [2, 1, 1], [2, 1, 1], [3, 1, 1], [1, 2, 0], [3, 2, 0]], r.stderr);
});

test('what a turn left on its way does not start it again', async () => {
  const pause = () => new Promise((r) => setTimeout(r, 20)), read = { tool_name: 'Read', tool_use_id: 'r', tool_input: { file_path: 'a' } };
  // the bridge started with the last hooks of a turn, and the end got here first
  const b = { session_id: 'tail' }, at = Date.now(); await pause();
  hook({ ...b, hook_event_name: 'Stop' });
  await raw('/hook', { ...b, hook_event_name: 'PostToolUse', ...read }, { at });
  assert.deepStrictEqual([(await state()).st, (await state()).turnOn], [3, undefined]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
  // Esc while a call was starting
  const c = { session_id: 'tail2' };
  hook({ ...c, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  await pause(); const call = Date.now(); await pause();
  hook({ ...c, hook_event_name: 'Interrupt' });
  await raw('/hook', { ...c, hook_event_name: 'PreToolUse', ...read }, { at: call });
  assert.deepStrictEqual([(await state()).st, (await state()).turnOn], [0, false]);
  hook({ ...c, hook_event_name: 'SessionEnd' });
  // the report of a background subagent, slower than the answer to it
  const d = { session_id: 'tail3' };
  hook({ ...d, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  await pause(); const note = Date.now(); await pause();
  hook({ ...d, hook_event_name: 'Stop' });
  await raw('/hook', { ...d, hook_event_name: 'UserPromptSubmit', prompt: '<task-notification>\n<tool-use-id>z</tool-use-id>' }, { at: note });
  assert.deepStrictEqual([(await state()).st, (await state()).turnOn], [3, false]);
  hook({ ...d, hook_event_name: 'SessionEnd' });
});

test('a subagent Claude waits for keeps the scene working, however late the next one started', async () => {
  const b = { session_id: 'crew' }, call = (id) => ({ tool_name: 'Agent', tool_use_id: id, tool_input: { description: id } }), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('one') });
  hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 'a1' });
  await wait(1600); // its long instructions take a while to be written
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('two') });
  hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 'a2' });
  hook({ ...b, hook_event_name: 'SubagentStop', agent_id: 'a2' });
  hook({ ...b, hook_event_name: 'PostToolUse', ...call('two') });
  await wait(1700);
  assert.strictEqual((await state()).st, 2);
  hook({ ...b, hook_event_name: 'SubagentStop', agent_id: 'a1' });
  hook({ ...b, hook_event_name: 'PostToolUse', ...call('one') });
  await wait(1700);
  assert.strictEqual((await state()).st, 1);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('an update reaches the status line of every config folder, not only that of the bridge', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deus-two-')), copy = path.join(dir, 'deus-ex-machina', 'statusline.js'), none = fs.mkdtempSync(path.join(os.tmpdir(), 'deus-none-'));
  fs.mkdirSync(path.dirname(copy)); fs.writeFileSync(copy, '// the one of an older version');
  for (const config of [dir, none]) await raw('/hook', { session_id: 'two', hook_event_name: 'SessionStart', source: 'startup' }, { at: Date.now(), env: { config } });
  await state();
  assert.strictEqual(fs.readFileSync(copy, 'utf8'), fs.readFileSync(path.join(ROOT, 'scripts/statusline.js'), 'utf8'));
  assert.deepStrictEqual(fs.readdirSync(none), [], 'nothing where /deus-context was never run');
  hook({ session_id: 'two', hook_event_name: 'SessionEnd' });
});

test('a call that fails as the turn ends is still marked', async () => {
  const b = { session_id: 'cut' }, read = { tool_name: 'Read', tool_use_id: 'r', tool_input: { file_path: 'a' } };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...read });
  const at = Date.now();
  hook({ ...b, hook_event_name: 'Stop' });
  await raw('/hook', { ...b, hook_event_name: 'PostToolUseFailure', error: 'gone', ...read }, { at });
  const s = await state();
  assert.deepStrictEqual([s.st, s.calls[0][0], s.sum.fails], [3, 'r!', ['Read · a']]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a prompt slower than its whole turn still counts', async () => {
  const b = { session_id: 'slow' }, pause = () => new Promise((r) => setTimeout(r, 20));
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'Stop' });
  await pause(); const at = Date.now(); await pause();
  hook({ ...b, hook_event_name: 'Stop' });
  await raw('/hook', { ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' }, { at });
  const s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.turnOn, s.endBy, s.past.length], [3, 2, false, 'done', 2]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('the transcript tells when a call is over, for those no hook reports and those that start apart', async () => {
  const file = tmp(''), b = { session_id: 'told', transcript_path: file }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const call = (id, name = 'Bash') => ({ tool_name: name, tool_use_id: id, tool_input: name === 'Bash' ? { command: id } : { url: 'https://a.b/' + id } });
  const result = (id, bad) => fs.appendFileSync(file, JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', content: 'x', is_error: !!bad, tool_use_id: id }] } }) + '\n');
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  // a long one, with another that starts later and ends before
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('long', 'WebFetch') });
  await wait(1600);
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('short', 'WebFetch') });
  result('short');
  hook({ ...b, hook_event_name: 'PostToolUse', ...call('short', 'WebFetch') });
  await wait(1700);
  let s = await state();
  assert.strictEqual(s.st, 2);
  result('long');
  hook({ ...b, hook_event_name: 'PostToolUse', ...call('long', 'WebFetch') });
  // one that works and one that a rule blocks, together
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('ok') });
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('blocked') });
  result('ok'); result('blocked', true);
  hook({ ...b, hook_event_name: 'PostToolUse', ...call('ok') });
  await wait(1700);
  s = await state();
  assert.deepStrictEqual([s.st, s.calls.map((c) => c[0])], [1, ['w', 'w', 'b', 'b']]);
  // you say no to a permission: nothing to answer any more
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('no') });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...call('no') });
  assert.strictEqual((await state()).st, 4);
  result('no', true);
  s = await state();
  assert.deepStrictEqual([s.st, s.alert], [2, null]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a background subagent whose launch is reported after Claude stops is waited for', async () => {
  const file = tmp(''), b = { session_id: 'bg2', transcript_path: file }, pause = (ms = 20) => new Promise((r) => setTimeout(r, ms)), call = { tool_name: 'Agent', tool_use_id: 'g', tool_input: { description: 'look around' } };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...call });
  hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 'ag' });
  const at = Date.now();
  fs.writeFileSync(file, JSON.stringify({ type: 'user', message: { content: [{ tool_use_id: 'g', type: 'tool_result', content: 'launched' }] } }) + '\n');
  await state(); await pause(1600); // the transcript has told, its hook still hasn't
  hook({ ...b, hook_event_name: 'Stop' });
  let s = await state();
  assert.deepStrictEqual([s.st, s.turnOn, s.crew.filter((c) => !c.ses).map((c) => c.st)], [2, true, [1]]);
  await raw('/hook', { ...b, hook_event_name: 'PostToolUse', ...call, tool_response: { status: 'async_launched' } }, { at });
  hook({ ...b, hook_event_name: 'SubagentStop', agent_id: 'ag' });
  const note = Date.now(); await pause();
  hook({ ...b, hook_event_name: 'Stop' });
  await raw('/hook', { ...b, hook_event_name: 'UserPromptSubmit', prompt: '<task-notification>\n<tool-use-id>g</tool-use-id>' }, { at: note });
  s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.turnOn, s.endBy], [3, 1, false, 'done'], 'and once it has reported and Claude has answered, it is done');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a prompt slower than the launch of a background subagent does not lose it, nor does what the last turn left count in this one', async () => {
  const b = { session_id: 'mix' }, pause = () => new Promise((r) => setTimeout(r, 20)), call = { tool_name: 'Agent', tool_use_id: 'g', tool_input: { description: 'look around' } }, edit = { tool_name: 'Edit', tool_use_id: 'e', tool_input: { file_path: '/a/old.ts' } };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...edit });
  const last = Date.now(); await pause();
  hook({ ...b, hook_event_name: 'Stop' });
  await pause(); const at = Date.now(); await pause();
  hook({ ...b, hook_event_name: 'PreToolUse', ...call });
  hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 'ag' });
  hook({ ...b, hook_event_name: 'PostToolUse', ...call, tool_response: { status: 'async_launched' } });
  await raw('/hook', { ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' }, { at });
  await raw('/hook', { ...b, hook_event_name: 'PostToolUse', ...edit, tool_response: { structuredPatch: [{ lines: ['+a'] }] } }, { at: last });
  hook({ ...b, hook_event_name: 'Stop' });
  let s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.turnOn], [2, 2, true]);
  hook({ ...b, hook_event_name: 'Interrupt' });
  s = await state();
  assert.strictEqual(s.sum, null);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a session that is not on the scene is looked at too', async () => {
  const file = tmp(''), b = { session_id: 'aside', transcript_path: file }, call = { tool_name: 'Bash', tool_use_id: 'no', tool_input: { command: 'rm x' } };
  const aside = async () => (await state()).open.find((x) => x.id === 'aside');
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...call });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...call });
  hook({ session_id: 'front', hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  let s = await aside();
  assert.deepStrictEqual([s.st, s.on], [4, false]);
  fs.writeFileSync(file, JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', content: 'no', is_error: true, tool_use_id: 'no' }] } }) + '\n');
  s = await aside();
  assert.deepStrictEqual([s.st, s.ask], [2, undefined], 'you said no: it no longer asks');
  for (const session_id of ['aside', 'front']) hook({ session_id, hook_event_name: 'SessionEnd' });
});

test('an event sealed as the bridge was starting is sent again, once', async () => {
  const got = [], port = String(+PORT + 9500);
  const run = async (...codes) => {
    got.length = 0;
    const s = http.createServer((q, r) => { const parts = []; q.on('data', (c) => parts.push(c)); q.on('end', () => { got.push(Buffer.concat(parts)); r.writeHead(codes[got.length - 1] || 500); r.end(); }); });
    await new Promise((ok) => s.listen(+port, '127.0.0.1', ok));
    const c = spawn(process.execPath, [path.join(ROOT, 'hooks/send.js')], { env: { ...env, DEUS_PORT: port }, stdio: ['pipe', 'pipe', 'inherit'] });
    c.stdin.end(JSON.stringify({ session_id: 'x', hook_event_name: 'Stop' }));
    let out = ''; c.stdout.on('data', (x) => { out += x; });
    const code = await new Promise((ok) => c.on('close', ok));
    s.closeAllConnections?.(); await new Promise((ok) => s.close(ok));
    assert.deepStrictEqual([code, out], [0, '']);
    return got.length;
  };
  assert.strictEqual(await run(401, 204), 2);
  assert.ok(!got[0].equals(got[1]), 'sealed anew');
  assert.strictEqual(await run(401, 401), 2, 'and no more');
  assert.strictEqual(await run(204), 1);
});

test('a permission stays in sight while others start, and goes when you say no', async () => {
  const file = tmp(''), b = { session_id: 'perm', transcript_path: file }, call = (id, name = 'WebFetch') => ({ tool_name: name, tool_use_id: id, tool_input: { url: 'https://' + id + '.dev/', file_path: id } });
  const no = (f, id) => fs.appendFileSync(f, JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', content: 'no', is_error: true, tool_use_id: id }] } }) + '\n');
  const { tool_use_id, ...asks } = call('one'); // Claude Code doesn't say which call it is about
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('one') });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...asks });
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('two', 'Read') });
  let s = await state();
  assert.deepStrictEqual([s.st, s.alert && s.alert.what], [4, 'WebFetch · one.dev']);
  no(file, 'one');
  s = await state();
  assert.deepStrictEqual([s.st, s.alert], [2, null]);
  // a subagent keeps its calls in a file the bridge doesn't open: you said no once it goes on
  const a = { agent_id: 'a7', agent_type: 'Explore' }, { tool_use_id: x, ...asks2 } = call('three');
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: 'ag', tool_input: { description: 'look' } });
  hook({ ...b, hook_event_name: 'SubagentStart', ...a });
  hook({ ...b, hook_event_name: 'PreToolUse', ...a, ...call('three') });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...a, ...asks2 });
  await new Promise((r) => setTimeout(r, 1100));
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('four', 'Read') });
  s = await state();
  assert.deepStrictEqual([s.st, s.crew.find((c) => !c.ses).st], [4, 4]);
  hook({ ...b, hook_event_name: 'PreToolUse', ...a, ...call('five', 'Read') });
  s = await state();
  assert.deepStrictEqual([s.st, s.alert, s.crew.find((c) => !c.ses).st], [2, null, 2]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('the transcript is trusted from the first call of a session', async () => {
  const file = tmp(''), b = { session_id: 'first', transcript_path: file }, call = (id) => ({ tool_name: 'WebFetch', tool_use_id: id, tool_input: { url: 'https://' + id + '.dev/' } });
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  fs.appendFileSync(file, JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'one', name: 'WebFetch', input: {} }] } }) + '\n');
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('one') });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...call('one') });
  await state();
  await new Promise((r) => setTimeout(r, 1100));
  hook({ ...b, hook_event_name: 'PreToolUse', ...call('two') });
  assert.strictEqual((await state()).st, 4, 'it was asked for with the other one, though it took longer to write');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a question that Esc took away does not come back', async () => {
  const b = { session_id: 'gone' }, call = { tool_name: 'WebFetch', tool_use_id: 'w', tool_input: { url: 'https://a.dev/' } };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...call });
  const at = Date.now(); await new Promise((r) => setTimeout(r, 20));
  hook({ ...b, hook_event_name: 'Interrupt' });
  await raw('/hook', { ...b, hook_event_name: 'PermissionRequest', ...call }, { at });
  const s = await state();
  assert.deepStrictEqual([s.st, s.alert], [0, null]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a turn counts after a very short one, though its prompt is slower than its first call', async () => {
  const b = { session_id: 'brief' }, pause = (ms) => new Promise((r) => setTimeout(r, ms));
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'Stop' });
  await pause(20); const at = Date.now(); await pause(400);
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Read', tool_use_id: 'r', tool_input: { file_path: 'a' } });
  await raw('/hook', { ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' }, { at });
  const s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.callsTotal], [2, 2, 1]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a turn starts though the calls of the last one look newer, as when the clock is set back', async () => {
  const b = { session_id: 'back' }, call = { tool_name: 'Read', tool_use_id: 'r', tool_input: { file_path: 'a' } };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  await new Promise((r) => setTimeout(r, 400));
  hook({ ...b, hook_event_name: 'PreToolUse', ...call });
  hook({ ...b, hook_event_name: 'PostToolUse', ...call });
  const now = Date.now(), t = (ms) => ({ at: now - ms });
  await raw('/hook', { ...b, hook_event_name: 'Stop' }, t(250));
  assert.strictEqual((await state()).st, 3);
  await raw('/hook', { ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' }, t(200));
  const s = await state();
  assert.deepStrictEqual([s.st, s.turnOn, s.turn], [1, true, 2]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('with several permissions waiting, it asks until the last one is answered', async () => {
  const b = { session_id: 'many' }, run = { tool_name: 'Bash', tool_input: { command: 'npm test' } }, see = async () => { const s = await state(); return [s.st, s.alert && s.alert.what]; };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  for (const id of ['a1', 'a2', 'a3']) {
    hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: 't' + id, tool_input: { description: id } });
    hook({ ...b, hook_event_name: 'SubagentStart', agent_id: id });
    hook({ ...b, hook_event_name: 'PreToolUse', agent_id: id, tool_use_id: 'r' + id, ...run });
    hook({ ...b, hook_event_name: 'PermissionRequest', agent_id: id, ...run });
  }
  const yes = (id) => hook({ ...b, hook_event_name: 'PostToolUse', agent_id: id, tool_use_id: 'r' + id, ...run, tool_response: { stdout: '' } });
  assert.deepStrictEqual(await see(), [4, 'Bash · npm test']);
  yes('a3'); // in whatever order, and though they ask for the same
  assert.deepStrictEqual(await see(), [4, 'Bash · npm test']);
  yes('a1');
  assert.deepStrictEqual(await see(), [4, 'Bash · npm test']);
  yes('a2');
  assert.deepStrictEqual(await see(), [2, null]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a subagent stops asking when its transcript grows, which is only looked at from outside', async () => {
  const file = tmp(''), dir = path.join(file.replace(/\.jsonl$/, ''), 'subagents'), b = { session_id: 'grow', transcript_path: file }, a = { agent_id: 'g1' }, run = { tool_name: 'Bash', tool_input: { command: 'npm test' } }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  fs.mkdirSync(dir, { recursive: true });
  const own = path.join(dir, 'agent-g1.jsonl');
  fs.writeFileSync(own, 'x'.repeat(100));
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: 'ag', tool_input: { description: 'look' } });
  hook({ ...b, hook_event_name: 'SubagentStart', ...a });
  hook({ ...b, hook_event_name: 'PreToolUse', ...a, tool_use_id: 't', ...run });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...a, ...run });
  fs.appendFileSync(own, 'the call itself, written a little later');
  const see = async () => { const s = await state(); return [s.st, s.alert && s.alert.what, s.crew.find((c) => !c.ses).st]; };
  assert.deepStrictEqual(await see(), [4, 'Bash · npm test', 4]);
  await wait(700);
  await state();
  await wait(300);
  assert.deepStrictEqual(await see(), [4, 'Bash · npm test', 4], 'nothing is written while it waits for you');
  fs.appendFileSync(own, 'you said no');
  assert.deepStrictEqual(await see(), [2, null, 1]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('Esc ends the subagents that were asking even if the next prompt gets here first', async () => {
  const b = { session_id: 'escsub' }, a = { agent_id: 'e1' }, run = { tool_name: 'Bash', tool_input: { command: 'npm test' } };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: 'ag', tool_input: { description: 'look' } });
  hook({ ...b, hook_event_name: 'SubagentStart', ...a });
  hook({ ...b, hook_event_name: 'PreToolUse', ...a, tool_use_id: 't', ...run });
  hook({ ...b, hook_event_name: 'PermissionRequest', ...a, ...run });
  await new Promise((r) => setTimeout(r, 50));
  const at = Date.now(); await new Promise((r) => setTimeout(r, 20));
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'y' });
  await raw('/hook', { ...b, hook_event_name: 'Interrupt' }, { at });
  const s = await state();
  assert.deepStrictEqual([s.st, s.alert, s.turnOn, s.turn, s.crew.find((c) => !c.ses).st], [1, null, true, 2, 3]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('a turn counts even if its prompt gets here after the next one', async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), late = async (b, first) => { // a short turn, whose prompt takes longer than the turn, and the next one
    await wait(20); const at = Date.now(); await wait(20);
    if (first) hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Read', tool_use_id: 'r', tool_input: { file_path: 'a' } });
    hook({ ...b, hook_event_name: 'Stop' });
    hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'next' });
    const before = await state();
    await raw('/hook', { ...b, hook_event_name: 'UserPromptSubmit', prompt: 'short' }, { at });
    return [before, await state()];
  };
  const b = { session_id: 'short' };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'Stop' });
  let [, s] = await late(b);
  assert.deepStrictEqual([s.st, s.turn, s.turnOn, s.past.length], [1, 3, true, 2]);
  hook({ ...b, hook_event_name: 'Stop' });
  assert.deepStrictEqual((await state()).past.map((x) => x[0]), [1, 2, 3]);
  hook({ ...b, hook_event_name: 'SessionEnd' });
  // a short turn after one you stopped: only the short one leaves a star
  const d = { session_id: 'short3' };
  hook({ ...d, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...d, hook_event_name: 'Interrupt' });
  [, s] = await late(d);
  assert.deepStrictEqual([s.turn, s.past], [3, [[1, 'o', 0]]]);
  hook({ ...d, hook_event_name: 'SessionEnd' });
  // one that waits for a background subagent when its prompt gets here
  const e = { session_id: 'short4' }, launch = { tool_name: 'Agent', tool_use_id: 'ag', tool_input: { description: 'look' } };
  hook({ ...e, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...e, hook_event_name: 'Interrupt' });
  await wait(20); const at = Date.now(); await wait(20);
  hook({ ...e, hook_event_name: 'PreToolUse', ...launch });
  hook({ ...e, hook_event_name: 'SubagentStart', agent_id: 'w1' });
  hook({ ...e, hook_event_name: 'PostToolUse', ...launch, tool_response: { status: 'async_launched' } });
  hook({ ...e, hook_event_name: 'Stop' });
  await raw('/hook', { ...e, hook_event_name: 'UserPromptSubmit', prompt: 'y' }, { at });
  s = await state();
  assert.deepStrictEqual([s.st, s.turn, s.turnOn, s.callsTotal], [2, 2, true, 1]);
  hook({ ...e, hook_event_name: 'SessionEnd' });
  // the bridge had already counted it, from its first call
  const c = { session_id: 'short2' };
  hook({ ...c, hook_event_name: 'SessionStart' });
  [, s] = await late(c, true);
  assert.deepStrictEqual([s.st, s.turn], [1, 2]);
  hook({ ...c, hook_event_name: 'SessionEnd' });
});

test('the transcript is read once: after that, only what is new', () => {
  const C = require('../bridge/context.js'), J = (o) => JSON.stringify(o) + '\n', reply = (model, n) => J({ type: 'assistant', message: { model, usage: { input_tokens: n } } });
  const file = tmp('big.jsonl'), compact = J({ type: 'system', subtype: 'compact_boundary' }), context = J({ type: 'user', message: { content: '<local-command-stdout>## Context Usage\n**Tokens:** 20k / 400k (5%)</local-command-stdout>' } });
  fs.writeFileSync(file, reply('one', 5) + J({ type: 'user', message: { content: 'x'.repeat(9e5) } }) + reply('one', 10));
  let bytes = 0, r = null; const real = fs.readSync, facts = () => [r.model, r.tokens, r.window];
  const read = (add) => { fs.appendFileSync(file, add); bytes = 0; r = C.readTranscript(file, [], r); return facts(); };
  fs.readSync = (...a) => { const n = real(...a); bytes += n; return n; };
  try {
    assert.deepStrictEqual(read(''), ['one', 10, null]);
    assert.ok(bytes > 9e5);
    const line = reply('two', 20);
    assert.deepStrictEqual(read(line.slice(0, 30)), [null, null, null], 'half a line says nothing yet');
    assert.deepStrictEqual(read(line.slice(30)), ['two', 20, null]);
    assert.ok(bytes < 1000, 'read ' + bytes);
    assert.deepStrictEqual(read(context), [null, null, 400000]);
    assert.deepStrictEqual(read(reply('one', 30) + compact), ['one', 0, 0], 'another model: that size is not its own');
    assert.deepStrictEqual(read(reply('two', 40)), ['two', 40, 400000]);
    fs.writeFileSync(file, reply('new', 7));
    assert.deepStrictEqual(read(''), ['new', 7, null], 'another file in its place');
  } finally { fs.readSync = real; }
});

test('a call that reports after the turn ended does not hold the scene', async () => {
  const b = { session_id: 'late' }, read = { tool_name: 'Read', tool_use_id: 'r', tool_input: { file_path: '/a/x.ts' } };
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: 't', tool_input: { description: 't' } });
  hook({ ...b, hook_event_name: 'PostToolUse', tool_name: 'Agent', tool_use_id: 't', tool_input: {}, tool_response: { status: 'async_launched' } });
  hook({ ...b, hook_event_name: 'SubagentStart', agent_id: 'ag' });
  hook({ ...b, hook_event_name: 'PreToolUse', ...read });
  hook({ ...b, hook_event_name: 'SubagentStop', agent_id: 'ag' });
  hook({ ...b, hook_event_name: 'Stop' }); // done in 3 s, unless the report comes
  hook({ ...b, hook_event_name: 'PostToolUse', ...read });
  await new Promise((r) => setTimeout(r, 3200));
  assert.strictEqual((await state()).st, 3);
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('keeps the steps of the last turn for the replay, and only those', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deus-')), tr = path.join(dir, 't.jsonl');
  const text = (id, x) => fs.appendFileSync(tr, JSON.stringify({ type: 'assistant', uuid: id, message: { id, content: [{ type: 'text', text: x }] } }) + '\n');
  text('m0', 'From before');
  const page = new AbortController(); // a page with Comments on
  await ask('/events?comments=1', { signal: page.signal });
  const b = { session_id: 'rp1', cwd: '/x/rp', transcript_path: tr };
  const turn = (id, cmd) => {
    hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'secret prompt' });
    text(id, 'Words ' + id);
    hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_use_id: id, tool_input: { command: cmd } });
    hook({ ...b, hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_use_id: id, tool_input: { command: cmd }, tool_response: { stdout: 'secret output' } });
  };
  turn('m1', 'ls'); hook({ ...b, hook_event_name: 'Stop' });
  const s = await state();
  assert.ok(s.tape);
  const get = async () => (await ask('/replay?comments=1')).json();
  let t = await get();
  assert.strictEqual(t.id, s.tape);
  const f = t.frames;
  assert.strictEqual(f[0].d.st, 1); assert.strictEqual(f[f.length - 1].d.st, 3); assert.ok(f.some((x) => x.d.st === 2));
  assert.ok(f.every((x, i) => !i || x.at >= f[i - 1].at));
  assert.strictEqual(f[0].say && f[0].say.x, null, 'the previous turn is not quoted'); assert.strictEqual(f[f.length - 1].say.x, 'Words m1');
  assert.ok(!/secret/.test(JSON.stringify(t)), 'no prompts, no outputs');
  turn('m2', 'pwd'); // still running: the finished one stays available
  assert.strictEqual((await get()).id, t.id); assert.strictEqual((await state()).tape, t.id);
  hook({ ...b, hook_event_name: 'Stop' }); await state();
  assert.notStrictEqual((await get()).id, t.id);
  page.abort();
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('comments are read only when a page asks, and dropped when it stops', async () => {
  const f = tmp('words.jsonl'), b = { session_id: 'w1', transcript_path: f };
  fs.writeFileSync(f, JSON.stringify({ type: 'assistant', uuid: 'a', message: { model: 'claude-opus-5-6', usage: { input_tokens: 1000 }, content: [{ type: 'text', text: 'Hush hush.' }] } }) + '\n');
  const listen = async (q) => { // everything a page gets in its first moments
    const ac = new AbortController(), res = await ask('/events' + q, { signal: ac.signal }), rd = res.body.getReader();
    let out = '';
    const stop = setTimeout(() => ac.abort(), 700);
    try { for (;;) { const { value, done } = await rd.read(); if (done) break; out += Buffer.from(value).toString(); } } catch (e) { /* aborted */ }
    clearTimeout(stop);
    return out;
  };
  const replay = async (q) => (await ask('/replay' + q)).text();
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: { file_path: 'a' } });
  assert.doesNotMatch(await listen(''), /Hush|event: feed/);
  assert.match(await listen('?comments=1'), /event: feed[\s\S]*Hush hush/);
  fs.appendFileSync(f, JSON.stringify({ type: 'assistant', uuid: 'b', message: { model: 'claude-opus-5-6', usage: { input_tokens: 2000 }, content: [{ type: 'text', text: 'Still here.' }] } }) + '\n');
  const on = listen('?comments=1');
  await new Promise((r) => setTimeout(r, 200));
  hook({ ...b, hook_event_name: 'Stop' });
  await on;
  assert.match(await replay('?comments=1'), /Still here/);
  assert.doesNotMatch(await replay(''), /Still here/);
  await listen('');
  assert.doesNotMatch(await replay('?comments=1'), /Still here/, 'gone once it is turned off');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test("each subagent's result, its words only with comments on, and /clear", async () => {
  const b = { session_id: 'team', transcript_path: tmp('team.jsonl'), cwd: '/x/app' }, http = require('http');
  fs.writeFileSync(b.transcript_path, '');
  const open = (q) => new Promise((ok) => { const c = { d: [], end: () => r.destroy() }; let buf = ''; const r = http.get(base + '/events' + q, { headers: { 'x-deus-key': K.keyFor('page') } }, (res) => { res.on('data', (x) => { buf += x; let i; while ((i = buf.indexOf('\n\n')) >= 0) { const m = buf.slice(0, i); buf = buf.slice(i + 2); if (m.startsWith('data: ')) c.d.push(JSON.parse(m.slice(6))); } }); ok(c); }); r.on('error', () => {}); });
  const run = (say, id) => {
    hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'x' });
    hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_use_id: 't1', tool_input: { description: 'Review the tests' } });
    hook({ ...b, hook_event_name: 'SubagentStart', agent_id: id, agent_type: 'general-purpose' });
    hook({ ...b, hook_event_name: 'PreToolUse', agent_id: id, tool_name: 'Read', tool_use_id: 'r1', tool_input: { file_path: '/x/a.js' } });
    hook({ ...b, hook_event_name: 'PostToolUseFailure', agent_id: id, tool_name: 'Read', tool_use_id: 'r1', tool_input: {} });
    hook({ ...b, hook_event_name: 'SubagentStop', agent_id: id, last_assistant_message: say });
    hook({ ...b, hook_event_name: 'PostToolUse', tool_name: 'Agent', tool_use_id: 't1', tool_input: {} });
    hook({ ...b, hook_event_name: 'Stop' });
  };
  run('Secret report', 'g1');
  let s = await state();
  assert.deepStrictEqual(s.past, [[1, 'a', 1]], 'a finished turn leaves a star');
  assert.deepStrictEqual(s.team.map((x) => [x.name, x.n, x.bad, x.say]), [['Review the tests', 1, 1, undefined]], 'not read while nobody asked');
  const yes = await open('?comments=1'), no = await open('');
  await new Promise((r) => setTimeout(r, 150));
  run('## Report\n\n**All** good', 'g2');
  await state();
  await new Promise((r) => setTimeout(r, 150));
  assert.strictEqual(yes.d.at(-1).team[0].say, 'All good');
  assert.ok(!JSON.stringify(no.d).includes('"say"'), 'pages without comments never get it');
  assert.strictEqual((await state()).team[0].say, undefined);
  assert.ok(!(await (await ask('/replay')).text()).includes('"say":"All good"'));
  assert.ok((await (await ask('/replay?comments=1')).text()).includes('"say":"All good"'));
  hook({ ...b, hook_event_name: 'SessionEnd', reason: 'clear' });
  hook({ ...b, session_id: 'team2', hook_event_name: 'SessionStart', source: 'clear' });
  await state();
  await new Promise((r) => setTimeout(r, 150));
  assert.strictEqual(no.d.filter((x) => x.clear).length, 1, 'the page is told once');
  assert.strictEqual((await state()).clear, undefined, 'said once');
  assert.deepStrictEqual((await state()).past, [], '/clear takes the stars');
  yes.end(); no.end();
  hook({ ...b, session_id: 'team2', hook_event_name: 'SessionEnd' });
});

const post = (url, body) => ask(url, { method: 'POST', body: JSON.stringify(body) });
test('several sessions: the scene follows the latest, or stays on the chosen one', async () => {
  const a = { session_id: 'pin-a', cwd: '/x/one' }, b = { session_id: 'pin-b', cwd: '/x/two' };
  hook({ ...a, hook_event_name: 'UserPromptSubmit', prompt: 'hi' });
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'hi' });
  let s = await state();
  assert.strictEqual(s.proj, 'two'); assert.strictEqual(s.pin, false);
  await post('/pin', { id: 'pin-a' });
  hook({ ...b, hook_event_name: 'PermissionRequest', tool_name: 'Bash', tool_input: { command: 'ls' } });
  s = await state();
  assert.strictEqual(s.proj, 'one'); assert.strictEqual(s.pin, true); assert.strictEqual(s.st, 1);
  const other = s.open.find((x) => x.id === 'pin-b');
  assert.ok(other.ask && !other.on, 'the other one is still seen waiting');
  await post('/pin', { id: 'nobody' });
  assert.strictEqual((await state()).proj, 'one', 'an unknown session changes nothing');
  // /clear ends the session and starts another: the pin goes with it
  hook({ ...a, hook_event_name: 'SessionEnd', reason: 'clear' });
  hook({ ...a, session_id: 'pin-a2', hook_event_name: 'SessionStart', source: 'clear' });
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'more' });
  s = await state();
  assert.strictEqual(s.proj, 'one'); assert.strictEqual(s.pin, true);
  await post('/pin', { id: null });
  assert.strictEqual((await state()).proj, 'two', 'back to the latest');
  await post('/pin', { id: 'pin-a2' });
  hook({ ...a, session_id: 'pin-a2', hook_event_name: 'SessionEnd', reason: 'other' });
  s = await state();
  assert.strictEqual(s.proj, 'two'); assert.strictEqual(s.pin, false);
  hook({ ...b, hook_event_name: 'SessionEnd' });
  const r = await fetch(base + '/pin', { method: 'POST', headers: { origin: 'https://evil.example' }, body: '{}' });
  assert.strictEqual(r.status, 403);
});
