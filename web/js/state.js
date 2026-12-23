var S = [
  { n: 'Quiet', g: '○', rgb: [120, 150, 225], trail: 0.12, dur: 6 },
  { n: 'Deep focus', g: '◎', rgb: [160, 125, 255], trail: 0.1, dur: 5.5 },
  { n: 'Flow', g: '≋', rgb: [255, 145, 95], trail: 0.2, dur: 5.5 },
  { n: 'Clarity', g: '✓', rgb: [110, 225, 190], trail: 0.14, dur: 7 },
  { n: 'Alert', g: '!', rgb: [255, 190, 60], trail: 0.16, dur: 3.5 },
  { n: 'Compacting', g: '◉', rgb: [120, 215, 255], trail: 0.2, dur: 4.5 },
];
var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches,
  sc = rm ? 0.35 : 1;
// M: how lively, IN: how bright
var NAG = 0,
  ultra = false,
  UL = 0,
  FIRE = [255, 105, 40],
  BAD = [255, 62, 48], // a failed call
  proj = '',
  src = '',
  M = 1.4,
  IN = 0.7,
  QL = 0.5,
  CU = 0.35,
  CUd = 0.35,
  hist = [],
  st = 0,
  auto = true,
  tAuto = 0,
  na = 3,
  i,
  live = false,
  lastTs = 0;
// An angle or a phase whose speed changes with the state. It adds up frame by frame:
// time multiplied by a changing speed would jump, and by more the longer the page has been open.
var RUN = {},
  FRM = 0,
  FDT = 0;
function run(id, speed) {
  var r = RUN[id] || (RUN[id] = [0, -1]);
  if (r[1] !== FRM) {
    r[0] += speed * FDT;
    r[1] = FRM;
  }
  return r[0];
}
// An eyelid: 1 open, down to 0 and back in a quarter of a second, once every so many seconds
function blink(tt, every) {
  var u = (tt % every) / 0.24;
  return u < 1 ? Math.pow(Math.cos(u * 3.14159), 2) : 1;
}
function ramp(x, a, b) {
  x = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
}
// Moves v[i] towards its target from rest to rest, with no overshoot; v[i + n] keeps the speed
function glide(v, i, n, to, w, dt) {
  var x = v[i] - to,
    e = Math.exp(-w * dt),
    q = (v[i + n] + w * x) * dt;
  v[i] = to + (x + q) * e;
  v[i + n] = (v[i + n] - w * q) * e;
}
function mix(b, c, f) {
  return c ? [b[0] * (1 - f) + c[0] * f, b[1] * (1 - f) + c[1] * f, b[2] * (1 - f) + c[2] * f] : b;
}
function tint(k) {
  return mix(
    mix(S[k].rgb, [217, 119, 87], 0.28),
    k === 4 ? [255, 70, 30] : FIRE,
    UL * (SKIN ? WORLD[SKIN].hot : k === 5 ? 0.3 : 0.5),
  );
}
var sayT = '',
  sayN = 0,
  sayKey = '';
function say(x) {
  if (x === sayT) return;
  sayT = x;
  sayN = rm ? x.length : 0;
}
function stLabel(k) {
  return t('st')[k];
}
function nxt(s) {
  if (s === 5) return 3;
  if (s === 2) {
    if (CU > 0.8) return 5;
    return Math.random() < 0.3 ? 4 : 3;
  }
  return s === 4 ? 2 : (s + 1) % 4;
}
