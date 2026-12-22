var S = [
  { n: 'Quiet', g: '○', rgb: [120, 150, 225], trail: 0.12, dur: 4 },
  { n: 'Deep focus', g: '◎', rgb: [160, 125, 255], trail: 0.1, dur: 5.5 },
  { n: 'Flow', g: '≋', rgb: [255, 145, 95], trail: 0.2, dur: 5.5 },
  { n: 'Clarity', g: '✓', rgb: [110, 225, 190], trail: 0.14, dur: 4 },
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
