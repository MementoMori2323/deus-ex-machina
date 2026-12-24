#!/usr/bin/env node
// Deus Ex Machina — Claude Code hook relay.
// Reads the hook payload from stdin and forwards it to the local bridge.
// It must never slow Claude down or block it: short timeouts, always exit 0,
// never print to stdout (stdout from some hooks is fed back to Claude).
'use strict';
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const PORT = +(process.env.DEUS_PORT || 7777);
const HOST = '127.0.0.1';
const E = process.env;
// Settings that decide what counts as a full context (see bridge/context.js)
const ENV = encodeURIComponent(JSON.stringify({
  window: E.DEUS_CONTEXT_WINDOW, auto: E.CLAUDE_CODE_AUTO_COMPACT_WINDOW, no1m: E.CLAUDE_CODE_DISABLE_1M_CONTEXT,
  remote: E.CLAUDE_CODE_REMOTE, noAuto: E.DISABLE_AUTO_COMPACT || E.DISABLE_COMPACT, project: E.CLAUDE_PROJECT_DIR, config: E.CLAUDE_CONFIG_DIR }));
// When the event happened: hooks that run in the background can reach the bridge in another order
const AT = Math.round(Date.now() - process.uptime() * 1000);
const done = () => process.exit(0);
setTimeout(done, 2500).unref();

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; if (raw.length > 4e6) done(); });
process.stdin.on('end', () => { if (/"hook_event_name":\s*"SessionStart"/.test(raw)) replaceOld(() => post(true)); else post(true); });
process.stdin.on('error', done);

function post(first) {
  const req = http.request({ host: HOST, port: PORT, path: '/hook', method: 'POST',
    headers: { 'content-type': 'application/json', 'x-deus-env': ENV, 'x-deus-at': AT, 'content-length': Buffer.byteLength(raw) },
    timeout: 800 }, (res) => { res.resume(); res.on('end', done); });
  req.on('timeout', () => { req.destroy(); done(); });
  req.on('error', (e) => {
    if (first && e.code === 'ECONNREFUSED' && !process.env.DEUS_NO_AUTOSTART) {
      startBridge();
      setTimeout(() => post(false), 600);
    } else done();
  });
  req.end(raw);
}

// After a plugin update the old bridge keeps running and serving the old page.
// A new session stops it, and post() then starts the current one.
function older(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i];
  return false;
}
function health(cb) {
  const req = http.get({ host: HOST, port: PORT, path: '/health', timeout: 400 }, (res) => { res.resume(); cb(res.headers); });
  req.on('timeout', () => req.destroy());
  req.on('error', () => cb(null));
}
function replaceOld(next) {
  health((h) => {
    const pid = h && +h['x-deus-pid'], v = h && h['x-deus-version'];
    if (!pid || !v || process.env.DEUS_NO_AUTOSTART || !older(v, require('../package.json').version)) return next();
    try { process.kill(pid); } catch (e) { return next(); }
    let n = 0;
    const wait = () => health((up) => (up && ++n < 10 ? setTimeout(wait, 60) : next()));
    wait();
  });
}

function startBridge() {
  try {
    const server = path.join(__dirname, '..', 'bridge', 'server.js');
    const child = spawn(process.execPath, [server], { detached: true, stdio: 'ignore', env: process.env, windowsHide: true });
    child.unref();
  } catch (e) { /* ignore */ }
}
