// Clawd: the little one from Claude Code, in its room at night. It wears a hat for each kind of tool
var CW = { key: '', t0: 0, f: [], p: [], k: 'o', x: 0, m: 0, m0: 0, mt: -9, y: 0, y0: 0 };
// one Clawd: x is its middle, y the floor, s the size of a block
// q.sq squash, leg length, step walking phase, al/ar arms (blocks up), eye: o - ^ ! , ex/ey where it looks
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
    } else if (q.eye === '!') R(X - s * 0.25, ey - s * 0.4, s * 1.5, s * 2.6);
    else R(X, ey, s, 2 * s * v);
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
function cwHat(c, k, b, s, ac) {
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
function cwBuild(cw, ch, cx, cy, u) {
  var c,
    j,
    q,
    x,
    y,
    fl = Math.round(cy + u * 0.2),
    r = Math.round(u * 0.36);
  CW.bg = layer(cw, ch);
  c = CW.bg.getContext('2d');
  CW.fl = fl;
  CW.r = r;
  function F(col, a, b, m, n) {
    c.fillStyle = col;
    c.fillRect(Math.round(a), Math.round(b), Math.round(m), Math.round(n));
  }
  F('#17100f', 0, 0, cw, ch);
  for (x = 0; x < cw; x += 12) F('#1c1412', x, 0, 6, fl);
  F('#0e0908', 0, fl, cw, ch - fl);
  for (y = fl + 3, j = 0; y < ch; y += 6 + j, j++) {
    F('#1a110d', 0, y, cw, 1);
    for (x = (j % 2) * 20 + (cx % 40) - 40; x < cw; x += 40) F('#1a110d', x, y, 1, 6 + j);
  }
  F('#2a1c17', 0, fl - 3, cw, 2);
  F('#0a0605', 0, fl - 1, cw, 1);
  // the round window
  for (y = -r - 3; y <= r + 3; y++) {
    x = Math.sqrt(Math.max(0, (r + 3) * (r + 3) - y * y));
    if (cy + y < fl - 3) F('#3a2820', cx - x, cy + y, 2 * x, 1);
  }
  for (y = -r; y <= r; y++) {
    x = Math.sqrt(r * r - y * y);
    if (cy + y < fl - 5)
      F(
        ['#0b1026', '#0e1430', '#141a3a', '#1c2146', '#272850'][
          Math.max(0, Math.min(4, Math.floor(((y + r) / (2 * r)) * 6)))
        ],
        cx - x,
        cy + y,
        2 * x,
        1,
      );
  }
  x = cx - r * 0.52;
  y = cy - r * 0.5;
  for (j = -8; j <= 8; j++)
    for (q = -8; q <= 8; q++)
      if (q * q + j * j <= 66 && (q - 5) * (q - 5) + (j + 2) * (j + 2) > 66) F('#f3ecd0', x + q, y + j, 1, 1);
  for (x = -r; x < r; x += 1) {
    y = Math.sqrt(r * r - x * x);
    q = Math.min(y, u * 0.13) - u * 0.05 * (0.5 + 0.5 * Math.sin(x * 0.09 + 1)) - u * 0.02 * Math.sin(x * 0.23);
    if (cy + q < fl - 5 && q < y) F('#0c0d20', cx + x, cy + q, 1, Math.min(fl - 5 - cy - q, y - q));
  }
  CW.st = [];
  for (j = 0; j < 34; j++) {
    var a = rnd(j + 4) * 6.283,
      R = Math.sqrt(rnd(j + 60)) * r * 0.95;
    y = Math.sin(a) * R;
    if (y > u * 0.03) y = -y;
    CW.st.push([Math.round(cx + Math.cos(a) * R), Math.round(cy + y), rnd(j) * 6]);
  }
  // shelves of books, a plant, a cat-sized monitor
  function shelf(X, Y, n, seed) {
    F('#3b271c', X, Y, n, 2);
    F('#1d130e', X, Y + 2, n, 1);
    var p = X + 2,
      i = 0;
    while (p < X + n - 7) {
      var bw = 2 + Math.floor(rnd(seed + i) * 3),
        bh = 8 + Math.floor(rnd(seed + i + 9) * 7);
      if (rnd(seed + i + 30) > 0.18) {
        F(
          ['#5b3440', '#31506a', '#6a4a2a', '#35563f', '#53407a', '#7a4a33'][Math.floor(rnd(seed + i + 70) * 6)],
          p,
          Y - bh,
          bw,
          bh,
        );
        F('rgba(255,235,200,.22)', p, Y - bh + 2, bw, 1);
      }
      p += bw + (rnd(seed + i + 5) > 0.8 ? 3 : 0);
      i++;
    }
  }
  var sl = cx - u * 0.98,
    sr = cx + u * 0.52,
    sw = u * 0.46;
  shelf(sl, cy - u * 0.18, sw, 3);
  shelf(sl, cy + u * 0.02, sw, 40);
  shelf(sr, cy - u * 0.18, sw, 90);
  F('#6b3d28', cx - u * 0.62, fl - 9, 11, 9);
  F('#8a5236', cx - u * 0.62 - 1, fl - 10, 13, 2);
  for (j = 0; j < 9; j++) {
    q = j - 4;
    for (y = 0; y < 9 + 3 * (4 - Math.abs(q)); y++)
      F(j % 2 ? '#2f6b48' : '#25573a', cx - u * 0.62 + 5 + q * (0.35 + y * 0.07), fl - 11 - y, 2, 1);
  }
  CW.lx = Math.round(cx + u * 0.74);
  F('#2c1d16', CW.lx - u * 0.2, fl - u * 0.13, u * 0.4, 3);
  F('#22160f', CW.lx - u * 0.18, fl - u * 0.13 + 3, 3, u * 0.13 - 3);
  F('#22160f', CW.lx + u * 0.18 - 3, fl - u * 0.13 + 3, 3, u * 0.13 - 3);
  CW.my = Math.round(fl - u * 0.13 - 20);
  F('#2d2a33', CW.lx - 15, CW.my, 30, 18);
  F('#0a0c14', CW.lx - 13, CW.my + 2, 26, 13);
  F('#2d2a33', CW.lx - 3, CW.my + 18, 6, 2);
}
function clawd(o, tt, dt) {
  var w = o.w,
    W = o.W,
    H = o.H,
    mn = o.mn,
    z = Math.max(1, Math.round((mn / 215) * res()) / res()),
    k = W + 'x' + H + ':' + mn + '@' + z,
    mv = sc,
    j,
    q,
    a,
    r,
    x,
    y,
    f,
    c,
    age = tt - o.pulse,
    ac = ints(o.col);
  var cw = Math.ceil(W / z),
    ch = Math.ceil(H / z),
    cx = Math.round(o.cx / z),
    cy = Math.round(o.cy / z),
    u = mn / z;
  if (CW.key !== k) {
    CW.key = k;
    CW.v = layer(cw, ch);
    cwBuild(cw, ch, cx, cy, u);
    CW.f = [];
    CW.p = [];
  }
  c = CW.v.getContext('2d');
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.drawImage(CW.bg, 0, 0);
  var fl = CW.fl,
    s = Math.max(2, Math.round(u * 0.021)),
    still = 1 - w[4];
  function F(col, a, b, m, n) {
    c.fillStyle = col;
    c.fillRect(Math.round(a), Math.round(b), Math.round(m), Math.round(n));
  }
  CW.st.forEach(function (p) {
    f = 0.35 + 0.65 * Math.abs(Math.sin(tt * 0.8 * sc + p[2]));
    F('rgba(255,250,230,' + f + ')', p[0], p[1], 1, 1);
  });
  // fairy lights carry the state, and so does the glow from the window
  for (j = 0; j < 27; j++) {
    x = cx + (j - 13) * u * 0.085;
    y = cy - u * 0.34 + Math.abs(((j + 400) % 9) - 4) * -1.6 + 7;
    F('#2a1c17', x - 3, y - 1, u * 0.085 + 1, 1);
    f = 0.35 + 0.65 * (Math.floor(run('lights', (1 + 3 * w[2] + 5 * w[4]) * mv) + j) % 3 === 0 ? 1 : 0.15);
    F('rgba(' + ac + ',' + f + ')', x, y, 2, 3);
  }
  if (finOn(tt)) clawdFin(c, cx, cy, u, tt - finT);
  c.globalCompositeOperation = 'lighter';
  glowAt(c, cx, cy - u * 0.02, u * 0.42, ac, 0.16 + 0.12 * w[3] + 0.12 * w[4] + 0.05 * w[1]);
  for (j = 0; j < 5; j++) {
    r = u * (0.36 - j * 0.055);
    F('rgba(' + ac + ',.05)', cx - r, fl + 4 + j * 2, 2 * r, u * 0.11 - j * 4);
  }
  c.globalCompositeOperation = 'source-over';
  // the monitor on the side table goes on with the work
  for (j = 0; j < 5; j++) {
    q = 4 + Math.floor(rnd(j + Math.floor(run('screen', 2.2 * mv * w[2]) + j * 0.3)) * 16);
    F('rgba(' + (j % 2 ? ac : '150,160,190') + ',' + (0.25 + 0.6 * w[2]) + ')', CW.lx - 11, CW.my + 4 + j * 2, q, 1);
  }
  // who wears what
  if (stars.length) CW.k = stars[stars.length - 1].k;
  news(CW, function (an, cl, p) {
    CW.f.push([an, cl, tt, p.k, p.f]);
    if (CW.f.length > 8) CW.f.shift();
    CW.pop = tt;
  });
  var m = 0;
  for (j = 1; j < 6; j++) if (w[j] > w[m]) m = j;
  // from one pose to the next it hops, and what it holds comes in with it
  if (CW.m !== m) {
    CW.m0 = CW.m;
    CW.m = m;
    CW.mt = tt;
    CW.y0 = CW.y;
  }
  var go = ramp(tt - CW.mt, 0, 0.38);
  // thinking: it paces. x eases so it never jumps between scenes
  var walk = Math.sin(tt * 0.75 * mv),
    wx = m === 1 ? walk * u * 0.15 : 0,
    old = CW.x;
  CW.x += (wx - CW.x) * Math.min(1, dt * 4);
  var X = cx + CW.x,
    vx = (CW.x - old) / Math.max(dt, 0.001),
    Y = fl + Math.round(u * 0.045),
    P = { eye: 'o', al: 0, ar: 0 },
    bl = (tt * 0.37) % 1 < 0.035;
  if (m === 0) {
    P.sq = 0.94 + 0.05 * Math.sin(tt * 1.7 * sc);
    P.leg = 0;
    P.eye = '-';
  } else if (m === 1) {
    P.step = Math.abs(vx) > 2 ? tt * 11 * mv : undefined;
    P.ex = Math.max(-1, Math.min(1, vx * 0.06));
    P.ey = -0.6;
    P.ar = 2.5 + 0.4 * Math.sin(tt * 3);
  } else if (m === 2) {
    f = tt * 15 * mv;
    P.al = -1 + (Math.sin(f) > 0 ? 1 : 0);
    P.ar = -1 + (Math.sin(f + 2) > 0 ? 1 : 0);
    P.ey = 0.7;
    P.ex = Math.sin(tt * 2.2 * mv) * 0.5;
    P.sq = 1 + 0.025 * Math.sin(f * 0.5);
  } else if (m === 3) {
    f = Math.abs(Math.sin(tt * 4.2 * mv));
    Y -= f * u * 0.075;
    P.sq = f < 0.2 ? 0.86 : 1.03;
    P.al = P.ar = 4 + Math.round(f * 2);
    P.eye = '^';
    if (finOn(tt)) {
      // the dance: side to side, one arm up and then the other
      q = finO * ramp(tt - finT, 0.3, 0.9) * (1 - ramp(tt - finT, 5, 6.2));
      X += Math.sin(tt * 4.2 * mv) * u * 0.075 * q;
      if (q > 0.5) {
        P.al = Math.sin(tt * 4.2 * mv) > 0 ? 6 : 1;
        P.ar = 7 - P.al;
      }
    }
  } else if (m === 4) {
    f = Math.max(0, Math.sin(tt * 6.3 * sc)) * (Math.floor(tt * sc) % 2 ? 1 : 0);
    Y -= f * u * 0.05;
    P.eye = '!';
    P.ar = 5;
    P.al = Math.sin(tt * 12) > 0 ? 3 : 1;
  } else {
    f = Math.abs(Math.sin(tt * 4.4 * mv));
    q = (tt * 0.36 * mv) % 1;
    var ph = Math.round(u * (q < 0.12 ? 0.04 + 0.11 * ramp(q, 0, 0.12) : 0.15 - 0.11 * ramp(q, 0.12, 1)) * go);
    CW.pile = ph;
    Y -= ph + f * u * 0.085;
    P.sq = f < 0.25 ? 0.72 : 1.04;
    P.al = P.ar = f * 4;
    P.eye = f < 0.25 ? '-' : 'o';
  }
  if (bl && P.eye === 'o') P.eye = '-';
  if (go < 1) Y += (CW.y0 - Y) * (1 - go) - Math.sin(go * 3.14159) * u * 0.06;
  CW.y = Y;
  // compacting: it jumps on the turn until it is small
  if (m === 5 || (CW.m0 === 5 && go < 1)) {
    c.globalAlpha = m === 5 ? go : 1 - go;
    for (j = 0; j < 7; j++) {
      r = Math.max(1, CW.pile / 7);
      f = u * (0.13 - 0.004 * ((j * 5) % 4));
      F(
        'rgb(' + mixTo(stars.length ? KC[stars[j % stars.length].k] : ac, [240, 232, 215], 0.72) + ')',
        cx - f + ((j * 7) % 5) - 2,
        fl + u * 0.045 - (j + 1) * r,
        2 * f,
        Math.max(1, r - 1),
      );
    }
    for (j = 0; j < 14; j++) {
      f = (tt * 0.5 * mv + j / 14) % 1;
      a = j * 2.4;
      r = u * 0.42 * (1 - f);
      F('rgba(240,232,215,' + f * w[5] + ')', cx + Math.cos(a) * r * 1.3, fl - u * 0.04 + Math.sin(a) * r * 0.8, 3, 4);
    }
    c.globalAlpha = 1;
  }
  F(
    'rgba(0,0,0,.35)',
    X - 7 * s * (1 - (fl + u * 0.045 - Y) / u),
    fl + u * 0.045,
    14 * s * (1 - (fl + u * 0.045 - Y) / u),
    2,
  );
  if (m === 3 || w[3] > 0.3)
    rays(c, cx, cy - u * 0.12, u * 0.24 * w[3], Math.floor(tt * 3) * 0.1, 'rgba(' + ac + ',' + 0.35 * w[3] + ')', 3);
  var b = critter(c, X, Y, s, P, UL > 0.5 && st !== 4 ? '#ef6f3a' : '#d97757', '#a9553a', '#ec9a7c');
  // what it wears and holds
  // the old things fade as the new ones arrive
  function wear(m, go) {
    var held = { l: b.l, w: b.w, h: b.h, t: b.t - (1 - go) * u * 0.05 };
    c.globalAlpha = go;
    if (m === 0) {
      var b0 = b;
      b = held;
      a = mixTo(ac, [20, 20, 40], 0.3);
      for (j = 0; j < 5; j++)
        F(
          'rgb(' + (j % 2 ? a : ac) + ')',
          b.l + (1.4 + j * 1.5) * s,
          b.t - (j + 1) * 1.1 * s,
          (9.6 - j * 1.7) * s,
          1.15 * s,
        );
      F('rgb(' + ac + ')', b.l + b.w - 2.6 * s, b.t - 5.4 * s, 3.4 * s, 1.2 * s);
      F('rgb(' + a + ')', b.l + b.w, b.t - 4.6 * s, 1.4 * s, 2.2 * s);
      F('#f5f0e6', b.l + b.w - 0.3 * s, b.t - 2.6 * s, 2 * s, 2 * s);
      F('#f5f0e6', b.l + 0.8 * s, b.t - 0.5 * s, b.w - 1.6 * s, s);
      for (j = 0; j < 3; j++) {
        f = (tt * 0.28 * sc + j / 3) % 1;
        c.beginPath();
        pixText(
          c,
          'Z',
          Math.round(b.l + b.w + 4 + f * u * 0.09 + 2 * Math.sin(f * 7)),
          Math.round(b.t - 6 - f * u * 0.17),
          f > 0.5 ? 2 : 1,
        );
        c.fillStyle = 'rgba(235,232,255,' + Math.sin(f * 3.14) * w[0] + ')';
        c.fill();
      }
      b = b0;
    }
    if (m === 2) cwHat(c, CW.k, held, s, ac);
    if (m === 1) {
      for (j = 0; j < 3; j++)
        F(
          'rgba(240,236,255,' + w[1] * 0.85 + ')',
          X + (3 + j * 2.6) * s,
          b.t - (1.6 + j * 2.1) * s,
          (0.8 + j * 0.45) * s,
          (0.8 + j * 0.45) * s,
        );
      x = X + 13 * s;
      y = b.t - 8.5 * s;
      rays(
        c,
        x,
        y,
        u * (0.05 + 0.008 * Math.sin(tt * 5)),
        Math.floor(tt * 7 * mv) * 0.13,
        'rgba(' + mixTo(ac, [255, 255, 255], 0.25) + ',' + w[1] + ')',
        2,
      );
      for (j = 0; j < 6; j++) {
        a = tt * 1.6 * mv + j * 1.047;
        F(
          'rgba(' + KC['rebwao'.charAt(j)] + ',' + w[1] + ')',
          x + Math.cos(a) * u * 0.085,
          y + Math.sin(a) * u * 0.062,
          2,
          2,
        );
      }
    }
    if (m === 2) {
      x = X - 6 * s;
      y = Y - 4.6 * s + (1 - go) * 1.5 * s;
      F('#4a4752', x, y, 12 * s, 5 * s);
      F('#5d5a67', x, y, 12 * s, 1);
      F('#34313b', x - s, Y + 0.4 * s, 14 * s, s);
      rays(c, X, y + 2.5 * s, 1.5 * s, 0, 'rgb(' + ac + ')', 1);
      c.globalCompositeOperation = 'lighter';
      glowAt(c, X, y - s, 9 * s, ac, 0.22 + 0.05 * Math.sin(tt * 9));
      c.globalCompositeOperation = 'source-over';
      for (j = 0; j < 6; j++) {
        f = (tt * 1.3 * mv + j / 6) % 1;
        F(
          'rgba(' + ac + ',' + (1 - f) * w[2] + ')',
          X + (rnd(j + Math.floor(tt * 1.3 * mv + j / 6)) - 0.5) * 11 * s,
          y - f * 5 * s,
          2,
          1,
        );
      }
    }
    if (m === 4) {
      x = b.l + b.w + 1.2 * s;
      y = b.t - 7 * s + (1 - go) * 4 * s;
      F('#6b4a30', x - 0.4 * s, y + 6 * s, s, 8 * s);
      f = Math.floor(tt * 3 * sc) % 2;
      F('#2a120d', x - 4.4 * s, y - 2.4 * s, 9 * s, 8.8 * s);
      F(f ? 'rgb(' + ac + ')' : '#fff1dc', x - 4 * s, y - 2 * s, 8 * s, 8 * s);
      F(f ? '#fff1dc' : 'rgb(' + ac + ')', x - 0.7 * s, y - 1 * s, 1.4 * s, 3.8 * s);
      F(f ? '#fff1dc' : 'rgb(' + ac + ')', x - 0.7 * s, y + 3.6 * s, 1.4 * s, 1.4 * s);
    }
    c.globalAlpha = 1;
  }
  if (go < 1) wear(CW.m0, 1 - go);
  wear(m, go);
  // every call leaves its hands and becomes one more face on the ring
  CW.f = CW.f.filter(function (p) {
    f = (tt - p[2]) / 0.75;
    if (f >= 1) return false;
    q = 1 - Math.pow(1 - f, 2);
    x = X + Math.cos(p[0]) * u * 0.385 * q;
    y = b.t + (cy + Math.sin(p[0]) * u * 0.385 - b.t) * q - Math.sin(f * 3.14) * u * 0.06;
    c.beginPath();
    bits(c, BITS[p[3]] || BITS.o, Math.round(x) - 5, Math.round(y) - 5, 2, '#');
    c.fillStyle = 'rgb(' + p[1] + ')';
    c.fill();
    return true;
  });
  // confetti
  if (w[3] > 0.35 && CW.p.length < 150 && Math.random() < dt * 46)
    CW.p.push([
      cx + (Math.random() - 0.5) * u * 1.5,
      cy - u * 0.45,
      (Math.random() - 0.5) * 16,
      18 + Math.random() * 26,
      ['255,120,120', '255,210,90', '120,225,150', '120,180,255', '215,140,255'][(Math.random() * 5) | 0],
      Math.random() * 6,
    ]);
  CW.p = CW.p.filter(function (p) {
    p[0] += (p[2] + 10 * Math.sin(tt * 3 + p[5])) * dt;
    p[1] += p[3] * dt;
    if (p[1] > fl + u * 0.12) return false;
    q = Math.sin(tt * 7 + p[5]);
    F('rgba(' + p[4] + ',' + (0.35 + 0.65 * w[3]) + ')', p[0], p[1], q > 0 ? 2 : 1, q > 0 ? 1 : 2);
    return true;
  });
  if (age < 1.1) {
    r = Math.round(age * u * 0.42);
    for (j = 0; j < 32; j++)
      F(
        'rgba(' + ac + ',' + (1.1 - age) * o.pa + ')',
        cx + Math.cos(j * 0.19635) * r,
        cy + Math.sin(j * 0.19635) * r,
        2,
        2,
      );
  }
  var g = o.ctx;
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = false;
  g.drawImage(CW.v, 0, 0, cw * z, ch * z);
  g.imageSmoothingEnabled = true;
  if (UL > 0.01) {
    g.globalCompositeOperation = 'lighter';
    fire(o, tt, dt, mv, 0.7);
    g.globalCompositeOperation = 'source-over';
  }
}
// the context as blocks, with a small Clawd walking at the tip
function walkRing(c, cx, cy, R) {
  var n = 60,
    q,
    j,
    a,
    hot = hotCol(),
    z = Math.max(3, Math.round(R / 58)),
    e = CUd * n;
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if (j < e !== (q === 1)) continue;
      a = -1.5708 + ((j + 0.5) / n) * 6.28318;
      c.rect(
        Math.round(cx + Math.cos(a) * R - z * (q ? 1 : 0.5)),
        Math.round(cy + Math.sin(a) * R - z * (q ? 1 : 0.5)),
        q ? 2 * z : z,
        q ? 2 * z : z,
      );
    }
    c.fillStyle = q ? 'rgba(' + hot + ',.92)' : 'rgba(235,190,165,.28)';
    c.fill();
  }
  a = -1.5708 + CUd * 6.28318;
  c.save();
  c.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
  c.rotate(a + 1.5708);
  critter(
    c,
    0,
    -z,
    Math.max(1.4, R / 130),
    { step: st === 0 || rm ? undefined : performance.now() / 110, eye: st === 0 ? '-' : 'o', ex: 0.6 },
    '#e08663',
    '#a9553a',
    '#f0a88c',
  );
  c.restore();
}
function faceChip(c, x, y, h, rgb, dim, s) {
  var z = h * 0.42,
    l = x - 3 * z,
    t = y - 2.6 * z;
  c.globalAlpha = dim;
  c.fillStyle = 'rgb(' + rgb + ')';
  c.fillRect(l, t, 6 * z, 4 * z);
  c.fillRect(l - z, t + 1.6 * z, 8 * z, z);
  c.fillRect(l + 0.4 * z, t + 4 * z, z, 1.2 * z);
  c.fillRect(l + 4.6 * z, t + 4 * z, z, 1.2 * z);
  c.fillStyle = '#140c0a';
  if (s.f === '~' && Math.floor(performance.now() / 260) % 2) {
    c.fillRect(l + 1.2 * z, t + 1.8 * z, z, 0.5 * z);
    c.fillRect(l + 3.8 * z, t + 1.8 * z, z, 0.5 * z);
  } else {
    c.fillRect(l + 1.2 * z, t + z, z, 1.5 * z);
    c.fillRect(l + 3.8 * z, t + z, z, 1.5 * z);
  }
  c.globalAlpha = 1;
}
function clawdling(c, x, y, R, k, col, d, tt, ph, an) {
  var on = d.st === 2 || d.st === 1,
    hop =
      d.st === 4
        ? Math.abs(Math.sin(tt * 7 * sc)) * R * 0.5
        : d.st === 3
          ? Math.abs(Math.sin(tt * 4 + ph)) * R * 0.25
          : 0,
    s = R * 0.185;
  critter(
    c,
    x,
    y + R * 0.85 - hop,
    s,
    {
      step: on && !rm ? tt * (d.st === 2 ? 13 : 8) * sc + ph : undefined,
      eye: d.st === 3 ? '^' : d.st === 4 ? '!' : d.st === 0 || (tt * 0.3 + ph) % 1 < 0.04 ? '-' : 'o',
      ex: -Math.sin(an) * 0.7,
      al: d.st === 3 || d.st === 4 ? 3 : 0,
      ar: d.st === 3 || d.st === 4 ? 3 : 0,
    },
    'rgb(' + mixTo(col, [225, 130, 95], 0.3) + ')',
    'rgb(' + mixTo(col, [30, 14, 10], 0.45) + ')',
    'rgb(' + mixTo(col, [255, 255, 255], 0.35) + ')',
  );
  sesRing(c, x, y, R, k, col, d);
}
// The finale: a firework for each call, seen through the window, while it dances
function clawdFin(c, cx, cy, u, age) {
  c.save();
  c.beginPath();
  c.arc(cx, cy - u * 0.01, u * 0.375, 0, 6.283);
  c.clip();
  finList(Math.max(8, Math.min(16, finK.length))).forEach(function (col, i, L) {
    var t = age - FIN + 0.35 - (i / L.length) * 2.7,
      x = cx + (rnd(i * 3 + 1) - 0.5) * u * 0.58,
      y = cy - u * (0.1 + 0.2 * rnd(i * 5 + 2)),
      f,
      j,
      a,
      r;
    if (t < 0 || t > 1.9) return;
    c.beginPath();
    if (t < 0.45) {
      f = 1 - Math.pow(1 - t / 0.45, 2);
      for (j = 0; j < 4; j++) c.rect(Math.round(x), Math.round(cy + u * 0.36 + (y - cy - u * 0.36) * f) + j * 2, 1, 2);
      c.fillStyle = 'rgba(255,240,200,' + finO * 0.9 + ')';
      c.fill();
      return;
    }
    f = (t - 0.45) / 1.45;
    for (j = 0; j < 30; j++) {
      a = j * 0.4189 + (j > 14 ? 0.2 : 0);
      r = u * (j > 14 ? 0.075 : 0.13) * (1 - Math.pow(1 - f, 3));
      if (rnd(i + j) < f * f) continue;
      c.rect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r + f * f * u * 0.06), 2, 2);
    }
    c.fillStyle = 'rgba(' + col + ',' + finO * (1 - f * f) + ')';
    c.fill();
    if (f < 0.25) {
      c.fillStyle = 'rgba(255,255,255,' + finO * (1 - f * 4) * 0.8 + ')';
      c.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
    }
  });
  c.restore();
}
theme('clawd', {
  es: 'Clawd',
  en: 'Clawd',
  pic: 19,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [128, 142, 205],
    [178, 140, 255],
    [255, 150, 96],
    [120, 226, 160],
    [255, 74, 62],
    [242, 196, 96],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '110,180,255', e: '255,170,85', b: '120,226,150', w: '190,145,255', a: '255,130,165', o: '240,225,205' },
  main: clawd,
  fin: true,
  ring: walkRing,
  chip: faceChip,
  body: clawdling,
  halo: 0.16,
  hot: 0.75,
});
