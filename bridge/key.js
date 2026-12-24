// Deus Ex Machina — the key that keeps the bridge yours.
// A random key in your user folder, which other users of the computer can't read. With it:
//  - the hook seals each event, so a program that took the bridge's port gets nothing it can read;
//  - the bridge only takes events sealed with it, and proves it is the real one;
//  - the page and your own integrations get other keys, worked out from this one (it can't be worked back
//    from them). None of them can open or send an event: see SCOPES for what each may ask.
// It never leaves the computer. To get a new one, delete the file and type /deus.
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
// http and child_process are asked for where they are used: loading them would take most of the hook's time

const FILE = path.join(os.homedir(), '.claude', 'deus-ex-machina', 'bridge.key');
let start = Date.now(); // what was made before this bridge started is not taken: it can't tell if it was used
const TICKET_MS = 10 * 60 * 1000, SEAL_MS = 60 * 1000;
let key = null;

function read() {
  try {
    const m = /^[0-9a-f]{64}$/.exec(fs.readFileSync(FILE, 'utf8').trim());
    if (!m) return null;
    // some disks have no permissions of their own (a Windows folder seen from WSL): the key is good all the same
    if (process.platform !== 'win32') try { if (fs.statSync(FILE).mode & 0o077) fs.chmodSync(FILE, 0o600); } catch (e) {}
    return Buffer.from(m[0], 'hex');
  } catch (e) { return null; }
}
// The first one to need it creates it. Several hooks can try at once: linking a finished
// file into place fails if there is one already, so they all end up with the same key.
function load() {
  let k = read();
  if (k) { key = k; return true; }
  const tmp = FILE + '.' + process.pid;
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true, mode: 0o700 });
    fs.writeFileSync(tmp, crypto.randomBytes(32).toString('hex') + '\n', { mode: 0o600, flag: 'wx' });
    try { fs.linkSync(tmp, FILE); } catch (e) { if (!read()) fs.renameSync(tmp, FILE); } // no links here, or a damaged file
  } catch (e) { /* nowhere to keep it: the caller stops */ }
  try { fs.unlinkSync(tmp); } catch (e) {}
  k = read();
  if (k) key = k; // if not, the bridge goes on with the one it had
  return !!k;
}

// Takes each thing one time, while it is recent. Looking and noting it down happen in one go, with nothing in
// between that could let a second request through, and after that time it is too old to be taken anyway.
const used = new Map();
function once(id, at, ms) {
  const now = Date.now();
  for (const [x, until] of used) if (until < now) used.delete(x);
  if (now < start) start = now; // the clock was set back
  if (!(at >= start && at <= now + 1000 && now - at < ms) || used.has(id)) return false;
  used.set(id, at + ms);
  return true;
}
const mac = (use, x) => crypto.createHmac('sha256', key).update(use + '\n' + x).digest('hex');
function same(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// ---------- events ----------
// AES-256-GCM: a random 96-bit iv for each one, the tag and the text. The route and the port are part of what is
// checked, so an event is only good where it was sent. And only once: see once().
function seal(route, port, head, body) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', Buffer.from(mac('seal', ''), 'hex'), iv);
  c.setAAD(Buffer.from(route + ' ' + port));
  const text = Buffer.concat([c.update(JSON.stringify({ ...head, sealed: Date.now() }) + '\n' + body, 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), text]);
}
function unseal(route, port, buf) {
  if (buf.length < 28) return null;
  try {
    const d = crypto.createDecipheriv('aes-256-gcm', Buffer.from(mac('seal', ''), 'hex'), buf.subarray(0, 12), { authTagLength: 16 });
    d.setAAD(Buffer.from(route + ' ' + port)); d.setAuthTag(buf.subarray(12, 28));
    const text = Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString('utf8'), i = text.indexOf('\n');
    const head = JSON.parse(text.slice(0, i));
    return once(buf.toString('hex', 0, 12), head.sealed, SEAL_MS) ? { head, body: text.slice(i + 1) } : null;
  } catch (e) { return null; }
}

