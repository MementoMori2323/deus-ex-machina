#!/usr/bin/env node
// Deus Ex Machina — connect or disconnect the exact context reading (/deus-context on|off).
// Wraps the user's status line in ~/.claude/settings.json; "off" puts the original back.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const CFG = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
const FILE = path.join(CFG, 'settings.json');
const DIR = path.join(CFG, 'deus-ex-machina'); // stable path: the plugin folder changes with each version
const RELAY = path.join(DIR, 'statusline.js');
const PREV = path.join(DIR, 'previous.json');
const off = /^off$/i.test(process.argv[2] || '');

let settings = {};
if (fs.existsSync(FILE)) {
  try { settings = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) {
    console.log('Nothing changed: ' + FILE + ' is not valid JSON.'); process.exit(0);
  }
}
const cur = settings.statusLine;
const ours = !!(cur && typeof cur.command === 'string' && cur.command.includes('deus-ex-machina/statusline.js'));
function save() {
  fs.mkdirSync(CFG, { recursive: true });
  const tmp = FILE + '.deus-tmp';
  fs.writeFileSync(tmp, JSON.stringify(settings, null, 2) + '\n');
  fs.renameSync(tmp, fs.existsSync(FILE) ? fs.realpathSync(FILE) : FILE); // keep symlinked dotfiles
}

if (off) {
  if (!ours) { console.log('The exact context reading was not connected.'); process.exit(0); }
  let prev = null;
  try { prev = JSON.parse(fs.readFileSync(PREV, 'utf8')); } catch (e) {}
  if (prev) settings.statusLine = prev; else delete settings.statusLine;
  save();
  console.log('Disconnected. Your previous status line is back.');
} else {
  fs.mkdirSync(DIR, { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'statusline.js'), RELAY);
  if (!ours) {
    fs.writeFileSync(PREV, JSON.stringify(cur || null));
    settings.statusLine = Object.assign({}, cur, { type: 'command', command: 'node "' + RELAY.replace(/\\/g, '/') + '"' });
    save();
  }
  console.log('Connected: the ring now shows the exact percentage Claude Code reports.' + (cur && !ours ? ' Your status line still looks the same.' : ''));
}
