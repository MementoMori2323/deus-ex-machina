#!/usr/bin/env node
// Deus Ex Machina — make sure the bridge is running, then open the live view.
// Used by the /deus command and by `npm run open`.
'use strict';
const path = require('path');
const { spawn } = require('child_process');
const K = require('../bridge/key');

const PORT = +(process.env.DEUS_PORT || 7777);
const VERSION = require('../package.json').version;
const URL_ = 'http://127.0.0.1:' + PORT;

const health = () => new Promise((ok) => K.bridge(PORT, 600, ok));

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
  if (!K.load()) { console.log('Deus Ex Machina: the key could not be saved in ' + K.FILE + '. Check that you can write there.'); process.exit(0); }
  if (process.argv[2] === 'key') { console.log(K.keyFor('read')); process.exit(0); } // for your own integrations
  let up = await health();
  // a bridge left running from before a plugin update still serves the old code: replace it
  if (up && up.ours && up.version !== VERSION) {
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
  if (!up.ours) {
    console.log('Deus Ex Machina: port ' + PORT + ' is taken by another program, or by the bridge of another user. It got nothing it can read. Set DEUS_PORT to a free port and start Claude Code again.');
    process.exit(0);
  }
  // One link for the browser it opens and another for the chat: each works once, and in the app you may click the second in another browser
  const link = () => URL_ + '/#open=' + K.ticket(PORT);
  openBrowser(link());
  console.log('Deus Ex Machina live view: ' + link() + ' (this link works once, for ten minutes; after that, in the same browser, ' + URL_ + ' is enough)');
})();
