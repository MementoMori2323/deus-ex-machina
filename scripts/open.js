#!/usr/bin/env node
// Deus Ex Machina — make sure the bridge is running, then open the live view.
// Used by the /deus command and by `npm run open`.
'use strict';
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const PORT = +(process.env.DEUS_PORT || 7777);
const VERSION = require('../package.json').version;
const URL_ = 'http://127.0.0.1:' + PORT;

function health() {
  return new Promise((ok) => {
    const req = http.get(URL_ + '/health', { timeout: 600 }, (res) => { res.resume(); ok(res.statusCode === 200 && { pid: +res.headers['x-deus-pid'], version: res.headers['x-deus-version'] }); });
    req.on('timeout', () => { req.destroy(); ok(false); });
    req.on('error', () => ok(false));
  });
}

function startBridge() {
  const server = path.join(__dirname, '..', 'bridge', 'server.js');
  spawn(process.execPath, [server], { detached: true, stdio: 'ignore', env: process.env, windowsHide: true }).unref();
}

function openBrowser(url) {
  if (process.env.DEUS_NO_BROWSER) return;
  const p = process.platform;
  const [cmd, args] = p === 'win32' ? ['cmd', ['/c', 'start', '""', url]]
    : p === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  try {
    const c = spawn(cmd, args, { detached: true, stdio: 'ignore', windowsHide: true, windowsVerbatimArguments: p === 'win32' });
    c.on('error', () => {});
    c.unref();
  } catch (e) { /* no browser available: the URL is printed anyway */ }
}

(async () => {
  let up = await health();
  // a bridge left running from before a plugin update still serves the old code: replace it
  if (up && up.pid && up.version !== VERSION) {
    try {
      process.kill(up.pid);
      for (let i = 0; i < 20 && up; i++) { await new Promise((r) => setTimeout(r, 100)); up = await health(); }
    } catch (e) { /* not ours to stop: keep using it */ }
  }
  if (!up) {
    startBridge();
    for (let i = 0; i < 20 && !up; i++) { await new Promise((r) => setTimeout(r, 150)); up = await health(); }
  }
  if (!up) {
    console.log('Deus Ex Machina: the bridge could not start on port ' + PORT + '. Run `npm start` in the plugin folder to see the error.');
    process.exit(0);
  }
  openBrowser(URL_);
  console.log('Deus Ex Machina live view: ' + URL_);
})();
