#!/usr/bin/env node
// Deus Ex Machina — local bridge.
// Receives Claude Code hook events on POST /hook, turns them into a visual
// state and streams it to the page over Server-Sent Events on GET /events.
// Zero dependencies. Listens on 127.0.0.1 only; nothing leaves the machine.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const C = require('./context');
const VERSION = require('../package.json').version;

const PORT = +(process.env.DEUS_PORT || 7777);
const HOST = process.env.DEUS_HOST || '127.0.0.1';
const PAGE = path.join(__dirname, '..', 'web', 'index.html');
const QUIET = !!process.env.DEUS_QUIET;

// Visual states, matching the page: 0 idle, 1 thinking, 2 tools, 3 done, 4 attention, 5 compacting
const ST = { IDLE: 0, THINK: 1, TOOL: 2, DONE: 3, ALERT: 4, COMPACT: 5 };
const AGENT_TOOLS = new Set(['Task', 'Agent']);
// Ultracode: a session-scoped Claude Code setting (`/effort ultracode on|off`,
// `claude --effort ultracode`). Detected from the `/effort` command in the prompt
// or the transcript, the `ultracode` key in settings.json, and DEUS_ULTRA=1 for
// sessions started with the CLI flag. The hook's own `effort.level` never says
// "ultracode" (it reports xhigh, high…), so it can turn it on but never off. A per-turn "ultrathink"
// or "ultracode" keyword lights it for that turn only. Prompts are only tested
// against these patterns; they are never stored, logged or sent to the page.
const EFFORT_RE = /\/effort\b[^\n"]{0,60}?\bultra[\s-]?code\b(?:[^\n"a-z]{0,10}(on|off))?/gi;
const EFFORT_OTHER_RE = /\/effort\b[^\n"]{0,30}?\b(low|medium|high|xhigh|max)\b/i;
const TURN_RE = /\bultra[\s-]?(think|code)\b/i;
const ULTRA_ALWAYS = /^(1|true|on|yes)$/i.test(process.env.DEUS_ULTRA || '');
function effortSetting(text) {
  let m, last = null;
  EFFORT_RE.lastIndex = 0;
  while ((m = EFFORT_RE.exec(text))) last = !(m[1] && m[1].toLowerCase() === 'off');
  return last;
}
function payloadUltra(p) {
  if (typeof p.ultracode === 'boolean') return p.ultracode;
  const e = p.effort ?? p.effort_level ?? (p.settings && p.settings.effort);
  if (e === undefined || e === null) return null;
  return /ultra[\s-]?code/i.test(typeof e === 'string' ? e : JSON.stringify(e)) ? true : null;
}

const sessions = new Map(); // id -> { st, tokens, model, size, ts, proj, subs: [{id, st, t}], timer }
const clients = new Set();
let lastPrimary = null;

function log(...a) { if (!QUIET) console.log(new Date().toISOString().slice(11, 19), ...a); }

// ---------- context usage ----------
// Re-reads the transcript when it changed. Claude Code writes it asynchronously,
// so the last reply often lands after the hook fired: this also runs on a timer.
function refresh(s) {
  if (!s.file) return false;
  let sig;
  try { const f = fs.statSync(s.file); sig = f.size + ':' + f.mtimeMs; } catch (e) { return false; }
  if (sig === s.sig) return false;
  s.sig = sig;
  const t = C.readTranscript(s.file);
  s.feed = C.readFeed(s.file, s.feed, (n, i) => [KIND[n] || 'o', toolLabel(n, i)]);
  if (t.tokens !== null) { if (t.tokens !== s.tokens) s.tokensAt = Date.now(); s.tokens = t.tokens; s.compacted = t.compacted; }
  if (t.version) s.version = t.version;
  if (t.window !== null) s.window = t.window; // 0: no longer valid
  // the hook's model id keeps the [1m] tag the transcript drops: only replace it on a real switch
  if (t.model && C.normModel(t.model) !== C.normModel(s.model)) { s.model = t.model; s.size = null; if (t.window === null) s.window = 0; }
  if (t.ultra !== null) s.ultraSession = t.ultra;
  return true;
}
// Claude Code's own figures, relayed by its status line (scripts/statusline.js)
function handleStatus(p) {
  const s = sessions.get(String(p.session_id || '')), c = p.context_window;
  if (!s || !c) return;
  const pct = typeof c.used_percentage === 'number' ? c.used_percentage : null;
  s.native = { pct, tokens: +c.total_input_tokens || 0, at: Date.now() };
  if (+c.context_window_size > 0) s.size = +c.context_window_size;
  answered(s);
  broadcast();
}
function context(s) {
  const o = { model: C.modelLabel(s.model) };
  const n = s.native;
  // exact reading, unless the transcript moved on and the status line went quiet
  if (n && !(s.tokensAt - n.at > 5000)) {
    o.ctxExact = true;
    if (n.pct === null || !n.tokens) return Object.assign(o, { ctx: s.compacted ? 0 : null });
    const win = C.effectiveWindow({ model: s.model, size: s.size, env: s.env, settings: s.settings, version: s.version, tokens: n.tokens, window: s.window });
    Object.assign(o, { ctx: Math.min(1, n.pct / 100), ctxTokens: n.tokens });
    if (Math.abs(n.tokens / win * 100 - n.pct) <= 1) o.ctxWindow = win; // only name the window when it agrees
    return o;
  }
  if (s.tokens === null || s.compacted) return Object.assign(o, { ctx: s.compacted ? 0 : null });
  const win = C.effectiveWindow({ model: s.model, size: s.size, env: s.env, settings: s.settings, version: s.version, tokens: s.tokens, window: s.window });
  if (s.window) o.ctxExact = true;
  return Object.assign(o, { ctx: Math.min(1, s.tokens / win), ctxTokens: s.tokens, ctxWindow: win });
}

// ---------- short human labels for tool calls ----------
function base(p) { return typeof p === 'string' ? p.split(/[\\/]/).filter(Boolean).pop() || p : ''; }
function toolLabel(name, inp) {
  inp = inp || {};
  let d = '';
  switch (name) {
    case 'Read': case 'Edit': case 'Write': case 'MultiEdit': case 'NotebookEdit':
      d = base(inp.file_path || inp.notebook_path); break;
    case 'Bash': d = String(inp.description || inp.command || '').split('\n')[0]; break;
    case 'Grep': case 'Glob': d = inp.pattern ? '"' + inp.pattern + '"' : ''; break;
    case 'WebSearch': d = inp.query || ''; break;
    case 'WebFetch': try { d = new URL(inp.url).hostname; } catch (e) { d = ''; } break;
    case 'Task': case 'Agent': d = inp.description || inp.subagent_type || ''; break;
    default: d = '';
  }
  const n = String(name || 'Tool').replace(/^mcp__([^_]+)__/, '$1 · ');
  const s = d ? n + ' · ' + d : n;
  return s.length > 40 ? s.slice(0, 39) + '…' : s;
}

// What a tool call is doing, as a verb + object the page puts into words.
function activity(name, inp) {
  inp = inp || {};
  const cut = (x) => { x = String(x || '').split('\n')[0].trim(); return x.length > 60 ? x.slice(0, 59) + '…' : x; };
  const file = base(inp.file_path || inp.notebook_path);
  switch (name) {
    case 'Read': return { v: 'read', o: file };
    case 'Edit': case 'MultiEdit': case 'NotebookEdit': return { v: 'edit', o: file };
    case 'Write': return { v: 'write', o: file };
    case 'Grep': case 'Glob': return { v: 'search', o: inp.pattern ? '"' + cut(inp.pattern) + '"' : '' };
    case 'WebSearch': return { v: 'web', o: cut(inp.query) };
    case 'WebFetch': try { return { v: 'fetch', o: new URL(inp.url).hostname }; } catch (e) { return { v: 'fetch', o: '' }; }
    case 'Task': case 'Agent': return { v: 'agent', o: cut(inp.description) };
    case 'AskUserQuestion': return { v: 'ask', o: '' };
    case 'Bash': case 'PowerShell': {
      const c = String(inp.command || '');
      const has = (re) => new RegExp('(^|[;&|(]\\s*)' + re.source).test(c);
      if (has(/((npm|pnpm|yarn|bun)( run)? test|npx (jest|vitest|playwright test)|jest|vitest|pytest|python3? -m (pytest|unittest)|(cargo|go|dotnet|mvn|make|deno|rake) test|node --test|rspec|phpunit)\b/)) return { v: 'test', o: '' };
      if (has(/git push\b/)) return { v: 'push', o: '' };
      if (has(/git commit\b/)) return { v: 'commit', o: '' };
      if (has(/((npm|pnpm|yarn|bun) (i|ci|install|add)|pip3? install|uv (add|sync)|poetry install|bundle install|brew install|(sudo )?apt(-get)? install)\b/)) return { v: 'install', o: '' };
      if (has(/((npm|pnpm|yarn|bun)( run)? build|(cargo|go|dotnet) build|tsc|make)\b/)) return { v: 'build', o: '' };
      return { v: 'run', o: cut(inp.description || c) };
    }
    default: return { v: 'other', o: cut(String(name || '').replace(/^mcp__(.+?)__/, '$1 · ')) };
  }
}

// The turn's tool calls, one entry each, for the constellation on the page.
// k: r read, e edit, b shell, w web, a subagent, o other. st: '~' running, '!' failed, '' ok.
const KIND = { Read: 'r', Grep: 'r', Glob: 'r', LSP: 'r', NotebookRead: 'r', Edit: 'e', Write: 'e', MultiEdit: 'e', NotebookEdit: 'e',
  Bash: 'b', PowerShell: 'b', BashOutput: 'b', KillShell: 'b', Monitor: 'b', WebSearch: 'w', WebFetch: 'w', Task: 'a', Agent: 'a' };
const MAX_CALLS = 48;
function callStart(s, p) {
  s.calls.push({ id: p.tool_use_id, name: p.tool_name, k: KIND[p.tool_name] || 'o', st: '~', label: toolLabel(p.tool_name, p.tool_input), t0: Date.now(), ms: null });
  s.callsTotal++;
  if (s.calls.length > MAX_CALLS) s.calls.shift();
}
function callEnd(s, p, st) {
  const c = s.calls.find((x) => x.id === p.tool_use_id && x.st === '~');
  if (c) { c.st = st; c.ms = Date.now() - c.t0; }
}
function turnStart(s) { s.turn++; s.calls = []; s.callsTotal = 0; s.turnAt = Date.now(); s.turnEnd = null; }
function turnEnd(s) { if (s.turnAt && !s.turnEnd) s.turnEnd = Date.now(); s.calls.forEach((c) => { if (c.st === '~') { c.st = ''; c.ms = Date.now() - c.t0; } }); }

// ---------- state machine ----------
function sess(p) {
  const id = String(p.session_id || 'default');
  let s = sessions.get(id);
  if (!s) { s = { id, st: ST.IDLE, tokens: null, tokensAt: 0, native: null, compacted: false, model: null, size: null, version: null, env: {}, settings: [], file: null, sig: null, ts: Date.now(), proj: '', subs: [], calls: [], callsTotal: 0, turn: 0, turnAt: null, turnEnd: null, act: null, alert: null, feed: null, timer: null }; sessions.set(id, s); }
  if (p.cwd) s.proj = base(p.cwd);
  return s;
}
function later(s, ms, fn) { clearTimeout(s.timer); s.timer = setTimeout(() => { s.timer = null; fn(); }, ms); }
function setSt(s, st) { clearTimeout(s.timer); s.timer = null; s.st = st; s.alert = null; }
// kind: permission, tool or api. what: the tool call or error it is about
function setAlert(s, kind, what) { setSt(s, ST.ALERT); s.alert = { kind, what: what || '', at: Date.now() }; }
// Claude Code has no "permission granted" event, but it hides the status line while a
// prompt is open and runs it again as soon as you answer: that is the signal.
function answered(s) {
  const a = s.alert;
  if (s.st !== ST.ALERT || !a || a.kind !== 'permission' || Date.now() - a.at < 350) return;
  const sl = C.firstSet(s.settings, 'statusLine');
  if (sl && sl.refreshInterval) return; // it also runs on a timer: proves nothing
  const c = s.calls.slice().reverse().find((x) => x.st === '~' && x.label === a.what);
  if (c) c.t0 = Date.now(); // the wait for you is not the tool's time
  setSt(s, ST.TOOL);
}
function runningSub(s, id) {
  return (id && s.subs.find((x) => x.id === id)) || s.subs.find((x) => x.st !== ST.DONE);
}
function finishSub(s, sub) {
  if (!sub || sub.st === ST.DONE) return;
  sub.st = ST.DONE;
  setTimeout(() => { s.subs = s.subs.filter((x) => x !== sub); broadcast(); }, 5000);
}

function handle(p, env) {
  const ev = p.hook_event_name;
  if (!ev) return;
  const s = sess(p);
  s.ts = Date.now();
  lastPrimary = s.id;
  const out = {};
  s.env = env || {};
  s.settings = C.readSettings(s.env.project || p.cwd, s.env.config);
  if (typeof p.transcript_path === 'string') s.file = p.transcript_path;
  refresh(s);
  if (!p.agent_id) { // inside a subagent these describe the subagent's model
    const model = p.model || p.to_model;
    if (typeof model === 'string' && model) { if (model !== s.model) s.size = null; s.model = model; }
    const size = p.context_window && +p.context_window.context_window_size;
    if (size > 0) s.size = size;
    if (s.tokens === null && p.context_tokens > 0) s.tokens = +p.context_tokens; // resumed session
  }
  const pu = payloadUltra(p);
  if (pu !== null) s.ultraSession = pu;
  const fromSub = p.agent_id && /ToolUse/.test(ev);

  switch (ev) {
    case 'SessionStart':
      setSt(s, p.source === 'compact' && s.compactBy !== 'manual' ? ST.THINK : ST.IDLE);
      break;
    case 'UserPromptSubmit':
      {
        const pr = String(p.prompt || '');
        const set = effortSetting(pr);
        if (set !== null) s.ultraSession = set;
        s.ultraTurn = set === null && TURN_RE.test(pr) && !EFFORT_OTHER_RE.test(pr);
      }
      setSt(s, ST.THINK);
      turnStart(s);
      s.act = null;
      break;
    case 'PreToolUse':
      callStart(s, p);
      if (!fromSub || !s.act) s.act = activity(p.tool_name, p.tool_input);
      out.tool = toolLabel(p.tool_name, p.tool_input);
      if (fromSub) { const sub = runningSub(s, p.agent_id); if (sub) sub.st = ST.TOOL; break; }
      setSt(s, ST.TOOL);
      if (AGENT_TOOLS.has(p.tool_name) && s.subs.length < 32) s.subs.push({ id: 'pending:' + (p.tool_use_id || Date.now()), st: ST.THINK });
      break;
    case 'PostToolUse':
      callEnd(s, p, '');
      if (fromSub) { const sub = runningSub(s, p.agent_id); if (sub) sub.st = ST.THINK; break; }
      if (AGENT_TOOLS.has(p.tool_name)) {
        const pend = s.subs.find((x) => x.id === 'pending:' + p.tool_use_id);
        const bg = p.tool_input && p.tool_input.run_in_background;
        if (pend && !bg) finishSub(s, pend);
      }
      later(s, 1500, () => { if (s.st === ST.TOOL) { s.st = ST.THINK; broadcast(); } });
      break;
    case 'PostToolUseFailure': {
      callEnd(s, p, '!');
      out.tool = toolLabel(p.tool_name, p.tool_input);
      out.note = String(p.error || 'Tool error').split('\n')[0].slice(0, 32);
      if (fromSub) break;
      setAlert(s, 'tool', out.tool);
      later(s, 2500, () => { if (s.st === ST.ALERT) { s.st = ST.THINK; broadcast(); } });
      break;
    }
    case 'PermissionRequest':
      setAlert(s, 'permission', toolLabel(p.tool_name, p.tool_input));
      out.note = s.alert.what.slice(0, 32);
      break;
    case 'Notification': {
      const msg = String(p.message || '');
      const type = p.notification_type || '';
      if (type === 'idle_prompt') { if (s.st !== ST.DONE) { setSt(s, ST.IDLE); s.ultraTurn = false; } }
      else if (type === 'permission_prompt' || type === 'elicitation_dialog' || /permission|approve|input/i.test(msg)) {
        // PermissionRequest already said it, about six seconds earlier
        if (!(s.st === ST.ALERT && s.alert && s.alert.kind === 'permission')) setAlert(s, 'permission', msg);
      } else if (msg) out.note = msg.slice(0, 32);
      break;
    }
    case 'SubagentStart': {
      const pend = s.subs.find((x) => x.id.startsWith('pending:') && x.st !== ST.DONE);
      if (pend) pend.id = p.agent_id || pend.id;
      else if (s.subs.length < 32) s.subs.push({ id: p.agent_id || 'sub:' + Date.now(), st: ST.THINK });
      break;
    }
    case 'SubagentStop':
      finishSub(s, runningSub(s, p.agent_id));
      break;
    case 'Stop':
      setSt(s, ST.DONE);
      turnEnd(s);
      // placeholders that never got a SubagentStart (older Claude Code) end with the turn
      s.subs.filter((x) => String(x.id).startsWith('pending:')).forEach((x) => finishSub(s, x));
      later(s, 12000, () => { if (s.st === ST.DONE) { s.st = ST.IDLE; s.ultraTurn = false; broadcast(); } });
      break;
    case 'PreCompact':
      setSt(s, ST.COMPACT);
      s.compactBy = p.trigger;
      break;
    case 'PostCompact':
      setSt(s, p.trigger === 'manual' ? ST.IDLE : ST.THINK);
      break;
    case 'PostModelSwitch':
      break;
    case 'Interrupt': // Esc: no Stop follows
      setSt(s, ST.IDLE);
      turnEnd(s);
      s.ultraTurn = false;
      s.subs.filter((x) => String(x.id).startsWith('pending:')).forEach((x) => finishSub(s, x));
      break;
    case 'StopFailure': // the turn died on an API error: no Stop follows
      turnEnd(s);
      out.note = String(p.error || 'API error').replace(/_/g, ' ').slice(0, 32);
      setAlert(s, 'api', out.note);
      later(s, 12000, () => { if (s.st === ST.ALERT) { s.st = ST.IDLE; s.ultraTurn = false; broadcast(); } });
      break;
    case 'SessionEnd':
      clearTimeout(s.timer);
      sessions.delete(s.id);
      if (lastPrimary === s.id) lastPrimary = null;
      break;
    default:
      return;
  }
  log(ev.padEnd(18), s.proj || s.id.slice(0, 8), out.tool || out.note || '');
  broadcast(out);
}

function snapshot(extra) {
  const now = Date.now();
  for (const [id, s] of sessions) if (now - s.ts > 30 * 60 * 1000) { clearTimeout(s.timer); sessions.delete(id); }
  let prim = sessions.get(lastPrimary);
  if (!prim) for (const s of sessions.values()) if (!prim || s.ts > prim.ts) prim = s;
  if (!prim) return Object.assign({ ts: now, st: ST.IDLE, wait: true, ctx: null, agents: [] }, extra);
  refresh(prim);
  const agents = prim.subs.map((x) => x.st);
  for (const s of sessions.values()) if (s !== prim) agents.push(s.st);
  const o = { ts: now, st: prim.st, ultra: ULTRA_ALWAYS || !!(prim.ultraSession ?? C.firstSet(prim.settings, 'ultracode')) || !!prim.ultraTurn, agents: agents.slice(0, 3), agentsTotal: agents.length, proj: prim.proj, sessions: sessions.size };
  if (prim.turnAt) Object.assign(o, { turn: prim.turn, turnMs: (prim.turnEnd || now) - prim.turnAt, turnOn: !prim.turnEnd });
  Object.assign(o, { calls: prim.calls.map((c) => [c.k + c.st, c.label, c.ms ?? now - c.t0]), callsTotal: prim.callsTotal, sid: prim.id.slice(0, 8), act: prim.act, alert: prim.alert });
  return Object.assign(o, context(prim), extra);
}

function send(res, data) { res.write('data: ' + JSON.stringify(data) + '\n\n'); }
function broadcast(extra) { const d = snapshot(extra); for (const c of clients) { send(c, d); sendFeed(c); } }
// Comments travel apart from the state, and only when they changed for that page.
function feedNow() {
  const s = sessions.get(lastPrimary), f = s && s.feed;
  return { key: f ? s.id + f.file + f.ver : '', items: f ? f.items : [] };
}
function sendFeed(c) {
  const f = feedNow();
  if (c.feedKey === f.key) return;
  c.feedKey = f.key;
  c.write('event: feed\ndata: ' + JSON.stringify(f.items) + '\n\n');
}
setInterval(() => broadcast(), 20000).unref();
setInterval(() => { const s = clients.size && sessions.get(lastPrimary); if (s && refresh(s)) broadcast(); }, 400).unref(); // one stat per tick

// ---------- HTTP ----------
function okOrigin(req) {
  const o = req.headers.origin;
  if (!o) return true; // hooks (curl/node) send no Origin
  try { const h = new URL(o).hostname; return h === '127.0.0.1' || h === 'localhost'; } catch (e) { return false; }
}

// The hook runs with the session's environment; the bridge may outlive it or serve several sessions.
function hookEnv(req) {
  try { return JSON.parse(decodeURIComponent(req.headers['x-deus-env'])) || {}; } catch (e) { return { window: process.env.DEUS_CONTEXT_WINDOW }; }
}

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (req.method === 'POST' && (url === '/hook' || url === '/status')) {
    if (!okOrigin(req)) { res.writeHead(403); return res.end(); }
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (c) => { body += c; if (body.length > 8e6) req.destroy(); });
    req.on('end', () => {
      res.writeHead(204); res.end();
      try { if (url === '/status') handleStatus(JSON.parse(body)); else handle(JSON.parse(body), hookEnv(req)); } catch (e) { log('bad payload', e.message); }
    });
    return;
  }
  if (req.method === 'GET' && url === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    res.write('retry: 3000\n\n');
    clients.add(res); send(res, snapshot()); sendFeed(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  if (req.method === 'GET' && url === '/state') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(snapshot()));
  }
  if (req.method === 'GET' && url === '/feed') {
    snapshot();
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(feedNow().items));
  }
  if (req.method === 'GET' && (url === '/' || url === '/index.html')) {
    fs.readFile(PAGE, 'utf8', (err, html) => {
      if (err) { res.writeHead(500); return res.end('page not found'); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
      res.end(html.replace('<body>', '<body><script>window.DEUS_BRIDGE=1</script>'));
    });
    return;
  }
  if (req.method === 'GET' && url === '/health') { res.writeHead(200, { 'x-deus-pid': String(process.pid), 'x-deus-version': VERSION }); return res.end('ok'); }
  res.writeHead(404); res.end();
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') { log('already running on port ' + PORT); process.exit(0); }
  throw e;
});
server.listen(PORT, HOST, () => log('Deus Ex Machina → http://' + HOST + ':' + PORT));

module.exports = { handle, snapshot, toolLabel, effortSetting, server };
