// ---- The little one from Claude Code, for the themes it is in ----
// one Clawd: x is its middle, y the floor, s the size of a block
// q.sq squash, leg length, step walking phase, al/ar arms (blocks up), eye: o - ^ ! x or '' from behind, ex/ey where it looks
function critter(c, x, y, s, q, col, dark, lit) {
  var v = q.sq || 1,
    h = Math.round(7 * s * v),
    wd = Math.round((12 * s * (1 + (1 - v) * 0.5)) / 2) * 2,
    L = Math.round(2 * s * (q.leg === undefined ? 1 : q.leg)),
    l = Math.round(x - wd / 2),
    b = Math.round(y),
    t = b - L - h,
    j,
    f;
  function R(a, e, m, n) {
    if (m > 0 && n > 0) c.rect(Math.round(a), Math.round(e), Math.round(m), Math.round(n));
  }
  c.beginPath();
  [1, 3, 8, 10].forEach(function (p, i) {
    f = q.step === undefined ? 0 : Math.max(0, Math.sin(q.step + (i % 2) * 3.14159)) * s;
    R(l + (p * wd) / 12, b - L - 1, s, L + 1 - f);
  });
  c.fillStyle = dark;
  c.fill();
  c.beginPath();
  R(l, t, wd, h);
  R(l - 2 * s, t + h * 0.42 - (q.al || 0) * s, 2 * s + 1, 2 * s * v);
  R(l + wd - 1, t + h * 0.42 - (q.ar || 0) * s, 2 * s + 1, 2 * s * v);
  c.fillStyle = col;
  c.fill();
  c.beginPath();
  R(l, t, wd, Math.max(1, s * 0.45));
  c.fillStyle = lit;
  c.fill();
  c.beginPath();
  R(l, b - L - Math.max(1, s * 0.7), wd, Math.max(1, s * 0.7));
  c.fillStyle = dark;
  c.fill();
  c.beginPath();
  var ex = (q.ex || 0) * s,
    ey = t + h * 0.25 + (q.ey || 0) * s;
  [3, 8].forEach(function (p) {
    var X = l + (p * wd) / 12 + ex;
    if (q.eye === '-') R(X - s * 0.4, ey + s * 1.1, s * 1.8, Math.max(1, s * 0.45));
    else if (q.eye === '^') {
      R(X - s * 0.6, ey + s * 0.8, s * 0.7, s * 0.7);
      R(X, ey + s * 0.2, s, s * 0.7);
      R(X + s * 0.9, ey + s * 0.8, s * 0.7, s * 0.7);
    } else if (q.eye === 'x') {
      R(X - s * 0.5, ey, s * 0.7, s * 0.7);
      R(X + s * 0.8, ey, s * 0.7, s * 0.7);
      R(X + s * 0.1, ey + s * 0.6, s * 0.8, s * 0.8);
      R(X - s * 0.5, ey + s * 1.3, s * 0.7, s * 0.7);
      R(X + s * 0.8, ey + s * 1.3, s * 0.7, s * 0.7);
    } else if (q.eye === '!') R(X - s * 0.25, ey - s * 0.4, s * 1.5, s * 2.6);
    else if (q.eye !== '') R(X, ey, s, 2 * s * v);
  });
  c.fillStyle = '#1a0f0b';
  c.fill();
  return { l: l, t: t, w: wd, h: h };
}
// a burst of rays, as in Claude's mark, on the pixel grid
function rays(c, x, y, r, a, col, z) {
  var j, i;
  c.beginPath();
  for (j = 0; j < 8; j++)
    for (i = 1; i <= r; i += z)
      c.rect(
        Math.round(x + Math.cos(a + j * 0.7854) * i * (j % 2 ? 0.78 : 1) - z / 2),
        Math.round(y + Math.sin(a + j * 0.7854) * i * (j % 2 ? 0.78 : 1) - z / 2),
        z,
        z,
      );
  c.fillStyle = col;
  c.fill();
}
// what it wears for each kind of call. b: the box critter() gave back
function critterHat(c, k, b, s, ac) {
  var x = b.l + b.w / 2,
    t = b.t;
  function F(col, a) {
    c.fillStyle = col;
    a.forEach(function (r) {
      c.fillRect(Math.round(x + r[0] * s), Math.round(t + r[1] * s), Math.round(r[2] * s), Math.round(r[3] * s));
    });
  }
  if (k === 'r') {
    var e = b.h / (7 * s);
    F('#e9f2ff', [
      [-4.2, 1.3 * e, 3.4, 0.5],
      [-4.2, 4.3 * e, 3.4, 0.5],
      [-4.2, 1.3 * e, 0.5, 3.4 * e],
      [-1.3, 1.3 * e, 0.5, 3.4 * e],
      [0.8, 1.3 * e, 3.4, 0.5],
      [0.8, 4.3 * e, 3.4, 0.5],
      [0.8, 1.3 * e, 0.5, 3.4 * e],
      [3.7, 1.3 * e, 0.5, 3.4 * e],
      [-0.8, 2.4 * e, 1.6, 0.5],
    ]);
  } else if (k === 'e') {
    F('#f2c14e', [[4.4, -4, 1, 4.6]]);
    F('#f0a0a8', [[4.4, -5, 1, 1]]);
    F('#f5e3c0', [[4.4, 0.6, 1, 0.7]]);
    F('#5b7fd6', [
      [-5, -1.6, 7, 1.6],
      [-4, -2.6, 5, 1],
    ]);
    F('#8aa8ee', [[-2, -3.2, 1, 0.7]]);
  } else if (k === 'b') {
    F('#ffc93d', [
      [-5, -2, 10, 1.2],
      [-4, -3.2, 8, 1.2],
      [-3, -4, 6, 0.8],
      [-6.6, -0.9, 13.2, 0.9],
    ]);
    F('#ffe58f', [[-0.6, -4.4, 1.2, 3.4]]);
  } else if (k === 'w') {
    F('#a57b45', [
      [-7, -0.9, 14, 0.9],
      [-3.6, -3.6, 7.2, 2.7],
    ]);
    F('#5a3b1e', [[-3.6, -1.7, 7.2, 0.8]]);
    F('#d8ae6c', [[-2.6, -3.6, 2, 0.6]]);
  } else if (k === 'a') {
    F('#ffd24a', [
      [-4, -1.6, 8, 1.6],
      [-4, -3.2, 1.4, 1.8],
      [-0.7, -3.8, 1.4, 2.4],
      [2.6, -3.2, 1.4, 1.8],
    ]);
    F('#ff5f7a', [[-0.5, -1.3, 1, 1]]);
  } else
    F('#7a5cff', [
      [-3, -2, 6, 2],
      [-1, -3.4, 2, 1.4],
    ]);
}
// ---- and what the themes with many of them share ----
function block(c, col, x, y, w, h) {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
// one of the others, in its own colour. clay: how much of Clawd's it keeps
function kid(c, x, y, s, q, rgb, clay) {
  return critter(
    c,
    x + (q.x || 0) * s,
    y - (q.y || 0) * s,
    s,
    q,
    'rgb(' + mixTo(rgb, [225, 130, 95], clay === undefined ? 0.25 : clay) + ')',
    'rgb(' + mixTo(rgb, [30, 14, 24], 0.5) + ')',
    'rgb(' + mixTo(rgb, [255, 255, 255], 0.45) + ')',
  );
}
function zzz(c, x, y, tt, a) {
  for (var j = 0; j < 3; j++) {
    var f = (tt * 0.26 * sc + j / 3) % 1;
    c.beginPath();
    pixText(c, 'Z', Math.round(x + f * 14 + 2 * Math.sin(f * 7)), Math.round(y - f * 30), f > 0.5 ? 2 : 1);
    c.fillStyle = 'rgba(235,232,255,' + Math.sin(f * 3.14) * a + ')';
    c.fill();
  }
}
// Seats for the subagents at both sides of the scene; over it when the screen is tall and narrow. [x, y, R] in short sides
function bySides(j, n, cy, mn) {
  var half = main.W / mn / 2,
    side = j % 2 ? 1 : -1,
    i = j >> 1,
    rows = Math.ceil(n / 2),
    x,
    y;
  if (half < 0.66 && cy / mn > 0.8) {
    if (i % 2) side = -side; // the words of the page are at the top left
    x = n === 1 ? 0 : side * Math.min(0.29, half - 0.14);
    y = -0.54 - i * 0.22;
  } else {
    x = side * (Math.min(0.75, half - 0.12) - (i > 3 ? 0.17 : 0));
    y = rows < 2 ? 0.01 : rows < 3 ? -0.17 + i * 0.24 : rows < 4 ? -0.25 + i * 0.2 : -0.215 + (i % 4) * 0.15;
  }
  return [x, y, 0.05 * (n > 6 ? 0.8 : 1)];
}
