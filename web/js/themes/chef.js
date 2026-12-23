// Chef: Clawd runs the kitchen. Every call is one more layer of a burger on the pass: it fries in the pan while it is
// running and jumps to its place when it is done. Twelve make a burger
var CHF = {
    key: '',
    m: 0,
    mt: -9, // when the scene last changed
    y: 0,
    y0: 0,
    z: 1,
    at: {}, // where each call is
    it: {}, // and since when it is there
    mid: 0, // the burger in the middle of the pass
    gap: 0, // from one to the next
    ask: 'permission',
  },
  CHF_IN = 1.6, // how much of Clawd the stove hides, in blocks
  CHF_TALL = { r: 3, e: 2, b: 4, w: 3, a: 3, o: 3 }; // how much each kind adds to the pile
function chfDim(rgb, k, a) {
  return 'rgba(' + mixTo(rgb, [18, 10, 8], k) + ',' + (a === undefined ? 1 : a) + ')';
}
function chfLit(rgb, k) {
  return 'rgb(' + mixTo(rgb, [255, 250, 235], k) + ')';
}
// ---------- the room ----------
function chfTiles(c, x0, y0, x1, y1, cx, cy, u) {
  var x, y, j, d;
  for (y = y0 - 9; y < y1; y += 9)
    for (x = (cx % 9) - 9; x < x1; x += 9) {
      j = rnd(x * 3.1 + y * 7.7);
      d = Math.min(1, Math.hypot((x - cx) / u, (y - cy + 0.1 * u) / u) * 1.5);
      block(c, 'rgb(' + mixTo([35, 82, 78], [9, 24, 30], Math.min(1, d + 0.1 * j)) + ')', x, y, 8, 8);
      block(c, 'rgba(190,255,235,' + (0.1 + 0.07 * j) * (1 - 0.7 * d) + ')', x, y, 8, 1);
    }
  // a frieze of small ones, at the height of the eyes
  y = Math.round(cy - 0.052 * u);
  block(c, '#0a1a1d', x0, y - 1, x1 - x0, 10);
  for (x = (cx % 8) - 8; x < x1; x += 8) {
    d = Math.min(1, (Math.abs(x - cx) / u) * 1.3);
    j = Math.round((x - cx) / 8) & 1;
    block(c, 'rgb(' + mixTo([214, 190, 148], [44, 52, 52], 0.25 + 0.75 * d) + ')', x + (j ? 0 : 4), y, 4, 4);
    block(c, 'rgb(' + mixTo([176, 72, 48], [40, 30, 34], 0.2 + 0.8 * d) + ')', x + (j ? 4 : 0), y + 4, 4, 4);
  }
}
function chfWindow(c, x, y, w, h, city) {
  var j, q;
  block(c, '#2a1d16', x - 3, y - 3, w + 6, h + 6);
  block(c, '#4c3626', x - 3, y - 3, w + 6, 1);
  for (j = 0; j < h; j++) block(c, 'rgb(' + mixTo([10, 16, 44], [44, 42, 92], j / h) + ')', x, y + j, w, 1);
  for (j = 0; j < 12; j++)
    block(c, 'rgba(255,255,255,' + (0.3 + 0.5 * rnd(j + 5)) + ')', x + rnd(j) * w, y + rnd(j + 40) * h * 0.7, 1, 1);
  if (!city) {
    c.beginPath();
    c.arc(x + w * 0.66, y + h * 0.32, 5, 0, 6.283);
    c.fillStyle = '#f4ecd0';
    c.fill();
    c.beginPath();
    c.arc(x + w * 0.66 - 2.4, y + h * 0.32 - 1.4, 4.4, 0, 6.283);
    c.fillStyle = '#161a40';
    c.fill();
  }
  for (j = 0; j < w; j += 6) {
    q = Math.round(h * (0.16 + 0.34 * rnd(j + (city ? 9 : 3))));
    block(c, '#0b0d20', x + j, y + h - q, 6, q);
    if (rnd(j + 70) > 0.35) block(c, '#ffcf6b', x + j + 2, y + h - q + 3, 1, 2);
    if (rnd(j + 71) > 0.5) block(c, '#ffcf6b', x + j + 4, y + h - q + 6, 1, 2);
  }
  block(c, '#2a1d16', x + w / 2 - 1, y, 2, h);
  block(c, '#2a1d16', x, y + h / 2 - 1, w, 2);
  block(c, '#5a4230', x - 5, y + h + 3, w + 10, 3);
}
// a pot or a pan, hanging from the bar by its handle
function chfHung(c, x, y, r, col) {
  block(c, chfDim(col, 0.45), x - 1, y, 2, 9);
  c.beginPath();
  c.arc(x, y + 9 + r, r, 0, 6.283);
  c.fillStyle = 'rgb(' + col + ')';
  c.fill();
  c.beginPath();
  c.arc(x + 1, y + 10 + r, r - 2, 0, 6.283);
  c.fillStyle = chfDim(col, 0.35);
  c.fill();
  block(c, chfLit(col, 0.6), x - r * 0.5, y + 9 + r * 0.45, 2, 2);
}
// what never moves
function chfBuild(cw, ch, cx, cy, u) {
  var G = CHF,
    half = cw / u / 2,
    p = Math.max(2, Math.floor(Math.min(u * 0.0145, (cw * 0.9) / 66))),
    c,
    j,
    x,
    y,
    w,
    g;
  G.cw = cw;
  G.ch = ch;
  G.cx = cx;
  G.cy = cy;
  G.u = u;
  G.p = p;
  G.half = half;
  G.s = Math.max(1, Math.round(u * 0.0093)); // a block of a cook, and of Clawd
  G.S = Math.max(2, Math.round(u * 0.0186));
  G.desk = Math.round(cy + 0.088 * u); // the stove
  G.pass = Math.round(cy + 0.36 * u); // where the plates stand
  G.lip = Math.round(cy - 0.236 * u); // the edge of the hood
  G.dial = [cx, Math.round(cy - 0.318 * u), Math.round(u * 0.052)];
  G.pot = Math.round(cx - 0.172 * u);
  G.pan = Math.round(cx + 0.172 * u);
  G.bell = Math.round(cx + Math.min(0.325 * u, cw / 2 - 0.07 * u));
  G.step = Math.min(0.245 * u, (cw - 0.1 * u) / 4); // from one burger to the next, and how wide they are
  G.W = Math.round(Math.min(u * 0.175, G.step * 0.73));
  G.bg = layer(cw, ch);
  c = G.bg.getContext('2d');
  block(c, '#081416', 0, 0, cw, ch);
  chfTiles(c, 0, 0, cw, G.desk, cx, cy, u);
  // two windows, if they fit
  if (half > 0.62) {
    w = Math.round(0.17 * u);
    chfWindow(c, cx - 0.74 * u - w / 2, cy - 0.27 * u, w, Math.round(0.17 * u), false);
    chfWindow(c, cx + 0.74 * u - w / 2, cy - 0.27 * u, w, Math.round(0.17 * u), true);
  }
  // the bar with the copper, at the left
  y = Math.round(cy - 0.235 * u);
  x = cx - Math.min(0.585, half - 0.02) * u;
  block(c, '#b98a4e', x, y, cx - 0.3 * u - x, 2);
  block(c, '#ffe0a0', x, y, cx - 0.3 * u - x, 1);
  [
    [-0.545, 7, [196, 108, 62]],
    [-0.465, 9, [206, 116, 66]],
    [-0.38, 6, [190, 100, 58]],
  ].forEach(function (k) {
    chfHung(c, Math.round(cx + k[0] * u), y + 2, k[1], k[2]);
  });
  x = Math.round(cx - 0.328 * u); // and a ladle
  block(c, '#9fb0b4', x, y + 2, 1, 17);
  block(c, '#c6d4d6', x - 2, y + 18, 5, 4);
  // the shelf for the jars, at the right
  G.shelf = Math.round(cy - 0.118 * u);
  block(c, '#6b4529', cx + 0.3 * u, G.shelf, 0.285 * u, 3);
  block(c, '#a06c40', cx + 0.3 * u, G.shelf, 0.285 * u, 1);
  block(c, '#3f2817', cx + 0.33 * u, G.shelf + 3, 2, 5);
  block(c, '#3f2817', cx + 0.55 * u, G.shelf + 3, 2, 5);
  // the hood: its duct goes up through the ceiling
  w = Math.round(0.085 * u);
  y = Math.round(cy - 0.4 * u);
  g = [58, 66, 72];
  for (j = -w; j < w; j++)
    block(c, 'rgb(' + mixTo(g, [16, 20, 26], Math.abs(j + w * 0.3) / w / 1.3) + ')', cx + j, 0, 1, y);
  for (j = y % 22; j < y; j += 22) block(c, 'rgba(0,0,0,.35)', cx - w, j, 2 * w, 1);
  for (j = y; j < G.lip; j++) {
    x = Math.round(w + (0.265 * u - w) * Math.pow((j - y) / (G.lip - y), 1.25));
    block(
      c,
      'rgb(' + mixTo([74, 84, 90], [24, 29, 36], 0.2 + (0.7 * (j - y)) / (G.lip - y)) + ')',
      cx - x,
      j,
      2 * x,
      1,
    );
    block(c, 'rgba(210,235,240,.16)', cx - x, j, 2, 1);
    block(c, 'rgba(0,0,0,.3)', cx + x - 3, j, 3, 1);
  }
  x = Math.round(0.275 * u);
  block(c, '#b5713f', cx - x, G.lip - 1, 2 * x, 5);
  block(c, '#ffc48a', cx - x, G.lip - 1, 2 * x, 1);
  block(c, '#5e3519', cx - x, G.lip + 3, 2 * x, 1);
  // the counter along the wall, with the stove in the middle
  y = G.desk;
  block(c, '#0a1214', 0, y, cw, ch - y);
  block(c, '#8d6a48', 0, y, cw, 4);
  block(c, '#c79a69', 0, y, cw, 1);
  for (x = (cx % 34) - 34; x < cw; x += 34) {
    block(c, '#1d3536', x, y + 5, 33, ch - y);
    block(c, '#2a4a4a', x, y + 5, 33, 1);
    block(c, '#16292b', x + 4, y + 9, 25, 0.16 * u);
    block(c, '#b98a4e', x + 12, y + 12, 9, 1);
  }
  x = Math.round(0.262 * u);
  block(c, '#343c44', cx - x, y - 1, 2 * x, ch - y);
  block(c, '#86949c', cx - x, y - 1, 2 * x, 1);
  block(c, '#1a1f26', cx - x, y + 3, 2 * x, 1);
  block(c, '#4a545d', cx - x, y + 4, 2 * x, 9);
  block(c, '#12161b', cx - x, y + 13, 2 * x, 1);
  // the glow of the hood lamps, kept apart to turn it down
  G.lamp = layer(cw, ch);
  c = G.lamp.getContext('2d');
  g = c.createLinearGradient(0, G.lip, 0, cy + 0.36 * u);
  g.addColorStop(0, 'rgba(255,206,130,.36)');
  g.addColorStop(1, 'rgba(255,190,110,0)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(cx - 0.24 * u, G.lip + 4);
  c.lineTo(cx + 0.24 * u, G.lip + 4);
  c.lineTo(cx + 0.44 * u, cy + 0.36 * u);
  c.lineTo(cx - 0.44 * u, cy + 0.36 * u);
  c.fill();
  glowAt(c, cx, cy + 0.02 * u, 0.62 * u, '255,180,100', 0.2);
  for (j = -1.5; j < 2; j++) glowAt(c, cx + j * 0.12 * u, G.lip + 5, 0.055 * u, '255,226,160', 0.75);
  // the pass, in front of everything, and the floor
  G.front = layer(cw, Math.max(1, ch - G.pass + 9));
  c = G.front.getContext('2d');
  block(c, '#c08a55', 0, 0, cw, 14);
  block(c, '#e3b27a', 0, 0, cw, 1);
  for (j = 0; j < 26; j++)
    block(c, 'rgba(90,50,22,.3)', rnd(j) * cw, 2 + Math.floor(rnd(j + 50) * 11), 10 + 50 * rnd(j + 90), 1);
  block(c, '#7a4e2a', 0, 14, cw, 4);
  block(c, '#4a2d18', 0, 18, cw, 1);
  y = 19 + Math.round(0.12 * u);
  for (x = (cx % 20) - 20; x < cw; x += 20) {
    block(c, '#24191a', x, 19, 19, y - 19);
    block(c, '#30211f', x, 19, 1, y - 19);
  }
  // a checked floor that comes towards you
  for (j = 0, g = 5; y < ch; j++, y += g, g *= 1.35)
    for (w = -30; w < 30; w++) {
      x = 0.05 * u * (1 + j * 0.45);
      if (cx + (w + 1) * x < 0 || cx + w * x > cw) continue;
      block(c, (w + j) & 1 ? '#1a1416' : '#4b4038', cx + w * x, y, x + 1, g + 1);
    }
}
// ---------- the food ----------
// one layer. x is its middle and y its lower edge. sd makes each one a little different
function chfFood(c, k, x, y, w, h, sd, bad) {
  var col = KC[k] || KC.o,
    l = Math.round(x - w / 2),
    t,
    j,
    q;
  h = Math.max(1, Math.round(h));
  y = Math.round(y);
  t = y - h;
  if (bad) {
    // burnt to a cinder
    block(c, '#1c1412', l, t, w, h);
    block(c, '#3b2a24', l + 1, t, w - 2, 1);
    for (j = 0; j < 5; j++) block(c, '#ff5a2c', l + 2 + rnd(sd + j) * (w - 5), t + (h > 1 ? 1 : 0), 2, 1);
    return;
  }
  if (k === 'r') {
    // lettuce: it doesn't fit, and it is all waves
    for (j = -2; j < w + 2; j += 3) {
      q = rnd(sd + j) > 0.5 ? 1 : 0;
      block(c, chfDim(col, 0.32), l + j, t + 1, 3, h - 1 + q);
      block(c, 'rgb(' + col + ')', l + j, t + (1 - q) * (h > 2 ? 1 : 0), 3, Math.max(1, h - 1));
      if (q) block(c, chfLit(col, 0.45), l + j + 1, t, 1, 1);
    }
  } else if (k === 'e') {
    // cheese: it melts over the edge
    block(c, 'rgb(' + col + ')', l - 1, t, w + 2, h);
    block(c, chfLit(col, 0.5), l - 1, t, w + 2, 1);
    for (j = 0; j < 3; j++) {
      q = l + 3 + Math.floor(((j + rnd(sd + j) * 0.8) * (w - 8)) / 3);
      block(c, 'rgb(' + col + ')', q, y, 5, 1);
      block(c, 'rgb(' + col + ')', q + 1, y + 1, 3, 1 + (rnd(sd + j + 9) > 0.5 ? 1 : 0));
    }
  } else if (k === 'b') {
    // the patty, with the marks of the grill
    block(c, chfDim(col, 0.42), l, t + 1, w, Math.max(1, h - 1));
    block(c, 'rgb(' + col + ')', l + 1, t, w - 2, Math.max(1, h - 1));
    block(c, chfLit(col, 0.28), l + 2, t, w - 4, 1);
    if (h > 2)
      for (j = 3; j < w - 3; j += 5) block(c, chfDim(col, 0.6), l + j + Math.floor(2 * rnd(sd + j)), t + 1, 2, 1);
  } else if (k === 'w') {
    // rings of onion
    for (j = 0; j < 4; j++) {
      q = l + 1 + Math.round((j * (w - 2)) / 4);
      block(c, 'rgb(' + col + ')', q, t, Math.ceil(w / 4) - 1, h);
      if (h > 2) block(c, chfLit(col, 0.72), q + 1, t + 1, Math.ceil(w / 4) - 3, h - 2);
    }
  } else if (k === 'a') {
    // bacon: a wave, with its white
    for (j = -2; j < w + 2; j += 2) {
      q = Math.sin((j + sd * 3) * 0.55) > 0 ? 0 : h > 1 ? 1 : 0;
      block(c, 'rgb(' + col + ')', l + j, t + q, 2, h - (h > 2 ? 1 : 0));
      if (h > 2) block(c, chfLit(col, 0.75), l + j, t + q + 1, 2, 1);
    }
  } else {
    // a fried egg
    block(c, chfDim(col, 0.18), l - 2, y - 1, w + 4, 1);
    block(c, 'rgb(' + col + ')', l - 1, t + (h > 2 ? 1 : 0), w + 2, Math.max(1, h - 2));
    q = l + Math.round(w * (0.3 + 0.35 * rnd(sd)));
    block(c, '#ffab2e', q - 5, t, 10, Math.max(1, h - 1));
    block(c, '#ffd77a', q - 3, t, 3, 1);
  }
}
function chfPlate(c, x, y, w) {
  block(c, 'rgba(60,28,10,.35)', x - w / 2 - 5, y + 2, w + 14, 2);
  block(c, '#aeb9bd', x - w / 2 - 3, y, w + 6, 2);
  block(c, '#f3f6f4', x - w / 2 - 5, y - 1, w + 10, 2);
}
function chfBase(c, x, y, w, k) {
  var h = Math.max(2, Math.round(5 * k));
  block(c, '#a9673a', x - w / 2 + 1, y - h, w - 2, h);
  block(c, '#d99652', x - w / 2, y - h, w, Math.max(1, h - 2));
  block(c, '#f6d09a', x - w / 2, y - h, w, 1);
}
// the bun, with a little flag if it has been earned
function chfBun(c, x, y, w, k, flag, tt) {
  var j, q, h;
  [
    [0, 4],
    [0, 3],
    [2, 2],
    [5, 2],
  ].forEach(function (r, i) {
    h = Math.max(1, Math.round(r[1] * k));
    y -= h;
    block(c, ['#b8733d', '#dc9850', '#e6a65e', '#f3bf7c'][i], x - w / 2 + r[0], y, w - 2 * r[0], h);
  });
  if (k > 0.6)
    for (j = 0; j < 7; j++)
      block(c, '#fff0cc', x + (((j + 0.5) / 7) * 2 - 1) * (w / 2 - 6) - 1, y + 2 + Math.floor(rnd(j + 3) * 5), 2, 1);
  if (!flag) return y;
  block(c, '#f7ead0', x, y - 11, 1, 12);
  for (j = 0; j < 9; j++) {
    q = rm ? 0 : Math.round(Math.sin(tt * 5 * sc - j * 0.8) * 0.9);
    block(c, 'rgb(' + flag + ')', x + 1 + j, y - 11 + q, 1, 6 - Math.floor(j / 3));
  }
  return y;
}
// ---------- where each layer goes ----------
// Which burger a call is in, and how many of its layers are below. Those that are frying don't count yet
function chfPile(tt) {
  var G = CHF,
    it = {},
    L = {},
    fry = [];
  stars.forEach(function (s) {
    var o = G.it[s.n],
      b = Math.floor(s.n / 12);
    if (!o || o.s !== s) o = { s: s, t: s.f === '~' ? 0 : s.t0, y: -1 };
    else if (s.f !== '~' && !o.t) o.t = tt;
    else if (s.f === '~') o.t = 0;
    it[s.n] = o;
    L[b] = L[b] || [];
    (o.t ? L[b] : fry).push(o);
  });
  G.it = it;
  return [L, fry];
}
// How much the press takes off them: it goes up and down
function chfPush(tt) {
  return 0.52 + (rm ? 0 : 0.1 * Math.sin(tt * 5 * sc));
}
function chfX(b) {
  return CHF.cx + (b - CHF.mid) * CHF.gap;
}
// An arc from a to b, f of the way
function chfArc(a, b, f, up) {
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(f * 3.14159) * up];
}
// a whole burger at rest. L: its calls, k: how pressed it is. Gives where its top is
function chfBurger(c, L, x, y, k, tt) {
  var w = CHF.W;
  chfPlate(c, x, y, w);
  y -= 1;
  chfBase(c, x, y, w, k);
  y -= Math.max(2, Math.round(5 * k));
  L.forEach(function (s) {
    var h = Math.max(1, CHF_TALL[s.k] * k);
    chfFood(c, s.k, x, y, w, h, s.n, s.f === '!');
    y -= Math.round(h);
  });
  return y;
}
function chfSmoke(c, x, y, tt, a, sd, up, n, dark) {
  for (var j = 0; j < n; j++) {
    var f = (tt * 0.42 * sc + j / n + sd) % 1,
      r = 2 + Math.round(f * 4);
    block(
      c,
      'rgba(' + (dark ? '70,60,62' : '232,240,240') + ',' + a * Math.sin(f * 3.14159) * (1 - f * 0.4) + ')',
      x + Math.sin(f * 5 + j * 2.1 + sd * 9) * (2 + 4 * f) - r / 2,
      y - f * up - r / 2,
      r,
      r,
    );
  }
}
// The pass with all its burgers
function chfPass(c, w, tt, dt, m, tower) {
  var G = CHF,
    P = chfPile(tt),
    L = P[0],
    ids = Object.keys(L).map(Number),
    n = stars.length,
    lo = n ? Math.floor(stars[0].n / 12) : 0,
    hi = n ? Math.floor(stars[n - 1].n / 12) : 0,
    to = (lo + hi) / 2,
    // the press comes down on them while it compacts
    k = 1 - w[5] * chfPush(tt),
    age = tt - wipeT < 2.4 ? tt - wipeT : tt - awayT,
    go = tt - wipeT < 2.4 ? gone : age < 1.6 ? old : [],
    swept = tt - wipeT < 2.4,
    fly = [],
    away = {};
  G.at = {};
  G.fry = P[1];
  if (n !== G.n && n < 2) G.mid = to;
  G.n = n;
  G.gap = Math.min(G.step, (G.cw - 0.06 * G.u) / (hi - lo + 1)); // a fifth one, on a narrow screen
  G.mid += (to - G.mid) * (rm ? 1 : Math.min(1, dt * 5));
  // the plates of the turn before are served, and with /clear they are swept away
  if (go.length && !rm) {
    go.forEach(function (s) {
      var b = Math.floor(s.n / 12);
      (away[b] = away[b] || []).push(s);
    });
    ids = Object.keys(away).map(Number);
    ids.forEach(function (b) {
      var a = Math.max(0, age - 0.12 * (swept ? b - ids[0] : ids[ids.length - 1] - b)),
        x =
          G.cx +
          (b - (ids[0] + ids[ids.length - 1]) / 2) * Math.min(G.step, (G.cw - 0.06 * G.u) / ids.length) +
          (swept ? -1 : 1) * a * a * 0.95 * G.u,
        y;
      if (x < -G.W || x > G.cw + G.W) return;
      y = chfBurger(c, away[b], x, G.pass, 1, tt);
      chfBun(c, x, y, G.W, 1, '', tt);
      if (!swept) chfSmoke(c, x, y - 12, tt, 0.35, b, 12, 3);
    });
    ids = Object.keys(L).map(Number);
  }
  if (!n) {
    // a plate waits for the first one, once the others are gone
    if (go.length && age < 0.8 && !rm) return;
    chfPlate(c, G.cx, G.pass, G.W);
    if (m) chfBase(c, G.cx, G.pass - 1, G.W, 1);
    return;
  }
  for (var b = lo; b <= hi; b++) {
    var x = Math.round(chfX(b)),
      y = G.pass - 1,
      full = (b < hi || stars[n - 1].n % 12 === 11) && L[b] && L[b].length === 12 - (b === lo ? stars[0].n % 12 : 0),
      top = full || m === 3 || m === 0,
      f;
    chfPlate(c, x, G.pass, G.W);
    chfBase(c, x, y, G.W, k);
    y -= Math.max(2, Math.round(5 * k));
    (L[b] || []).forEach(function (o) {
      var s = o.s,
        h = Math.max(1, CHF_TALL[s.k] * k),
        e = tt - o.t,
        H = 0;
      f = rm ? 1 : Math.min(1, e / 0.55);
      if (o.y < 0 || f < 1) o.y = y;
      o.y += (y - o.y) * Math.min(1, dt * 14);
      if (tower) f = 0;
      if (tower) {
        fly.push([s, x, o.y, h]);
      } else if (f < 1) fly.push([s, x, o.y, h, f]);
      else {
        // it lands with a bounce
        H = e < 0.75 && !rm ? Math.round(1.6 * Math.sin((e - 0.55) * 15.7)) : 0;
        chfFood(c, s.k, x, o.y - H, G.W, h, s.n, s.f === '!');
        G.at[s.n] = [x, o.y - h / 2];
        if (s.f === '!') {
          for (var j = -2; j < 3; j++) {
            block(c, 'rgb(255,82,62)', x + G.W / 2 + 7 + j, o.y - h / 2 + j, 1.5, 1);
            block(c, 'rgb(255,82,62)', x + G.W / 2 + 7 + j, o.y - h / 2 - j, 1.5, 1);
          }
          if (m && m !== 4)
            chfSmoke(c, x - G.W * 0.3, o.y - h, tt, e < 6 ? 0.75 : 0.35, s.n * 0.37, 16, e < 6 ? 5 : 3, true);
        }
      }
      y -= Math.round(h);
    });
    if (tower) continue;
    // the lid
    if (top) {
      var since = m === 3 || m === 0 ? tt - G.mt - 0.12 * (b - lo) : 9;
      if (full && L[b].length) since = Math.max(m === 3 || m === 0 ? since : 0, tt - L[b][L[b].length - 1].t - 0.6);
      f = rm ? 1 : ramp(since, 0, 0.3);
      if (f > 0)
        chfBun(
          c,
          x,
          y -
            Math.round((1 - f) * (1 - f) * 0.2 * G.u) -
            (since > 0.3 && since < 0.5 && !rm ? Math.round(2 * Math.sin((since - 0.3) * 15.7)) : 0),
          G.W,
          k,
          m === 3 && since > 0.3 ? ints(main.col) : '',
          tt,
        );
    }
    if ((m === 1 || m === 2) && L[b] && L[b].length) chfSmoke(c, x, y - 2, tt, 0.16, b * 0.3, 18, 3);
  }
  // in the air, from the pan to their place
  if (!tower)
    fly.forEach(function (p) {
      var q = chfArc([G.pan, G.desk - 8], [p[1], p[2]], p[4], 0.17 * G.u);
      chfFood(c, p[0].k, q[0], q[1], G.W * (0.62 + 0.38 * p[4]), p[3], p[0].n, p[0].f === '!');
      G.at[p[0].n] = q;
    });
  return fly;
}
// The end of a turn: everything it did goes into one burger, the first call at the bottom, with Clawd on top
function chfTower(c, L, t, tt) {
  var G = CHF,
    n = L.length,
    w = Math.round(G.W * 1.25),
    all = 0,
    y = G.pass - 6,
    k,
    j,
    top,
    lean = Math.sin(tt * 2.1) * 0.02 * ramp(t, 1.2, 2) * (1 - ramp(t, 4.6, 5.1));
  L.forEach(function (p) {
    all += CHF_TALL[p[0].k];
  });
  k = Math.min(1.5, (0.355 * G.u) / Math.max(1, all));
  chfPlate(c, G.cx, G.pass, w);
  chfBase(c, G.cx, G.pass - 1, w, 1);
  L.forEach(function (p, i) {
    var a = (i / n) * 0.75,
      f = Math.min(ramp(t, a, a + 0.45), 1 - ramp(t, 5.2 + (1 - i / n) * 0.5, 5.6 + (1 - i / n) * 0.5)),
      h = CHF_TALL[p[0].k] * k,
      x = G.cx + lean * (G.pass - y) * ((G.pass - y) / (0.4 * G.u)),
      q = chfArc([p[1], p[2]], [x, y], f, 0.2 * G.u * (1 - i / n / 2));
    chfFood(c, p[0].k, q[0], q[1], G.W + (w - G.W) * f, p[3] + (h - p[3]) * f, p[0].n, p[0].f === '!');
    G.at[p[0].n] = q;
    y -= h;
  });
  top = [G.cx + lean * (G.pass - y) * ((G.pass - y) / (0.4 * G.u)), y];
  j = Math.min(ramp(t, 0.8, 1.15), 1 - ramp(t, 5, 5.3));
  if (j > 0.01) top[1] = chfBun(c, top[0], top[1] - Math.round((1 - j) * 0.3 * G.u), w, 1, '', tt);
  return top;
}
// ---------- the stove ----------
function chfFlame(c, x, y, w, h, tt, sd) {
  var j, f, q;
  if (h < 0.6) return;
  for (q = 0; q < 3; q++)
    for (j = 0; j < w; j += 2) {
      f = 1 - Math.abs((j + 1) / w - 0.5) * 1.5;
      f = h * f * (0.6 + 0.4 * Math.sin(tt * (11 + (j % 5)) * sc + j * 1.7 + sd)) * [1, 0.66, 0.34][q];
      if (f >= 1) block(c, ['#ff6a1e', '#ffb63a', '#fff0b8'][q], x - w / 2 + j, y - f, 2, f);
    }
}
function chfPot(c, w, tt) {
  var G = CHF,
    x = G.pot,
    y = G.desk - 4,
    r = Math.round(0.062 * G.u),
    h = Math.round(0.07 * G.u),
    hop = w[1] > 0.4 && !rm ? Math.max(0, Math.sin(tt * 9)) * 0.9 : 0,
    j,
    f;
  chfFlame(c, x, y + 4, r * 1.7, 2 + 5 * w[1] + 3 * w[2] + 3 * w[3], tt, 1);
  block(c, '#1a1f24', x - r - 1, y + 3, 2 * r + 2, 1);
  block(c, '#24476e', x - r, y - h, 2 * r, h);
  block(c, '#3f72a6', x - r, y - h, 2 * r - 3, h - 2);
  block(c, '#8fc0ea', x - r + 2, y - h + 3, 2, h - 6);
  block(c, '#f3efe2', x - r - 1, y - h - 1, 2 * r + 2, 2);
  block(c, '#24476e', x - r - 4, y - h + 3, 4, 2);
  block(c, '#24476e', x + r, y - h + 3, 4, 2);
  if (w[1] < 0.3) {
    // the lid, when nobody is stirring
    block(c, '#4f86bd', x - r, y - h - 3 - hop, 2 * r, 2);
    block(c, '#2a1a12', x - 2, y - h - 5 - hop, 4, 2);
  } else
    for (j = 0; j < 5; j++) {
      f = (tt * 1.3 * sc + j * 0.37) % 1;
      block(
        c,
        'rgba(255,214,140,' + (1 - f) + ')',
        x - r + 3 + rnd(j + Math.floor(tt * 1.3 * sc + j * 0.37)) * (2 * r - 6),
        y - h - 1 - f * 5,
        2,
        2,
      );
    }
  chfSmoke(c, x, y - h - 3, tt, (0.12 + 0.5 * w[1] + 0.2 * w[2]) * (1 - w[4]) * (1 - w[0] * 0.8), 0.2, 0.17 * G.u, 6);
}
// The pan, with what is running in it. up: how high the last toss is, from 0 to 1
function chfPan(c, w, tt, up) {
  var G = CHF,
    x = G.pan,
    y = G.desk - 6 - Math.round(up * 5),
    r = Math.round(0.066 * G.u),
    hot = 2 + 2 * w[1] + 8 * w[2] + 5 * w[3],
    on = (G.fry || []).slice(-6),
    h = y - 1,
    a = on.length ? 0.15 * Math.sin(up * 3.14159) : 0;
  chfFlame(c, x, G.desk, r * 1.8, (hot + 10 * UL * w[2]) * (1 - 0.8 * w[4]) * (1 - 0.7 * w[0]), tt, 4);
  block(c, '#1a1f24', x - r - 1, G.desk - 1, 2 * r + 2, 1);
  block(c, '#14171c', x - r, y - 1, 2 * r, 4);
  block(c, '#3a424c', x - r - 1, y - 2, 2 * r + 2, 1);
  block(c, '#14171c', x - r + 2, y + 3, 2 * r - 4, 1);
  block(c, '#6b4529', x - r - 11, y - 1, 11, 2);
  on.forEach(function (o, i) {
    // it is tossed, turns over and falls back
    var f = Math.max(0, up * 1.3 - 0.3 - i * 0.05),
      Y = h - Math.sin(Math.min(1, f) * 3.14159) * (0.15 + 0.03 * i) * G.u,
      H = CHF_TALL[o.s.k];
    c.save();
    c.translate(Math.round(x), Math.round(Y));
    if (f > 0.1 && f < 0.95) c.rotate((Math.round(f * 8) / 8) * 6.283);
    chfFood(c, o.s.k, 0, H / 2, G.W * 0.62, H, o.s.n, false);
    c.restore();
    G.at[o.s.n] = [x, Y];
    h -= H;
  });
  if (on.length && w[2] > 0.3) {
    for (h = 0; h < 7; h++) {
      a = (tt * 2.6 * sc + h * 0.31) % 1;
      block(
        c,
        'rgba(255,226,150,' + (1 - a) + ')',
        x + (rnd(h + 9) - 0.5) * 2 * r * (1 + a * 0.8),
        y - 3 - Math.sin(a * 2.4) * 13 * rnd(h + 2),
        1,
        2,
      );
    }
    chfSmoke(c, x, y - 6, tt, 0.42, 0.5, 0.2 * G.u, 7);
  }
}
function chfStove(c, w, tt, ac) {
  var G = CHF,
    u = G.u,
    x = Math.round(0.262 * u),
    y = G.desk,
    j,
    a = 0.12 + 0.35 * w[1] + 0.75 * w[2] + 0.6 * w[3] + 0.3 * w[5];
  for (j = 0; j < 6; j++) {
    a = (j - 2.5) * 0.082 * u;
    block(c, '#12161b', G.cx + a - 3, y + 5, 6, 6);
    block(c, '#c9d3d6', G.cx + a - 2, y + 6, 4, 4);
    block(c, w[0] > 0.6 ? '#5a646c' : 'rgb(' + ac + ')', G.cx + a - (j % 3 ? 0 : 1), y + 6, 1, 2);
  }
  // the oven, with its light
  a = 0.1 + 0.3 * w[1] + 0.7 * w[2] + 0.7 * w[3] + 0.4 * w[5];
  block(c, '#8d9aa1', G.cx - x + 10, y + 16, 2 * x - 20, 2);
  block(c, '#0d1013', G.cx - x + 8, y + 21, 2 * x - 16, 0.13 * u);
  block(
    c,
    'rgba(255,140,50,' + a * (0.5 + 0.06 * Math.sin(tt * 7 * sc)) + ')',
    G.cx - x + 10,
    y + 23,
    2 * x - 20,
    0.11 * u,
  );
  block(c, 'rgba(255,220,140,' + a * 0.6 + ')', G.cx - x + 10, y + 20 + 0.11 * u, 2 * x - 20, 2);
}
// Jars: each one fills with the calls of its kind
function chfJars(c) {
  var G = CHF,
    N = {};
  stars.forEach(function (s) {
    N[s.k] = (N[s.k] || 0) + 1;
  });
  'rebwao'.split('').forEach(function (k, j) {
    var x = Math.round(G.cx + (0.327 + j * 0.0465) * G.u),
      f = Math.min(1, Math.sqrt((N[k] || 0) / 14)),
      h = Math.round(f * 10);
    block(c, 'rgba(210,240,240,.2)', x - 3, G.shelf - 12, 7, 12);
    block(c, 'rgb(' + KC[k] + ')', x - 2, G.shelf - 1 - h, 5, h);
    block(c, 'rgba(255,255,255,.4)', x - 3, G.shelf - 11, 1, 9);
    block(c, '#b98a4e', x - 3, G.shelf - 14, 7, 2);
  });
}
function chfBell(c, w, tt, ding, ac) {
  var G = CHF,
    x = G.bell,
    y = G.desk,
    r = Math.round(0.026 * G.u),
    a = ding && !rm ? Math.round(Math.sin(tt * 34)) : 0,
    j,
    f;
  block(c, '#5e3519', x - r - 1, y - 2, 2 * r + 2, 2);
  for (j = 0; j < r; j++) {
    f = Math.round(Math.sqrt(1 - Math.pow(j / r, 2)) * r);
    block(c, j < 2 ? '#c98c2c' : '#ffc94a', x - f + a, y - 3 - j, 2 * f, 1);
  }
  block(c, '#fff3c4', x - r * 0.5 + a, y - r, 2, 2);
  block(c, '#7a4e2a', x - 1 + a, y - 4 - r, 2, 2);
  if (ding)
    [-1, 1].forEach(function (s) {
      for (j = 0; j < 2; j++) {
        f = rm ? 0.4 + j * 0.3 : (tt * 1.7 + j * 0.5) % 1;
        c.beginPath();
        c.arc(x, y - r, r + 4 + f * 10, s > 0 ? -0.8 : 2.34, s > 0 ? 0.8 - 1.0 : 3.94 - 0.4);
        strokes(c, mixTo(ac, [255, 235, 190], 0.5), 1 - f, 1.4);
      }
    });
}
// ---------- the cooks ----------
// A toque, over the box critter() gave back. up: how stiff it is, tip: how far it leans, in blocks
function chfToque(c, b, s, up, tip, col) {
  var x = b.l + b.w / 2,
    y = b.t + 0.3 * s,
    h = 3.6 * s * up,
    dark = 'rgb(' + mixTo(col, [70, 84, 120], 0.2) + ')',
    lit = 'rgb(' + mixTo(col, [255, 255, 255], 0.6) + ')',
    w = 'rgb(' + ints(col) + ')';
  block(c, dark, x - 4 * s, y - 2 * s, 8 * s, 2 * s);
  block(c, w, x - 4 * s, y - 2 * s, 8 * s, 1.3 * s);
  block(c, dark, x - 4.6 * s + tip * 0.5 * s, y - 2 * s - h * 0.55, 9.2 * s, h * 0.55 + 1);
  block(c, w, x - 5.4 * s + tip * s, y - 2 * s - h, 10.8 * s, h * 0.62);
  block(c, w, x - 4.2 * s + tip * 1.3 * s, y - 2 * s - h - 0.9 * s, 3.4 * s, 1.1 * s);
  block(c, w, x + 0.4 * s + tip * 1.3 * s, y - 2 * s - h - 1.2 * s, 3.6 * s, 1.4 * s);
  block(c, lit, x - 4.6 * s + tip * s, y - 2 * s - h * 0.94, 2 * s, h * 0.24);
  // its folds
  dark = 'rgb(' + mixTo(col, [70, 84, 120], 0.42) + ')';
  block(c, dark, x - 1.6 * s + tip * 0.6 * s, y - 2 * s - h * 0.5, 0.6 * s, h * 0.5);
  block(c, dark, x + 1.6 * s + tip * 0.6 * s, y - 2 * s - h * 0.5, 0.6 * s, h * 0.5);
}
// Clawd. on: where it stands, when it isn't at the stove
function chfClawd(c, w, tt, go, up, on) {
  var G = CHF,
    s = G.S,
    m = G.m,
    x = G.cx,
    y = G.desk + CHF_IN * s,
    P = { eye: (tt * 0.37) % 1 < 0.035 ? '-' : 'o', al: 0, ar: 0 },
    hat = 1,
    tip = 0,
    a,
    b,
    e;
  if (m === 0) {
    P.sq = 0.88 + 0.05 * Math.sin(tt * 1.5 * sc);
    P.eye = '-';
    P.al = P.ar = -1;
    hat = 0.62;
    tip = 1;
  } else if (m === 1) {
    // it stirs, and looks up while it thinks
    a = tt * 3.4 * sc;
    x -= 0.6 * s;
    P.al = 2.6 + 0.5 * Math.sin(a);
    P.ar = -0.8;
    P.ex = -0.7;
    P.ey = Math.sin(tt * 0.7 * sc) > 0.2 ? -0.7 : 0.4;
    P.sq = 0.98 + 0.02 * Math.sin(a);
    tip = 0.25 * Math.sin(a);
  } else if (m === 2) {
    // the wrist gives the pan a jerk, and the eyes follow what goes up
    a = Math.sin(up * 3.14159);
    P.ar = 0.2 + 2.2 * a;
    P.al = 1 + 1.6 * a;
    P.sq = 0.95 + 0.09 * a;
    P.ex = 0.8;
    P.ey = 0.5 - 1.3 * a;
    y -= a * 1.2 * s;
    hat = 1 + 0.12 * Math.sin(up * 6.283);
    tip = -0.4 * a;
  } else if (m === 3) {
    a = rm ? 0.5 : Math.abs(Math.sin(tt * 4.6));
    y -= a * 1.8 * s;
    P.eye = '^';
    P.al = 3.4 + 1.4 * a;
    P.ar = 4.8 - 1.4 * a;
    P.sq = a < 0.2 ? 0.9 : 1.02;
    hat = 1.08 - 0.16 * a;
  } else if (m === 4) {
    // it peeps from behind the stove, below the order
    P.eye = '!';
    P.al = P.ar = 3.4;
    y += 2.9 * s;
  }
  if (go < 1 && !rm) {
    y += (G.y0 - y) * (1 - go) - Math.sin(go * 3.14159) * 0.02 * G.u;
    hat *= 1 + 0.25 * Math.sin(go * 6.283);
  }
  G.y = y;
  if (on) {
    x = on[0];
    y = on[1];
    if (m === 5) {
      // all its weight on the press
      a = 0.5 - 0.5 * Math.sin(tt * 5 * sc);
      P = {
        eye: a < 0.4 ? '-' : 'o',
        ey: 0.5,
        al: 2.6 * a - 0.8,
        ar: 2.6 * a - 0.8,
        sq: 0.84 + 0.18 * a,
        leg: 0.4 + 0.6 * a,
      };
      hat = 0.86 + 0.3 * a;
    } else {
      a = Math.abs(Math.sin(tt * 5));
      P = { eye: '^', al: 3.4 + 1.6 * a, ar: 5 - 1.6 * a, sq: 1 - 0.08 * (1 - a), leg: 1 };
      hat = 1.1 - 0.14 * a;
    }
    tip = on[2];
    G.y = y;
  }
  b = critter(c, x, y, s, P, UL > 0.5 && st !== 4 ? '#ef6f3a' : '#d97757', '#a9553a', '#ec9a7c');
  x = b.l + b.w / 2;
  e = b.h / (7 * s);
  // the moustache, and the scarf
  block(c, '#4a2114', x - 2.6 * s, b.t + 4 * e * s, 2.3 * s, 0.8 * s);
  block(c, '#4a2114', x + 0.3 * s, b.t + 4 * e * s, 2.3 * s, 0.8 * s);
  block(c, '#4a2114', x - 3.3 * s, b.t + 3.5 * e * s, 0.9 * s, 0.8 * s);
  block(c, '#4a2114', x + 2.4 * s, b.t + 3.5 * e * s, 0.9 * s, 0.8 * s);
  block(c, '#f4ede0', b.l, b.t + 5.4 * e * s, b.w, 0.9 * s);
  block(c, '#d4343c', b.l, b.t + 5.4 * e * s, b.w, 0.5 * s);
  block(c, '#d4343c', x - s, b.t + 5.3 * e * s, 2 * s, 1.5 * e * s);
  chfToque(c, b, s, hat, tip, [246, 243, 234]);
  if (on) return b;
  if (m === 0) zzz(c, b.l + b.w + 3, b.t - 6, tt, w[0]);
  else if (m === 1) {
    // the spoon goes round in the pot
    a = tt * 3.4 * sc;
    y = b.t + b.h * 0.42 - P.al * s;
    e = G.pot + 0.03 * G.u * Math.cos(a);
    c.beginPath();
    c.moveTo(b.l - 1.4 * s, y - 2);
    c.lineTo(e, G.desk - 4 - 0.055 * G.u);
    strokes(c, '232,190,130', w[1], 2);
  }
  return b;
}
// what it is thinking of: a recipe, one ingredient at a time
function chfIdea(c, b, w, tt) {
  var G = CHF,
    s = G.S,
    T = tt * 0.9 * sc,
    k = 'rebwa'.charAt(Math.floor(T) % 5),
    f = ramp(T % 1, 0, 0.18),
    x = b.l + b.w + 5.4 * s,
    y = b.t - 1.8 * s,
    j;
  c.globalAlpha = w[1];
  block(c, '#f7f1e2', x - 3.8 * s, y - 2.8 * s, 7.6 * s, 5.6 * s);
  block(c, '#f7f1e2', x - 4.5 * s, y - 2.1 * s, 9 * s, 4.2 * s);
  block(c, '#f7f1e2', b.l + b.w + 0.9 * s, y + 3.2 * s, 1.3 * s, 1.3 * s);
  block(c, '#f7f1e2', b.l + b.w - 0.1 * s, y + 5 * s, 0.8 * s, 0.8 * s);
  c.save();
  c.translate(Math.round(x), Math.round(y + 1.4 * s - (1 - f) * 2 * s));
  c.scale(2, 2);
  c.globalAlpha = w[1] * f;
  chfFood(c, k, 0, 0, 12, CHF_TALL[k] + 1, Math.floor(T), false);
  c.restore();
  for (j = 0; j < 3; j++)
    block(c, Math.floor(T * 3) % 3 === j ? '#d97757' : '#cdbfa6', x + (j - 1) * 5 - 1, y + 2 * s, 2, 2);
  c.globalAlpha = 1;
}
// The press: an iron as wide as the pass. Gives where its handle is
function chfPress(c, w, tt) {
  var G = CHF,
    n = stars.length,
    k = w[5],
    lo = n ? Math.floor(stars[0].n / 12) : 0,
    hi = n ? Math.floor(stars[n - 1].n / 12) : 0,
    x0 = chfX(lo) - G.W / 2 - 8,
    x1 = chfX(hi) + G.W / 2 + 8,
    q = 0,
    y,
    j;
  if (k < 0.02) return 0;
  // as low as the tallest of them lets it
  for (j = lo; j <= hi; j++) {
    y = 0;
    stars.forEach(function (s) {
      if (Math.floor(s.n / 12) === j) y += Math.round(Math.max(1, CHF_TALL[s.k] * (1 - k * chfPush(tt))));
    });
    q = Math.max(q, y);
  }
  y = G.pass - 6 - q - (1 - k) * 0.09 * G.u;
  c.globalAlpha = ramp(k, 0.02, 0.35);
  block(c, '#12161b', x0, y - 6, x1 - x0, 7);
  block(c, '#59656f', x0, y - 6, x1 - x0, 2);
  block(c, '#94a3ac', x0, y - 6, x1 - x0, 1);
  block(c, '#2a3138', G.cx - 3, y - 13, 6, 8);
  block(c, '#6b4529', G.cx - 0.12 * G.u, y - 17, 0.24 * G.u, 5);
  block(c, '#a06c40', G.cx - 0.12 * G.u, y - 17, 0.24 * G.u, 1);
  for (j = 0; j < 2; j++) {
    chfSmoke(c, j ? x1 : x0, y + 4, tt * 1.5, 0.65 * k, j * 0.4, 20, 6);
    chfSmoke(c, x0 + (x1 - x0) * (0.3 + 0.4 * j), y - 6, tt * 1.3, 0.35 * k, j * 0.6 + 0.2, 26, 4);
  }
  c.globalAlpha = 1;
  return y - 17;
}
// ---------- the order ----------
// A ticket as wide as the hood, that comes down with the question. Gives its box
function chfTicket(c, tt, k, ac) {
  var G = CHF,
    p = G.p,
    s = (t('signT')[G.ask] || t('signT').permission)[0],
    n = bigText(c, s, 0),
    w = Math.max(58, n + 8) * p,
    h = 12 * p + 7,
    x = Math.round(G.cx - w / 2),
    y = Math.round(G.lip + 3 - (1 - k) * h),
    j;
  c.save();
  c.beginPath();
  c.rect(0, G.lip + 3, G.cw, G.ch);
  c.clip();
  block(c, 'rgba(0,0,0,.35)', x + 3, y + 3, w, h);
  block(c, '#f8f1df', x, y, w, h);
  for (j = 0; j < w; j += 6) block(c, '#f8f1df', x + j, y + h, 3, 2); // torn off
  block(c, 'rgb(' + ac + ')', x, y, w, 3);
  for (j = 6; j < w - 6; j += 5) block(c, 'rgba(90,60,40,.4)', x + j, y + 5, 3, 1);
  c.beginPath();
  bigText(c, s, s.length, x + Math.floor((w - n * p) / 2), y + 3 * p + 3, p);
  c.fillStyle = 'rgb(' + mixTo(ac, [70, 8, 10], rm ? 0.3 : 0.32 + 0.22 * Math.sin(tt * 4.4 * sc)) + ')';
  c.fill();
  // two hands hold it
  if (k > 0.98)
    [-1, 1].forEach(function (q) {
      block(c, '#8f2f22', G.cx + q * 7.2 * G.S - G.S, y + h - G.S * 1.2, 2 * G.S, 2 * G.S);
      block(c, '#d94f38', G.cx + q * 7.2 * G.S - G.S, y + h - G.S * 1.2, 2 * G.S, 1.6 * G.S);
    });
  c.restore();
  return [x, y, x + w, y + h + 2];
}
// Bits of everything the turn used, thrown up from the top of the tower
function chfShower(c, x, y, a) {
  var G = CHF,
    j,
    q,
    f,
    X,
    Y;
  if (a < 0 || a > 4.4) return;
  for (j = 0; j < 90; j++) {
    q = a - rnd(j + 300) * 1.1;
    if (q < 0) continue;
    f = 1 - Math.exp(-1.7 * q);
    X = x + (rnd(j) - 0.5) * 1.7 * G.u * f;
    Y = y - (0.25 + 0.75 * rnd(j + 100)) * 0.42 * G.u * f + 0.09 * G.u * q * q;
    if (Y > G.pass - 2) continue;
    f = Math.sin(q * 8 + j) > 0;
    block(
      c,
      'rgba(' + (j % 7 ? finCol(rnd(j + 200)) : '255,246,220') + ',' + (1 - ramp(a, 3.4, 4.4)) + ')',
      X,
      Y,
      f ? 3 : 2,
      f ? 2 : 3,
    );
  }
}
// ---------- all of it ----------
function chfMain(o, tt, dt) {
  var G = CHF,
    w = o.w,
    mn = o.mn,
    z = Math.max(1, Math.round((mn / 215) * res()) / res()),
    key = o.W + 'x' + o.H + ':' + mn + '@' + z,
    cw = Math.ceil(o.W / z),
    ch = Math.ceil(o.H / z),
    ac = ints(o.col),
    m = 0,
    c,
    j,
    go,
    up,
    fin,
    T,
    top,
    fly,
    b,
    a;
  if (G.key !== key) {
    G.key = key;
    G.z = z;
    G.v = layer(cw, ch);
    chfBuild(cw, ch, Math.round(o.cx / z), Math.round(o.cy / z), mn / z);
  }
  for (j = 1; j < 6; j++) if (w[j] > w[m]) m = j;
  if (G.m !== m) {
    G.m = m;
    G.mt = tt;
    G.y0 = G.y;
  }
  if (st === 4) G.ask = (live && lastD && lastD.alert && lastD.alert.kind) || 'permission';
  go = ramp(tt - G.mt, 0, 0.38);
  // a toss every second and a bit; the pan rests between one and the next
  up = run('chfUp', 0.85 * w[2] * sc) % 1;
  up = rm || m !== 2 ? 0 : Math.min(1, up / 0.62);
  fin = finOn(tt) && m === 3 ? tt - finT : -1;
  T = fin - FIN;
  c = G.v.getContext('2d');
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.drawImage(G.bg, 0, 0);
  chfJars(c);
  chfDial(c);
  // the lights go down when the kitchen closes
  if (w[0] > 0.02) {
    block(c, 'rgba(5,9,26,' + 0.52 * w[0] + ')', 0, 0, cw, ch);
    c.globalCompositeOperation = 'lighter';
    if (G.half > 0.62) glowAt(c, G.cx - 0.74 * G.u, G.cy - 0.18 * G.u, 0.3 * G.u, '110,140,230', 0.24 * w[0]);
    glowAt(c, G.cx, G.desk - 14, 0.34 * G.u, '255,170,100', 0.3 * w[0]);
  }
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = Math.max(0, (1 - 0.86 * w[0]) * (1 - 0.45 * w[4]) * (0.88 + 0.12 * w[2]));
  c.drawImage(G.lamp, 0, 0);
  c.globalAlpha = 1;
  glowAt(c, G.cx, G.desk - 10, 0.5 * G.u, ac, 0.1 * w[1] + 0.2 * w[2] + 0.2 * w[3] + 0.12 * w[5]);
  if (w[2] > 0.05)
    glowAt(c, G.pan, G.desk - 6, (0.2 + 0.03 * Math.sin(tt * 9 * sc) + 0.1 * UL) * G.u, '255,140,50', 0.42 * w[2]);
  c.globalCompositeOperation = 'source-over';
  // Clawd behind the stove, unless it is up there
  a =
    T > 0 ? Math.min(ramp(T, 0.95, 1.4), 1 - ramp(T, 4.75, 5.2)) : m === 5 ? (rm ? 1 : ramp(tt - G.mt, 0.05, 0.5)) : 0;
  if (a <= 0) b = chfClawd(c, w, tt, go, up);
  chfStoveTop(c, w, tt, ac, up, m);
  if (m === 1 && b) chfIdea(c, b, w, tt);
  c.drawImage(G.front, 0, G.pass - 9);
  fly = chfPass(c, w, tt, dt, m, T > 0 && T < 6.2 && stars.length > 0) || [];
  top = chfPress(c, w, tt);
  if (m === 5 && a > 0 && top) {
    j = chfArc([G.cx, G.y0], [G.cx, top + 1], a, 0.16 * G.u);
    chfClawd(c, w, tt, 1, 0, [j[0], j[1], 0]);
  }
  if (T > 0 && T < 6.2 && stars.length) {
    top = chfTower(c, fly, T, tt);
    if (a > 0) {
      j = chfArc([G.cx, G.desk + CHF_IN * G.S], [top[0], top[1] + 1], a, 0.2 * G.u * (1 - a));
      chfClawd(c, w, tt, 1, 0, [j[0], j[1], Math.sin(tt * 2.1) * 0.5]);
    }
    chfShower(c, top[0], top[1] - 10, T - 1.35);
  }
  // red light, for what can't go on without you
  if (w[4] > 0.02) {
    c.globalCompositeOperation = 'multiply';
    block(c, 'rgb(255,' + Math.round(255 - 105 * w[4]) + ',' + Math.round(255 - 110 * w[4]) + ')', 0, 0, cw, ch);
    c.globalCompositeOperation = 'source-over';
  }
  j = w[4] > 0.02 ? chfTicket(c, tt, rm ? 1 : Math.min(1, w[4] * 1.02), ac) : null;
  o.sign = j && w[4] > 0.3 ? [j[0] * z, j[1] * z, j[2] * z, j[3] * z, 2 * z] : null;
  var g = o.ctx;
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = false;
  g.drawImage(G.v, 0, 0, cw * z, ch * z);
  g.imageSmoothingEnabled = true;
  if (UL > 0.01) {
    g.globalCompositeOperation = 'lighter';
    fire(o, tt, dt, sc, 0.7);
    g.globalCompositeOperation = 'source-over';
  }
}
function chfStoveTop(c, w, tt, ac, up, m) {
  var G = CHF;
  // it covers what is behind it
  c.drawImage(G.bg, 0, G.desk - 1, G.cw, G.ch - G.desk + 1, 0, G.desk - 1, G.cw, G.ch - G.desk + 1);
  if (w[0] > 0.02) block(c, 'rgba(5,9,26,' + 0.42 * w[0] + ')', 0, G.desk - 1, G.cw, G.ch);
  chfStove(c, w, tt, ac);
  chfPot(c, w, tt);
  chfPan(c, w, tt, up);
  chfBell(c, w, tt, m === 4 || (m === 3 && tt - G.mt < 1.2), ac);
}
// ---------- the calls and the subagents ----------
function chfSpot(s, cx, cy) {
  var p = CHF.at[s.n];
  return p ? [p[0] * CHF.z, p[1] * CHF.z, 4 * CHF.z] : [cx, cy, 0];
}
function chfChip() {}
function chfSeat(j, n, cx, cy, mn) {
  var P = bySides(j, n, cy, mn);
  return [cx + P[0] * mn, cy + P[1] * mn, P[2] * mn, 1.45];
}
// Each one has its own small stove, on a shelf
function chfBody(c, x, y, R, k, col, d, tt, ph) {
  var G = CHF,
    s = G.s,
    f = R / (0.05 * G.u * G.z), // its size while it comes and goes
    n = Math.round(ph * 10) + 500,
    L = (d.calls || []).slice(-8),
    foot = 6 * s,
    w = 10 * s,
    q = { eye: (tt * 0.31 + rnd(n)) % 1 < 0.03 ? '-' : 'o', al: 0, ar: 0 },
    hat = 1,
    a = tt * (3.6 + rnd(n)) * sc + n,
    hop = rm ? 0.5 : Math.abs(Math.sin(a)),
    b,
    j;
  c.save();
  c.translate(Math.round(x / G.z) * G.z, Math.round(y / G.z) * G.z);
  c.scale(G.z * f, G.z * f);
  c.globalCompositeOperation = 'lighter';
  glowAt(c, 0, 0, 15 * s, col, d.st === 0 ? 0.12 : 0.34);
  c.globalCompositeOperation = 'source-over';
  if (d.st === 0) {
    q.eye = '-';
    q.sq = 0.9 + 0.05 * Math.sin(tt * 1.5 * sc + n);
    q.leg = 0;
    hat = 0.6;
  } else if (d.st === 1) {
    q.al = 2 + 0.5 * Math.sin(a);
    q.ex = -0.6;
    q.ey = -0.5;
  } else if (d.st === 2) {
    q.ar = 0.5 + 2 * hop;
    q.y = hop * 0.8;
    q.ex = 0.6;
    q.ey = 0.5 - hop;
  } else if (d.st === 3) {
    q.eye = '^';
    q.al = q.ar = 3 + 1.4 * hop;
    q.y = hop * 1.6;
  } else if (d.st === 4) {
    q.eye = '!';
    q.al = q.ar = 4;
    q.y = hop * 1.6;
  } else {
    q.sq = 0.68 + 0.04 * Math.sin(tt * 6 * sc + n);
    q.al = q.ar = -1;
  }
  if (d.ses) {
    // another session: it has a ring of light around it
    c.beginPath();
    c.ellipse(0, foot - 4 * s, 13 * s, 3.4 * s, -0.2, 0, 6.283);
    strokes(c, col, 0.85, s * 0.5);
  }
  b = kid(c, 0, foot, s, q, col);
  chfToque(c, b, s, hat, d.st === 0 ? 1 : 0, [240, 238, 230]);
  if (d.st === 4) {
    block(c, 'rgb(' + col + ')', -s, b.t - 13 * s, 2 * s, 4 * s);
    block(c, 'rgb(' + col + ')', -s, b.t - 8 * s, 2 * s, 2 * s);
  }
  // the stove in front, with its calls as the lights on it
  block(c, '#1a1f26', -w, foot - 1.5 * s, 2 * w, 5.5 * s);
  block(c, '#59656f', -w, foot - 1.5 * s, 2 * w, 1);
  block(c, 'rgb(' + col + ')', -w, foot + 4 * s, 2 * w, 1);
  if (d.st === 2) chfFlame(c, 5.6 * s, foot - 1.5 * s, 7 * s, 3.5 * s, tt, n);
  j = d.st === 2 ? Math.round(hop * 1.4 * s) : 0;
  block(c, '#0d1013', 2.4 * s, foot - 3.4 * s - j, 6.4 * s, 1.4 * s);
  if (d.st === 2) block(c, 'rgb(' + col + ')', 3.4 * s, foot - 4.4 * s - j * 3.4, 4.4 * s, s);
  for (j = 0; j < L.length; j++)
    block(
      c,
      L[j].charAt(1) === '!'
        ? 'rgb(255,80,62)'
        : 'rgba(' +
            (KC[L[j].charAt(0)] || KC.o) +
            ',' +
            (L[j].charAt(1) === '~' ? 0.65 + 0.35 * Math.sin(tt * 7 * sc) : 0.9) +
            ')',
      (j - L.length / 2) * 2.4 * s + 0.4 * s,
      foot + 1.2 * s,
      1.6 * s,
      1.6 * s,
    );
  c.restore();
}
// The context: the dial on the hood. The scene draws it itself, for Clawd to pass in front
function chfRing() {}
function chfDial(c) {
  var G = CHF,
    x = G.dial[0],
    y = G.dial[1],
    R = G.dial[2],
    hot = hotCol(),
    n = 28,
    q,
    j,
    a;
  c.beginPath();
  c.arc(x, y, R + 2, 0, 6.283);
  c.fillStyle = '#b5713f';
  c.fill();
  c.beginPath();
  c.arc(x, y, R, 0, 6.283);
  c.fillStyle = '#f5ecd8';
  c.fill();
  // from the bottom left to the bottom right, like any oven
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if (j < CUd * n !== (q === 1)) continue;
      a = 2.2 + ((j + 0.5) / n) * 5.02;
      c.rect(Math.round(x + Math.cos(a) * (R - 2.5) - 1), Math.round(y + Math.sin(a) * (R - 2.5) - 1), 2, 2);
    }
    c.fillStyle = q ? 'rgb(' + mixTo(hot, [120, 20, 0], 0.2) + ')' : '#cbbfa8';
    c.fill();
  }
  a = 2.2 + CUd * 5.02;
  c.beginPath();
  c.moveTo(x - Math.cos(a) * 2, y - Math.sin(a) * 2);
  c.lineTo(x + Math.cos(a) * (R - 4.5), y + Math.sin(a) * (R - 4.5));
  strokes(c, '60,26,16', 1, 1.6);
  block(c, '#3c1a10', x - 1, y - 1, 3, 3);
}
theme('chef', {
  es: 'Chef',
  en: 'Chef',
  pic: 24,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [116, 146, 206],
    [255, 200, 104],
    [255, 134, 58],
    [142, 226, 112],
    [255, 66, 52],
    [120, 208, 232],
  ],
  // read, edit, shell, web, agent, other: lettuce, cheese, the patty, onion, bacon and an egg
  calls: { r: '122,208,84', e: '255,196,52', b: '190,104,62', w: '190,130,232', a: '255,122,134', o: '250,244,226' },
  main: chfMain,
  fin: true,
  ring: chfRing,
  chip: chfChip,
  body: chfBody,
  spot: chfSpot,
  seat: chfSeat,
  core: [0, 0.05, 0.13],
  side: 0.62,
  pixels: true,
  halo: 0,
  hot: 0.45,
});
