#!/usr/bin/env node
// Deus Ex Machina — status line relay.
// Claude Code only gives its own context percentage to the status line command.
// This passes it to the local bridge, then prints whatever the user's previous
// status line prints (saved in previous.json next to this file).
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
let K = null;
try { K = require('./key.js'); } catch (e) { try { K = require('../bridge/key.js'); } catch (e2) { /* only the ring goes without */ } }

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('end', () => {
  let d = {};
  try { d = JSON.parse(raw) || {}; } catch (e) { /* print the previous line anyway */ }
  // only what the ring needs leaves this process
  if (!K || !K.load()) return print(d);
  const port = +(process.env.DEUS_PORT || 7777), body = K.seal('/status', port, {}, JSON.stringify({ session_id: d.session_id, context_window: d.context_window }));
  const req = http.request({ host: '127.0.0.1', port, path: '/status', method: 'POST',
    headers: { 'content-type': 'application/octet-stream', 'content-length': body.length }, timeout: 500 }, (r) => r.resume());
  req.on('timeout', () => req.destroy());
  req.on('error', () => {});
  req.on('close', () => print(d));
  req.end(body);
});

function print(d) {
  let prev = null;
  try { prev = JSON.parse(fs.readFileSync(path.join(__dirname, 'previous.json'), 'utf8')); } catch (e) {}
  if (prev && prev.command) {
    const E = process.env; // on Windows Claude Code runs status lines through Git Bash
    const shell = process.platform === 'win32' ? E.CLAUDE_CODE_GIT_BASH_PATH || E.SHELL || true : true;
    const r = spawnSync(prev.command, { shell, input: raw, timeout: 10000, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
    if (r.stdout) process.stdout.write(r.stdout);
    return;
  }
  const p = d.context_window && d.context_window.used_percentage;
  process.stdout.write(typeof p === 'number' ? 'Context ' + Math.round(p) + '%\n' : 'Context —\n');
}