// ---------- the page ----------
// Two keys, for two kinds of client. page: the scene in your browser. read: a script or a gadget of yours, which
// can see the state and nothing else. Neither can send events, and no route can run anything or reach Claude.
const SCOPES = { page: ['state', 'comments', 'pin'], read: ['state'] };
const keyFor = (scope) => mac('scope', scope);
function may(k, what) { return Object.keys(SCOPES).some((s) => same(k, keyFor(s)) && SCOPES[s].includes(what)); }
const known = (k) => may(k, 'state');
// What the link opened by /deus carries: good for one browser, for ten minutes. Links end up in
// histories, in process lists and in Claude's chat, so the page's key itself never goes in one.
function ticket(port) {
  const t = Date.now() + '.' + crypto.randomBytes(16).toString('hex');
  return t + '.' + mac('ticket', port + ' ' + t);
}
function takeTicket(x, port) {
  const m = /^((\d{13})\.[0-9a-f]{32})\.([0-9a-f]{64})$/.exec(x);
  return !!m && same(m[3], mac('ticket', port + ' ' + m[1])) && once(m[1], +m[2], TICKET_MS);
}

// Hands something sealed to the bridge. cb gets the status it answers with, or what went wrong.
function send(route, port, body, ms, cb) {
  let told = false;
  const tell = (x) => { if (!told) { told = true; cb(x); } };
  const s = net.connect(port, '127.0.0.1', () => s.write(Buffer.concat([Buffer.from('POST ' + route + ' HTTP/1.1\r\nhost: 127.0.0.1:' + port
    + '\r\ncontent-type: application/octet-stream\r\ncontent-length: ' + body.length + '\r\nconnection: close\r\n\r\n'), body])));
  s.setTimeout(ms, () => { s.destroy(); tell('timeout'); });
  s.once('data', (d) => tell(+d.toString('latin1', 9, 12)));
  s.on('error', (e) => tell(e.code));
  s.on('close', () => tell('closed'));
}

// ---------- is it really the bridge? ----------
const proof = (nonce, port, pid, version) => mac('bridge', [nonce, port, pid, version].join(' '));
// Asks whoever has the port. null: nobody. ours: it has your key, so its pid can be trusted.
function bridge(port, timeout, cb) {
  const nonce = crypto.randomBytes(16).toString('hex');
  let told = false;
  const tell = (x) => { if (!told) { told = true; cb(x); } };
  const req = require('http').get({ host: '127.0.0.1', port, path: '/health', headers: { 'x-deus-nonce': nonce }, timeout }, (res) => {
    res.resume();
    const h = res.headers, pid = +h['x-deus-pid'], version = h['x-deus-version'], p = h['x-deus-proof'];
    if (p) tell({ pid, version, ours: same(p, proof(nonce, port, pid, version)) });
    else isOldBridge(pid, (yes) => tell({ pid, version, ours: yes }));
  });
  req.on('timeout', () => { req.destroy(); tell(null); });
  req.on('error', () => tell(null));
}
// Up to 1.21.0 the bridge had no key to prove itself with. Before it is replaced, look at what that process is.
// PowerShell can take seconds to start, so nothing waits for it standing still: the hook still ends on time, and
// then it is /deus, which can wait longer, that replaces the old one.
function isOldBridge(pid, cb) {
  if (!Number.isInteger(pid) || pid < 2) return cb(false);
  const look = (e, cmd) => cb(!e && /bridge[\\/]server\.js/.test(cmd));
  if (process.platform === 'linux') return fs.readFile('/proc/' + pid + '/cmdline', 'utf8', look);
  const [cmd, args] = process.platform === 'win32' ? ['powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '(Get-CimInstance Win32_Process -Filter "ProcessId=' + pid + '").CommandLine']]
    : ['ps', ['-p', String(pid), '-o', 'command=']];
  require('child_process').execFile(cmd, args, { timeout: 15000, windowsHide: true }, look);
}

module.exports = { FILE, load, seal, unseal, send, keyFor, may, known, ticket, takeTicket, proof, bridge };
