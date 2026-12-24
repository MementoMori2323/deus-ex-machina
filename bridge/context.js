// Deus Ex Machina — context usage.
// Reproduces the percentage Claude Code itself reports: input tokens of the last
// main-conversation response (fresh + cache reads + cache writes, no output)
// divided by the auto-compact window, or by the model window when auto-compact is off.
// https://code.claude.com/docs/en/statusline#context-window-fields
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const K200 = 200000, K400 = 400000, M1 = 1000000;
const truthy = (v) => /^(1|true|on|yes)$/i.test(String(v || ''));

// "500k", "1M", "200000" -> tokens; null when it isn't a size
function parseSize(v) {
  const m = /^\s*(\d+(?:\.\d+)?)\s*([km])?\s*$/i.exec(String(v ?? ''));
  if (!m) return null;
  const n = Math.round(+m[1] * (!m[2] ? 1 : /k/i.test(m[2]) ? 1e3 : 1e6));
  return n > 0 ? n : null;
}

// Drops provider prefixes, the [1m] tag and the date: "us.anthropic.claude-haiku-4-5-20251001-v1:0" -> "claude-haiku-4-5"
function normModel(id) {
  const m = /claude-[a-z0-9.-]+/i.exec(String(id || ''));
  return m ? m[0].toLowerCase().replace(/[-@]\d{8}.*$/, '').replace(/-v\d+$/, '') : '';
}
function family(id) {
  const m = /^claude-(opus|sonnet|haiku|fable|mythos)-(\d+)(?:-(\d+))?/.exec(normModel(id));
  return m ? { name: m[1], v: +m[2] + +(m[3] || 0) / 10 } : null;
}
// Models that run with a 1M window without the [1m] suffix
function native1M(id) {
  const f = family(id);
  if (!f) return false;
  const min = { opus: 4.7, sonnet: 5, haiku: 5.5, fable: 5, mythos: 5 };
  return f.v >= min[f.name];
}
function modelLabel(id) {
  const f = family(id);
  return f ? f.name[0].toUpperCase() + f.name.slice(1) + ' ' + f.v : '';
}
function modelWindow(id, env) {
  if (truthy(env && env.no1m)) return K200;
  return native1M(id) || /\[1m\]/i.test(String(id || '')) ? M1 : K200;
}

function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')) || {}; } catch (e) { return {}; } }
const MANAGED = { darwin: '/Library/Application Support/ClaudeCode', win32: 'C:\\Program Files\\ClaudeCode' }[process.platform] || '/etc/claude-code';
// Highest precedence first: managed, local, project, user
function readSettings(projectDir, configDir) {
  const user = path.join(configDir || path.join(os.homedir(), '.claude'), 'settings.json');
  const files = projectDir ? ['settings.local.json', 'settings.json'].map((f) => path.join(projectDir, '.claude', f)) : [];
  return [path.join(MANAGED, 'managed-settings.json'), ...files, user].map(readJson);
}
function firstSet(list, key) { for (const s of list) if (s[key] !== undefined) return s[key]; }

function before(version, min) {
  const a = String(version || '').split('.').map(Number), b = min.split('.').map(Number);
  if (a.length < 3 || a.some(Number.isNaN)) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
}

// Tokens that count as 100 %. o: { model, size (from the hook), env, settings, version, tokens }
function effectiveWindow(o) {
  const env = o.env || {}, settings = o.settings || [];
  if (o.window > 0) return o.window; // as printed by /context
  const forced = parseSize(env.window);
  if (forced) return forced; // DEUS_CONTEXT_WINDOW: explicit override
  let size = o.size > 0 ? o.size : modelWindow(o.model, env);
  if (o.tokens > size) size = M1; // more tokens than the assumed window: it has to be the 1M one
  if (truthy(env.noAuto) || firstSet(settings, 'autoCompactEnabled') === false) return size;
  let auto = parseSize(env.auto);
  if (auto) auto = Math.max(auto, 100000);
  const id = normModel(o.model);
  for (const s of settings) {
    if (auto) break;
    const ms = s.modelSettings || {};
    const key = id && Object.keys(ms).find((k) => normModel(k) === id);
    const v = (key && ms[key] && ms[key].autoCompactWindow) ?? s.autoCompactWindow;
    if (v === 'auto') break;
    auto = parseSize(v);
  }
  // Claude Code 2.1.334+ compacts native 1M models near 400k by default;
  // cloud sessions keep the full window
  if (!auto) auto = native1M(o.model) && !truthy(env.remote) && !before(o.version, '2.1.334') ? K400 : size;
  auto = Math.min(auto, size);
  return o.tokens > auto ? size : auto; // running past it: the session's window was raised
}

