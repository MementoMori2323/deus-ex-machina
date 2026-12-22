// Deus Ex Machina — the history of finished turns, kept on disk only if you turn it on.
// One small file in Claude Code's own folder, with figures and the project's name:
// never a prompt, a file name, a command or anything Claude wrote.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const DIR = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'deus-ex-machina');
const FILE = path.join(DIR, 'history.json');
const MAX = 2000; // turns; the oldest leave first

// Read every time: the file is small, and someone may have deleted it by hand.
function read() {
  try {
    const h = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    return { on: h.on === true, turns: Array.isArray(h.turns) ? h.turns : [] };
  } catch (e) { return { on: false, turns: [] }; }
}
function write(h) {
  fs.mkdirSync(DIR, { recursive: true });
  const tmp = FILE + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(h), { mode: 0o600 });
  fs.renameSync(tmp, FILE);
}
function set(on) {
  const h = read();
  if (h.on !== on) write({ on, turns: h.turns });
}
// Deletes what was saved. With nothing left to keep, the file goes too.
function clear() {
  if (read().on) write({ on: true, turns: [] });
  else fs.rmSync(FILE, { force: true });
}
// A turn that goes on by itself after ending is still the same one: it replaces its entry.
function add(turn) {
  const h = read();
  if (!h.on) return false;
  h.turns = h.turns.filter((x) => x.id !== turn.id).concat(turn).slice(-MAX);
  write(h);
  return true;
}

module.exports = { FILE, read, set, clear, add };
