#!/usr/bin/env node
// Deus Ex Machina — puts the page together from the files in this folder.
// The bridge calls page() to serve it. `npm run build` writes it as one file that
// opens on its own, in demo mode.
'use strict';
const fs = require('fs');
const path = require('path');

const STYLES = ['thumbnails', 'fonts', 'page', 'themes', 'cinema'];
// They share one scope, so the order matters: what a file needs while loading comes first.
const BEFORE = ['words', 'state', 'fire', 'scene', 'themes', 'draw'];
const AFTER = ['planets', 'canvas', 'camera', 'settings', 'constellation', 'stars', 'finale', 'controls', 'loop', 'status', 'comments', 'live', 'replay', 'video', 'start'];
// The order they are shown in. A theme file that isn't listed goes last; one that was deleted is skipped.
const THEMES = ['cyberpunk', 'ocean', 'ink', 'terminal', 'machina', 'glass', 'forest', 'arcade', 'storm', 'origami', 'magic',
  'silk', 'samurai', 'egypt', 'lab', 'vinyl', 'dragon', 'swarm', 'clawd'];

const read = (...p) => fs.readFileSync(path.join(__dirname, ...p), 'utf8');
function themes() {
  const found = fs.readdirSync(path.join(__dirname, 'js', 'themes')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
  return [...THEMES.filter((t) => found.includes(t)), ...found.filter((t) => !THEMES.includes(t)).sort()];
}

function page() {
  const css = STYLES.map((f) => read('css', f + '.css')).join('\n');
  const js = [...BEFORE.map((f) => read('js', f + '.js')), ...themes().map((f) => read('js', 'themes', f + '.js')), ...AFTER.map((f) => read('js', f + '.js'))].join('\n');
  return read('index.html')
    .replace('<!-- styles -->', () => '<style>\n' + css + '</style>')
    .replace('<!-- scripts -->', () => '<script>\n(function () {\n' + js + '})();\n</script>');
}

module.exports = { page, themes };

if (require.main === module) {
  const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist', 'deus-ex-machina.html'));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, page());
  console.log('Written: ' + out);
}
