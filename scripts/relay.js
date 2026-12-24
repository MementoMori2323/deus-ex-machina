// Deus Ex Machina — the copy of the status line relay that /deus-context leaves next to settings.json.
// It lives there because the plugin folder changes with each version.
'use strict';
const fs = require('fs');
const path = require('path');

const FILES = [['key.js', path.join(__dirname, '..', 'bridge', 'key.js')], ['statusline.js', path.join(__dirname, 'statusline.js')]];

function install(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, from] of FILES) fs.copyFileSync(from, path.join(dir, name));
}
// After a plugin update the copy is the old one. Only for who ran /deus-context: without a copy, nothing is written.
function refresh(dir) {
  if (!fs.existsSync(path.join(dir, 'statusline.js'))) return;
  const text = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } };
  if (FILES.some(([name, from]) => text(path.join(dir, name)) !== text(from))) install(dir);
}

module.exports = { install, refresh };
