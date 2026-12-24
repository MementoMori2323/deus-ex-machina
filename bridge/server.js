#!/usr/bin/env node
// Deus Ex Machina — local bridge.
// Receives Claude Code hook events on POST /hook, turns them into a visual
// state and streams it to the page over Server-Sent Events on GET /events.
// Zero dependencies. Listens on 127.0.0.1 only; nothing leaves the machine.
'use strict';
const http = require('http');
const net = require('net');
const fs = require('fs');
const os = require('os');
const path = require('path');
const C = require('./context');
const K = require('./key');
const relay = require('../scripts/relay');
const VERSION = require('../package.json').version;

const PORT = +(process.env.DEUS_PORT || 7777);
const HOST = process.env.DEUS_HOST || '127.0.0.1';
const { page } = require('../web/build');
const QUIET = !!process.env.DEUS_QUIET;

// Visual states, matching the page: 0 idle, 1 thinking, 2 tools, 3 done, 4 attention, 5 compacting
const ST = { IDLE: 0, THINK: 1, TOOL: 2, DONE: 3, ALERT: 4, COMPACT: 5 };
const AGENT_TOOLS = new Set(['Task', 'Agent']);

const sessions = new Map(); // id -> { st, tokens, model, size, ts, proj, subs: [{id, st, t}], timer }
const clients = new Set();
let lastPrimary = null; // the session on the scene
let pinned = null; // the one the page chose to stay on, if any
let cleared = null; // a pinned session that ended with /clear: the next one there takes its place

// The scene follows the latest session with activity, unless one is pinned.
function follow(id) {
  if (pinned && !sessions.has(pinned)) pinned = null;
  if (!pinned) lastPrimary = id;
}
function pin(id) {
  if (id && !sessions.has(id)) return false;
  pinned = id || null;
  cleared = null;
  if (id) lastPrimary = id;
  else for (const s of sessions.values()) if (!sessions.has(lastPrimary) || s.ts > sessions.get(lastPrimary).ts) lastPrimary = s.id;
  return true;
}

// Whatever goes wrong with one event ends there: the bridge serves every session, so it never stops for one.
function safe(fn) { return (...a) => { try { return fn(...a); } catch (e) { log('error', e.message); } }; }
function log(...a) { if (!QUIET) console.log(new Date().toISOString().slice(11, 19), ...a); }