// Ultracode, as Claude Code itself records it in the transcript: a marker when it goes on
// or off, however it was set (command or `claude --effort ultracode`), and the
// `/effort ultracode` command, which shows before the next reply does. Only those records
// count, not files or replies that happen to mention it.
function effortFromLine(o) {
  const mark = o.type === 'attachment' && o.attachment && o.attachment.type;
  if (mark === 'ultra_effort_enter') return true;
  if (mark === 'ultra_effort_exit') return false;
  const c = o.type === 'user' ? o.message && o.message.content : o.type === 'system' ? o.content : null;
  if (typeof c !== 'string' || !/^\s*<command-(name|message)>/.test(c) || !/<command-name>\/effort<\/command-name>/.test(c)) return null;
  const a = /<command-args>\s*ultra[\s-]?code\b\s*(on|off)?/i.exec(c);
  return a ? !/off/i.test(a[1] || '') : null;
}

// `/context` prints the session's real window ("26.7k / 500k (5%)") and Claude Code
// records it in the transcript, in the terminal and in the app alike.
function windowFromLine(o) {
  const c = o.type === 'system' ? o.content : o.type === 'user' ? o.message && o.message.content : null;
  if (typeof c !== 'string') return null;
  if (/^\s*<command-(name|message)>/.test(c) && /<command-name>\/autocompact</.test(c)) return 0; // changed since
  if (!/^\s*(<local-command-stdout>[\s\S]{0,40}?)?(## )?Context Usage/.test(c.replace(/\x1b\[[0-9;]*m/g, ''))) return null;
  const m = /[\d.]+[km]?\s*\/\s*([\d.]+[km]?)\s*(?:tokens\s*)?\(\d+(?:\.\d+)?%\)/i.exec(c.replace(/\x1b\[[0-9;]*m/g, ''));
  return m ? parseSize(m[1]) : null;
}

// Newest facts in the transcript. tokens: number, 0 right after a compaction
// (size not known until the next reply), null when there is nothing yet.
// Whether a call is over is only looked for in the last lines: it has just happened.
const NEAR = 1 << 18;
const NL = 10;
function lastBytes(fd, from, size) { const buf = Buffer.alloc(size - from); return buf.subarray(0, fs.readSync(fd, buf, 0, buf.length, from)); }
// ids: calls to look for. over: those whose result is already there. known: some call is there, so it can be trusted.
// last: what it gave the time before. Then it goes on from there (pos), and only tells what is new.
function readTranscript(file, ids, last) {
  const r = { file, pos: 0, saw: null, over: [], known: false, tokens: null, compacted: false, model: null, version: null, ultra: null, window: null };
  if (!file || typeof file !== 'string') return r;
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    if (ids && ids.length) {
      const end = lastBytes(fd, Math.max(0, size - NEAR), size);
      r.over = ids.filter((id) => end.includes('"tool_use_id":"' + id + '"'));
      r.known = r.over.length > 0 || ids.some((id) => end.includes('"id":"' + id + '"'));
    }
    if (last && last.file === file && last.pos > 0 && size >= last.pos && size - last.pos < 1 << 20) {
      const buf = lastBytes(fd, last.pos - 1, size);
      if (buf[0] === NL) { // or it is not the file it was
        r.pos = last.pos + buf.lastIndexOf(NL); // a line still being written is read again
        scan(buf.toString('utf8', 1).split('\n'), r);
        return windowOf(r, last);
      }
    }
    // big tool results can push the last reply far from the end: widen the tail until it shows up
    for (let want = 1 << 20; ; want *= 4) {
      const len = Math.min(size, want);
      const buf = lastBytes(fd, size - len, size);
      r.pos = size - len + buf.lastIndexOf(NL) + 1;
      scan(buf.toString('utf8').split('\n'), r);
      if (r.tokens !== null || len === size || want >= 1 << 26) break;
    }
  } catch (e) { /* unreadable transcript: keep the last known value */ }
  finally { if (fd !== undefined) try { fs.closeSync(fd); } catch (e) {} }
  return windowOf(r, {});
}
// saw: the last window size /context printed (w; 0 if /autocompact changed it later) and the model that had replied
// before it (by). It is good while that is the model in use.
function windowOf(r, last) {
  if (r.saw && !r.saw.by) r.saw.by = last.now || null;
  if (!r.saw) r.saw = last.saw || null;
  r.now = r.model || last.now || null;
  if (r.saw) r.window = !r.saw.w ? 0 : !r.saw.by ? null : r.saw.by === r.now ? r.saw.w : 0;
  return r;
}
function scan(lines, r) {
  for (let i = lines.length - 1; i >= 0; i--) {
    const ln = lines[i];
    const wantTok = r.tokens === null, wantUltra = r.ultra === null && /\/effort|"ultra_effort_e/.test(ln);
    const wantWin = r.saw === null && /Context Usage|\/autocompact/.test(ln);
    const wantModel = (r.model === null || (r.saw !== null && !r.saw.by)) && ln.includes('"assistant"');
    if (!wantTok && !wantUltra && !wantWin && !wantModel) continue;
    let o; try { o = JSON.parse(ln); } catch (e) { continue; }
    if (!o || o.isSidechain) continue;
    if (wantUltra) r.ultra = effortFromLine(o);
    if (!r.version && o.version) r.version = o.version;
    if (wantWin) { const w = windowFromLine(o); if (w !== null) r.saw = { w, by: null }; }
    if (!wantTok && !wantModel) continue;
    if ((o.type === 'system' && o.subtype === 'compact_boundary') || o.isCompactSummary) { if (wantTok) { r.tokens = 0; r.compacted = true; } continue; }
    const m = o.type === 'assistant' && o.message;
    if (!m || !m.usage || m.model === '<synthetic>') continue; // synthetic = local API-error notice, all zeros
    const u = m.usage;
    const tok = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    if (!(tok > 0)) continue;
    if (!r.model) r.model = m.model || null;
    if (wantTok) r.tokens = tok;
    if (r.saw && !r.saw.by) r.saw.by = m.model || null;
  }
}

// ---------- live comments ----------
// What Claude writes while it works, with the tools it ran in between: the same
// thing the chat shows. Progress notes between tool calls are stored as `thinking`
// blocks marked "updates"; any other thinking is private reasoning and is skipped.
// Reads only the bytes added since the last call. `label` names a tool call.
const FEED_MAX = 40, FEED_TEXT = 1500;
function readFeed(file, f, label) {
  if (!file || typeof file !== 'string') return f;
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    if (!f || f.file !== file || size < f.pos) f = { file, pos: Math.max(0, size - (1 << 20)), items: [], ver: 0, stale: false };
    if (size === f.pos) return f;
    const first = f.pos > 0 && !f.ver && !f.items.length && !f.synced;
    const buf = Buffer.alloc(size - f.pos);
    const n = fs.readSync(fd, buf, 0, buf.length, f.pos);
    const end = buf.subarray(0, n).lastIndexOf(10); // a half-written last line waits for the next read
    if (end < 0) return f;
    f.pos += end + 1; f.synced = true;
    const lines = buf.toString('utf8', 0, end).split('\n');
    if (first) lines.shift(); // started mid-line
    for (const ln of lines) if (/"type":\s*"(assistant|user)"/.test(ln)) { let o; try { o = JSON.parse(ln); } catch (e) { continue; } feedLine(f, o, label); }
  } catch (e) { /* unreadable: keep what we have */ }
  finally { if (fd !== undefined) try { fs.closeSync(fd); } catch (e) {} }
  return f;
}
function feedLine(f, o, label) {
  if (!o || o.isSidechain || !o.message) return;
  const c = o.message.content;
  if (o.type === 'user') {
    // a new prompt: the old turn stays until Claude says or does something
    if (!o.isMeta && !o.isCompactSummary && (typeof c === 'string' || (Array.isArray(c) && !c.some((b) => b && b.type === 'tool_result')))) f.stale = true;
    return;
  }
  if (o.type !== 'assistant' || !Array.isArray(c) || o.message.model === '<synthetic>') return;
  c.forEach((b, i) => {
    if (!b) return;
    const x = b.type === 'text' ? b.text : b.type === 'thinking' && o.thinkingDisplay === 'updates' ? b.thinking : '';
    const tool = b.type === 'tool_use';
    if (!tool && !(typeof x === 'string' && x.trim())) return;
    if (f.stale) { f.items = []; f.stale = false; }
    const last = f.items[f.items.length - 1];
    if (!tool) f.items.push({ id: (o.uuid || f.ver) + ':' + i, x: x.trim().length > FEED_TEXT ? x.trim().slice(0, FEED_TEXT) + '…' : x.trim() });
    else if (last && last.tools) { last.n++; if (last.tools.length < 30) last.tools.push(label(b.name, b.input)); }
    else f.items.push({ id: (o.uuid || f.ver) + ':' + i, n: 1, tools: [label(b.name, b.input)] });
    if (f.items.length > FEED_MAX) f.items.shift();
    f.ver++;
  });
}

module.exports = { readFeed, parseSize, normModel, native1M, modelLabel, modelWindow, readSettings, firstSet, effectiveWindow, readTranscript };
