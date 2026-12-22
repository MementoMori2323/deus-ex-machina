// Forest: a tree that grows during the turn, one leaf per tool call, around a small spirit
var FO = { key: '' };
function foBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    j,
    q,
    x,
    y,
    g,
    s,
    i;
  if (FO.key === k) return;
  FO.key = k;
  FO.s = [];
  (function br(p, d, da, len, id) {
    var i = FO.s.length;
    FO.s.push({ p: p, d: d, a: da, l: len * mn, b: rnd(id) * 0.9 });
    if (d < 6) {
      var sp = 0.36 + 0.16 * rnd(id + 3) + (d === 0 ? 0.22 : 0),
        nl = [0.125, 0.105, 0.082, 0.062, 0.046, 0.034][d];
      br(i, d + 1, -sp, nl * (0.85 + 0.3 * rnd(id + 5)), id * 2 + 1);
      br(i, d + 1, sp * (0.85 + 0.3 * rnd(id + 7)), nl * (0.85 + 0.3 * rnd(id + 9)), id * 2 + 2);
      if (d === 0) br(i, 2, 0.04, 0.15, 901);
    }
  })(-1, 0, 0.02, 0.24, 1);
  FO.t = [];
  FO.s.forEach(function (s, i) {
    if (s.d >= 5) FO.t.push(i);
  });
  FO.t.sort(function (a, b) {
    return rnd(a + 11) - rnd(b + 11);
  });
  FO.bg = back(W, H);
  c = FO.bg.getContext('2d');
  g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#05080f');
  g.addColorStop(0.6, '#08121a');
  g.addColorStop(1, '#060d0e');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(220,235,255,.5)';
  for (j = 0; j < 70; j++) {
    q = 0.5 + rnd(j + 5);
    c.fillRect(rnd(j) * W, rnd(j + 99) * H * 0.5, q, q);
  }
  g = c.createRadialGradient(cx, cy, 0, cx, cy, mn * 0.62);
  g.addColorStop(0, 'rgba(120,170,180,.16)');
  g.addColorStop(1, 'rgba(120,170,180,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  for (i = 0; i < 3; i++) {
    c.fillStyle = ['#0c1a20', '#08131a', '#040a0d'][i];
    var n = [26, 17, 11][i];
    for (j = 0; j <= n; j++) {
      x = ((j + rnd(j + i * 40) * 0.7) / n) * W;
      s = Math.abs(x - cx) / mn;
      if (i && s < 0.42 + 0.12 * i) continue;
      var h = H * ([0.42, 0.62, 0.95][i] * (0.75 + 0.45 * rnd(j + i * 17))),
        b = h * 0.17,
        base = H * [0.86, 0.94, 1.04][i];
      c.beginPath();
      c.moveTo(x, base - h);
      for (q = 1; q <= 9; q++) {
        y = base - h + (h * q) / 9;
        c.lineTo(x + ((b * q) / 9) * (0.85 + 0.4 * rnd(q + j)), y);
        c.lineTo(x + ((b * q) / 9) * 0.5, y - h * 0.015);
      }
      for (q = 9; q > 0; q--) {
        y = base - h + (h * q) / 9;
        c.lineTo(x - ((b * q) / 9) * 0.5, y - h * 0.015);
        c.lineTo(x - ((b * q) / 9) * (0.85 + 0.4 * rnd(q + j + 50)), y);
      }
      c.closePath();
      c.fill();
    }
    g = c.createLinearGradient(0, H * (0.55 + i * 0.12), 0, H);
    g.addColorStop(0, 'rgba(90,130,140,0)');
    g.addColorStop(1, 'rgba(90,130,140,' + [0.1, 0.06, 0.0][i] + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  FO.mist = layer(256, 64);
  c = FO.mist.getContext('2d');
  for (j = 0; j < 26; j++) {
    x = 30 + rnd(j) * 196;
    y = 22 + rnd(j + 9) * 20;
    q = 14 + rnd(j + 19) * 22;
    g = c.createRadialGradient(x, y, 0, x, y, q);
    g.addColorStop(0, 'rgba(120,165,180,.055)');
    g.addColorStop(1, 'rgba(150,190,200,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 64);
  }
  FO.air = layer(Math.ceil(W / 4), Math.ceil(H / 4));
  FO.f = [];
  for (j = 0; j < 44; j++)
    FO.f.push({
      x: Math.random() * W,
      y: Math.random() * H,
      q: Math.random() * 6.283,
      a: Math.random() * 6.283,
      r: 0.12 + 0.28 * Math.random(),
    });
  FO.e = [];
  for (j = 0; j < 11; j++) {
    x = cx + (j % 2 ? 1 : -1) * mn * (0.46 + (j >> 1) * 0.075);
    y = cy + mn * (rnd(j + 4) * 0.6 - 0.28);
    if (y < cy - mn * 0.18) y += mn * 0.24; // the corners are for the words
    FO.e.push([x, y, mn * (0.008 + 0.008 * rnd(j + 8)), j]);
  }
  FO.b = [];
  for (j = 0; j < 70; j++) FO.b.push([rnd(j + 61) * W, H * (0.05 + 0.09 * rnd(j + 71)), rnd(j + 81) * 6.283]);
  FO.l = [];
  FO.w = 0;
}
function leaf(c, x, y, r, a) {
  var X = Math.cos(a) * r,
    Y = Math.sin(a) * r;
  c.moveTo(x - X, y - Y);
  c.quadraticCurveTo(x - Y * 0.8, y + X * 0.8, x + X, y + Y);
  c.quadraticCurveTo(x + Y * 0.8, y - X * 0.8, x - X, y - Y);
}
// At work: the sun comes in through the branches
function foRays(c, o, tt, a) {
  var H = o.H,
    mn = o.mn,
    g = c.createLinearGradient(0, 0, 0, H),
    j,
    x,
    s;
  g.addColorStop(0, o.rg(0.26 * a));
  g.addColorStop(0.6, o.rg(0.09 * a));
  g.addColorStop(1, o.rg(0));
  c.beginPath();
  for (j = 0; j < 5; j++) {
    s = mn * (0.05 + 0.05 * rnd(j + 3)) * (1 + 0.25 * Math.sin(tt * 0.6 * sc + j * 2));
    x = o.cx + mn * (-0.86 + j * 0.3 + 0.03 * Math.sin(tt * 0.3 * sc + j));
    c.moveTo(x, 0);
    c.lineTo(x + s, 0);
    c.lineTo(x + s * 2.6 + mn * 0.52, H);
    c.lineTo(x + mn * 0.4, H);
    c.closePath();
  }
  c.fillStyle = g;
  c.fill();
}
// Needs you: something big was behind the tree all along, and it is looking
function foEyes(c, o, tt, age) {
  var mn = o.mn,
    w = o.w[4],
    f = (st === 4 ? ramp(age, 0.15, 0.9) : 1) * w * (0.08 + 0.92 * blink(tt, 5.3)),
    R = mn * 0.125,
    y = o.cy - mn * 0.13,
    look = Math.sin(tt * 0.7 * sc) * R * 0.1;
  c.globalCompositeOperation = 'source-over';
  [-1, 1].forEach(function (s) {
    var x = o.cx + s * mn * 0.27,
      g = c.createRadialGradient(x, y, 0, x, y, R * 2.4);
    g.addColorStop(0, o.rg(0.4 * w));
    g.addColorStop(1, o.rg(0));
    c.fillStyle = g;
    c.fillRect(x - R * 2.4, y - R * 2.4, R * 4.8, R * 4.8);
    if (f < 0.03) return;
    // an almond, with the inner corner lower: it frowns
    c.beginPath();
    c.moveTo(x - s * R * 1.12, y + R * 0.3);
    c.bezierCurveTo(
      x - s * R * 0.5,
      y - R * 0.34 * f,
      x + s * R * 0.5,
      y - R * 0.95 * f,
      x + s * R * 1.12,
      y - R * 0.3,
    );
    c.bezierCurveTo(x + s * R * 0.8, y + R * 0.62 * f, x - s * R * 0.4, y + R * 0.9 * f, x - s * R * 1.12, y + R * 0.3);
    c.lineWidth = Math.max(1.5, mn * 0.004);
    c.strokeStyle = '#0a0503';
    c.stroke();
    c.save();
    c.clip();
    g = c.createRadialGradient(x + look, y, R * 0.1, x, y, R * 1.1);
    g.addColorStop(0, 'rgb(' + mixTo(o.col, [255, 250, 200], 0.6) + ')');
    g.addColorStop(0.45, 'rgb(' + ints(o.col) + ')');
    g.addColorStop(1, 'rgb(' + mixTo(o.col, [90, 20, 0], 0.7) + ')');
    c.fillStyle = g;
    c.fillRect(x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.6);
    c.fillStyle = '#0a0503';
    c.beginPath();
    c.ellipse(x + look, y + R * 0.03, R * 0.14, R * 0.66, 0, 0, 6.283);
    c.fill();
    c.restore();
  });
  c.globalCompositeOperation = 'lighter';
}
function forest(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    rg = o.rg,
    still = 1 - 0.97 * w[4],
    mv = sc * still,
    j,
    q,
    a,
    x,
    y,
    s,
    p,
    d,
    f,
    g,
    age = tt - o.pulse;
  foBuild(W, H, cx, cy, mn);
  FO.w += dt * mv * (1 + 0.8 * w[2]);
  var wt = FO.w,
    G = (0.72 + 0.36 * grown(dt) + 0.1 * w[3]) * (1 - 0.42 * w[5]);
  c.globalCompositeOperation = 'source-over';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.drawImage(FO.bg, 0, 0, W, H);
  // each state has its own light: night at rest, a blue glow, a morning of work, the dark
  if (w[4] > 0.02) {
    c.fillStyle = 'rgba(3,3,4,' + 0.6 * w[4] + ')';
    c.fillRect(0, 0, W, H);
  }
  // the light and the mist are soft: they are mixed in a small layer, and drawn once
  g = FO.air.getContext('2d');
  g.setTransform(FO.air.width / W, 0, 0, FO.air.height / H, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  a = 0.2 * w[1] + 0.2 * w[2] + 0.14 * w[3] + 0.16 * w[5];
  if (a > 0.01) glowAt(g, cx, cy - mn * 0.08, mn * 0.8, ints(o.col), a);
  if (w[2] > 0.02) foRays(g, o, tt, w[2]);
  for (j = 0; j < 3; j++)
    g.drawImage(FO.mist, -W * 0.3 + Math.sin(wt * 0.05 + j * 2) * W * 0.25, H * (0.5 + j * 0.12), W * 1.6, H * 0.4);
  c.globalCompositeOperation = 'lighter';
  c.drawImage(FO.air, 0, 0, W, H);
  if (w[4] > 0.05) foEyes(c, o, tt, age);
  if (w[4] > 0.05)
    FO.e.forEach(function (e) {
      f = Math.min(1, Math.max(0, age * 1.6 - e[3] * 0.13)) * w[4];
      q = (tt + e[3] * 1.7) % 4.3 < 0.14 ? 0.1 : 1;
      if (st !== 4) f = w[4];
      c.fillStyle = rg(0.95 * f);
      c.beginPath();
      c.ellipse(e[0] - e[2] * 1.5, e[1], e[2], e[2] * 0.8 * q * f, 0.25, 0, 6.283);
      c.ellipse(e[0] + e[2] * 1.5, e[1], e[2], e[2] * 0.8 * q * f, -0.25, 0, 6.283);
      c.fill();
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#050505';
      c.beginPath();
      c.ellipse(e[0] - e[2] * 1.5, e[1], e[2] * 0.2, e[2] * 0.7 * q, 0, 0, 6.283);
      c.ellipse(e[0] + e[2] * 1.5, e[1], e[2] * 0.2, e[2] * 0.7 * q, 0, 0, 6.283);
      c.fill();
      c.globalCompositeOperation = 'lighter';
    });
  c.globalCompositeOperation = 'source-over';
  // the tree, joint by joint, so that the wind bends all of it
  var L = [[], [], [], [], [], [], []],
    S = FO.s;
  for (j = 0; j < S.length; j++) {
    s = S[j];
    p = S[s.p];
    f = Math.max(0, Math.min(1, G * 8.2 - s.d - s.b * 0.8 + (s.d < 3 ? 1 : 0)));
    if (p && p.f < 1) f = 0;
    s.f = f;
    s.A =
      (p ? p.A : -1.5708) +
      s.a +
      Math.sin(wt * (0.7 + 0.12 * s.d) + s.d * 0.8 + s.b * 3) * 0.012 * (1 + s.d) * (1 + 1.6 * w[2]) +
      0.02 * w[2] * s.d * 0.5;
    s.x0 = p ? p.x : cx;
    s.y0 = p ? p.y : cy + mn * 0.49;
    s.x = s.x0 + Math.cos(s.A) * s.l * f;
    s.y = s.y0 + Math.sin(s.A) * s.l * f;
    if (f > 0) L[s.d].push(s);
  }
  for (q = 0; q < 2; q++)
    for (d = 0; d < 7; d++) {
      if (!L[d].length) continue;
      c.beginPath();
      L[d].forEach(function (s) {
        c.moveTo(s.x0, d ? s.y0 : Math.max(H + 20, s.y0));
        if (!d) c.lineTo(s.x0, s.y0);
        c.lineTo(s.x, s.y);
      });
      f = mn * 0.032 * Math.pow(0.64, d);
      if (!q) {
        c.lineWidth = f + 2;
        c.strokeStyle = rg(0.32);
      } else {
        c.lineWidth = f;
        c.strokeStyle = ['#1d1814', '#1c1815', '#1a1815', '#181815', '#161714', '#151613', '#141512'][d];
      }
      c.stroke();
    }
  // sap: light climbs while it works, and runs back down when it compacts
  c.globalCompositeOperation = 'lighter';
  f = w[2] + w[1] * 0.5 + w[5];
  if (f > 0.05)
    for (d = 0; d < 7; d++) {
      a = run('sap', ((1.1 * w[2] + 0.45 * w[1] + 0.01 - 1.2 * w[5]) * mv) / still);
      a = (((a % 1) + 1) % 1) * 9 - 1;
      g = Math.exp(-(d - a) * (d - a) * 0.9) * f;
      if (g < 0.03 || !L[d].length) continue;
      c.beginPath();
      L[d].forEach(function (s) {
        c.moveTo(s.x0, d ? s.y0 : Math.max(H + 20, s.y0));
        if (!d) c.lineTo(s.x0, s.y0);
        c.lineTo(s.x, s.y);
      });
      c.lineWidth = Math.max(1.2, mn * 0.012 * Math.pow(0.7, d));
      c.strokeStyle = rg(0.75 * g);
      c.stroke();
    }
  // foliage, then the turn's own leaves
  c.beginPath();
  for (j = 0; j < FO.t.length; j++) {
    s = S[FO.t[j]];
    if (s.f < 0.9) continue;
    leaf(c, s.x, s.y, mn * (0.0125 + 0.005 * s.b) * (1 + 0.5 * w[3] + 0.35 * w[2]), s.A + 0.5 * Math.sin(wt * 1.3 + j));
  }
  c.fillStyle = rg(0.4 + 0.25 * w[3] + 0.2 * w[2]);
  c.fill();
  c.globalCompositeOperation = 'source-over';
  if (w[3] > 0.05) {
    c.beginPath();
    for (j = 0; j < FO.t.length; j += 2) {
      s = S[FO.t[j]];
      if (s.f < 0.9) continue;
      for (q = 0; q < 5; q++) {
        a = q * 1.2566 + j;
        x = s.x + Math.cos(a) * mn * 0.008 * w[3];
        y = s.y + Math.sin(a) * mn * 0.008 * w[3];
        c.moveTo(x + mn * 0.0062 * w[3], y);
        c.arc(x, y, mn * 0.0062 * w[3], 0, 6.283);
      }
    }
    c.fillStyle = 'rgba(255,196,214,' + 0.85 * w[3] + ')';
    c.fill();
  }
  calls(tt, function (k, gone) {
    if (tt - k.t0 < 0.2) return;
    s = S[FO.t[(k.n * 7) % FO.t.length]];
    var top = s;
    while (top && top.f < 0.5) top = S[top.p];
    if (!top) return;
    f = Math.min(1, (tt - k.t0 - 0.2) * 2.5) * gone;
    x = top.x;
    y = top.y;
    a = top.A + 0.7 * Math.sin(wt * 1.1 + k.n);
    if (k.f === '!') {
      y += Math.min(mn * 0.4, (tt - k.t0) * mn * 0.05);
      x += Math.sin(tt * 2 + k.n) * mn * 0.02;
      a = tt * 1.5;
      if (y >= top.y + mn * 0.4) return;
    }
    c.beginPath();
    leaf(c, x, y, mn * 0.0215 * f * (k.f === '~' ? 1 + 0.25 * Math.sin(tt * 6 * sc) : 1), a);
    c.fillStyle = 'rgba(' + (k.f === '!' ? '210,60,50' : KC[k.k]) + ',.95)';
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = 'rgba(10,14,10,.7)';
    c.stroke();
  });
  // falling petals and leaves
  f = (w[3] * 9 + w[5] * 16 + w[2] * 9 + 0.25) * dt * still;
  if (Math.random() < f && FO.l.length < 60) {
    s = S[FO.t[(Math.random() * FO.t.length) | 0]];
    if (s.f > 0) FO.l.push([s.x, s.y, Math.random() * 6.283, 0]);
  }
  c.beginPath();
  FO.l = FO.l.filter(function (l) {
    l[3] += dt;
    l[2] += dt * 2;
    l[0] += (Math.sin(l[2]) * mn * 0.05 + w[5] * (cx - l[0]) * 2 + w[2] * mn * 0.34) * dt * still; // the wind takes them
    l[1] += (mn * 0.06 + w[5] * mn * 0.12) * dt * still;
    leaf(c, l[0], l[1], mn * (0.0085 + 0.004 * w[2]), l[2]);
    return l[1] < H && l[0] < W + 9 && l[3] < 9;
  });
  c.fillStyle = w[3] > 0.4 ? 'rgba(255,196,214,.8)' : rg(0.75);
  c.fill();
  // at rest and while it thinks the wood goes dark, and the light is the spirit's
  a = 0.5 * w[0] + 0.38 * w[1];
  if (a > 0.01) {
    c.fillStyle = 'rgba(3,7,14,' + a + ')';
    c.fillRect(0, 0, W, H);
  }
  // the spirit. It comes down to sleep at the foot of the tree
  var R = mn * (0.038 + 0.004 * Math.sin(tt * 1.6 * sc) + 0.008 * w[3] + 0.006 * w[4] - 0.006 * w[5]),
    low = ramp(w[0], 0.05, 1),
    X = cx + Math.sin(tt * 0.5 * sc) * mn * 0.006 * still + low * mn * 0.052,
    Y = cy + Math.sin(tt * 0.8 * sc) * mn * 0.009 * still * (1 - low) + low * mn * 0.25;
  R *= 1 + low * (0.12 + 0.05 * Math.sin(tt * 1.1 * sc));
  c.globalCompositeOperation = 'lighter';
  g = c.createRadialGradient(X, Y, 0, X, Y, R * 4.6);
  g.addColorStop(0, rg(0.5));
  g.addColorStop(0.35, rg(0.16));
  g.addColorStop(1, rg(0));
  c.fillStyle = g;
  c.fillRect(X - R * 5, Y - R * 5, R * 10, R * 10);
  c.globalCompositeOperation = 'source-over';
  c.beginPath();
  c.moveTo(X - R, Y);
  c.bezierCurveTo(X - R * 1.05, Y - R * 1.45, X + R * 1.05, Y - R * 1.45, X + R, Y);
  c.bezierCurveTo(
    X + R * 0.95,
    Y + R * 0.9,
    X + R * 0.35,
    Y + R * 1.05,
    X + Math.sin(tt * 2 * sc) * R * 0.25,
    Y + R * 1.75,
  );
  c.bezierCurveTo(X - R * 0.35, Y + R * 1.05, X - R * 0.95, Y + R * 0.9, X - R, Y);
  g = c.createRadialGradient(X, Y - R * 0.2, 0, X, Y, R * 1.6);
  g.addColorStop(0, 'rgba(255,255,248,1)');
  g.addColorStop(0.55, 'rgba(' + mixTo(o.col, [255, 255, 255], 0.55) + ',1)');
  g.addColorStop(1, rg(0.75));
  c.fillStyle = g;
  c.fill();
  q = (0.12 + 0.88 * blink(tt, 4.1)) * (1 - 0.9 * ramp(w[0], 0.3, 0.9)) * (1 - 0.88 * ramp(w[5], 0.3, 0.9));
  x = Math.sin(Math.floor(tt * 0.5 * sc) * 2.3) * 0.16 * (1 - w[4]);
  a = R * (0.13 + 0.07 * w[4]);
  c.fillStyle = '#0b1010';
  c.beginPath();
  c.ellipse(X - R * 0.34 + x * R, Y - R * 0.12, a, a * 1.35 * q, 0, 0, 6.283);
  c.ellipse(X + R * 0.34 + x * R, Y - R * 0.12, a, a * 1.35 * q, 0, 0, 6.283);
  c.fill();
  if (w[3] > 0.4) {
    c.lineWidth = 1.6;
    c.strokeStyle = '#0b1010';
    c.beginPath();
    c.arc(X + x * R, Y + R * 0.12, R * 0.2, 0.3, 2.84);
    c.stroke();
  }
  if (age < 1.8) {
    c.lineWidth = 2;
    c.strokeStyle = rg((1 - age / 1.8) * o.pa * 0.8);
    c.beginPath();
    c.arc(cx, cy, R + age * mn * 0.28, 0, 6.283);
    c.stroke();
  }
  // fireflies: when it thinks they turn around it, in three orbits
  c.globalCompositeOperation = 'lighter';
  var turn = run('foOrb', 1.15 * mv),
    tip = tt * 0.12 * mv,
    big = Math.max(1, mn / 560);
  if (w[1] > 0.02) {
    c.beginPath();
    for (j = 0; j < 3; j++) {
      a = tip + j * 1.0472;
      c.moveTo(cx + Math.cos(a) * mn * 0.31, cy + Math.sin(a) * mn * 0.31);
      c.ellipse(cx, cy, mn * 0.31, mn * 0.1, a, 0, 6.283);
    }
    strokes(c, ints(o.col), 0.3 * w[1], 1.3 * big);
  }
  for (q = 0; q < 2; q++) {
    c.beginPath();
    FO.f.forEach(function (p, i) {
      if (!q) {
        p.a += dt * mv * (0.5 + (0.4 / p.r) * 0.3);
        x = cx + Math.cos(p.a) * p.r * mn * 1.15;
        y = cy + Math.sin(p.a) * p.r * mn * 0.85;
        if (w[1] > w[5]) {
          var e = turn + i * 0.4283,
            b = tip + (i % 3) * 1.0472,
            u = Math.cos(e) * mn * 0.31,
            v = Math.sin(e) * mn * 0.1;
          x = cx + u * Math.cos(b) - v * Math.sin(b);
          y = cy + u * Math.sin(b) + v * Math.cos(b);
        }
        var h = w[1] * 5 + w[5] * 2;
        p.x += ((x - p.x) * h + Math.sin(tt * 0.7 + p.q) * 12) * dt * mv;
        p.y += ((y - p.y) * h + Math.cos(tt * 0.9 + p.q * 2) * 9) * dt * mv;
        if (p.x < -5) p.x = W + 4;
        if (p.x > W + 5) p.x = -4;
        if (p.y < -5) p.y = H + 4;
        if (p.y > H + 5) p.y = -4;
      }
      if (w[1] < 0.5 && Math.sin(tt * 1.6 * sc + p.q * 3) < -0.35) return;
      j = (q ? 1.5 + 0.9 * w[1] : 5 + 3 * w[1]) * big;
      c.moveTo(p.x + j, p.y);
      c.arc(p.x, p.y, j, 0, 6.283);
    });
    c.fillStyle = q ? 'rgba(250,255,200,.95)' : rg(0.2);
    c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  c.beginPath();
  FO.b.forEach(function (b) {
    a = Math.sin(wt * 0.9 + b[2]) * 10 + w[2] * 24;
    c.moveTo(b[0] - 3, H + 2);
    c.quadraticCurveTo(b[0], H - b[1] * 0.6, b[0] + a, H - b[1]);
    c.quadraticCurveTo(b[0] + 3, H - b[1] * 0.5, b[0] + 4, H + 2);
  });
  c.fillStyle = '#020506';
  c.fill();
  if (UL > 0.01) {
    c.globalCompositeOperation = 'lighter';
    fire(o, tt, dt, mv, 0.8);
    c.globalCompositeOperation = 'source-over';
  }
}
function firefly(c, x, y, R, k, col, d, tt, ph, a) {
  var f = Math.sin(tt * (d.st === 2 ? 26 : 15) * sc + ph) * 0.5,
    b = 0.7 + 0.3 * Math.sin(tt * (d.st === 4 ? 9 : 2.4) * sc + ph),
    s,
    j;
  for (s = -1; s < 2; s += 2)
    for (j = 0; j < 2; j++) {
      c.beginPath();
      c.ellipse(
        x + s * R * (0.95 - 0.2 * j),
        y - R * (0.75 - 0.75 * j),
        R * (1.05 - 0.25 * j),
        R * 0.42 * (0.6 + 0.4 * Math.abs(f)),
        s * (-0.62 + 0.75 * j + f * 0.35),
        0,
        6.283,
      );
      c.fillStyle = 'rgba(215,235,235,.2)';
      c.fill();
      strokes(c, '225,240,240', 0.55, 0.9 * k);
    }
  c.beginPath();
  c.ellipse(x, y + R * 0.35, R * 0.42, R * 0.85, 0, 0, 6.283);
  c.fillStyle = 'rgba(' + col + ',' + b + ')';
  c.fill();
  c.beginPath();
  c.ellipse(x, y + R * 0.6, R * 0.22, R * 0.42, 0, 0, 6.283);
  c.fillStyle = 'rgba(255,255,235,' + b + ')';
  c.fill();
  c.beginPath();
  c.arc(x, y - R * 0.55, R * 0.36, 0, 6.283);
  c.fillStyle = '#191a16';
  c.fill();
  c.moveTo(x - R * 0.12, y - R * 0.85);
  c.quadraticCurveTo(x - R * 0.3, y - R * 1.3, x - R * 0.62, y - R * 1.35);
  c.moveTo(x + R * 0.12, y - R * 0.85);
  c.quadraticCurveTo(x + R * 0.3, y - R * 1.3, x + R * 0.62, y - R * 1.35);
  strokes(c, col, 0.9, k);
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.3, R * 0.6, -0.4, 0, 6.283);
    strokes(c, col, 0.8, 1.3 * k);
  }
}
function leafChip(c, x, y, h, rgb, dim, s) {
  var a = -0.8 + 0.5 * rnd(s.n);
  c.beginPath();
  leaf(c, x, y, h * 2.3, a);
  c.fillStyle = 'rgba(' + rgb + ',' + 0.85 * dim + ')';
  c.fill();
  c.beginPath();
  c.moveTo(x - Math.cos(a) * h * 2.9, y - Math.sin(a) * h * 2.9);
  c.lineTo(x + Math.cos(a) * h * 1.6, y + Math.sin(a) * h * 1.6);
  strokes(c, '12,20,14', 0.8 * dim, h * 0.28);
}
function vine(c, cx, cy, R) {
  var q,
    j,
    a,
    n = 60,
    hot = CUd > 0.75 ? 'rgba(255,190,60,.95)' : main.rg(0.85);
  c.beginPath();
  for (j = 0; j <= 120; j++) {
    a = (j / 120) * 6.28318;
    q = R + Math.sin(a * 15) * 3;
    c[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q);
  }
  c.lineWidth = 1.4;
  c.strokeStyle = 'rgba(120,140,110,.35)';
  c.stroke();
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if (j < CUd * n !== (q === 1)) continue;
      a = -1.5708 + ((j + 0.5) / n) * 6.28318;
      leaf(
        c,
        cx + Math.cos(a) * (R + (j % 2 ? 5 : -5)),
        cy + Math.sin(a) * (R + (j % 2 ? 5 : -5)),
        q ? 7.5 : 4.5,
        a + 1.5708 + (j % 2 ? -0.55 : 0.55),
      );
    }
    c.fillStyle = q ? hot : 'rgba(120,140,110,.3)';
    c.fill();
  }
}
// The finale: a gust lifts a whirl of leaves in the colours of the turn, and lets them fall
function foFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    n = SAVE ? 90 : 190,
    by = {},
    j;
  if (b < 0 || b > 6.6) return;
  c.globalCompositeOperation = 'lighter';
  puffAt(c, cx, cy - mn * 0.04, mn * 0.42, ints(main.col), 0.42 * ramp(b, 0, 0.3) * (1 - ramp(b, 0.5, 3)));
  c.globalCompositeOperation = 'source-over';
  for (j = 0; j < n; j++) {
    var u = j / n,
      t = b - u * 0.9,
      f = t / (3.6 + 1.6 * rnd(j)),
      e = 1 - Math.pow(1 - Math.min(1, Math.max(0, f)), 2.4),
      a = rnd(j + 4) * 6.283 + e * 5.2,
      r = mn * (0.06 + (0.24 + 0.5 * rnd(j + 11)) * e),
      x = cx + Math.cos(a) * r * 1.25,
      y = cy - mn * 0.02 + Math.sin(a) * r * 0.62 - mn * 0.2 * Math.sin(Math.min(1, f) * 3.14) + mn * 0.3 * f * f,
      z = Math.round(ramp(f, 0, 0.08) * (1 - ramp(f, 0.62, 1)) * 5),
      k;
    if (t <= 0 || f >= 1 || !z) continue;
    k = finCol(u) + '|' + z;
    (by[k] = by[k] || []).push(
      x,
      y,
      mn * (0.007 + 0.008 * rnd(j + 2)) * (0.8 + 0.4 * Math.sin(a)),
      a * 1.5 + tt * 1.5 + j,
    );
  }
  Object.keys(by).forEach(function (k) {
    var q = k.split('|'),
      l = by[k];
    c.beginPath();
    for (j = 0; j < l.length; j += 4) leaf(c, l[j], l[j + 1], l[j + 2], l[j + 3]);
    c.fillStyle = 'rgba(' + q[0] + ',' + (q[1] / 5) * 0.92 + ')';
    c.fill();
  });
}
theme('forest', {
  es: 'Bosque',
  en: 'Forest',
  pic: 7,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [112, 158, 128],
    [120, 196, 240],
    [158, 226, 104],
    [255, 182, 208],
    [255, 186, 64],
    [158, 146, 226],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '115,185,255', e: '255,160,80', b: '150,225,95', w: '190,150,255', a: '255,140,175', o: '225,225,170' },
  main: forest,
  fin: foFin,
  ring: vine,
  chip: leafChip,
  body: firefly,
  core: [0, 0, 0.23],
  halo: 0.42,
  hot: 0.7,
});