// ---------- comments: opt-in ----------
// What Claude writes is only read while a page with Comments on is open (/events?comments=1).
const wantsWords = () => [...clients].some((c) => c.words);
function wordsOn() {
  for (const s of sessions.values()) if (!s.feed) s.sig = null; // read them on the next look
  const s = sessions.get(lastPrimary);
  if (s) refresh(s);
}
// turned off: drop what was read, from the recorded turns too
function wordsOff() {
  const drop = (T) => { if (T) for (const f of T.frames) f.say = null, f.d = bare(f.d); };
  for (const s of sessions.values()) { s.feed = null; for (const x of s.team) x.say = ''; drop(s.tape); drop(s.taped); }
  drop(lastTape);
}
// The first line of what a subagent reported, without titles or Markdown marks.
function gist(x) {
  const all = String(x || '').split('\n').filter((y) => /[\p{L}\p{N}]/u.test(y));
  const l = (all.find((y) => !/^\s*(#|```)/.test(y)) || all[0] || '').replace(/^[\s#>*-]+(?=\S)/, '').replace(/\*\*/g, '').trim();
  return l.length > 160 ? l.slice(0, 159) + '…' : l;
}
// The state for whoever didn't ask for comments.
function bare(d) { return d.team && d.team.some((x) => x.say) ? { ...d, team: d.team.map(({ say, ...x }) => x) } : d; }

// ---------- context usage ----------
// Re-reads the transcript when it changed. Claude Code writes it asynchronously,
// so the last reply often lands after the hook fired: this also runs on a timer.
function refresh(s) {
  if (!s.file) return false;
  let sig;
  try { const f = fs.statSync(s.file); sig = f.size + ':' + f.mtimeMs; } catch (e) { return false; }
  if (sig === s.sig) return false;
  s.sig = sig;
  // those going on or, until one is seen there, only the last two
  const calls = (s.tells ? s.calls.filter((c) => c.st === '~' && !c.over) : s.calls.slice(-2)).filter((c) => c.id), t = s.read = C.readTranscript(s.file, calls.map((c) => c.id), s.read);
  if (t.known && !s.tells) { s.tells = true; s.sig = null; } // no need to guess in this session (see running), and look again for the rest
  told(s, calls.filter((c) => t.over.includes(c.id)));
  if (wantsWords()) s.feed = C.readFeed(s.file, s.feed, (n, i) => [KIND[n] || 'o', toolLabel(n, i)]);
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
  s.callAt = Date.now();
  if (!s.tells) s.sig = null; // look for it in the transcript, even if nothing else is written there
  s.calls.push({ id: p.tool_use_id, name: p.tool_name, k: KIND[p.tool_name] || 'o', st: '~', label: toolLabel(p.tool_name, p.tool_input), t0: Date.now(), ms: null });
  s.callsTotal++;
  if (s.calls.length > MAX_CALLS) s.calls.shift();
}
function callEnd(s, p, st) {
  s.callAt = Date.now();
  const c = s.calls.find((x) => x.id === p.tool_use_id && (x.st === '~' || x.cut));
  if (c) { if (!c.cut) c.ms = Date.now() - c.t0; c.st = st; c.cut = false; }
}
// ---------- what the turn did ----------
// Files changed with the edit tools, the last test run and what failed for good.
// Edits made through shell commands are not visible to the hooks, so they are not counted.
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const TEST_BAD = /(^|\D)(?!0+\D)\d+ (failed|failing|failures?|errors?)\b|(\bfail(ed|ures)?:? +|Failures: +|Errors: +)[1-9]|^FAIL\b|\bFAILED\b/m;
const TEST_OK = /# pass [1-9]|\bpass [1-9]|[1-9]\d* (passed|passing)\b|^ok\s|test result: ok|BUILD SUCCESS|^OK\b/m;
const newSum = () => ({ files: new Map(), tests: null, fails: [] });
function responseText(r) {
  if (typeof r === 'string') return r;
  return r && typeof r === 'object' ? [r.stdout, r.stderr].filter((x) => typeof x === 'string').join('\n') : '';
}
// 'ok', 'fail', or 'ran' when the outcome can't be told (`npm test | tail` exits 0 either way)
function testOutcome(cmd, out, failed) {
  if (TEST_BAD.test(out)) return 'fail';
  if (failed) return TEST_OK.test(out) ? 'ran' : 'fail';
  if (TEST_OK.test(out)) return 'ok';
  return /[|;\n]/.test(cmd.trim()) ? 'ran' : 'ok';
}
function sumCall(s, p, failed) {
  const i = p.tool_input || {}, r = p.tool_response, label = toolLabel(p.tool_name, i);
  if (failed && p.is_interrupt) return;
  if (EDIT_TOOLS.has(p.tool_name) && !failed) {
    const file = i.file_path || i.notebook_path;
    if (file) {
      const f = s.sum.files.get(file) || { name: base(file), add: 0, del: 0, isNew: !!r && r.type === 'create' };
      const hunks = r && Array.isArray(r.structuredPatch) ? r.structuredPatch : [];
      hunks.forEach((h) => (h.lines || []).forEach((l) => { if (l[0] === '+') f.add++; else if (l[0] === '-') f.del++; }));
      if (!hunks.length && r && r.type === 'create' && typeof i.content === 'string') f.add += i.content.replace(/\n$/, '').split('\n').length;
      s.sum.files.set(file, f);
      if (s.sum.tests) s.sum.tests.stale = true;
    }
  }
  if (KIND[p.tool_name] === 'b' && activity(p.tool_name, i).v === 'test' && !(r && r.backgroundTaskId)) {
    s.sum.tests = { st: testOutcome(String(i.command || ''), failed ? String(p.error || '') : responseText(r), failed), stale: false };
    return;
  }
  s.sum.fails = s.sum.fails.filter((x) => x !== label); // the same call worked later: solved
  if (failed) s.sum.fails.push(label);
}
function summary(s) {
  const f = [...s.sum.files.values()];
  if (!f.length && !s.sum.tests && !s.sum.fails.length) return null;
  return { files: f.slice(0, 6).map((x) => [x.name, x.add, x.del, x.isNew ? 1 : 0]), nFiles: f.length,
    add: f.reduce((n, x) => n + x.add, 0), del: f.reduce((n, x) => n + x.del, 0),
    tests: s.sum.tests, fails: s.sum.fails.slice(-3), nFails: s.sum.fails.length };
}
// Claude Code runs subagents in the background: it stops while they work and goes on by
// itself when each one reports back, as a prompt that starts with this tag. It is all one turn.
const NOTE_RE = /^\s*<task-notification>/;
function resume(s) {
  if (s.turnEnd) { s.turnAt += Date.now() - s.turnEnd; s.turnEnd = null; s.endBy = null; } // the pause is not work
  s.waiting = false;
}
function finishTurn(s) {
  const seen = !s.turnEnd; // or it is the end of a turn whose prompt is late, which will leave the star: see missed
  s.waiting = false; s.reports.clear();
  setSt(s, ST.DONE);
  turnEnd(s, 'done');
  if (seen) star(s);
  endSubs(s);
  later(s, 12000, () => { if (s.st === ST.DONE) { s.st = ST.IDLE; broadcast(); } });
}
// What each finished turn leaves in the page's sky: which one it is, the kind of call it had most of and how many
function star(s) {
  if (!s.turn) return;
  const by = {};
  for (const c of s.calls) by[c.k] = (by[c.k] || 0) + 1;
  const k = Object.keys(by).sort((a, b) => by[b] - by[a])[0] || 'o';
  // when it goes on by itself it is still the same turn
  if (s.starTurn === s.turn) s.past.pop(); else s.starN++;
  s.starTurn = s.turn;
  s.past.push([s.starN, k, s.callsTotal]);
  if (s.past.length > 28) s.past.shift();
}
// Stopped, with subagents still working or about to report. A report can also arrive in the
// middle of the turn, where no hook tells, so with nobody left working it only waits a moment.
function waitSubs(s) {
  s.waiting = true; s.act = null;
  const busy = s.subs.some((x) => x.bg && x.st !== ST.DONE);
  setSt(s, busy ? ST.TOOL : ST.THINK);
  if (!busy) later(s, 3000, () => { finishTurn(s); broadcast(); });
}
// ---------- tape ----------
// The steps of each turn, kept in memory only, so the page can play the last one again.
const TAPE_MAX = 600;
let lastTape = null;
function record(d) {
  const s = sessions.get(lastPrimary);
  if (!s || !s.turnAt || (s.tape && s.tape.turn === s.turn && s.tape.done && s.turnEnd && Date.now() - s.turnEnd > 3000)) return; // the last words can land just after the end
  if (!s.tape || s.tape.turn !== s.turn) { if (s.tape && s.tape.done) s.taped = s.tape; s.tape = { id: s.id.slice(0, 8) + ':' + s.turn, turn: s.turn, done: false, frames: [], sig: '' }; }
  const T = s.tape, items = s.feed ? s.feed.items : [];
  let say = null;
  for (let i = items.length - 1; i >= 0 && !say; i--) if (items[i].x) say = { id: items[i].id, x: items[i].x };
  if (!T.frames.length) T.old = say && say.id; // the previous turn's last words
  if (say && say.id === T.old) say = null;
  const sig = JSON.stringify([d.st, d.calls.map((c) => c[0] + c[1]), d.crew.map((c) => [c.id, c.st, c.act, c.calls]), d.alert, d.ctx, d.ultra, d.endBy, d.sum, d.team, say && say.id]);
  T.done = !!s.turnEnd;
  if (T.done) lastTape = T;
  if (sig === T.sig) return;
  T.sig = sig;
  const { tape, past, open, pin, ...f } = d;
  T.frames.push({ at: d.turnMs, d: f, say });
  // a very long turn loses every other step, never the first or the last
  if (T.frames.length > TAPE_MAX) T.frames = T.frames.filter((x, i, a) => i % 2 === 0 || i === a.length - 1 || x.d.st === ST.ALERT);
  if (T.frames.length > TAPE_MAX) T.frames.splice(1, T.frames.length - TAPE_MAX);
}
function tapeNow() {
  const s = sessions.get(lastPrimary);
  return (s && ((s.tape && s.tape.done && s.tape) || s.taped)) || lastTape;
}
// at: when the prompt was sent. Its hook runs in the background, so the first calls can get here before it: they stay.
function turnStart(s, at) {
  s.owed = s.adopted; s.lastBy = s.endBy;
  s.waiting = false; s.adopted = false; s.turn++; s.sum = newSum(); s.endBy = null; s.calls = s.calls.filter((c) => late(at, c.t0));
  for (const id of s.reports) if (!s.calls.some((c) => c.id === id)) s.reports.delete(id);
  s.callsTotal = s.calls.length; s.subTally = {}; s.team = s.subs.filter((x) => x.st !== ST.DONE); s.turnAt = s.askedAt = at; s.turnEnd = null;
}
// The prompt of the turn before this one, which was over so soon that it had looked like part of an earlier one
function missed(s) {
  if (!s.turnEnd && s.lastBy === 'done') s.past.push([++s.starN, 'o', 0]);
  if (s.tape && s.tape.turn === s.turn) s.tape.turn++;
  if (s.starTurn === s.turn) s.starTurn++;
  s.turn++;
}
// A call from a session with no turn: the bridge started, or forgot the session, while Claude was at work. The turn is
// followed from here. What it did before is not looked up: that would mean keeping activity on disk or reading the chat.
function adopt(s, p, ev, at) {
  const done = ev !== 'PreToolUse', took = done && p.duration_ms > 0 ? Math.min(+p.duration_ms, 864e5) : 0;
  turnStart(s, at - took);
  s.adopted = true;
  if (done) { callStart(s, p); s.calls[0].t0 -= took; setSt(s, ST.TOOL); } // it was running when the bridge started, and has just ended
}
// Over, though its hook hasn't said how it went. It still can: see callEnd.
function cut(c, at) { if (c.st === '~') { c.st = ''; c.ms = at - c.t0; c.cut = true; } }
function turnEnd(s, by) { s.endBy = by; if (s.turnAt && !s.turnEnd) s.turnEnd = Date.now(); s.calls.forEach((c) => cut(c, Date.now())); }

// ---------- sessions that end without saying so ----------
// A closed terminal sends no SessionEnd, but its process is gone. Signal 0 only asks whether a process is there.
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
// Taken only if it is seen alive here: from a container, the number means nothing on this side.
function setPid(s) {
  const pid = +s.env.pid;
  if (Number.isInteger(pid) && pid > 1 && alive(pid)) { s.pid = pid; s.goneAt = 0; }
}
const HALF_HOUR = 30 * 60 * 1000;
function over(s, now) {
  if (!s.pid) return now - s.ts > HALF_HOUR; // no process to ask about: older versions of Claude Code
  if (alive(s.pid)) { s.goneAt = 0; return now - s.ts > 48 * HALF_HOUR; } // however long it waits for you or for a command; a day, in case the number is another process by now
  s.goneAt = s.goneAt || now;
  return now - s.goneAt > 3000; // its last hooks may still be on their way
}
const ended = new Map(); // when each session went, for its last hooks
function forget(s) {
  const now = Date.now();
  for (const [id, t] of ended) if (now - t > 10000) ended.delete(id);
  ended.set(s.id, now);
  clearTimeout(s.timer);
  sessions.delete(s.id);
  if (lastPrimary === s.id) {
    lastPrimary = null;
    for (const x of sessions.values()) if (!lastPrimary || x.ts > sessions.get(lastPrimary).ts) lastPrimary = x.id;
  }
  if (pinned === s.id) pinned = null;
}
function sweep() {
  const now = Date.now(), gone = [...sessions.values()].filter((s) => over(s, now));
  gone.forEach(forget);
  return gone.length > 0;
}
setInterval(safe(() => { if (sweep()) broadcast(); }), 2000).unref();

// ---------- state machine ----------
function sess(p) {
  const id = String(p.session_id || 'default');
  let s = sessions.get(id);
  if (!s) { s = { id, st: ST.IDLE, tokens: null, tokensAt: 0, native: null, compacted: false, past: [], starN: 0, starTurn: 0, model: null, size: null, version: null, env: {}, settings: [], file: null, sig: null, read: null, ts: Date.now(), proj: '', subs: [], team: [], calls: [], callsTotal: 0, turn: 0, turnAt: null, turnEnd: null, act: null, alert: null, feed: null, subTally: {}, sum: newSum(), endBy: null, waiting: false, reports: new Set(), asks: [], owed: false, lastBy: null, askedAt: 0, endAt: 0, callAt: 0, tells: false, pid: 0, goneAt: 0, timer: null }; sessions.set(id, s); }
  if (p.cwd) s.proj = base(p.cwd);
  return s;
}
function later(s, ms, fn) { clearTimeout(s.timer); s.timer = setTimeout(safe(() => { s.timer = null; fn(); }), ms); }
function setSt(s, st) { clearTimeout(s.timer); s.timer = null; s.st = st; s.alert = null; }
// Only for what needs you. kind: permission or api. what: the tool call or error it is about
function setAlert(s, kind, what) { setSt(s, ST.ALERT); s.alert = { kind, what: what || '', at: Date.now() }; }
// Claude Code has no "permission granted" event, but it hides the status line while a
// prompt is open and runs it again as soon as you answer: that is the signal.
function answered(s) {
  const a = s.alert;
  if (s.st !== ST.ALERT || !a || a.kind !== 'permission' || Date.now() - a.at < 350) return;
  const sl = C.firstSet(s.settings, 'statusLine');
  if (sl && sl.refreshInterval) return; // it also runs on a timer: proves nothing
  const c = s.calls.slice().reverse().find((x) => x.st === '~' && x.label === a.what);
  s.subs.forEach((x) => { if (x.st === ST.ALERT) x.st = ST.TOOL; });
  if (c) c.t0 = Date.now(); // the wait for you is not the tool's time
  s.asks = []; // it stays hidden while there is any
  setSt(s, ST.TOOL);
}
// Several can be waiting at once, as those of subagents: s.asks has them all, and the last one is on the scene.
// Whether one is still open: until its call ends or, in a subagent, until it goes on (see subCall and grown). Without a
// transcript to look in, only for a moment: a call that starts later than that comes after your answer, and one that
// starts at once was made together with the one that asks.
function asking(s, a) {
  const of = a.agent ? s.subs.find((x) => x.id === a.agent && x.st !== ST.DONE) : s;
  return !!of && of.calls.some((c) => c.id === a.call && c.st === '~' && !c.over) && (s.tells || !!a.agent || Date.now() - a.at < 1000);
}
// Whatever has just happened, a question still open stays on the scene
function keepAsking(s) {
  s.asks = s.asks.filter((a) => asking(s, a));
  if (s.asks.length && (s.st === ST.TOOL || s.st === ST.THINK)) { setSt(s, ST.ALERT); s.alert = s.asks[s.asks.length - 1]; }
}
function close(s, is) {
  s.asks = s.asks.filter((a) => !is(a));
  if (s.alert && s.alert.kind === 'permission' && is(s.alert)) { setSt(s, ST.TOOL); rest(s); } // Claude can be thinking while a subagent asks
  keepAsking(s);
}
// The call that was waiting for you has ended, well or badly, so you answered: for when the status line doesn't tell.
// Any other call that ends meanwhile leaves the alert where it is.
function settled(s, p) { close(s, (a) => (a.call ? a.call === p.tool_use_id : a.what === toolLabel(p.tool_name, p.tool_input))); }
// You said no to a subagent: no hook tells, but its own transcript grows, and while it waits for you nothing is written
// there. The file isn't opened, only its size counts. The call itself can take a moment to be written.
function grown(s) {
  let news = false;
  for (const a of s.asks) {
    const sub = a.agent && s.file && /^[\w-]+$/.test(a.agent) && Date.now() - a.at > 500 && s.subs.find((x) => x.id === a.agent);
    if (!sub) continue;
    if (sub.calls.some((c) => c.st === '~' && c.id !== a.call)) { a.size = null; continue; } // it can be of another call
    let size;
    try { size = fs.statSync(path.join(s.file.replace(/\.jsonl$/, ''), 'subagents', 'agent-' + a.agent + '.jsonl')).size; } catch (e) { size = 0; }
    if (a.size == null || a.size === size) { a.size = size; continue; }
    const now = Date.now(), c = sub.calls.find((x) => x.id === a.call);
    if (c) { c.over = now; setTimeout(safe(() => { cut(c, now); broadcast(); }), 1500); } // if there is a hook, it knows more
    sub.st = ST.THINK;
    news = true;
  }
  if (news) close(s, (a) => !asking(s, a));
  return news;
}
// Another call is still going. The transcript tells which ones are over (see told). Without it, those that may never
// say so don't count (mute): one that asked for permission, as no hook tells you answered no, and one from before a
// pause, as Claude only goes on once all its calls are over. But calls made together can also start apart, if they are
// long to write: one whose subagent is at work is not over.
const running = (s) => s.calls.some((c) => c.st === '~' && !c.over && (s.tells || !c.mute));
// The transcript has the result of these calls: they are over, and there is nothing to answer about them. It is the only
// sign of one that a rule blocked or you said no to. If there is a hook, it comes at about the same time and knows more.
function told(s, calls) {
  const now = Date.now(), over = calls.filter((c) => c.st === '~');
  if (!over.length) return;
  for (const c of over) c.over = now;
  close(s, (a) => over.some((c) => (a.call ? c.id === a.call : c.label === a.what)));
  rest(s);
  setTimeout(safe(() => { over.forEach((c) => cut(c, now)); broadcast(); }), 1500);
}
const atWork = (s, c) => s.subs.some((x) => x.tid && x.tid === c.id && x.st !== ST.DONE && !x.id.startsWith('pending:'));
function pause(s) { if (Date.now() - s.callAt > 1500) s.calls.forEach((c) => { if (c.st === '~' && !atWork(s, c)) c.mute = true; }); }
// PostToolUse runs in the background, so it can land after the turn ended: then it must not touch the timer that ends the scene.
const rest = (s) => s.st === ST.TOOL && !s.waiting && later(s, 1500, () => { if (s.st === ST.TOOL && !running(s)) { s.st = ST.THINK; broadcast(); } });
// ---------- subagents ----------
function newSub(s, id, name, type) {
  if (s.subs.length >= 32) return null;
  const sub = { id: String(id), tid: null, st: ST.THINK, name: name || '', type: type && type !== 'general-purpose' ? type : '', act: null, calls: [], n: 0, bad: 0, say: '', t0: Date.now(), bg: false };
  s.subs.push(sub);
  s.team.push(sub);
  return sub;
}
// Claude Code notes next to the transcript which Agent call started each subagent.
function subMeta(s, id) {
  if (!s.file || !/^[\w-]+$/.test(id || '')) return null;
  try { return JSON.parse(fs.readFileSync(path.join(s.file.replace(/\.jsonl$/, ''), 'subagents', 'agent-' + id + '.meta.json'), 'utf8')); } catch (e) { return null; }
}
// The subagent a hook fired in. With several starting at once, the metadata says which
// Agent call is whose; without it, they are taken in launch order.
function subFor(s, p, create) {
  const id = p.agent_id;
  let sub = s.subs.find((x) => x.id === id);
  if (!sub && !create) return null; // Claude Code's own internal agents also report their end
  const waiting = s.subs.filter((x) => x.id.startsWith('pending:') && x.st !== ST.DONE);
  if (!sub) {
    const m = subMeta(s, id);
    sub = (m && waiting.find((x) => x.tid === m.toolUseId)) || (!m && waiting[0]) || newSub(s, id || 'sub:' + Date.now(), m && toolLabel('', { description: m.description }).replace(/^ · /, ''), p.agent_type);
    if (sub && id) sub.id = id;
  }
  if (sub && !sub.type && p.agent_type && p.agent_type !== 'general-purpose') sub.type = p.agent_type;
  return sub;
}
function subCall(s, p) {
  const sub = subFor(s, p, true);
  if (!sub) return;
  close(s, (a) => a.agent === sub.id && Date.now() - a.at > 1000); // it goes on: you answered
  if (p.tool_name === 'SubagentHandback') { report(sub, p.tool_input && p.tool_input.message); return; } // how it delivers its report
  const k = KIND[p.tool_name] || 'o';
  sub.st = ST.TOOL; sub.act = activity(p.tool_name, p.tool_input); sub.n++;
  sub.calls.push({ id: p.tool_use_id, k, st: '~', label: toolLabel(p.tool_name, p.tool_input) });
  if (sub.calls.length > 10) sub.calls.shift();
  s.subTally[k] = (s.subTally[k] || 0) + 1;
}
function report(sub, x) { if (sub && x && !sub.say && wantsWords()) sub.say = gist(x); }
function subCallEnd(s, p, st) {
  const sub = subFor(s, p, false);
  if (!sub) return;
  const c = sub.calls.find((x) => x.id === p.tool_use_id && x.st === '~');
  if (c) c.st = st;
  if (st) { s.subTally.f = (s.subTally.f || 0) + 1; sub.bad++; }
  if (sub.st !== ST.DONE && !sub.calls.some((x) => x.st === '~')) sub.st = ST.THINK;
}
// An interrupted or finished turn takes its subagents with it, except background ones.
function endSubs(s) { s.subs.filter((x) => !x.bg).forEach((x) => finishSub(s, x)); }
function finishSub(s, sub) {
  if (!sub || sub.st === ST.DONE) return;
  close(s, (a) => a.agent === sub.id); // nobody asks any more
  sub.st = ST.DONE; sub.ms = Date.now() - sub.t0;
  sub.calls.forEach((c) => { if (c.st === '~') c.st = ''; });
  setTimeout(safe(() => { s.subs = s.subs.filter((x) => x !== sub); broadcast(); }), 5000);
}

// Hook events come from outside: every field the bridge keeps or compares has the type it expects, or is dropped.
const TEXTS = ['hook_event_name', 'session_id', 'agent_id', 'agent_type', 'tool_name', 'tool_use_id', 'cwd', 'transcript_path', 'prompt', 'source', 'trigger', 'reason',
  'model', 'to_model', 'message', 'notification_type', 'error', 'last_assistant_message'];
const INPUTS = ['file_path', 'notebook_path', 'description', 'command', 'pattern', 'query', 'url', 'subagent_type', 'content', 'message'];
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
function texts(o, keys) {
  const r = { ...o };
  for (const k of keys) if (typeof r[k] === 'number') r[k] = String(r[k]); else if (typeof r[k] !== 'string') delete r[k];
  return r;
}
function clean(p) {
  if (!isObj(p)) return {};
  const r = texts(p, TEXTS);
  r.tool_input = texts(isObj(p.tool_input) ? p.tool_input : {}, INPUTS);
  return r;
}

// The copy of the status line that /deus-context left, once for each config folder: one bridge serves them all.
const renewed = new Set();
const renew = safe((config) => {
  const dir = path.join(config || path.join(os.homedir(), '.claude'), 'deus-ex-machina');
  if (renewed.has(dir) || !path.isAbsolute(dir)) return;
  renewed.add(dir);
  relay.refresh(dir);
});
// Launched before something that got here first. A hook lives 2.5 s at most: when it looks like more, the clock was set back.
const late = (at, t) => at < t && t - at < 10000;
function handle(raw, env, sent) {
  const p = clean(raw), ev = p.hook_event_name;
  if (!ev) return;
  const now = Date.now(), at = sent <= now && now - sent < 10000 ? sent : now; // when it was launched
  if (late(at, ended.get(p.session_id || 'default'))) return;
  const s = sess(p);
  s.ts = now;
  if (ev === 'SessionStart' && p.source === 'clear' && cleared && cleared.cwd === p.cwd && s.ts - cleared.at < 10000) pin(s.id);
  follow(s.id);
  const out = {};
  s.env = isObj(env) ? texts(env, Object.keys(env)) : {};
  setPid(s);
  renew(s.env.config);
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
  const fromSub = p.agent_id && /ToolUse/.test(ev);
  if (!s.turn && !p.agent_id && /^(Pre|Post)ToolUse/.test(ev) && !late(at, s.endAt)) adopt(s, p, ev, at);
  if (/^(Stop|StopFailure|Interrupt)$/.test(ev)) {
    if (late(at, s.askedAt)) { // the end of a turn that another one has already followed
      if (ev === 'Interrupt') { s.subs.filter((x) => !x.bg && x.t0 < s.askedAt).forEach((x) => finishSub(s, x)); if (s.st === ST.TOOL && !running(s)) setSt(s, ST.THINK); broadcast(); }
      return;
    }
    s.endAt = at;
  }

  switch (ev) {
    case 'SessionStart':
      setSt(s, p.source === 'compact' && s.compactBy !== 'manual' ? ST.THINK : ST.IDLE);
      if (p.source === 'clear') out.clear = true;
      break;
    case 'UserPromptSubmit':
      if (NOTE_RE.test(p.prompt) && s.turn) {
        const id = /<tool-use-id>([^<]+)</.exec(p.prompt);
        if (id) s.reports.delete(id[1]);
        if (late(at, s.endAt)) { if (s.waiting && !s.reports.size) finishTurn(s); break; } // Claude has already answered it
        resume(s);
        setSt(s, ST.THINK);
        break;
      }
      if (late(at, s.askedAt)) {
        if (s.adopted) { s.turnAt = s.askedAt = at; s.adopted = false; } // of the turn it is following
        else if (s.owed) s.owed = false; // of the one before, counted without it
        else missed(s);
        break;
      }
      if (late(at, s.endAt)) { // so late that its turn is already over
        const by = s.endBy, waiting = s.waiting;
        turnStart(s, at);
        if (waiting) { s.waiting = true; break; } // or over but for its subagents
        s.turnEnd = s.endAt; s.endBy = by;
        if (by === 'done') star(s);
        break;
      }
      turnStart(s, at);
      if (s.calls.length && s.st !== ST.DONE && s.st !== ST.IDLE) break; // already at work
      setSt(s, ST.THINK);
      s.act = null;
      break;
    case 'PreToolUse':
      if (fromSub) { subCall(s, p); break; }
      if (late(at, s.endAt)) break; // you stopped it as it started
      resume(s); // Claude can go on by itself
      pause(s);
      callStart(s, p);
      s.act = activity(p.tool_name, p.tool_input);
      out.tool = toolLabel(p.tool_name, p.tool_input);
      setSt(s, ST.TOOL);
      if (AGENT_TOOLS.has(p.tool_name)) {
        const i = p.tool_input || {}, sub = newSub(s, 'pending:' + (p.tool_use_id || Date.now()), activity('Agent', i).o, i.subagent_type);
        if (sub) { sub.tid = p.tool_use_id; sub.bg = !!i.run_in_background; }
      }
      break;
    case 'PostToolUse':
      if (!fromSub && late(at, s.askedAt)) break; // of the turn before
      sumCall(s, p, false);
      settled(s, p);
      if (fromSub) { subCallEnd(s, p, ''); break; }
      callEnd(s, p, '');
      if (AGENT_TOOLS.has(p.tool_name)) {
        const sub = s.subs.find((x) => x.tid && x.tid === p.tool_use_id);
        // a background launch returns at once: its subagent goes on after the turn
        if (sub && p.tool_response && p.tool_response.status === 'async_launched') { sub.bg = true; s.reports.add(sub.tid); }
        if (sub && !sub.bg) finishSub(s, sub);
      }
      rest(s);
      break;
    case 'PostToolUseFailure': // Claude goes on by itself: the page marks the call, and nothing waits for you
      if (!fromSub && late(at, s.askedAt)) break;
      sumCall(s, p, true);
      settled(s, p);
      if (fromSub) { subCallEnd(s, p, '!'); break; }
      callEnd(s, p, '!');
      if (AGENT_TOOLS.has(p.tool_name)) finishSub(s, s.subs.find((x) => x.tid && x.tid === p.tool_use_id));
      out.tool = toolLabel(p.tool_name, p.tool_input);
      out.note = String(p.error || 'Tool error').split('\n')[0].slice(0, 32);
      rest(s);
      break;
    case 'PermissionRequest':
      if (late(at, s.endAt)) break;
      setAlert(s, 'permission', toolLabel(p.tool_name, p.tool_input));
      {
        const sub = p.agent_id ? subFor(s, p, true) : null, c = (sub || s).calls.findLast((x) => x.st === '~' && x.label === s.alert.what && !s.asks.some((a) => a.call === x.id));
        if (sub) { sub.st = ST.ALERT; s.alert.agent = sub.id; }
        if (c) { s.alert.call = c.id; c.mute = true; s.asks.push(s.alert); }
      }
      out.note = s.alert.what.slice(0, 32);
      break;
    case 'Notification': {
      const msg = String(p.message || '');
      const type = p.notification_type || '';
      if (type === 'idle_prompt') { if (s.st !== ST.DONE && !s.waiting) { setSt(s, ST.IDLE); } }
      else if (type === 'permission_prompt' || type === 'elicitation_dialog' || /permission|approve|input/i.test(msg)) {
        // PermissionRequest already said it, about six seconds earlier
        if (!(s.st === ST.ALERT && s.alert && s.alert.kind === 'permission')) setAlert(s, 'permission', msg);
      } else if (msg) out.note = msg.slice(0, 32);
      break;
    }
    case 'SubagentStart':
      subFor(s, p, true);
      break;
    case 'SubagentStop': {
      const sub = subFor(s, p, false);
      report(sub, p.last_assistant_message);
      finishSub(s, sub);
      if (s.waiting) waitSubs(s);
      break;
    }
    case 'Stop':
      // Claude already has the result of the call and its subagent is still at work: it is in the background, though the hook of its launch is late
      for (const c of s.calls) if (c.over && atWork(s, c)) { s.subs.find((x) => x.tid === c.id).bg = true; s.reports.add(c.id); }
      if (s.reports.size) { endSubs(s); waitSubs(s); } else finishTurn(s);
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
      s.waiting = false; s.reports.clear();
      turnEnd(s, 'stopped');
      endSubs(s);
      break;
    case 'StopFailure': // the turn died on an API error: no Stop follows
      turnEnd(s, 'api');
      out.note = String(p.error || 'API error').replace(/_/g, ' ').slice(0, 32);
      setAlert(s, 'api', out.note);
      later(s, 12000, () => { if (s.st === ST.ALERT) { s.st = ST.IDLE; broadcast(); } });
      break;
    case 'SessionEnd':
      if (pinned === s.id) cleared = p.reason === 'clear' ? { cwd: p.cwd, at: Date.now() } : null;
      forget(s);
      break;
    default:
      return;
  }
  keepAsking(s);
  log(ev.padEnd(18), s.proj || s.id.slice(0, 8), out.tool || out.note || '');
  broadcast(s.id === lastPrimary ? out : {}); // another session's call is not this scene's
}

// What each subagent of the turn did, for the end of it
function teamOf(s) {
  return s.team.filter((x) => x.st === ST.DONE && !x.id.startsWith('pending:')).slice(0, 12)
    .map((x) => ({ name: x.name || x.type, n: x.n, bad: x.bad, ms: x.ms, ...(x.say && { say: x.say }) }));
}
// Every open session, to choose which one to stay on. ask: since when it has been waiting for your permission
function openNow(prim) {
  return [...sessions.values()].slice(-12).map((s) => ({ id: s.id, name: s.proj, st: s.st, on: s === prim, ...(s.alert && s.alert.kind === 'permission' && { ask: s.alert.at, what: s.alert.what }) }));
}
// Reads again what changed: the session on the scene, and those with a call going, which may be over
function look() {
  let news = false;
  for (const s of sessions.values()) {
    if (s.id === lastPrimary || s.calls.some((c) => c.st === '~')) news = refresh(s) || news;
    news = grown(s) || news;
  }
  return news;
}
function snapshot(extra) {
  const now = Date.now();
  sweep();
  let prim = sessions.get(lastPrimary);
  if (!prim) for (const s of sessions.values()) if (!prim || s.ts > prim.ts) prim = s;
  if (!prim) return Object.assign({ v: VERSION, ts: now, st: ST.IDLE, wait: true, ctx: null, agents: [] }, extra);
  look();
  const agents = prim.subs.map((x) => x.st);
  for (const s of sessions.values()) if (s !== prim) agents.push(s.st);
  // what the page draws as planets: this session's subagents, then other open sessions
  const crew = prim.subs.map((x) => ({ id: x.id, tid: x.tid, st: x.st, name: x.name, type: x.type, act: x.st === ST.TOOL ? x.act : null, calls: x.calls.map((c) => c.k + c.st), n: x.n, ms: x.ms ?? now - x.t0 }));
  for (const s of sessions.values()) if (s !== prim) crew.push({ id: s.id, st: s.st, name: s.proj, ses: true, act: s.st === ST.TOOL ? s.act : null, calls: [], n: s.callsTotal, ms: 0 });
  const o = { v: VERSION, ts: now, st: prim.st, crew: crew.slice(0, 8), subTally: prim.subTally, ultra: !!(prim.ultraSession ?? C.firstSet(prim.settings, 'ultracode')), agents: agents.slice(0, 3), agentsTotal: agents.length, proj: prim.proj, sessions: sessions.size, pin: prim.id === pinned, open: openNow(prim) };
  if (prim.turnAt) Object.assign(o, { turn: prim.turn, turnMs: (prim.turnEnd || now) - prim.turnAt, turnOn: !prim.turnEnd, sum: prim.turnEnd ? summary(prim) : null, team: prim.turnEnd ? teamOf(prim) : null, endBy: prim.endBy });
  Object.assign(o, { calls: prim.calls.map((c) => [c.k + c.st, c.label, c.ms ?? now - c.t0]), callsTotal: prim.callsTotal, sid: prim.id.slice(0, 8), past: prim.past, act: prim.act, alert: prim.alert && { kind: prim.alert.kind, what: prim.alert.what, at: prim.alert.at } });
  const T = tapeNow();
  o.tape = T ? T.id : null;
  return Object.assign(o, context(prim), extra);
}

function send(res, data) { res.write('data: ' + JSON.stringify(data) + '\n\n'); }
function broadcast(extra) { const d = snapshot(extra); if (d.turn) { record(d); const T = tapeNow(); d.tape = T ? T.id : null; } for (const c of clients) { send(c, c.words ? d : bare(d)); sendFeed(c); } }
// Comments travel apart from the state, and only when they changed for that page.
function feedNow() {
  const s = sessions.get(lastPrimary), f = s && s.feed;
  return { key: f ? s.id + f.file + f.ver : '', items: f ? f.items : [] };
}
function sendFeed(c) {
  if (!c.words) return;
  const f = feedNow();
  if (c.feedKey === f.key) return;
  c.feedKey = f.key;
  c.write('event: feed\ndata: ' + JSON.stringify(f.items) + '\n\n');
}
setInterval(safe(() => broadcast()), 20000).unref();
setInterval(safe(() => { if (clients.size && look()) broadcast(); }), 400).unref(); // one stat per tick, and one for each other session with a call going

// ---------- HTTP ----------
// A site can point its own domain at 127.0.0.1 and read the bridge as if it were its own (DNS rebinding).
// The browser still names that domain in Host, so only localhost, an IP address or DEUS_HOST get an answer.
function okHost(req) {
  try {
    const h = new URL('http://' + req.headers.host).hostname;
    return h === 'localhost' || h === HOST.toLowerCase() || net.isIP(h.replace(/^\[|\]$/g, '')) > 0;
  } catch (e) { return false; }
}

// Only the bridge's own page, not another site nor another program's page on localhost.
// Browsers leave Origin out of some requests (an <img>, for one) but still say where they come from.
function okOrigin(req) {
  const o = req.headers.origin, from = req.headers['sec-fetch-site'];
  if (from && from !== 'same-origin' && from !== 'none') return false;
  return !o || o.toLowerCase() === 'http://' + req.headers.host.toLowerCase(); // hooks send neither
}

// What the hook and the status line send, sealed with your key (see key.js). The hook adds its session's
// environment: the bridge may outlive it or serve several sessions.
const SEALED = {
  '/hook': (p, head) => handle(p, head.env, head.at),
  '/status': (p) => handleStatus(p),
};
// The key may have been deleted and made again since the bridge started: then whoever came in with the old one leaves.
function rekey() {
  const was = K.keyFor('page');
  if (!K.load() || K.keyFor('page') === was) return false;
  const all = [...clients];
  clients.clear();
  all.forEach((c) => c.end());
  return true;
}
function unseal(route, buf) { return K.unseal(route, PORT, buf) || (rekey() && K.unseal(route, PORT, buf)); }
// What the page and your integrations ask for. The key goes in a header, never in the address, which ends up in logs.
// 0: go ahead. 401: no key, or not a good one. 403: a good key that may not do this.
function refuse(req, what) { const k = req.headers['x-deus-key']; return K.may(k, what) ? 0 : K.known(k) ? 403 : 401; }
function deny(res, code) { res.writeHead(code); res.end(); }

function posted(url, buf, req, res) {
  if (SEALED[url]) {
    const m = unseal(url, buf);
    if (!m) return deny(res, 401);
    res.writeHead(204); res.end(); // a hook must not wait
    try { SEALED[url](JSON.parse(m.body), m.head); } catch (e) { log('bad payload', e.message); }
  } else if (url === '/key') {
    if (!K.takeTicket(buf.toString(), PORT)) return deny(res, 401);
    res.writeHead(200, { 'content-type': 'text/plain', 'cache-control': 'no-store' });
    res.end(K.keyFor('page'));
  } else { // /pin: the page reads the result next
    const no = refuse(req, 'pin');
    if (no) return deny(res, no);
    try { if (pin(JSON.parse(buf).id)) broadcast(); } catch (e) { log('bad payload', e.message); }
    res.writeHead(204); res.end();
  }
}
const POSTS = [...Object.keys(SEALED), '/key', '/pin'], PRIVATE = ['/events', '/state', '/replay'];
const server = http.createServer((req, res) => {
  try { serve(req, res); } catch (e) { log('error', e.message); if (!res.headersSent) res.writeHead(500); res.end(); }
});
function serve(req, res) {
  if (!okHost(req)) return deny(res, 403);
  const url = req.url.split('?')[0], words = /[?&]comments=1\b/.test(req.url);
  if (req.method === 'POST' && POSTS.includes(url)) {
    if (!okOrigin(req)) return deny(res, 403);
    const max = SEALED[url] ? 13e6 : 1e4, parts = []; // the hook sends 4M characters at most
    let size = 0;
    req.on('data', (c) => { parts.push(c); size += c.length; if (size > max) req.destroy(); });
    req.on('end', safe(() => posted(url, Buffer.concat(parts), req, res)));
    return;
  }
  if (req.method === 'GET' && PRIVATE.includes(url)) {
    const no = !okOrigin(req) ? 403 : refuse(req, words ? 'comments' : 'state');
    if (no) return deny(res, no);
  }
  if (req.method === 'GET' && url === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    res.write('retry: 3000\n\n');
    res.words = words;
    clients.add(res);
    const now = snapshot();
    if (words) wordsOn(); else if (!wantsWords()) wordsOff();
    send(res, words ? now : bare(now)); sendFeed(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  if (req.method === 'GET' && url === '/state') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    return res.end(JSON.stringify(bare(snapshot())));
  }
  if (req.method === 'GET' && url === '/replay') {
    const T = tapeNow();
    res.writeHead(T ? 200 : 404, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    return res.end(T ? JSON.stringify({ id: T.id, frames: words ? T.frames : T.frames.map((f) => ({ ...f, say: null, d: bare(f.d) })) }) : '{}');
  }
  if (req.method === 'GET' && (url === '/' || url === '/index.html')) {
    let html;
    try { html = page(); } catch (e) { log('page', e.message); res.writeHead(500); return res.end('page not found'); }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
    res.end(html.replace('<body>', '<body><script>window.DEUS_BRIDGE="' + VERSION + '"</script>'));
    return;
  }
  if (req.method === 'GET' && url === '/health') {
    const nonce = req.headers['x-deus-nonce'], h = { 'x-deus-pid': String(process.pid), 'x-deus-version': VERSION };
    if (/^[0-9a-f]{32}$/.test(nonce)) rekey(), h['x-deus-proof'] = K.proof(nonce, PORT, process.pid, VERSION);
    res.writeHead(200, h);
    return res.end('ok');
  }
  res.writeHead(404); res.end();
}

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') { log('already running on port ' + PORT); process.exit(0); }
  throw e;
});
if (!K.load()) { console.error('Deus Ex Machina: the key could not be saved in ' + K.FILE); process.exit(1); }
renew(process.env.CLAUDE_CONFIG_DIR);
server.listen(PORT, HOST, () => log('Deus Ex Machina → http://' + HOST + ':' + PORT + '/#open=' + K.ticket(PORT)));

module.exports = { testOutcome, handle, snapshot, toolLabel, server };
