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
const done = () => process.exit(0);
setTimeout(done, 2500).unref();

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; if (raw.length > 4e6) done(); });
process.stdin.on('end', () => post(true));
process.stdin.on('error', done);

function post(first) {
  const req = http.request({ host: HOST, port: PORT, path: '/hook', method: 'POST',
    headers: { 'content-type': 'application/json', 'x-deus-env': ENV, 'content-length': Buffer.byteLength(raw) },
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

function startBridge() {
  try {
    const server = path.join(__dirname, '..', 'bridge', 'server.js');
    const child = spawn(process.execPath, [server], { detached: true, stdio: 'ignore', env: process.env, windowsHide: true });
    child.unref();
  } catch (e) { /* ignore */ }
}
