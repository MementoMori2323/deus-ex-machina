#!/usr/bin/env node
// Deus Ex Machina — local bridge.
// Receives Claude Code hook events on POST /hook, turns them into a visual
// state and streams it to the page over Server-Sent Events on GET /events.
// Zero dependencies. Listens on 127.0.0.1 only; nothing leaves the machine.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = +(process.env.DEUS_PORT || 7777);
const HOST = process.env.DEUS_HOST || '127.0.0.1';
const WINDOW = +(process.env.DEUS_CONTEXT_WINDOW || 200000);
const PAGE = path.join(__dirname, '..', 'web', 'index.html');
const QUIET = !!process.env.DEUS_QUIET;

// Visual states, matching the page: 0 idle, 1 thinking, 2 tools, 3 done, 4 attention, 5 compacting
const ST = { IDLE: 0, THINK: 1, TOOL: 2, DONE: 3, ALERT: 4, COMPACT: 5 };
const AGENT_TOOLS = new Set(['Task', 'Agent']);
// Ultracode: a session-scoped Claude Code setting (`/effort ultracode on|off`,
// `claude --effort ultracode`). Detected from, in order: explicit fields in the
// hook payload, the `/effort` command in the prompt or the transcript, and
// DEUS_ULTRA=1 for sessions started with the CLI flag. A per-turn "ultrathink"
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
  return /ultra[\s-]?code/i.test(typeof e === 'string' ? e : JSON.stringify(e));
}

const sessions = new Map(); // id -> { st, ctx, ts, proj, subs: [{id, st, t}], timer }
const clients = new Set();
let lastPrimary = null;

function log(...a) { if (!QUIET) console.log(new Date().toISOString().slice(11, 19), ...a); }

// ---------- context usage from the transcript ----------
function readTranscript(file) {
  const r = { ctx: null, ultra: null };
  if (!file || typeof file !== 'string') return r;
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    const len = Math.min(size, 1024 * 1024);
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, size - len);
    const text = buf.toString('utf8');
    if (text.includes('/effort')) r.ultra = effortSetting(text);
    const lines = text.split('\n');
    for (let i = lines.length - 1; i >= 0; i--) {
      const ln = lines[i];
      if (!ln || ln[0] !== '{') continue;
      let o; try { o = JSON.parse(ln); } catch (e) { continue; }
      if (o.isSidechain) continue;
      if ((o.type === 'system' && o.subtype === 'compact_boundary') || o.isCompactSummary) { r.ctx = 0.03; return r; }
      const u = o.type === 'assistant' && o.message && o.message.usage;
      if (u) {
        const tok = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) +
          (u.cache_creation_input_tokens || 0) + (u.output_tokens || 0);
        r.ctx = Math.max(0, Math.min(1, tok / WINDOW));
        return r;
      }
    }
  } catch (e) { /* unreadable transcript: keep the last known value */ }
  finally { if (fd !== undefined) try { fs.closeSync(fd); } catch (e) {} }
  return r;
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

// ---------- state machine ----------
function sess(p) {
  const id = String(p.session_id || 'default');
  let s = sessions.get(id);
  if (!s) { s = { id, st: ST.IDLE, ctx: null, ts: Date.now(), proj: '', subs: [], timer: null }; sessions.set(id, s); }
  if (p.cwd) s.proj = base(p.cwd);
  return s;
}
function later(s, ms, fn) { clearTimeout(s.timer); s.timer = setTimeout(() => { s.timer = null; fn(); }, ms); }
function setSt(s, st) { clearTimeout(s.timer); s.timer = null; s.st = st; }
function runningSub(s, id) {
  return (id && s.subs.find((x) => x.id === id)) || s.subs.find((x) => x.st !== ST.DONE);
}
function finishSub(s, sub) {
  if (!sub || sub.st === ST.DONE) return;
  sub.st = ST.DONE;
  setTimeout(() => { s.subs = s.subs.filter((x) => x !== sub); broadcast(); }, 5000);
}

