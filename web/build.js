#!/usr/bin/env node
// Deus Ex Machina — puts the page together from the files in this folder.
// The bridge calls page() to serve it. `npm run build` writes it as one file that
// opens on its own, in demo mode.
'use strict';
const fs = require('fs');
const path = require('path');

const STYLES = ['thumbnails', 'fonts', 'page', 'themes', 'cinema'];
// They share one scope, so the order matters: what a file needs while loading comes first.
const BEFORE = ['words', 'state', 'fire', 'scene', 'themes', 'draw', 'critter'];
const AFTER = ['planets', 'labels', 'canvas', 'camera', 'settings', 'constellation', 'stars', 'finale', 'controls', 'loop', 'status', 'comments', 'sessions', 'install', 'live', 'replay', 'video', 'link', 'start'];
// The order they are shown in. A theme file that isn't listed goes last; one that was deleted is skipped.
const THEMES = ['cyberpunk', 'ocean', 'atlas', 'terminal', 'machina', 'train', 'board', 'clawd', 'disco', 'chef', 'ink', 'glass', 'forest', 'arcade', 'storm', 'origami', 'magic',
  'silk', 'samurai', 'egypt', 'lab', 'vinyl', 'dragon', 'swarm'];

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

// On its own: the same page, with what a link to it shows when it is shared.
const SITE = 'https://mementomori2323.github.io/deus-ex-machina/';
function standalone() {
  const about = 'See what Claude Code is doing without reading the terminal. Try the demo in your browser.';
  return page().replace('</title>', () => '</title>\n' + [
    ['name', 'description', about], ['property', 'og:title', 'Deus Ex Machina'], ['property', 'og:description', about], ['property', 'og:type', 'website'],
    ['property', 'og:url', SITE], ['property', 'og:image', SITE + 'themes.jpg'], ['name', 'twitter:card', 'summary_large_image'],
  ].map(([k, n, v]) => `<meta ${k}="${n}" content="${v}">`).join('\n'));
}

module.exports = { page, standalone, themes };

if (require.main === module) {
  const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist', 'deus-ex-machina.html'));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, standalone());
  console.log('Written: ' + out);
}
