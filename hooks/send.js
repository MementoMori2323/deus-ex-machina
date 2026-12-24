#!/usr/bin/env node
// Deus Ex Machina — Claude Code hook relay.
// Reads the hook payload from stdin and forwards it to the local bridge.
// It must never slow Claude down or block it: short timeouts, always exit 0,
// never print to stdout (stdout from some hooks is fed back to Claude).
'use strict';
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');
const K = require('../bridge/key');

const PORT = +(process.env.DEUS_PORT || 7777);
const HOST = '127.0.0.1';
const E = process.env;
// Settings that decide what counts as a full context (see bridge/context.js)
const ENV = {
  window: E.DEUS_CONTEXT_WINDOW, auto: E.CLAUDE_CODE_AUTO_COMPACT_WINDOW, no1m: E.CLAUDE_CODE_DISABLE_1M_CONTEXT,
  remote: E.CLAUDE_CODE_REMOTE, noAuto: E.DISABLE_AUTO_COMPACT || E.DISABLE_COMPACT, project: E.CLAUDE_PROJECT_DIR, config: E.CLAUDE_CONFIG_DIR,
  pid: E.CLAUDE_PID }; // Claude Code's own process: when it is gone, so is the session
// When the event happened: hooks that run in the background can reach the bridge in another order
const AT = Math.round(Date.now() - process.uptime() * 1000);
const done = () => process.exit(0);
setTimeout(done, 2500).unref();

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; if (raw.length > 4e6) done(); });
process.stdin.on('end', () => { if (!K.load()) done(); else if (/"hook_event_name":\s*"SessionStart"/.test(raw)) replaceOld(() => post(true)); else post(true); });
process.stdin.on('error', done);

// Sealed with your key: if another program took the port, it can't read a thing (see bridge/key.js)
function post(first) {
  const body = K.seal('/hook', PORT, { env: ENV, at: AT }, raw);
  const req = http.request({ host: HOST, port: PORT, path: '/hook', method: 'POST',
    headers: { 'content-type': 'application/octet-stream', 'content-length': body.length },
    timeout: 800 }, (res) => {
    res.resume();
    // sealed just before the bridge started, which only takes what was made since
    res.on('end', () => (first && res.statusCode === 401 ? post(false) : done()));
  });
  req.on('timeout', () => { req.destroy(); done(); });
  req.on('error', (e) => {
    if (first && e.code === 'ECONNREFUSED' && !process.env.DEUS_NO_AUTOSTART) {
      startBridge();
      setTimeout(() => post(false), 600);
    } else done();
  });
  req.end(body);
}

// After a plugin update the old bridge keeps running and serving the old page.
// A new session stops it, and post() then starts the current one.
function older(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i];
  return false;
}
function replaceOld(next) {
  if (process.env.DEUS_NO_AUTOSTART) return next();
  K.bridge(PORT, 400, (b) => {
    if (!b || !b.ours || !b.version || !older(b.version, require('../package.json').version)) return next();
    try { process.kill(b.pid); } catch (e) { return next(); }
    let n = 0;
    const wait = () => K.bridge(PORT, 400, (up) => (up && ++n < 10 ? setTimeout(wait, 60) : next()));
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