function handle(p) {
  const ev = p.hook_event_name;
  if (!ev) return;
  const s = sess(p);
  s.ts = Date.now();
  lastPrimary = s.id;
  const out = {};
  const tr = readTranscript(p.transcript_path);
  if (tr.ctx !== null) s.ctx = tr.ctx;
  if (tr.ultra !== null) s.ultraSession = tr.ultra;
  const pu = payloadUltra(p);
  if (pu !== null) s.ultraSession = pu;
  const fromSub = p.agent_id && /ToolUse/.test(ev);

  switch (ev) {
    case 'SessionStart':
      setSt(s, p.source === 'compact' ? ST.THINK : ST.IDLE);
      break;
    case 'UserPromptSubmit':
      {
        const pr = String(p.prompt || '');
        const set = effortSetting(pr);
        if (set !== null) s.ultraSession = set;
        s.ultraTurn = set === null && TURN_RE.test(pr) && !EFFORT_OTHER_RE.test(pr);
      }
      setSt(s, ST.THINK);
      break;
    case 'PreToolUse':
      out.tool = toolLabel(p.tool_name, p.tool_input);
      if (fromSub) { const sub = runningSub(s, p.agent_id); if (sub) sub.st = ST.TOOL; break; }
      setSt(s, ST.TOOL);
      if (AGENT_TOOLS.has(p.tool_name) && s.subs.length < 32) s.subs.push({ id: 'pending:' + (p.tool_use_id || Date.now()), st: ST.THINK });
      break;
    case 'PostToolUse':
      if (fromSub) { const sub = runningSub(s, p.agent_id); if (sub) sub.st = ST.THINK; break; }
      if (AGENT_TOOLS.has(p.tool_name)) {
        const pend = s.subs.find((x) => x.id === 'pending:' + p.tool_use_id);
        const bg = p.tool_input && p.tool_input.run_in_background;
        if (pend && !bg) finishSub(s, pend);
      }
      later(s, 1500, () => { if (s.st === ST.TOOL) { s.st = ST.THINK; broadcast(); } });
      break;
    case 'PostToolUseFailure': {
      out.tool = toolLabel(p.tool_name, p.tool_input);
      out.note = String(p.error || 'Tool error').split('\n')[0].slice(0, 32);
      if (fromSub) break;
      setSt(s, ST.ALERT);
      later(s, 2500, () => { if (s.st === ST.ALERT) { s.st = ST.THINK; broadcast(); } });
      break;
    }
    case 'PermissionRequest':
      setSt(s, ST.ALERT);
      out.note = toolLabel(p.tool_name, p.tool_input).slice(0, 32);
      break;
    case 'Notification': {
      const msg = String(p.message || '');
      const type = p.notification_type || '';
      if (type === 'idle_prompt') { if (s.st !== ST.DONE) { setSt(s, ST.IDLE); s.ultraTurn = false; } }
      else if (type === 'permission_prompt' || type === 'elicitation_dialog' || /permission|approve|input/i.test(msg)) {
        setSt(s, ST.ALERT);
        if (msg) out.say = msg;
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
      // placeholders that never got a SubagentStart (older Claude Code) end with the turn
      s.subs.filter((x) => String(x.id).startsWith('pending:')).forEach((x) => finishSub(s, x));
      later(s, 12000, () => { if (s.st === ST.DONE) { s.st = ST.IDLE; s.ultraTurn = false; broadcast(); } });
      break;
    case 'PreCompact':
      setSt(s, ST.COMPACT);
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
  if (!prim) return Object.assign({ ts: now, st: ST.IDLE, wait: true, agents: [] }, extra);
  const agents = prim.subs.map((x) => x.st);
  for (const s of sessions.values()) if (s !== prim) agents.push(s.st);
  const o = { ts: now, st: prim.st, ultra: ULTRA_ALWAYS || !!prim.ultraSession || !!prim.ultraTurn, agents: agents.slice(0, 3), agentsTotal: agents.length, proj: prim.proj, sessions: sessions.size };
  if (prim.ctx !== null) o.ctx = prim.ctx;
  return Object.assign(o, extra);
}

function send(res, data) { res.write('data: ' + JSON.stringify(data) + '\n\n'); }
function broadcast(extra) { const d = snapshot(extra); for (const c of clients) send(c, d); }
setInterval(() => broadcast(), 20000).unref();

// ---------- HTTP ----------
function okOrigin(req) {
  const o = req.headers.origin;
  if (!o) return true; // hooks (curl/node) send no Origin
  try { const h = new URL(o).hostname; return h === '127.0.0.1' || h === 'localhost'; } catch (e) { return false; }
}

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (req.method === 'POST' && url === '/hook') {
    if (!okOrigin(req)) { res.writeHead(403); return res.end(); }
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (c) => { body += c; if (body.length > 8e6) req.destroy(); });
    req.on('end', () => {
      res.writeHead(204); res.end();
      try { handle(JSON.parse(body)); } catch (e) { log('bad payload', e.message); }
    });
    return;
  }
  if (req.method === 'GET' && url === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    res.write('retry: 3000\n\n');
    clients.add(res); send(res, snapshot());
    req.on('close', () => clients.delete(res));
    return;
  }
  if (req.method === 'GET' && url === '/state') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(snapshot()));
  }
  if (req.method === 'GET' && (url === '/' || url === '/index.html')) {
    fs.readFile(PAGE, 'utf8', (err, html) => {
      if (err) { res.writeHead(500); return res.end('page not found'); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
      res.end(html.replace('<body>', '<body><script>window.DEUS_BRIDGE=1</script>'));
    });
    return;
  }
  if (req.method === 'GET' && url === '/health') { res.writeHead(200, { 'x-deus-pid': String(process.pid) }); return res.end('ok'); }
  res.writeHead(404); res.end();
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') { log('already running on port ' + PORT); process.exit(0); }
  throw e;
});
server.listen(PORT, HOST, () => log('Deus Ex Machina → http://' + HOST + ':' + PORT));

module.exports = { handle, snapshot, toolLabel, readTranscript, effortSetting, server };
