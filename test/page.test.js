'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { page, standalone, themes } = require('../web/build');

const WEB = path.join(__dirname, '../web'), JS = path.join(WEB, 'js');
const files = [...fs.readdirSync(JS).filter((f) => f.endsWith('.js')).map((f) => path.join(JS, f)), ...themes().map((t) => path.join(JS, 'themes', t + '.js'))];

test('the page is put together whole and its script parses', () => {
  const html = page();
  assert.doesNotMatch(html, /<!-- (styles|scripts) -->/);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.strictEqual(scripts.length, 1);
  assert.strictEqual((html.match(/<\/?(style|head|body)>/g) || []).length, 6, 'no stray tags');
  new vm.Script(scripts[0][1]);
  for (const f of files) assert.ok(html.includes(fs.readFileSync(f, 'utf8')), path.basename(f) + ' is in the page');
});

test('the files share one scope, so no name is declared twice', () => {
  const seen = {};
  for (const f of files) {
    for (const [, name] of fs.readFileSync(f, 'utf8').matchAll(/^function (\w+)/gm)) {
      assert.ok(!seen[name], name + ': ' + path.basename(f) + ' and ' + seen[name]);
      seen[name] = path.basename(f);
    }
  }
});

function checkTheme(id, src) {
  const calls = [...src.matchAll(/^theme\('(\w+)', (\{[\s\S]*?\n\})\);/gm)];
  assert.strictEqual(calls.length, 1, id);
  assert.strictEqual(calls[0][1], id, 'the file is called like the theme');
  const o = vm.runInNewContext('(' + calls[0][2].replace(/(main|ring|chip|body|fin|spot|seat|course): ([a-z]\w*)/g, "$1: '$2'") + ')');
  assert.ok(o.es && o.en, id);
  assert.strictEqual(o.states.length, 6, id);
  assert.strictEqual(Object.keys(o.calls).sort().join(''), 'abeorw', id);
  if (o.light !== undefined) assert.match(o.light, /^#[0-9a-f]{6}$/, id + ' light');
  for (const k of ['main', 'chip', 'body'].concat(o.fin && o.fin !== 'true' ? 'fin' : [], o.spot ? 'spot' : [], o.seat ? 'seat' : [], o.course ? 'course' : [])) assert.match(src, new RegExp('^function ' + o[k] + '\\(', 'm'), id + ' ' + k);
}
test('every theme has colours, a drawing and a name in both languages', () => {
  assert.ok(themes().length >= 18);
  for (const id of themes()) checkTheme(id, fs.readFileSync(path.join(JS, 'themes', id + '.js'), 'utf8'));
});

test('every theme has its own picture in the strip', () => {
  const pics = themes().map((id) => +(fs.readFileSync(path.join(JS, 'themes', id + '.js'), 'utf8').match(/^ {2}pic: (\d+),/m) || [])[1]);
  assert.deepStrictEqual([...pics].sort((a, b) => a - b), pics.map((_, i) => i + 1)); // Cosmos is the first, 0
  assert.ok(page().includes('0 0/' + (pics.length + 1) * 100 + '% 100%'), 'the size of the strip');
  assert.ok(page().includes('(100 * pic) / ' + pics.length + ' +'), 'the place of each picture');
});

test('the theme template is a theme, and clashes with none', () => {
  const src = fs.readFileSync(path.join(WEB, '../docs/theme-template.js'), 'utf8'), all = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  checkTheme('lighthouse', src);
  for (const [, name] of src.matchAll(/^(?:function|var) (\w+)/gm)) assert.doesNotMatch(all, new RegExp('^(function|var) ' + name + '\\b', 'm'));
});

test('both languages have the same texts', () => {
  const T = vm.runInNewContext(fs.readFileSync(path.join(JS, 'words.js'), 'utf8') + ';T', { localStorage: { getItem: () => 'en' }, navigator: {} });
  assert.deepStrictEqual(Object.keys(T.es).sort(), Object.keys(T.en).sort());
});

test('the words of the departures board fit in its flaps', () => {
  const T = vm.runInNewContext(fs.readFileSync(path.join(JS, 'words.js'), 'utf8') + ';T', { localStorage: { getItem: () => 'en' }, navigator: {} });
  const big = +fs.readFileSync(path.join(JS, 'themes/board.js'), 'utf8').match(/BRB = (\d+)/)[1];
  for (const l of ['es', 'en']) {
    const { st, k, crew, run, ok, bad } = T[l].board;
    assert.deepStrictEqual([st.length, crew.length, Object.keys(k).sort().join('')], [6, 6, 'abeorw'], l);
    for (const w of [...st, ...Object.values(k), ...crew, run, ok, bad, T[l].signT.permission[0], T[l].signT.api[0]]) assert.ok([...w].length <= big, l + ' ' + w);
  }
});

test('on its own, the page says what it is when a link to it is shared', () => {
  assert.match(standalone(), /<meta property="og:title"/);
  assert.doesNotMatch(page(), /<meta property="og:/);
});

test('the version is the same everywhere and has its notes', () => {
  const at = (f) => fs.readFileSync(path.join(WEB, '..', f), 'utf8'), v = JSON.parse(at('package.json')).version;
  assert.strictEqual(JSON.parse(at('.claude-plugin/plugin.json')).version, v);
  assert.ok(at('CHANGELOG.md').split('\n').includes('## ' + v));
});

test('the page reads every message of the bridge, whatever is written in it and however it is cut', async () => {
  const sent = [{ a: 'one\u2028two\u2029three' }, { a: 'ñ — ✓ \r\n data: x' }], got = [];
  const bytes = new TextEncoder().encode('retry: 3000\n\ndata: ' + JSON.stringify(sent[0]) + '\n\nevent: feed\ndata: ' + JSON.stringify(sent[1]) + '\n\n');
  const body = new ReadableStream({ start(c) { for (const b of bytes) c.enqueue(new Uint8Array([b])); c.close(); } });
  const page = { window: { addEventListener() {} }, fetch: async () => ({ ok: true, status: 200, body }), TextDecoder, AbortController, setTimeout: () => {} };
  vm.runInNewContext(fs.readFileSync(path.join(JS, 'link.js'), 'utf8'), page);
  await new Promise((end) => page.listen('events', (type, data) => got.push([type, data]), end, end));
  assert.deepStrictEqual(got.map(([type, data]) => [type, JSON.parse(data)]), [['message', sent[0]], ['feed', sent[1]]]);
});

test('the page loads nothing from other servers', () => {
  assert.doesNotMatch(page(), /(src|href)=["']?https?:|@import|url\(["']?https?:|fetch\(["'`]https?:/);
});

test('fit for the plugin directory: no large text files', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (/^(\.git|node_modules|dist)$/.test(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(path.join(__dirname, '..'))) {
    if (/\.(png|jpe?g|gif|webp)$/.test(f)) continue; // images have a limit of their own: 5 MiB
    const size = fs.statSync(f).size;
    assert.ok(size < 256 << 10, path.basename(f) + ' is ' + size + ' bytes');
  }
});

test('a label goes round its subagent and stays inside the view', () => {
  const o = vm.runInNewContext(fs.readFileSync(path.join(JS, 'labels.js'), 'utf8') + '\n;({ labelBox, dips, shared })', { Math });
  const view = [0, 0, 400, 300];
  const p = { x: 200, y: 150, R: 10, lw: 100, lh: 30, ls: 1 };
  for (let j = 0; j < 12; j++) {
    const b = o.labelBox(p, 1.5708 + j * 0.5236, 1, view);
    assert.strictEqual(o.dips(b, p.x, p.y, p.R), 0, 'clear of its subagent at ' + j);
  }
  const under = o.labelBox(p, 1.5708, 1, view);
  assert.ok(under[1] > p.y + p.R && Math.abs((under[0] + under[2]) / 2 - p.x) < 1, 'the first choice is straight below');
  const corner = o.labelBox({ ...p, x: 395, y: 295 }, 1.5708, 1, view);
  assert.ok(corner[0] >= 0 && corner[1] >= 0 && corner[2] <= 400 && corner[3] <= 300, 'inside the view');
  assert.strictEqual(o.shared([0, 0, 10, 10], [20, 0, 30, 10], 0), 0);
  assert.strictEqual(o.shared([0, 0, 10, 10], [5, 5, 15, 15], 0), 25);
});

test('the words over the scene grow with it, and only on screens larger than a small laptop', () => {
  const size = vm.runInNewContext('(' + fs.readFileSync(path.join(JS, 'canvas.js'), 'utf8').match(/function wordSize[\s\S]*?\n}/)[0] + ')', { Math });
  assert.deepStrictEqual([size(390, 780), size(760, 560), size(1280, 720)], [1, 1, 1]);
  assert.deepStrictEqual([size(1920, 1080), size(2560, 1440), size(2560, 1080)], [1.5, 2, 1.5]);
  const css = ['page', 'cinema', 'themes'].map((f) => fs.readFileSync(path.join(WEB, 'css', f + '.css'), 'utf8')).join('\n').replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '');
  const over = /(^|[\s>])(\.(hud|badge|bub|pl|hint|say|cm|tip|strip|card13|sum)|#team)\b/;
  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if (over.test(sel)) assert.doesNotMatch(body, /font(-size)?:\s*([\w-]+ )*[\d.]+px/, sel.trim() + ' has a fixed size: write it with var(--u)');
});

test('a minute after the last thing that happened it draws half the frames, and all of them again at once', () => {
  const src = fs.readFileSync(path.join(JS, 'scene.js'), 'utf8'), ctx = { st: 0, REC: null, moved: 0, hist: [{ st: 0, t0: 10 }] };
  vm.runInNewContext(src.slice(src.indexOf('function calm('), src.indexOf('function pace(')), ctx);
  const at = (t, change) => { Object.assign(ctx, change); return ctx.calm(t); };
  assert.deepStrictEqual([at(69), at(71)], [false, true]);
  assert.strictEqual(at(71, { moved: 70 }), false, 'you moved the pointer');
  assert.strictEqual(at(200, { st: 2 }), false, 'Claude is working');
  assert.strictEqual(at(200, { st: 0, REC: {} }), false, 'a video is being recorded');
});

test('the big signs of Terminal and Disco have every letter they need, in both languages, and fit', () => {
  const read = (f) => fs.readFileSync(path.join(JS, f), 'utf8');
  const { T, BIG, bigText } = vm.runInNewContext(read('words.js') + read('draw.js') + ';({ T, BIG, bigText })', { localStorage: { getItem: () => 'en' }, navigator: {} });
  for (const ch of 'CLAWD') assert.match(BIG[ch] || '', /^[0-9a-v]{7}$/, ch);
  for (const lang of ['es', 'en'])
    for (const kind of ['permission', 'api']) {
      assert.ok(bigText(null, T[lang].signT[kind][0], 0) <= 60, lang + ' ' + kind + ': wider than the screen of Disco');
      for (const ch of T[lang].signT[kind][0]) assert.match(BIG[ch] || '', /^[0-9a-v]{7}$/, lang + ' ' + kind + ': ' + ch);
    }
});
