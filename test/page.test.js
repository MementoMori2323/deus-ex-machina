'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../web/index.html'), 'utf8');

test('the page script parses', () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length);
  for (const m of scripts) new vm.Script(m[1]);
});

test('every theme has a palette, a world and a name in both languages', () => {
  const skins = html.match(/SKINS=\[(.*?)\]/)[1].split(',').length;
  assert.strictEqual((html.match(/\{s:\[\[/g) || []).length, skins - 1, 'palettes (Cosmos builds its own)');
  assert.strictEqual((html.match(/\{main:\w+,ring:/g) || []).length, skins - 1, 'worlds (Cosmos has none)');
  const names = [...html.matchAll(/skins:\[(.*?)\]/g)];
  assert.strictEqual(names.length, 2);
  for (const n of names) assert.strictEqual(n[1].split("','").length, skins);
});

test('the page loads nothing from other servers', () => {
  assert.doesNotMatch(html, /(src|href)=["']?https?:|@import|url\(["']?https?:|fetch\(["'`]https?:/);
});
