// Laboratory: something alive in a flask. Each tool call is a drop that colours the mix
var LB = { key: '', t0: 0, d: [], b: [], m: [0, 0, 0, 0] };
function flask(c, x, y, s) {
  c.moveTo(x - s * 0.27, y - s * 1.25);
  c.lineTo(x - s * 0.27, y - s * 0.55);
  c.lineTo(x - s * 0.98, y + s * 0.72);
  c.quadraticCurveTo(x - s * 1.12, y + s, x - s * 0.8, y + s);
  c.lineTo(x + s * 0.8, y + s);
  c.quadraticCurveTo(x + s * 1.12, y + s, x + s * 0.98, y + s * 0.72);
  c.lineTo(x + s * 0.27, y - s * 0.55);
  c.lineTo(x + s * 0.27, y - s * 1.25);
}
function lbBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    g,
    j,
    q,
    x,
    y,
    s,
    h;
  if (LB.key === k) return;
  LB.key = k;
  LB.bg = back(W, H);
  c = LB.bg.getContext('2d');
  g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.6);
  g.addColorStop(0, '#142127');
  g.addColorStop(0.5, '#0b1318');
  g.addColorStop(1, '#040709');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.beginPath();
  s = mn * 0.085;
  for (x = cx % s; x < W; x += s) {
    c.moveTo(x, 0);
    c.lineTo(x, H);
  }
  for (y = cy % s; y < H; y += s) {
    c.moveTo(0, y);
    c.lineTo(W, y);
  }
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(150,210,220,.045)';
  c.stroke();
  // chalk
  c.strokeStyle = 'rgba(200,230,235,.16)';
  c.lineWidth = 1.2;
  [
    [-0.62, -0.27, 0.05],
    [0.66, -0.3, 0.045],
    [-0.86, -0.1, 0.036],
    [0.93, -0.12, 0.04],
  ].forEach(function (p, i) {
    x = cx + p[0] * mn;
    y = cy + p[1] * mn;
    s = p[2] * mn;
    for (q = 0; q < 3; q++) {
      var X = x + q * s * 1.74,
        a;
      c.beginPath();
      for (j = 0; j < 7; j++) {
        a = j * 1.0472 + 0.5236;
        c[j ? 'lineTo' : 'moveTo'](X + Math.cos(a) * s, y + Math.sin(a) * s);
      }
      c.stroke();
      if ((q + i) % 2) {
        c.beginPath();
        c.arc(X, y, s * 0.6, 0, 6.283);
        c.stroke();
      }
      if (q === 2) {
        c.beginPath();
        c.moveTo(X + s * 0.87, y - s * 0.5);
        c.lineTo(X + s * 1.6, y - s * 0.95);
        c.stroke();
      }
    }
  });
  // shelves of glass
  [-1, 1].forEach(function (d) {
    for (q = 0; q < 2; q++) {
      y = cy + mn * (0.02 + q * 0.22);
      x = cx + d * mn * 0.52;
      c.fillStyle = '#1d2a2e';
      c.fillRect(d < 0 ? 0 : x, y, d < 0 ? x : W - x, mn * 0.012);
      c.fillStyle = 'rgba(180,230,240,.12)';
      c.fillRect(d < 0 ? 0 : x, y, d < 0 ? x : W - x, 1);
      for (j = 0; j < 9; j++) {
        s = x + d * mn * (0.055 + j * 0.095);
        if (s < -20 || s > W + 20) break;
        h = mn * (0.05 + 0.06 * rnd(j + q * 9 + (d > 0 ? 40 : 0)));
        var f = ['90,200,190', '170,130,230', '240,170,90', '110,160,240', '230,110,140'][
            (rnd(j + q * 13 + (d > 0 ? 5 : 0)) * 5) | 0
          ],
          t = (rnd(j + q * 3 + (d > 0 ? 9 : 1)) * 3) | 0,
          p = new Path2D(),
          u = mn * 0.026;
        if (t === 0) {
          p.moveTo(s - u * 0.35, y - h * 1.2);
          p.lineTo(s - u * 0.35, y - h * 0.7);
          p.lineTo(s - u * 1.1, y);
          p.lineTo(s + u * 1.1, y);
          p.lineTo(s + u * 0.35, y - h * 0.7);
          p.lineTo(s + u * 0.35, y - h * 1.2);
        } else if (t === 1) {
          p.moveTo(s - u * 0.3, y - h * 1.3);
          p.lineTo(s - u * 0.3, y - u * 1.8);
          p.arc(s, y - u * 1.02, u, -1.9, -1.24, true);
          p.lineTo(s + u * 0.3, y - h * 1.3);
        } else p.roundRect(s - u * 0.8, y - h, u * 1.6, h, 3);
        c.save();
        c.clip(p);
        c.fillStyle = 'rgba(' + f + ',.32)';
        c.fillRect(s - u * 2, y - h * (0.35 + 0.3 * rnd(j + q)), u * 4, h * 2);
        c.restore();
        c.lineWidth = 1.2;
        c.strokeStyle = 'rgba(200,235,240,.3)';
        c.stroke(p);
      }
    }
  });
  // the bench
  y = cy + mn * 0.34;
  g = c.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, '#26343a');
  g.addColorStop(0.08, '#121b1f');
  g.addColorStop(1, '#05080a');
  c.fillStyle = g;
  c.fillRect(0, y, W, H - y);
  c.fillStyle = 'rgba(190,235,245,.25)';
  c.fillRect(0, y, W, 1.3);
  LB.b = [];
  for (j = 0; j < 46; j++)
    LB.b.push([Math.random() * 2 - 1, Math.random(), 0.4 + Math.random(), Math.random() * 6.283]);
}
function lab(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    rg = o.rg,
    mv = sc,
    j,
    q,
    a,
    x,
    y,
    r,
    f,
    g,
    age = tt - o.pulse,
    s = mn * 0.215,
    X = cx + Math.sin(tt * 37 * sc) * mn * 0.0035 * w[4],
    Y = cy + mn * 0.095;
  var m = LB.m;
  // a drop tints the liquid from where it falls, not all at once
  LB.e = Math.max(0, (LB.e || 0) - dt * 0.6);
  q = 1 - Math.exp(-dt * 7);
  if (LB.c) for (j = 0; j < 3; j++) m[j] += (LB.c[j] - m[j]) * (m[3] < 0.03 ? 1 : q);
  m[3] += (LB.e - m[3]) * q;
  var col = mixTo(ints(o.col), m, 0.55 * m[3]),
    pale = mixTo(col, [255, 255, 255], 0.6),
    dk = mixTo(col, [4, 10, 16], 0.62);
  lbBuild(W, H, cx, cy, mn);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.drawImage(LB.bg, 0, 0, W, H);
  glowAt(c, cx, Y, mn * 0.55, col, 0.2 + 0.08 * w[3] + 0.1 * w[4] + 0.03 * Math.sin(tt * 2 * sc));
  // a molecule turns while it thinks
  f = 0.12 * w[0] + w[1] + 0.12 * w[2] + 0.45 * w[3] + 0.5 * w[5];
  if (f > 0.02) {
    var P = [],
      n = 18,
      sp = tt * 0.35 * mv;
    for (j = 0; j < n; j++) {
      a = j * 2.39996;
      y = 1 - (2 * (j + 0.5)) / n;
      r = Math.sqrt(1 - y * y);
      var A = a + sp,
        z = Math.sin(A) * r;
      P.push([cx + Math.cos(A) * r * mn * 0.355 * (1 - 0.3 * w[5]), cy + y * mn * 0.33 * (1 - 0.3 * w[5]), z]);
    }
    c.beginPath();
    for (j = 0; j < n; j++)
      for (q = j + 1; q < n; q++)
        if (q - j === 3 || q - j === 5) {
          c.moveTo(P[j][0], P[j][1]);
          c.lineTo(P[q][0], P[q][1]);
        }
    strokes(c, pale, 0.2 * f, 1.2);
    P.forEach(function (p, i) {
      r = mn * (0.0085 + 0.004 * p[2]) * (i % 4 ? 1 : 1.5);
      c.beginPath();
      c.arc(p[0], p[1], r, 0, 6.283);
      c.fillStyle = 'rgba(' + (i % 4 ? col : pale) + ',' + (0.5 + 0.35 * p[2]) * f + ')';
      c.fill();
    });
  }
  // burner
  c.fillStyle = '#2d3b40';
  c.fillRect(cx - mn * 0.022, cy + mn * 0.345, mn * 0.044, mn * 0.06);
  c.fillRect(cx - mn * 0.06, cy + mn * 0.4, mn * 0.12, mn * 0.014);
  f = 0.5 + 0.6 * w[2] + 1.2 * w[4];
  for (q = 0; q < 2; q++) {
    r = mn * (0.028 - 0.012 * q) * (1 + 0.1 * Math.sin(tt * 17 * sc + q));
    y = mn * 0.034 * Math.min(1.4, f) * (1 - 0.35 * q);
    c.beginPath();
    c.moveTo(cx - r * 0.6, cy + mn * 0.347);
    c.quadraticCurveTo(cx - r, cy + mn * 0.347 - y * 0.5, cx + Math.sin(tt * 9 * sc) * 2, cy + mn * 0.347 - y);
    c.quadraticCurveTo(cx + r, cy + mn * 0.347 - y * 0.5, cx + r * 0.6, cy + mn * 0.347);
    c.fillStyle = q ? 'rgba(220,245,255,.9)' : w[4] > 0.4 ? 'rgba(255,120,50,.8)' : 'rgba(80,150,255,.75)';
    c.fill();
  }
  c.beginPath();
  c.moveTo(cx - s * 1.25, Y + s + 3);
  c.lineTo(cx + s * 1.25, Y + s + 3);
  c.moveTo(cx - s * 1.1, Y + s + 3);
  c.lineTo(cx - s * 1.25, cy + mn * 0.41);
  c.moveTo(cx + s * 1.1, Y + s + 3);
  c.lineTo(cx + s * 1.25, cy + mn * 0.41);
  strokes(c, '110,135,142', 1, mn * 0.007);
  // what is inside
  var lv = Y + s * (-0.12 - 0.1 * w[2] - 0.06 * w[3] - 0.3 * w[4] + 0.42 * w[5]),
    amp = s * (0.018 + 0.03 * w[2] + 0.06 * w[4] + 0.02 * w[1]);
  c.save();
  c.beginPath();
  flask(c, X, Y, s);
  c.closePath();
  c.fillStyle = 'rgba(160,215,225,.07)';
  c.fill();
  c.clip();
  c.beginPath();
  c.moveTo(X - s * 1.2, Y + s * 1.1);
  for (j = 0; j <= 24; j++) {
    x = X - s * 1.1 + (j * s * 2.2) / 24;
    c.lineTo(
      x,
      lv +
        Math.sin(j * 0.7 + run('boil', (3 + 4 * w[2] + 6 * w[4]) * sc)) * amp +
        Math.sin(j * 0.33 - tt * 2.2 * sc) * amp +
        (w[5] > 0.02 ? w[5] * s * 0.42 * Math.exp(-Math.pow((x - X) / s / 0.28, 2)) : 0),
    );
  }
  c.lineTo(X + s * 1.2, Y + s * 1.1);
  c.closePath();
  g = c.createLinearGradient(0, lv, 0, Y + s);
  g.addColorStop(0, 'rgba(' + mixTo(col, [255, 255, 255], 0.18) + ',.92)');
  g.addColorStop(0.5, 'rgba(' + col + ',.82)');
  g.addColorStop(1, 'rgba(' + dk + ',.95)');
  c.fillStyle = g;
  c.fill();
  strokes(c, pale, 0.8, 1.6);
  if (w[5] > 0.03) {
    c.beginPath();
    for (q = 0; q < 4; q++)
      for (j = 0; j < 14; j++) {
        a = j * 0.35 + q * 1.57 + tt * 7 * mv;
        r = s * (0.72 - j * 0.045);
        x = X + Math.cos(a) * r;
        y = Y + s * 0.55 + Math.sin(a) * r * 0.26 + j * s * 0.02;
        c[j ? 'lineTo' : 'moveTo'](x, y);
      }
    strokes(c, pale, 0.55 * w[5], 1.5);
  }
  c.beginPath();
  LB.b.forEach(function (b) {
    b[1] -= dt * mv * (0.08 + 0.12 * w[1] + 0.35 * w[2] + 0.25 * w[3] + 0.95 * w[4]) * b[2];
    if (b[1] < 0) {
      b[1] = 1;
      b[0] = Math.random() * 2 - 1;
    }
    y = Y + s - (1 - b[1]) * (Y + s - lv);
    r = s * 0.024 * b[2] * (1 + 0.7 * w[4]);
    x = X + b[0] * s * 0.8 * (0.35 + (0.65 * (y - Y + s * 0.55)) / (s * 1.55)) + Math.sin(tt * 3 + b[3]) * 3;
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, 6.283);
  });
  c.fillStyle = 'rgba(' + pale + ',.3)';
  c.fill();
  strokes(c, '255,255,255', 0.5, 0.9);
  // it looks back
  var bl =
      (0.1 + 0.9 * blink(tt, 4.4)) *
      (1 - 0.65 * ramp(w[0], 0.3, 0.9)) *
      (1 - 0.85 * ramp(w[5], 0.3, 0.9)) *
      (1 - 0.92 * ramp(w[3], 0.25, 0.55)),
    lx = Math.sin(tt * 0.6 * sc) * (w[1] * 0.9 + 0.35) + Math.sin(tt * 2.6 * mv) * w[2] * 0.8,
    ey = Y + s * (0.36 - 0.09 * w[1] + 0.33 * w[5]) + Math.sin(tt * 1.6 * sc) * s * 0.03,
    er = s * (0.115 + 0.035 * w[4]);
  for (q = -1; q < 2; q += 2) {
    c.beginPath();
    if (w[3] > 0.55) {
      c.arc(X + q * s * 0.25, ey + er * 0.4, er * 0.85, 3.5, 5.92);
      strokes(c, '10,16,22', 0.9, s * 0.045);
    } else {
      c.ellipse(X + q * s * 0.25, ey, er, er * 1.2 * bl, 0, 0, 6.283);
      c.fillStyle = '#fbfffd';
      c.fill();
      if (bl > 0.2) {
        c.beginPath();
        c.arc(X + q * s * 0.25 + lx * er * 0.4, ey - er * 0.3 * w[1], er * (0.52 - 0.16 * w[4]), 0, 6.283);
        c.fillStyle = '#0b141a';
        c.fill();
        c.beginPath();
        c.arc(X + q * s * 0.25 + lx * er * 0.4 - er * 0.16, ey - er * 0.3 * w[1] - er * 0.2, er * 0.16, 0, 6.283);
        c.fillStyle = '#fff';
        c.fill();
      }
    }
  }
  c.beginPath();
  if (w[4] > 0.4) c.ellipse(X, ey + s * 0.24, s * 0.055, s * 0.075, 0, 0, 6.283);
  else {
    c.moveTo(X - s * 0.08, ey + s * 0.19);
    c.quadraticCurveTo(X, ey + s * (0.21 + 0.1 * w[3] + 0.04 * w[2]), X + s * 0.08, ey + s * 0.19);
  }
  strokes(c, '10,16,22', 0.85, s * 0.035);
  c.restore();
  // glass
  c.beginPath();
  flask(c, X, Y, s);
  strokes(c, '190,235,245', 0.25, 6);
  strokes(c, '225,248,252', 0.85, 2);
  c.beginPath();
  c.ellipse(X, Y - s * 1.25, s * 0.33, s * 0.06, 0, 0, 6.283);
  strokes(c, '225,248,252', 0.9, 2);
  c.beginPath();
  c.moveTo(X - s * 0.36, Y - s * 0.2);
  c.lineTo(X - s * 0.82, Y + s * 0.62);
  strokes(c, '255,255,255', 0.35, s * 0.05);
  c.beginPath();
  for (j = 0; j < 5; j++) {
    y = Y + s * (0.05 + j * 0.17);
    x = X + s * (0.27 + (0.71 * (y - Y + s * 0.55)) / (s * 1.27));
    c.moveTo(x - s * 0.05, y);
    c.lineTo(x - s * (j % 2 ? 0.15 : 0.22), y);
  }
  strokes(c, '235,250,255', 0.6, 1.3);
  // drops
  news(LB, function (a, cl) {
    LB.d.push([tt, cl, 1]);
  });
  if (Math.random() < dt * mv * 1.3 * w[2]) LB.d.push([tt, KC['rebwao'.charAt((Math.random() * 6) | 0)], 0]);
  if (LB.d.length > 8) LB.d.shift();
  var top = Y - s * 1.95;
  c.beginPath();
  c.moveTo(cx, top - s * 0.05);
  c.lineTo(cx - s * 0.03, top - s * 0.35);
  c.lineTo(cx - s * 0.03, top - s * 0.8);
  c.moveTo(cx, top - s * 0.05);
  c.lineTo(cx + s * 0.03, top - s * 0.35);
  c.lineTo(cx + s * 0.03, top - s * 0.8);
  strokes(c, '215,240,248', 0.7, 1.6);
  LB.d = LB.d.filter(function (d) {
    var u = (tt - d[0]) / 0.55,
      v = (tt - d[0] - 0.55) / 0.8;
    if (v > 1) return false;
    if (u < 1) {
      y = top + (lv - top) * u * u;
      r = s * 0.055;
      c.beginPath();
      c.moveTo(X, y - r * 2.2);
      c.quadraticCurveTo(X + r * 1.2, y - r * 0.3, X + r * 0.85, y + r * 0.2);
      c.arc(X, y, r * 0.9, 0.2, 2.94);
      c.quadraticCurveTo(X - r * 1.2, y - r * 0.3, X, y - r * 2.2);
      c.fillStyle = 'rgb(' + d[1] + ')';
      c.fill();
    } else {
      if (!d[3]) {
        d[3] = 1;
        LB.c = d[1].split(',').map(Number);
        LB.e = 1;
      }
      c.beginPath();
      c.ellipse(X, lv, s * (0.1 + 0.3 * v), s * (0.03 + 0.07 * v), 0, 0, 6.283);
      strokes(c, d[1], 1 - v, 2);
      c.beginPath();
      for (j = 0; j < 7; j++) {
        a = -0.5 - j * 0.36;
        x = X + Math.cos(a) * s * 0.45 * v;
        y = lv + Math.sin(a) * s * 0.8 * v + s * 0.85 * v * v;
        c.moveTo(x + 2.4, y);
        c.arc(x, y, 2.4, 0, 6.283);
      }
      c.fillStyle = 'rgba(' + d[1] + ',' + (1 - v) + ')';
      c.fill();
    }
    return true;
  });
  // steam, or foam when it boils over
  f = 0.25 * w[1] + 0.3 * w[2] + w[4] + 0.25 * w[3];
  for (j = 0; j < 9; j++) {
    a = (run('fume', 0.32 * mv * (1 + w[4])) + j / 9) % 1;
    x = X + Math.sin(a * 5 + j * 2) * s * 0.22 * (0.4 + a);
    y = Y - s * 1.3 - a * s * 0.95;
    c.beginPath();
    c.arc(x, y, s * (0.07 + 0.2 * a), 0, 6.283);
    c.fillStyle = 'rgba(' + pale + ',' + 0.17 * f * (1 - a) * Math.min(1, a * 5) + ')';
    c.fill();
  }
  if (w[4] > 0.03) {
    c.beginPath();
    for (j = 0; j < 22; j++) {
      a = (tt * 0.5 * sc + rnd(j)) % 1;
      q = j % 2 ? 1 : -1;
      x = X + q * s * (0.1 + 0.3 * Math.min(1, a * 2.2) + 0.42 * Math.max(0, a - 0.45));
      y = Y - s * 1.3 + s * Math.max(0, a - 0.3) * 1.7;
      r = s * (0.05 + 0.045 * rnd(j + 3)) * w[4];
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, 6.283);
    }
    c.fillStyle = 'rgba(' + mixTo(col, [255, 235, 225], 0.45) + ',' + 0.9 * w[4] + ')';
    c.fill();
    strokes(c, dk, 0.5 * w[4], 1);
  }
  c.globalCompositeOperation = 'lighter';
  if (w[3] > 0.02) {
    c.beginPath();
    for (j = 0; j < 18; j++) {
      f = (tt * 0.5 * sc + rnd(j)) % 1;
      a = rnd(j + 7) * 6.283;
      r = mn * (0.2 + 0.17 * rnd(j + 3));
      x = cx + Math.cos(a) * r;
      y = cy + Math.sin(a) * r;
      q = mn * 0.016 * Math.sin(f * 3.14);
      c.moveTo(x - q, y);
      c.lineTo(x + q, y);
      c.moveTo(x, y - q);
      c.lineTo(x, y + q);
    }
    strokes(c, pale, 0.9 * w[3], 1.4);
  }
  shock(c, o, age, 0.18);
  if (UL > 0.01) fire(o, tt, dt, mv, 0.8);
  c.globalCompositeOperation = 'source-over';
}
function microbe(c, x, y, R, k, col, d, tt, ph) {
  var j,
    a,
    r,
    n = 16,
    b = (tt + ph) % 3.3 < 0.14 ? 0.12 : 1,
    sp = d.st === 2 ? 6 : 2.5;
  c.beginPath();
  for (j = 0; j < n; j++) {
    a = (j * 6.283) / n + tt * 0.4 * sc;
    r = R * (1.02 + 0.1 * Math.sin(a * 3 + tt * sp * sc + ph));
    c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    c.quadraticCurveTo(
      x + Math.cos(a + 0.1) * r * 1.3,
      y + Math.sin(a + 0.1) * r * 1.3,
      x + Math.cos(a + 0.25 * Math.sin(tt * sp * 2 * sc + j)) * r * 1.6,
      y + Math.sin(a + 0.25 * Math.sin(tt * sp * 2 * sc + j)) * r * 1.6,
    );
  }
  strokes(c, col, 0.85, 1.3 * k);
  c.beginPath();
  for (j = 0; j <= 24; j++) {
    a = (j * 6.283) / 24;
    r = R * (1.02 + 0.1 * Math.sin(a * 3 + tt * sp * sc + ph));
    c[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
  c.fillStyle = 'rgba(' + mixTo(col, [8, 20, 26], 0.35) + ',.92)';
  c.fill();
  strokes(c, mixTo(col, [255, 255, 255], 0.4), 0.95, 1.5 * k);
  c.beginPath();
  c.arc(x + R * 0.35, y + R * 0.4, R * 0.2, 0, 6.283);
  c.arc(x - R * 0.45, y + R * 0.35, R * 0.12, 0, 6.283);
  c.fillStyle = 'rgba(' + mixTo(col, [255, 255, 255], 0.3) + ',.6)';
  c.fill();
  for (j = -1; j < 2; j += 2) {
    c.beginPath();
    c.ellipse(x + j * R * 0.33, y - R * 0.18, R * 0.24, R * 0.27 * b, 0, 0, 6.283);
    c.fillStyle = '#fff';
    c.fill();
    if (b > 0.5) {
      c.beginPath();
      c.arc(x + j * R * 0.33 + R * 0.07 * Math.sin(tt + ph), y - R * 0.15, R * 0.12, 0, 6.283);
      c.fillStyle = '#0b141a';
      c.fill();
    }
  }
  sesRing(c, x, y, R, k, col, d);
}
function moleculeChip(c, x, y, h, rgb, dim, s) {
  var j,
    a = s.n * 1.3 + (s.f === '~' ? (performance.now() / 400) * sc : 0);
  h *= 1.1;
  c.beginPath();
  for (j = 0; j < 3; j++) {
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a + j * 2.094) * h * 1.35, y + Math.sin(a + j * 2.094) * h * 1.35);
  }
  strokes(c, '225,245,250', 0.8 * dim, h * 0.24);
  c.beginPath();
  for (j = 0; j < 3; j++) {
    c.moveTo(x + Math.cos(a + j * 2.094) * h * 1.35 + h * 0.42, y + Math.sin(a + j * 2.094) * h * 1.35);
    c.arc(x + Math.cos(a + j * 2.094) * h * 1.35, y + Math.sin(a + j * 2.094) * h * 1.35, h * 0.42, 0, 6.283);
  }
  c.fillStyle = 'rgba(' + mixTo(rgb, [255, 255, 255], 0.4) + ',' + dim + ')';
  c.fill();
  c.beginPath();
  c.arc(x, y, h * 0.75, 0, 6.283);
  c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.fill();
  c.beginPath();
  c.arc(x - h * 0.22, y - h * 0.25, h * 0.18, 0, 6.283);
  c.fillStyle = 'rgba(255,255,255,' + 0.8 * dim + ')';
  c.fill();
}
function tubeRing(c, cx, cy, R) {
  var j,
    a,
    e = -1.5708 + 6.28318 * CUd,
    hot = hotCol(),
    tt = (performance.now() / 1000) * sc;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(cx, cy, R, 0, 6.283);
  strokes(c, '170,220,230', 0.08, 13);
  if (CUd > 0.004) {
    c.beginPath();
    c.arc(cx, cy, R, -1.5708, e);
    strokes(c, hot, 0.75, 8);
    c.beginPath();
    for (j = 0; j < 14; j++) {
      a = ((tt * 0.03 + j / 14) % 1) * 6.28318;
      if (a > 6.28318 * CUd - 0.04) continue;
      a -= 1.5708;
      var r = R + 2 * Math.sin(j * 3 + tt),
        q = 1.2 + (j % 3) * 0.6;
      c.moveTo(cx + Math.cos(a) * r + q, cy + Math.sin(a) * r);
      c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, q, 0, 6.283);
    }
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.fill();
  }
  c.beginPath();
  c.arc(cx, cy, R - 7, 0, 6.283);
  c.moveTo(cx + R + 7, cy);
  c.arc(cx, cy, R + 7, 0, 6.283);
  strokes(c, '215,240,246', 0.38, 1.1);
  c.beginPath();
  for (j = 0; j < 40; j++) {
    a = j * 0.15708;
    q = j % 10 ? 4 : 8;
    c.moveTo(cx + Math.cos(a) * (R - 7), cy + Math.sin(a) * (R - 7));
    c.lineTo(cx + Math.cos(a) * (R - 7 - q), cy + Math.sin(a) * (R - 7 - q));
  }
  strokes(c, '215,240,246', 0.35, 1);
}
// The finale: Eureka. The flask boils over in a fountain of every colour of the turn
function lbFin(c, cx, cy, mn, age, tt) {
  var y0 = cy - mn * 0.18;
  gather(c, cx, cy + mn * 0.1, mn, age);
  var b = age - FIN,
    n = SAVE ? 80 : 170,
    j;
  if (b < 0 || b > 6) return;
  c.globalCompositeOperation = 'lighter';
  puffAt(c, cx, y0, mn * 0.2, finCol(Math.min(1, b / 2.4)), 0.6 * ramp(b, 0, 0.15) * (1 - ramp(b, 1.8, 3)));
  c.globalCompositeOperation = 'source-over';
  for (j = 0; j < n; j++) {
    var u = j / n,
      t = b - u * 2.4,
      vx = (rnd(j) - 0.5) * mn * 0.62,
      vy = -mn * (0.3 + 0.26 * rnd(j + 5)) * (1 - 0.35 * ramp(u, 0.7, 1)),
      r = mn * (0.004 + 0.011 * rnd(j + 9)),
      x = cx + (rnd(j + 3) - 0.5) * mn * 0.03 + vx * t,
      y = y0 + vy * t + mn * 0.42 * t * t,
      a = ramp(t, 0, 0.06) * (1 - ramp(t, 1.5, 2.3)),
      col = finCol(u);
    if (t <= 0 || !a) continue;
    c.beginPath();
    c.arc(x, y, r, 0, 6.283);
    c.fillStyle = 'rgba(' + col + ',' + (j % 3 ? 0.88 : 0.22) * a + ')';
    c.fill();
    if (!(j % 3)) strokes(c, col, 0.95 * a, 1.3);
    if (r > mn * 0.008) {
      c.beginPath();
      c.arc(x - r * 0.35, y - r * 0.35, r * 0.24, 0, 6.283);
      c.fillStyle = 'rgba(255,255,255,' + 0.75 * a + ')';
      c.fill();
    }
  }
}
theme('lab', {
  es: 'Laboratorio',
  en: 'Laboratory',
  pic: 15,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [112, 168, 176],
    [156, 138, 255],
    [76, 222, 180],
    [190, 240, 120],
    [255, 88, 60],
    [226, 112, 216],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '100,175,255', e: '255,165,80', b: '110,230,150', w: '190,140,255', a: '255,125,170', o: '220,235,240' },
  main: lab,
  fin: lbFin,
  ring: tubeRing,
  chip: moleculeChip,
  body: microbe,
  core: [0, 0.05, 0.24],
  halo: 0.24,
  hot: 0.75,
});
