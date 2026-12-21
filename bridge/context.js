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
// Highest precedence first: local, project, user
function readSettings(projectDir, configDir) {
  const user = path.join(configDir || path.join(os.homedir(), '.claude'), 'settings.json');
  const files = projectDir ? ['settings.local.json', 'settings.json'].map((f) => path.join(projectDir, '.claude', f)) : [];
  return [...files, user].map(readJson);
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

// `/effort ultracode [on|off]` as recorded by Claude Code. Only real command
// records count, not files or replies that happen to mention the command.
function effortFromLine(o) {
  const c = o.type === 'user' ? o.message && o.message.content : o.type === 'system' ? o.content : null;
  if (typeof c !== 'string' || !/^\s*<command-(name|message)>/.test(c) || !/<command-name>\/effort<\/command-name>/.test(c)) return null;
  const a = /<command-args>\s*ultra[\s-]?code\b\s*(on|off)?/i.exec(c);
  return a ? !/off/i.test(a[1] || '') : null;
}

// Newest facts in the transcript. tokens: number, 0 right after a compaction
// (size not known until the next reply), null when there is nothing yet.
function readTranscript(file) {
  const r = { tokens: null, compacted: false, model: null, version: null, ultra: null };
  if (!file || typeof file !== 'string') return r;
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    // big tool results can push the last reply far from the end: widen the tail until it shows up
    for (let want = 1 << 20; ; want *= 4) {
      const len = Math.min(size, want);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, size - len);
      scan(buf.toString('utf8').split('\n'), r);
      if (r.tokens !== null || len === size || want >= 1 << 26) break;
    }
  } catch (e) { /* unreadable transcript: keep the last known value */ }
  finally { if (fd !== undefined) try { fs.closeSync(fd); } catch (e) {} }
  return r;
}
function scan(lines, r) {
  for (let i = lines.length - 1; i >= 0; i--) {
    const ln = lines[i];
    const wantTok = r.tokens === null, wantUltra = r.ultra === null && ln.includes('/effort');
    if (!wantTok && !wantUltra) continue;
    let o; try { o = JSON.parse(ln); } catch (e) { continue; }
    if (!o || o.isSidechain) continue;
    if (wantUltra) r.ultra = effortFromLine(o);
    if (!r.version && o.version) r.version = o.version;
    if (!wantTok) continue;
    if ((o.type === 'system' && o.subtype === 'compact_boundary') || o.isCompactSummary) { r.tokens = 0; r.compacted = true; continue; }
    const m = o.type === 'assistant' && o.message;
    if (!m || !m.usage || m.model === '<synthetic>') continue; // synthetic = local API-error notice, all zeros
    const u = m.usage;
    const tok = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    if (tok > 0) { r.tokens = tok; r.model = m.model || null; }
  }
}

module.exports = { parseSize, normModel, native1M, modelLabel, modelWindow, readSettings, firstSet, effectiveWindow, readTranscript };
