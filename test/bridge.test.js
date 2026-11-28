'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PORT = String(17000 + Math.floor(Math.random() * 2000));
const ROOT = path.join(__dirname, '..');
const env = { ...process.env, DEUS_PORT: PORT, DEUS_QUIET: '1', DEUS_NO_AUTOSTART: '1' };
const base = 'http://127.0.0.1:' + PORT;
let srv;

function hook(payload) {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'hooks/send.js')], { input: JSON.stringify(payload), env });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout.length, 0, 'hook must not print to stdout');
}
const state = async () => (await fetch(base + '/state')).json();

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
  assert.match(html, /window\.DEUS_BRIDGE=1/);
  assert.match(html, /<title>Deus Ex Machina<\/title>/);
  const ac = new AbortController();
  const res = await fetch(base + '/events', { signal: ac.signal });
  const rd = res.body.getReader();
  let buf = '';
  const next = async () => { while (!/data: .*\n\n/.test(buf)) buf += Buffer.from((await rd.read()).value).toString(); const m = buf.match(/data: (.*)\n\n/); buf = buf.slice(m.index + m[0].length); return JSON.parse(m[1]); };
  await next();
  hook({ session_id: 's2', hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: { file_path: '/a/b/auth.ts' } });
  const d = await next();
  assert.strictEqual(d.st, 2); assert.strictEqual(d.tool, 'Read · auth.ts');
  ac.abort();
});

test('rejects hook posts from foreign web origins', async () => {
  const r = await fetch(base + '/hook', { method: 'POST', headers: { origin: 'https://evil.example' }, body: '{}' });
  assert.strictEqual(r.status, 403);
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

test('ultracode is session-scoped: /effort toggles it, keywords light a single turn', async () => {
  const b = { session_id: 'u1', cwd: '/x/u' };
  const st = async () => (await state()).ultra;
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'fix the login bug' });
  assert.strictEqual(await st(), false);
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: '/effort ultracode on' });
  assert.strictEqual(await st(), true);
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'migrate the whole API to v2' });
  assert.strictEqual(await st(), true, 'stays on across turns');
  const s = await state();
  assert.ok(!JSON.stringify(s).includes('migrate'), 'prompt must not leak');
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: '/effort ultracode off' });
  assert.strictEqual(await st(), false);
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'ultrathink about this one' });
  assert.strictEqual(await st(), true, 'keyword lights this turn');
  hook({ ...b, hook_event_name: 'UserPromptSubmit', prompt: 'thanks' });
  assert.strictEqual(await st(), false, 'and only this turn');
  hook({ ...b, hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: {}, effort: 'ultracode' });
  assert.strictEqual(await st(), true, 'payload field wins when present');
  hook({ ...b, hook_event_name: 'SessionEnd' });
});

test('ultracode set in the transcript is picked up', async () => {
  const tr = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'deus-')), 't.jsonl');
  fs.writeFileSync(tr, JSON.stringify({ type: 'user', message: { content: '<command-name>/effort</command-name><command-args>ultracode on</command-args>' } }) + '\n');
  hook({ session_id: 'u2', transcript_path: tr, hook_event_name: 'UserPromptSubmit', prompt: 'go' });
  assert.strictEqual((await state()).ultra, true);
  fs.appendFileSync(tr, JSON.stringify({ type: 'user', message: { content: '<command-name>/effort</command-name><command-args>ultracode off</command-args>' } }) + '\n');
  hook({ session_id: 'u2', transcript_path: tr, hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: {} });
  assert.strictEqual((await state()).ultra, false);
  hook({ session_id: 'u2', hook_event_name: 'SessionEnd' });
});
