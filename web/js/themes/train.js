// Night train: a line over a lagoon. Claude is the engine, every call couples a car behind it, the subagents run on the
// tracks beside it, and the moon grows with the context
var TRN = {
    S: 0, // how far it has run
    x: 0, // where the engine is on the screen, the horizon, and the short side
    y: 0,
    m: 1,
    key: '',
    sky: null,
    hills: null,
    cars: [], // where each car is: [call, from, to, how much of it there is]
    in: 0, // the tunnel: how much of it has come, and how much has gone by
    out: 0,
    stop: [0, 0, 0], // the signal and the station come from ahead and stay behind: [how much, gone by, the last state]
    home: [0, 0, 0],
  },
  TRS = 0.5, // the track goes away from the viewer at 30 degrees
  TRC = 0.866,
  TRH = 0.29, // how high the viewer is
  TRW = 0.032, // half the width of a car
  TRM = [-0.3, -0.238, 0.082]; // the moon

// ---------- the view ----------
// A point of the world on the screen. s: along the track, from the front of the engine backwards; d: away from the
// viewer; h: up. All in short sides. The third number is how big things look there
function trnAt(s, d, h) {
  var z = Math.max(0.1, 1 + s * TRS + d * TRC);
  return [TRN.x + ((d * TRS - s * TRC) / z) * TRN.m, TRN.y + ((TRH - h) / z) * TRN.m, 1 / z];
}
function trnPoly(c, L, d) {
  c.beginPath();
  L.forEach(function (p, i) {
    var q = trnAt(p[0], d, p[1]);
    c[i ? 'lineTo' : 'moveTo'](q[0], q[1]);
  });
  c.closePath();
}
function trnBox(c, s0, s1, h0, h1, d) {
  trnPoly(
    c,
    [
      [s0, h0],
      [s0, h1],
      [s1, h1],
      [s1, h0],
    ],
    d,
  );
}
function trnDisc(c, s, h, r, d) {
  var p = trnAt(s, d, h);
  c.moveTo(p[0] + r * TRC * p[2] * TRN.m, p[1]);
  c.ellipse(p[0], p[1], r * TRC * p[2] * TRN.m, r * p[2] * TRN.m, 0, 0, 6.283);
}
function trnGlow(c, x, y, r, col, a, ry) {
  if (a <= 0.004) return;
  c.globalAlpha = Math.min(1, a);
  c.drawImage(puff(col), x - r, y - (ry || r), r * 2, (ry || r) * 2);
  c.globalAlpha = 1;
}

// ---------- what never changes ----------
function trnSky(o) {
  var W = o.W,
    H = o.H,
    v = back(W, H),
    c = v.getContext('2d'),
    y = TRN.y,
    g = c.createLinearGradient(0, 0, 0, y),
    j;
  g.addColorStop(0, '#050818');
  g.addColorStop(0.6, '#0c1534');
  g.addColorStop(1, '#1d2b54');
  c.fillStyle = g;
  c.fillRect(0, 0, W, y + 1);
  g = c.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, '#16224a');
  g.addColorStop(0.35, '#0a1230');
  g.addColorStop(1, '#040714');
  c.fillStyle = g;
  c.fillRect(0, y, W, H - y);
  for (j = 0; j < 240; j++) {
    g = Math.pow(rnd(j + 7), 1.5);
    c.fillStyle =
      'rgba(' + (j % 5 ? '214,226,255' : '255,232,200') + ',' + (0.35 + 0.65 * rnd(j + 611)) * (1 - g * 0.7) + ')';
    c.beginPath();
    c.arc(rnd(j + 301) * W, g * y * 0.96, o.mn * (0.0009 + 0.0017 * Math.pow(rnd(j + 911), 4)), 0, 6.283);
    c.fill();
  }
  return v;
}
// Two ranges that repeat, each on a strip twice as wide as the view, with their reflection
function trnHills(o) {
  return [0, 1].map(function (z) {
    var w = o.W * 1.6,
      h = o.mn * 0.34,
      v = back(w, h),
      c = v.getContext('2d'),
      top = h * 0.62,
      j,
      x,
      f;
    function line(up) {
      c.beginPath();
      c.moveTo(0, top);
      for (j = 0; j <= 160; j++) {
        x = (j / 160) * 6.28318;
        f = z
          ? 0.17 +
            0.08 * Math.sin(x * 3 + 1) +
            0.09 * Math.sin(x * 7 + 2) +
            0.035 * Math.sin(x * 19) +
            0.02 * Math.sin(x * 41)
          : 0.3 +
            0.12 * Math.sin(x * 2) +
            0.11 * Math.sin(x * 5 + 1) +
            0.05 * Math.sin(x * 11 + 4) +
            0.03 * Math.sin(x * 29);
        c.lineTo((j / 160) * w, top - up * Math.max(0.02, f) * top);
      }
      c.lineTo(w, top);
      c.closePath();
    }
    // in the water, paler and shorter
    line(-0.55);
    c.fillStyle = z ? 'rgba(9,15,36,.75)' : 'rgba(20,31,66,.5)';
    c.fill();
    line(1);
    f = c.createLinearGradient(0, 0, 0, top);
    f.addColorStop(0, z ? '#141f42' : '#26376b');
    f.addColorStop(1, z ? '#0b1330' : '#1b2a56');
    c.fillStyle = f;
    c.fill();
    if (z)
      for (j = 0; j < 34; j++) {
        // villages on the far shore
        x = (Math.floor(rnd(j + 40) * 5) / 5 + rnd(j + 80) * 0.09) * w;
        c.fillStyle = 'rgba(255,214,150,' + (0.35 + 0.5 * rnd(j + 3)) + ')';
        c.fillRect(x, top - o.mn * (0.003 + 0.012 * rnd(j + 9)), o.mn * 0.0022, o.mn * 0.0022);
        c.fillStyle = 'rgba(255,214,150,.14)';
        c.fillRect(x, top + o.mn * 0.004, o.mn * 0.0022, o.mn * (0.01 + 0.02 * rnd(j)));
      }
    return { v: v, w: w, h: h, top: top };
  });
}
function trnRange(c, o, L, far) {
  var x = -(((TRN.S * far * o.mn) % L.w) + L.w) % L.w;
  for (; x < o.W; x += L.w) c.drawImage(L.v, x, TRN.y - L.top, L.w + 0.5, L.h);
}

// ---------- the sky ----------
// The moon waxes with the context: full when it is full
function trnMoon(c, o, a) {
  var x = o.cx + TRM[0] * o.mn,
    y = o.cy + TRM[1] * o.mn,
    r = TRM[2] * o.mn,
    f = Math.max(0.03, Math.min(1, CUd)),
    q = 1 - 2 * f,
    hot = CUd > 0.75 ? 1 : 0;
  c.globalCompositeOperation = 'lighter';
  trnGlow(c, x, y, r * (2.4 + f), hot ? '255,176,90' : '150,176,240', (0.12 + 0.3 * f) * a);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = 'rgba(30,42,82,' + 0.9 * a + ')';
  c.beginPath();
  c.arc(x, y, r, 0, 6.283);
  c.fill();
  c.beginPath();
  c.arc(x, y, r, -1.5708, 1.5708);
  c.ellipse(x, y, Math.abs(q) * r, r, 0, 1.5708, -1.5708, q > 0);
  c.closePath();
  c.fillStyle = hot ? 'rgba(255,214,150,' + a + ')' : 'rgba(238,242,255,' + a + ')';
  c.fill();
  c.save();
  c.clip();
  [
    [-0.3, -0.35, 0.24],
    [0.34, 0.12, 0.3],
    [-0.1, 0.42, 0.2],
    [0.5, -0.42, 0.14],
    [0.06, -0.1, 0.12],
  ].forEach(function (m) {
    c.fillStyle = hot ? 'rgba(206,146,84,.35)' : 'rgba(150,166,214,.36)';
    c.beginPath();
    c.arc(x + m[0] * r, y + m[1] * r, m[2] * r, 0, 6.283);
    c.fill();
  });
  c.restore();
}
// Lights in the sky while it thinks
function trnAurora(c, o, a) {
  var j,
    q,
    x,
    y,
    h,
    n = SAVE ? 30 : 56,
    w = (o.W / n) * 3.4,
    p = run('trnA', 0.35 * sc);
  if (a < 0.02) return;
  c.globalCompositeOperation = 'lighter';
  for (q = 0; q < 2; q++)
    for (j = -1; j <= n; j++) {
      x = (j + 0.5) / n;
      y = TRN.y - o.mn * (0.15 + 0.1 * q + 0.05 * Math.sin(x * 6 + p + q * 2) + 0.022 * Math.sin(x * 15 - p * 1.6 + q));
      h = o.mn * (0.15 + 0.05 * Math.sin(x * 9 + p * 1.3 + q * 4));
      c.globalAlpha =
        a *
        Math.max(0, 0.17 + 0.1 * Math.sin(x * 11 + p * 1.9 + q * 3) + 0.05 * Math.sin(x * 31 - p * 2.6)) *
        (q ? 0.7 : 1);
      c.drawImage(puff(q ? '86,190,214' : ints(o.col)), x * o.W - w / 2, y - h, w, h * 1.6);
    }
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
}

// ---------- the train ----------
var TRB = { r: 0.1, e: 0.096, b: 0.092, w: 0.106, a: 0.09, o: 0.094 }; // how long each kind of car is
function trnLong(s) {
  // a call that takes longer makes a longer car
  return (TRB[s.k] || TRB.o) * (1 + 0.42 * Math.min(1.3, Math.log10(1 + starMs(s) / 1000)));
}
// The last call goes right behind the engine, where it is seen best, and pushes the others back
function trnCars(o, tt) {
  var at = 0.415,
    gap = 0.014 * (1 - 0.6 * o.w[5]),
    sq = 1 - 0.34 * o.w[5], // compacting, they bunch up
    L = [],
    i,
    s,
    f,
    w;
  for (i = stars.length - 1; i >= 0; i--) {
    s = stars[i];
    f = rm ? 1 : ramp(tt - s.t0, 0, 0.55);
    w = trnLong(s) * sq;
    L.push([s, at, at + w * f, rm ? 1 : ramp(tt - s.t0, 0.25, 0.8)]);
    at += (w + gap) * f;
  }
  // those of the turn before, or of a /clear, are let go
  f = tt - wipeT < 2.4 ? tt - wipeT : tt - awayT;
  w = tt - wipeT < 2.4 ? gone : f < 1.6 ? old : [];
  if (w.length && !rm) {
    at = Math.max(at, 0.43) + 0.1 + f * f * 1.7;
    for (i = w.length - 1; i >= 0; i--) {
      L.push([w[i], at, at + trnLong(w[i]), 1 - ramp(f, 0.7, 1.6)]);
      at += trnLong(w[i]) + 0.014;
    }
  }
  return L;
}
function trnWheels(c, s0, s1) {
  var w = s1 - s0;
  c.fillStyle = '#05070f';
  c.beginPath();
  [0.14, 0.27, 0.73, 0.86].forEach(function (u) {
    trnDisc(c, s0 + w * u, 0.0105, 0.0095, -TRW);
  });
  c.fill();
}
// lit: how much light there is inside, 0 to 1
function trnCar(c, k, rgb, s0, s1, a, lit, bad, tt, id) {
  var w = s1 - s0,
    q = trnAt((s0 + s1) / 2, -TRW, 0)[2],
    px = w * q * q * TRN.m, // about how wide it looks
    body = mixTo(rgb, [12, 16, 34], 0.5),
    dark = mixTo(rgb, [8, 11, 26], 0.74),
    edge = mixTo(rgb, [255, 255, 255], 0.28),
    glow = bad ? '255,70,54' : mixTo(rgb, [255, 246, 222], 0.62),
    top = { r: 0.1, e: 0.096, b: 0.088, w: 0.074, a: 0.084, o: 0.07 }[k] || 0.07,
    j,
    n;
  function S(u) {
    return s0 + w * u;
  }
  function win(u0, u1, h0, h1, l) {
    trnBox(c, S(u0), S(u1), h0, h1, -TRW);
    c.fillStyle = 'rgba(' + mixTo(glow, [16, 20, 40], 1 - l) + ',1)';
    c.fill();
  }
  if (w <= 0.002 || a <= 0) return;
  if (bad) {
    body = '46,22,30';
    dark = '28,14,22';
    edge = '150,60,58';
  }
  c.globalAlpha = a;
  if (px > 9) trnWheels(c, s0, s1);
  // the end that looks at us, the roof and the side
  c.fillStyle = 'rgb(' + dark + ')';
  c.beginPath();
  [
    [s0, -TRW, 0.022],
    [s0, -TRW, top],
    [s0, TRW, top],
    [s0, TRW, 0.022],
  ].forEach(function (p, i) {
    var z = trnAt(p[0], p[1], p[2]);
    c[i ? 'lineTo' : 'moveTo'](z[0], z[1]);
  });
  c.fill();
  if (k === 'b') {
    // a tank
    trnBox(c, S(0), S(1), 0.018, 0.028, -TRW);
    c.fillStyle = '#070a16';
    c.fill();
    trnPoly(
      c,
      [
        [S(0), 0.045],
        [S(0.03), 0.036],
        [S(0.1), 0.03],
        [S(0.9), 0.03],
        [S(0.97), 0.036],
        [S(1), 0.045],
        [S(1), 0.075],
        [S(0.97), 0.084],
        [S(0.9), 0.09],
        [S(0.1), 0.09],
        [S(0.03), 0.084],
        [S(0), 0.075],
      ],
      -TRW,
    );
    c.fillStyle = 'rgb(' + body + ')';
    c.fill();
    trnBox(c, S(0.06), S(0.94), 0.074, 0.08, -TRW);
    c.fillStyle = 'rgba(' + edge + ',.8)';
    c.fill();
    trnBox(c, S(0.42), S(0.58), 0.09, 0.101, -TRW);
    c.fillStyle = 'rgb(' + body + ')';
    c.fill();
    // a lit gauge runs along it
    if (px > 6) {
      n = 7;
      for (j = 0; j < n; j++) win(0.13 + j * 0.108, 0.2 + j * 0.108, 0.05, 0.06, lit * (0.55 + 0.45 * rnd(id + j)));
    }
  } else {
    trnBox(c, s0, s1, 0.02, top, -TRW);
    c.fillStyle = 'rgb(' + body + ')';
    c.fill();
    trnBox(c, s0, s1, 0.02, 0.033, -TRW);
    c.fillStyle = 'rgb(' + dark + ')';
    c.fill();
    // the roof catches the moon
    if (k !== 'o') {
      trnBox(c, S(-0.015), S(1.015), top, top + 0.0065, -TRW - 0.002);
      c.fillStyle = 'rgb(' + edge + ')';
      c.fill();
    }
    if (px > 5) {
      if (k === 'r') {
        n = 5;
        for (j = 0; j < n; j++)
          win(0.07 + j * 0.177, 0.2 + j * 0.177, 0.053, 0.083, lit * (rnd(id * 3 + j) > 0.16 ? 1 : 0.45));
      } else if (k === 'e') {
        win(0.33, 0.67, 0.034, 0.084, lit);
        trnPoly(
          c,
          [
            [S(0.5), 0.034],
            [S(0.515), 0.034],
            [S(0.515), 0.084],
            [S(0.5), 0.084],
          ],
          -TRW,
        );
        c.fillStyle = 'rgb(' + dark + ')';
        c.fill();
        win(0.09, 0.22, 0.064, 0.078, lit * 0.6);
        win(0.78, 0.91, 0.064, 0.078, lit * 0.6);
      } else if (k === 'w') {
        // a glass dome to look at the sky
        c.beginPath();
        for (j = 0; j <= 12; j++) {
          var b = trnAt(S(0.5 - 0.36 * Math.cos((j / 12) * 3.1416)), -TRW, top + 0.044 * Math.sin((j / 12) * 3.1416));
          c[j ? 'lineTo' : 'moveTo'](b[0], b[1]);
        }
        c.closePath();
        c.fillStyle = 'rgba(' + glow + ',' + 0.62 * lit + ')';
        c.fill();
        strokes(c, edge, 0.9, Math.max(0.7, px * 0.014));
        for (j = 0; j < 4; j++) win(0.1 + j * 0.21, 0.24 + j * 0.21, 0.043, 0.06, lit * 0.85);
      } else if (k === 'a') {
        // the guard's van, with its lookout
        trnBox(c, S(0.34), S(0.66), top, 0.108, -TRW);
        c.fillStyle = 'rgb(' + body + ')';
        c.fill();
        trnBox(c, S(0.31), S(0.69), 0.108, 0.114, -TRW);
        c.fillStyle = 'rgb(' + edge + ')';
        c.fill();
        win(0.4, 0.6, 0.09, 0.103, lit);
        win(0.1, 0.27, 0.05, 0.072, lit);
        win(0.42, 0.58, 0.034, 0.072, lit * 0.8);
        win(0.73, 0.9, 0.05, 0.072, lit);
      } else {
        // an open wagon with its load
        trnPoly(
          c,
          [
            [S(0.05), top],
            [S(0.14), 0.082],
            [S(0.3), 0.088],
            [S(0.42), 0.08],
            [S(0.58), 0.092],
            [S(0.76), 0.084],
            [S(0.95), top],
          ],
          -TRW,
        );
        c.fillStyle = 'rgba(' + glow + ',' + (0.25 + 0.5 * lit) + ')';
        c.fill();
        for (j = 1; j < 5; j++) {
          trnBox(c, S(j * 0.2 - 0.008), S(j * 0.2 + 0.008), 0.033, top, -TRW);
          c.fillStyle = 'rgb(' + dark + ')';
          c.fill();
        }
      }
    } else win(0.12, 0.88, 0.05, 0.075, lit);
  }
  c.globalAlpha = 1;
}
// Under each car, its light in the water
function trnMirror(c, s0, s1, rgb, a, h) {
  var A = trnAt(s0, -TRW, -0.02),
    B = trnAt(s1, -TRW, -0.02),
    w = (A[0] - B[0]) * 0.72,
    H = h * ((A[2] + B[2]) / 2) * TRN.m;
  trnGlow(c, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + H * 0.3, w, rgb, a, H);
  trnGlow(c, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + H * 0.1, w * 0.8, rgb, a * 0.8, H * 0.5);
}
function trnEngine(c, o, tt, turn) {
  var col = ints(o.col),
    fire = mixTo('255,170,80', [255, 96, 40], UL),
    dk = 'rgb(' + mixTo(col, [17, 24, 52], 0.9) + ')',
    md = 'rgb(' + mixTo(col, [46, 60, 112], 0.8) + ')',
    hi = 'rgb(' + mixTo(col, [108, 128, 190], 0.62) + ')',
    rim = 'rgb(' + mixTo(col, [214, 226, 255], 0.45) + ')',
    lit = 0.4 + 0.6 * (1 - o.w[0]),
    d = -TRW,
    j,
    a,
    p,
    q;
  function fill(L, x, dd) {
    trnPoly(c, L, dd === undefined ? d : dd);
    c.fillStyle = x;
    c.fill();
  }
  function box(s0, s1, h0, h1, x, dd) {
    trnBox(c, s0, s1, h0, h1, dd === undefined ? d : dd);
    c.fillStyle = x;
    c.fill();
  }
  // the tender
  c.fillStyle = '#05070f';
  c.beginPath();
  [0.332, 0.36, 0.388].forEach(function (s) {
    trnDisc(c, s, 0.012, 0.011, d);
  });
  c.fill();
  box(0.316, 0.404, 0.022, 0.084, md);
  box(0.316, 0.404, 0.022, 0.034, dk);
  box(0.314, 0.406, 0.084, 0.09, rim);
  fill(
    [
      [0.322, 0.09],
      [0.336, 0.104],
      [0.362, 0.108],
      [0.386, 0.1],
      [0.398, 0.09],
    ],
    '#0a0e1d',
  );
  // the front, that looks a little towards us: the plate across the rails and the round door of the boiler
  [
    [0.014, 0.03, 0.05, dk],
    [0.002, 0.008, 0.032, md],
  ].forEach(function (b) {
    c.beginPath();
    [
      [b[0], -TRW, b[1]],
      [0.014, -TRW, b[2]],
      [0.014, TRW, b[2]],
      [b[0], TRW, b[1]],
    ].forEach(function (v, i) {
      p = trnAt(v[0], v[1], v[2]);
      c[i ? 'lineTo' : 'moveTo'](p[0], p[1]);
    });
    c.closePath();
    c.fillStyle = b[3];
    c.fill();
  });
  c.beginPath();
  for (j = 0; j < 6; j++) {
    p = trnAt(0.014, TRW * (j / 2.5 - 1), 0.032);
    q = trnAt(0.002, TRW * (j / 2.5 - 1), 0.008);
    c.moveTo(p[0], p[1]);
    c.lineTo(q[0], q[1]);
  }
  strokes(c, mixTo(col, [214, 226, 255], 0.45), 0.6, Math.max(0.8, TRN.m * 0.0018));
  // boiler, from the front to the cab
  fill(
    [
      [0.03, 0.054],
      [0.026, 0.066],
      [0.024, 0.083],
      [0.026, 0.1],
      [0.03, 0.112],
      [0.036, 0.118],
      [0.232, 0.122],
      [0.232, 0.048],
      [0.036, 0.048],
    ],
    md,
  );
  p = trnAt(0.028, 0.002, 0.083);
  q = trnAt(0.036, d, 0.118);
  a = trnAt(0.036, d, 0.048);
  c.beginPath();
  c.moveTo(q[0], q[1]);
  c.lineTo(p[0], p[1] - 0.0355 * p[2] * TRN.m);
  c.lineTo(p[0], p[1] + 0.0355 * p[2] * TRN.m);
  c.lineTo(a[0], a[1]);
  c.fillStyle = md;
  c.fill();
  c.beginPath();
  c.ellipse(p[0], p[1], 0.0175 * p[2] * TRN.m, 0.0355 * p[2] * TRN.m, 0, 0, 6.283);
  c.fillStyle = hi;
  c.fill();
  c.beginPath();
  c.ellipse(p[0], p[1], 0.0132 * p[2] * TRN.m, 0.028 * p[2] * TRN.m, 0, 0, 6.283);
  c.fillStyle = '#0c1126';
  c.fill();
  c.beginPath();
  c.ellipse(p[0], p[1], 0.0034 * p[2] * TRN.m, 0.0072 * p[2] * TRN.m, 0, 0, 6.283);
  c.fillStyle = rim;
  c.fill();
  box(0.034, 0.232, 0.048, 0.062, dk);
  box(0.034, 0.232, 0.062, 0.07, 'rgb(' + mixTo(col, [32, 43, 86], 0.85) + ')');
  box(0.034, 0.232, 0.1, 0.112, hi);
  box(0.034, 0.232, 0.106, 0.1095, rim);
  [0.072, 0.122, 0.176].forEach(function (s) {
    box(s, s + 0.0035, 0.048, 0.12, hi);
  });
  // chimney and domes
  fill(
    [
      [0.044, 0.117],
      [0.047, 0.146],
      [0.038, 0.16],
      [0.076, 0.16],
      [0.067, 0.146],
      [0.07, 0.117],
    ],
    dk,
  );
  box(0.036, 0.078, 0.158, 0.164, rim);
  [0.106, 0.156].forEach(function (s, i) {
    c.beginPath();
    for (j = 0; j <= 8; j++) {
      a = (j / 8) * 3.1416;
      p = trnAt(s - 0.017 * Math.cos(a), d, 0.117 + (i ? 0.02 : 0.026) * Math.sin(a));
      c[j ? 'lineTo' : 'moveTo'](p[0], p[1]);
    }
    c.closePath();
    c.fillStyle = hi;
    c.fill();
  });
  // the cab
  box(0.228, 0.306, 0.03, 0.15, md);
  box(0.228, 0.306, 0.03, 0.05, dk);
  fill(
    [
      [0.216, 0.15],
      [0.224, 0.162],
      [0.268, 0.168],
      [0.31, 0.162],
      [0.318, 0.15],
    ],
    rim,
  );
  box(0.24, 0.263, 0.098, 0.138, 'rgb(' + mixTo(fire, [18, 22, 44], 1 - lit) + ')');
  box(0.271, 0.296, 0.098, 0.138, 'rgb(' + mixTo(fire, [18, 22, 44], 1 - lit * 0.86) + ')');
  // running board and wheels
  box(0.008, 0.31, 0.04, 0.047, rim);
  c.fillStyle = '#05070f';
  c.beginPath();
  trnDisc(c, 0.036, 0.013, 0.0125, d);
  trnDisc(c, 0.07, 0.013, 0.0125, d);
  trnDisc(c, 0.282, 0.013, 0.0125, d);
  [0.116, 0.17, 0.224].forEach(function (s) {
    trnDisc(c, s, 0.0255, 0.0255, d);
  });
  c.fill();
  c.beginPath();
  [0.116, 0.17, 0.224].forEach(function (s) {
    var m = trnAt(s, d, 0.0255);
    c.moveTo(m[0] + 0.0215 * TRC * m[2] * TRN.m, m[1]);
    c.ellipse(m[0], m[1], 0.0215 * TRC * m[2] * TRN.m, 0.0215 * m[2] * TRN.m, 0, 0, 6.283);
    for (j = 0; j < 4; j++) {
      a = -turn + j * 0.7854;
      p = trnAt(s + Math.cos(a) * 0.021, d, 0.0255 + Math.sin(a) * 0.021);
      q = trnAt(s - Math.cos(a) * 0.021, d, 0.0255 - Math.sin(a) * 0.021);
      c.moveTo(p[0], p[1]);
      c.lineTo(q[0], q[1]);
    }
  });
  strokes(c, mixTo(col, [160, 176, 220], 0.5), 0.75, Math.max(0.8, TRN.m * 0.0016));
  // the rods that move them
  a = -turn;
  c.lineCap = 'round';
  c.beginPath();
  p = trnAt(0.116 + Math.cos(a) * 0.013, d, 0.0255 + Math.sin(a) * 0.013);
  q = trnAt(0.224 + Math.cos(a) * 0.013, d, 0.0255 + Math.sin(a) * 0.013);
  c.moveTo(p[0], p[1]);
  c.lineTo(q[0], q[1]);
  p = trnAt(0.17 + Math.cos(a) * 0.013, d, 0.0255 + Math.sin(a) * 0.013);
  q = trnAt(0.082 + Math.cos(a) * 0.013, d, 0.031);
  c.moveTo(p[0], p[1]);
  c.lineTo(q[0], q[1]);
  strokes(c, '214,226,255', 0.9, Math.max(1.2, TRN.m * 0.0042));
  box(0.05, 0.088, 0.024, 0.041, md);
  if (UL > 0.02) {
    // Ultracode: the fire is let loose
    c.globalCompositeOperation = 'lighter';
    p = trnAt(0.268, d, 0.05);
    trnGlow(c, p[0], p[1], TRN.m * (0.09 + 0.012 * Math.sin(tt * 17)), '255,110,40', 0.7 * UL);
    c.globalCompositeOperation = 'source-over';
  }
}
// Claude: the lamp at the front, and its beam
function trnLamp(c, o) {
  var p = trnAt(0.012, -0.004, 0.128),
    m = TRN.m,
    w = o.w,
    k = 0.35 * w[0] + 0.75 * w[1] + w[2] + 0.8 * w[3] + 0.9 * w[4] + w[5],
    beat = 1 + 0.07 * Math.sin(run('trnB', (1.4 + 2 * w[1] + 3 * w[2] + 6 * w[4]) * sc)),
    col = ints(o.col),
    L = o.W - p[0] + m * 0.1,
    y = p[1] + m * 0.055,
    g;
  c.globalCompositeOperation = 'lighter';
  g = c.createLinearGradient(p[0], 0, p[0] + L, 0);
  g.addColorStop(0, 'rgba(' + mixTo(col, [255, 244, 214], 0.55) + ',' + 0.62 * k + ')');
  g.addColorStop(0.35, 'rgba(' + col + ',' + 0.24 * k + ')');
  g.addColorStop(1, 'rgba(' + col + ',0)');
  c.fillStyle = g;
  // two cones, one inside the other, so that it has no edge
  [
    [0.13, 0.2, 0.45],
    [0.07, 0.12, 0.65],
  ].forEach(function (z) {
    c.globalAlpha = z[2];
    c.beginPath();
    c.moveTo(p[0], p[1] - m * 0.01);
    c.lineTo(p[0] + L, y - m * z[0]);
    c.lineTo(p[0] + L, y + m * z[1]);
    c.lineTo(p[0], p[1] + m * 0.01);
    c.fill();
  });
  c.globalAlpha = 1;
  // on the water
  trnGlow(c, p[0] + m * 0.2, TRN.y + m * 0.36, m * 0.3, col, 0.3 * k, m * 0.05);
  trnGlow(c, p[0], p[1], m * 0.2 * beat, col, 0.3 + 0.5 * k);
  trnGlow(c, p[0], p[1], m * 0.075 * beat, mixTo(col, [255, 255, 255], 0.5), 0.5 + 0.5 * k);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(p[0], p[1], m * 0.0145 * beat, 0, 6.283);
  c.fill();
}
function trnSteam(c, o, v, tt) {
  var j,
    u,
    p,
    n = SAVE ? 16 : 30,
    ph = run('trnP', (0.16 + 0.5 * v) * sc),
    len = 0.1 + 2.2 * v,
    up = 0.3 - 0.15 * Math.min(1, v),
    col = mixTo(o.col, [150, 162, 205], 0.62);
  c.globalCompositeOperation = 'lighter';
  for (j = 0; j < n; j++) {
    u = (j / n + ph) % 1;
    p = trnAt(
      0.057 + len * Math.pow(u, 1.15),
      0.02 + 0.1 * u * rnd(j + 5),
      0.166 + up * Math.pow(u, 0.75) + 0.016 * Math.sin(u * 9 + j * 2 + tt * 0.8 * sc) * u,
    );
    trnGlow(
      c,
      p[0],
      p[1],
      TRN.m * (0.02 + 0.115 * Math.pow(u, 0.7)) * Math.sqrt(p[2]),
      col,
      0.3 * Math.min(1, u * 9) * Math.pow(1 - u, 1.2),
    );
  }
  c.globalCompositeOperation = 'source-over';
}

// ---------- the line ----------
// calls f for each thing that repeats along the track, every `step`
function trnEvery(step, from, to, f) {
  var a = TRN.S % step,
    s = from - ((((from - a) % step) + step) % step);
  for (; s < to; s += step) if (s >= from - step) f(s, Math.round((s - TRN.S) / step));
}
function trnTrack(c, d, a) {
  var m = TRN.m,
    A = trnAt(-1.1, d, 0),
    B = trnAt(14, d, 0);
  // the bank it runs on
  trnPoly(
    c,
    [
      [-1.1, 0],
      [14, 0],
      [14, -0.02],
      [-1.1, -0.02],
    ],
    d - TRW * 1.25,
  );
  c.fillStyle = 'rgba(5,8,18,' + a + ')';
  c.fill();
  c.beginPath();
  trnEvery(0.05, -0.75, d > 0.3 ? 0 : 3.6, function (s) {
    var p = trnAt(s, d - TRW * 1.3, 0),
      q = trnAt(s, d + TRW * 1.1, 0);
    c.moveTo(p[0], p[1]);
    c.lineTo(q[0], q[1]);
  });
  strokes(c, '44,52,84', 0.75 * a, m * 0.003);
  c.beginPath();
  [-0.72, 0.72].forEach(function (u) {
    A = trnAt(-0.8, d + TRW * u, 0.003);
    B = trnAt(14, d + TRW * u, 0.003);
    c.moveTo(A[0], A[1]);
    c.lineTo(B[0], B[1]);
  });
  strokes(c, mixTo(main.col, [170, 186, 230], 0.55), 0.62 * a, m * 0.0022);
}
function trnPoles(c, a) {
  var P = [],
    m = TRN.m;
  trnEvery(0.95, -0.95, 9, function (s) {
    P.push(s);
  });
  c.lineCap = 'butt';
  P.forEach(function (s) {
    var b = trnAt(s, 0.17, -0.01),
      t = trnAt(s, 0.17, 0.33),
      z = b[2];
    c.beginPath();
    c.moveTo(b[0], b[1]);
    c.lineTo(t[0], t[1]);
    [0.31, 0.285].forEach(function (h) {
      var l = trnAt(s, 0.135, h),
        r = trnAt(s, 0.205, h);
      c.moveTo(l[0], l[1]);
      c.lineTo(r[0], r[1]);
    });
    strokes(c, '9,13,29', a, m * 0.0062 * z);
  });
  c.beginPath();
  P.forEach(function (s, i) {
    if (!i) return;
    [
      [0.137, 0.318],
      [0.203, 0.318],
      [0.137, 0.293],
    ].forEach(function (w) {
      var A = trnAt(P[i - 1], w[0], w[1]),
        M = trnAt((P[i - 1] + s) / 2, w[0], w[1] - 0.075),
        B = trnAt(s, w[0], w[1]);
      c.moveTo(A[0], A[1]);
      c.quadraticCurveTo(M[0], M[1], B[0], B[1]);
    });
  });
  strokes(c, '92,106,150', 0.34 * a, Math.max(0.6, m * 0.0011));
}
// Glints on the water, that run past
function trnWater(c, o, v, tt) {
  var j,
    s,
    d,
    p,
    q,
    l,
    m = TRN.m,
    n = SAVE ? 50 : 110,
    mx = o.cx + TRM[0] * o.mn,
    f = Math.max(0.05, Math.min(1, CUd)),
    b = [[], []];
  // the path of the moon
  c.fillStyle = CUd > 0.75 ? 'rgba(255,206,140,1)' : 'rgba(206,220,255,1)';
  for (j = 0; j < 26; j++) {
    q = j / 26;
    l = m * (0.012 + 0.085 * q) * (0.45 + 0.55 * Math.sin(tt * (1.1 + rnd(j)) * sc + j * 2.1)) * (0.4 + 0.6 * f);
    if (l <= 0) continue;
    c.globalAlpha = (0.05 + 0.32 * f) * (1 - q * 0.8);
    c.fillRect(
      mx - l + m * 0.012 * Math.sin(j * 3 + tt * 0.7 * sc),
      TRN.y + m * (0.012 + 0.34 * Math.pow(q, 1.35)),
      l * 2,
      m * 0.0022 * (1 + q),
    );
  }
  c.globalAlpha = 1;
  for (j = 0; j < n; j++) {
    d = j % 3 ? -0.14 - 0.56 * rnd(j + 11) : 0.3 + 3.4 * rnd(j + 11);
    s = ((rnd(j + 31) * 7 + TRN.S) % 7) - 0.8;
    l = 0.02 + 0.05 * rnd(j) + 0.22 * v;
    p = trnAt(s, d, -0.03);
    q = trnAt(s + l, d, -0.03);
    if (p[0] < 0 || q[0] > o.W || p[1] > o.H) continue;
    b[j % 2].push(p, q);
  }
  b.forEach(function (L, z) {
    c.beginPath();
    for (j = 0; j < L.length; j += 2) {
      c.moveTo(L[j][0], L[j][1]);
      c.lineTo(L[j + 1][0], L[j + 1][1]);
    }
    strokes(c, z ? ints(o.col) : '150,172,226', z ? 0.12 + 0.2 * Math.min(1, v) : 0.16, m * 0.0019);
  });
}

// The water breaks what it mirrors
function trnRipple(c, tt, v) {
  var j, p, q, s, d;
  c.beginPath();
  for (j = 0; j < 90; j++) {
    d = -0.05 - 0.17 * rnd(j + 71);
    s = ((rnd(j + 131) * 5 + TRN.S + 0.02 * tt * sc) % 5) - 0.3;
    p = trnAt(s, d, -0.03);
    q = trnAt(s + 0.05 + 0.1 * rnd(j + 7) + 0.1 * v, d, -0.03);
    c.moveTo(p[0], p[1]);
    c.lineTo(q[0], q[1]);
  }
  strokes(c, '7,12,30', 0.6, TRN.m * 0.003);
}

// ---------- what it meets ----------
// Something that is ahead, comes while its state lasts and stays behind when it ends. Gives how far along the track it is
function trnMeet(M, on, dt, far) {
  var v = rm ? 1 : dt;
  if (on) {
    if (M[1] > 0) M[0] = M[1] = 0;
    M[0] = Math.min(1, M[0] + v * 0.62);
  } else if (M[0] > 0) {
    M[1] = Math.min(1, M[1] + v * 0.5);
    if (M[1] >= 1) M[0] = M[1] = 0;
  }
  return -far * Math.pow(1 - M[0], 2.4) + far * 2.2 * Math.pow(M[1], 1.9);
}
function trnSignal(c, o, s, tt) {
  var d = -0.02,
    m = TRN.m,
    b = trnAt(s, d, -0.02),
    t = trnAt(s, d, 0.4),
    z = b[2],
    go = TRN.stop[1] > 0,
    on = go ? 1 : 0.72 + 0.28 * Math.sin(tt * 6 * sc),
    r = 0.047 * z * m,
    red = trnAt(s, d, 0.345),
    grn = trnAt(s, d, 0.228),
    L = go ? grn : red,
    col = go ? '96,240,160' : '255,58,44';
  if (b[0] > o.W + m * 0.4 || z > 6) return;
  c.lineCap = 'butt';
  c.beginPath();
  c.moveTo(b[0], b[1]);
  c.lineTo(t[0], t[1]);
  strokes(c, '7,10,22', 1, m * 0.017 * z);
  c.beginPath();
  c.moveTo(b[0] - m * 0.003 * z, b[1]);
  c.lineTo(t[0] - m * 0.003 * z, t[1]);
  strokes(c, col, 0.5, m * 0.0022 * z);
  c.fillStyle = '#060913';
  c.beginPath();
  c.arc(red[0], red[1], r * 1.42, 3.1416, 0);
  c.arc(grn[0], grn[1], r * 1.42, 0, 3.1416);
  c.closePath();
  c.fill();
  strokes(c, mixTo(col, [150, 164, 210], 0.6), 0.6, m * 0.0026 * z);
  [red, grn].forEach(function (p) {
    c.fillStyle = p === L ? 'rgb(' + col + ')' : p === red ? '#2a1016' : '#0c221c';
    c.beginPath();
    c.arc(p[0], p[1], r, 0, 6.283);
    c.fill();
  });
  c.globalCompositeOperation = 'lighter';
  trnGlow(c, L[0], L[1], r * (5.4 + 1.2 * on), col, 0.62 * on);
  trnGlow(c, L[0], L[1], r * 2.1, mixTo(col, [255, 255, 255], 0.4), 0.8 * on);
  // it dyes the water, down to our feet
  trnGlow(c, L[0], TRN.y + m * 0.44, m * 0.17, col, 0.6 * on, m * 0.2);
  trnGlow(c, L[0] - m * 0.3, TRN.y + m * 0.38, m * 0.72, col, 0.34 * on, m * 0.12);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = 'rgba(255,244,236,' + 0.92 * on + ')';
  c.beginPath();
  c.arc(L[0], L[1], r * 0.5, 0, 6.283);
  c.fill();
}
function trnStation(c, o, s) {
  var m = TRN.m,
    a = s - 0.16,
    b = s + 1.62,
    col = ints(o.col),
    now = new Date(),
    warm = '255,214,150',
    j,
    p,
    q,
    r,
    w;
  function quad(L, x) {
    c.beginPath();
    L.forEach(function (v, i) {
      p = trnAt(v[0], v[1], v[2]);
      c[i ? 'lineTo' : 'moveTo'](p[0], p[1]);
    });
    c.closePath();
    c.fillStyle = x;
    c.fill();
  }
  if (trnAt(b, 0.1, 0)[0] > o.W + m * 0.2) return;
  a = Math.max(-1.05, a);
  if (b <= a) return;
  // platform, the wall at the back and the canopy
  quad(
    [
      [a, 0.09, -0.02],
      [b, 0.09, -0.02],
      [b, 0.09, 0.026],
      [a, 0.09, 0.026],
    ],
    '#0d1530',
  );
  quad(
    [
      [a, 0.09, 0.026],
      [b, 0.09, 0.026],
      [b, 0.46, 0.026],
      [a, 0.46, 0.026],
    ],
    '#1a2650',
  );
  quad(
    [
      [a, 0.46, 0.026],
      [b, 0.46, 0.026],
      [b, 0.46, 0.25],
      [a, 0.46, 0.25],
    ],
    '#121c3e',
  );
  for (j = 0; j < 9; j++) {
    w = s + 0.02 + j * 0.175;
    if (w < a) continue;
    quad(
      [
        [w, 0.458, 0.07],
        [w, 0.458, 0.185],
        [w + 0.1, 0.458, 0.185],
        [w + 0.1, 0.458, 0.07],
      ],
      'rgba(' + mixTo(warm, [18, 28, 62], j % 4 === 2 ? 0.75 : 0.2) + ',1)',
    );
  }
  for (j = 0; j < 6; j++) {
    w = s + 0.02 + j * 0.3;
    if (w < a) continue;
    p = trnAt(w, 0.16, 0.026);
    q = trnAt(w, 0.16, 0.268);
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.lineTo(q[0], q[1]);
    strokes(c, '8,12,28', 1, m * 0.009 * p[2]);
  }
  quad(
    [
      [a, 0.06, 0.262],
      [b, 0.06, 0.262],
      [b, 0.5, 0.33],
      [a, 0.5, 0.33],
    ],
    '#0b1229',
  );
  quad(
    [
      [a, 0.06, 0.248],
      [b, 0.06, 0.248],
      [b, 0.06, 0.264],
      [a, 0.06, 0.264],
    ],
    'rgb(' + mixTo(col, [24, 36, 74], 0.35) + ')',
  );
  // its lamps
  c.globalCompositeOperation = 'lighter';
  for (j = 0; j < 6; j++) {
    w = s + 0.17 + j * 0.3;
    if (w < a) continue;
    p = trnAt(w, 0.14, 0.225);
    trnGlow(c, p[0], p[1], m * 0.1 * p[2], warm, 0.55);
    trnGlow(c, p[0], p[1], m * 0.022 * p[2], '255,246,224', 1);
    q = trnAt(w, 0.24, 0.026);
    trnGlow(c, q[0], q[1], m * 0.13 * q[2], warm, 0.34, m * 0.03 * q[2]);
    q = trnAt(w, -0.1, -0.02);
    trnGlow(c, q[0], q[1] + m * 0.05, m * 0.05, warm, 0.26, m * 0.11);
  }
  c.globalCompositeOperation = 'source-over';
  // the clock tells the time
  w = s + 0.2;
  if (w > a) {
    p = trnAt(w, 0.05, 0.36);
    r = m * 0.05 * p[2];
    q = trnAt(w, 0.05, 0.264);
    c.beginPath();
    c.moveTo(q[0], q[1]);
    c.lineTo(p[0], p[1]);
    strokes(c, '8,12,28', 1, m * 0.012 * p[2]);
    c.globalCompositeOperation = 'lighter';
    trnGlow(c, p[0], p[1], r * 2.6, col, 0.6);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#f4f1e4';
    c.beginPath();
    c.arc(p[0], p[1], r, 0, 6.283);
    c.fill();
    strokes(c, '10,15,34', 1, r * 0.2);
    c.beginPath();
    for (j = 0; j < 12; j++) {
      q = j * 0.5236;
      c.moveTo(p[0] + Math.cos(q) * r * 0.7, p[1] + Math.sin(q) * r * 0.7);
      c.lineTo(p[0] + Math.cos(q) * r * 0.82, p[1] + Math.sin(q) * r * 0.82);
    }
    [
      [((now.getHours() % 12) + now.getMinutes() / 60) * 0.5236, 0.42],
      [now.getMinutes() * 0.10472, 0.66],
    ].forEach(function (z) {
      c.moveTo(p[0], p[1]);
      c.lineTo(p[0] + Math.sin(z[0]) * r * z[1], p[1] - Math.cos(z[0]) * r * z[1]);
    });
    c.lineCap = 'round';
    strokes(c, '16,22,44', 1, r * 0.09);
  }
}
// In the tunnel, from s0 to s1, there is rock instead of night
function trnTunnel(c, o, s0, s1, tt, v) {
  var W = o.W,
    H = o.H,
    m = TRN.m,
    A = trnAt(s0, 0.15, 0),
    B = trnAt(s1, 0.15, 0),
    A1 = trnAt(s0, -0.75, -0.02),
    B1 = trnAt(s1, -0.75, -0.02),
    g,
    j,
    p;
  function edge(P, Q, go) {
    c[go ? 'lineTo' : 'moveTo'](P[0], 0);
    c.lineTo(P[0], P[1]);
    c.lineTo(Q[0], Math.max(H, Q[1]));
  }
  c.save();
  c.beginPath();
  edge(A, A1);
  c.lineTo(B1[0], Math.max(H, B1[1]));
  c.lineTo(B[0], B[1]);
  c.lineTo(B[0], 0);
  c.closePath();
  g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#04060d');
  g.addColorStop(0.5, '#141a2e');
  g.addColorStop(0.62, '#0d1120');
  g.addColorStop(1, '#05070f');
  c.fillStyle = g;
  c.fill();
  c.clip();
  // the ribs that hold it, and its lamps
  trnEvery(0.34, -1.1, 6, function (s) {
    var p = trnAt(s, 0.15, 0),
      q = trnAt(s, 0.1, 0.42),
      z = trnAt(s, -0.5, 0.8);
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.quadraticCurveTo(p[0], (p[1] + q[1]) / 2, q[0], q[1]);
    c.lineTo(z[0], z[1]);
    strokes(c, '46,56,92', 0.7, m * 0.02 * p[2]);
  });
  c.globalCompositeOperation = 'lighter';
  trnEvery(0.68, -1.1, 6, function (s) {
    var p = trnAt(s + 0.17, 0.14, 0.27),
      q = trnAt(s + 0.17 + 0.2 * v, 0.14, 0.27),
      f = trnAt(s + 0.17, -0.1, 0);
    trnGlow(c, p[0], p[1], m * 0.16 * p[2], '255,190,110', 0.5);
    trnGlow(
      c,
      (p[0] + q[0]) / 2,
      p[1],
      Math.abs(p[0] - q[0]) / 2 + m * 0.014 * p[2],
      '255,232,190',
      0.95,
      m * 0.014 * p[2],
    );
    trnGlow(c, f[0], f[1] + m * 0.02, m * 0.17 * f[2], '255,190,110', 0.2, m * 0.045 * f[2]);
  });
  c.restore();
  // a shaft in the vault, to go on seeing the moon
  p = [o.cx + TRM[0] * m, o.cy + TRM[1] * m, (TRM[2] + 0.05) * m];
  if (B[0] < p[0] - p[2] && A[0] > p[0] + p[2]) {
    c.fillStyle = '#0b1430';
    c.beginPath();
    c.arc(p[0], p[1], p[2], 0, 6.283);
    c.fill();
    strokes(c, '46,56,92', 1, m * 0.016);
    trnMoon(c, o, 1);
  }
  // its mouths, of cut stone
  [s0 > -1.2 ? s0 : null, s1 < 9 ? s1 : null].forEach(function (s) {
    if (s === null) return;
    var P = [],
      z = trnAt(s, 0, 0)[2];
    for (j = 0; j <= 14; j++) {
      g = 3.1416 * (j / 14);
      P.push(trnAt(s, 0.03 + 0.14 * Math.cos(g), 0.16 + 0.15 * Math.sin(g)));
    }
    P.unshift(trnAt(s, 0.17, -0.02));
    P.push(trnAt(s, -0.11, -0.02));
    path(c, P);
    c.lineCap = 'butt';
    c.lineJoin = 'round';
    strokes(c, '84,96,140', 1, m * 0.034 * z);
    strokes(c, '30,38,66', 1, m * 0.022 * z);
  });
}

// ---------- the scene ----------
function trnMain(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    mn = o.mn,
    half = o.W / mn / 2,
    v = 0.018 * w[0] + 0.26 * w[1] + 1.05 * w[2] + 0.62 * w[5],
    key = [o.W, o.H, res(), mn].join(),
    col = ints(o.col),
    age = tt - o.pulse,
    lit,
    s,
    q,
    j,
    l;
  TRN.m = mn;
  TRN.x = o.cx + mn * Math.max(0.1, Math.min(0.4, half - 0.45));
  TRN.y = o.cy - 0.06 * mn;
  WORLD[SKIN].core[0] = (TRN.x - o.cx) / mn - 0.17;
  if (TRN.key !== key) {
    TRN.key = key;
    TRN.sky = trnSky(o);
    TRN.hills = trnHills(o);
  }
  TRN.S += v * sc * dt;
  if (o.st === 5) {
    if (TRN.out > 0) TRN.in = TRN.out = 0;
    TRN.in = rm ? 1 : Math.min(1, TRN.in + dt * 0.85);
  } else if (TRN.in > 0) {
    TRN.out = rm ? 1 : Math.min(1, TRN.out + dt * 0.7);
    if (TRN.out >= 1) TRN.in = TRN.out = 0;
  }
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  if (!(TRN.in >= 1 && !TRN.out)) {
    // the night
    c.drawImage(TRN.sky, 0, 0, o.W, o.H);
    c.globalCompositeOperation = 'lighter';
    trnGlow(
      c,
      TRN.x - mn * 0.1,
      TRN.y,
      mn * (0.95 + 0.25 * w[2]),
      col,
      0.16 + 0.3 * w[2] + 0.14 * w[3] + 0.3 * w[4],
      mn * (0.2 + 0.1 * w[2]),
    );
    c.globalCompositeOperation = 'source-over';
    trnAurora(c, o, w[1]);
    trnMoon(c, o, 1);
    trnRange(c, o, TRN.hills[0], 0.012);
    trnRange(c, o, TRN.hills[1], 0.045);
    trnWater(c, o, v, tt);
  }
  q = trnMeet(TRN.home, o.st === 3, dt, 1.9);
  if (TRN.home[0]) trnStation(c, o, q);
  else trnPoles(c, 1);
  if (TRN.in > 0)
    trnTunnel(
      c,
      o,
      TRN.out > 0 ? -1.25 + 11 * Math.pow(TRN.out, 2.2) : -1.25,
      -1.25 + 11 * Math.pow(TRN.in, 2.2),
      tt,
      v,
    );

  // a wave runs along the water when the state changes
  if (age < 1.6 && !(TRN.in > 0)) {
    c.beginPath();
    c.ellipse(TRN.x, TRN.y + mn * 0.3, mn * (0.1 + age * 0.7), mn * (0.02 + age * 0.12), -0.14, 0, 6.283);
    strokes(c, col, 0.5 * o.pa * (1 - age / 1.6), mn * 0.003);
  }
  TRN.cars = trnCars(o, tt);
  lit = 0.42 * w[0] + 0.7 * w[1] + w[2] + w[3] + 0.6 * w[4] + 0.9 * w[5];
  // the water first, then the train over it, from the last car to the first
  c.globalCompositeOperation = 'lighter';
  if (TRN.in < 1 || TRN.out > 0)
    TRN.cars.forEach(function (L) {
      trnMirror(c, L[1], L[2], KC[L[0].k], 0.6 * L[3] * lit * (L[0].f === '!' ? 0.2 : 1), 0.13);
    });
  trnMirror(c, 0.23, 0.31, '255,170,90', 0.5 * lit, 0.15);
  trnMirror(c, -0.05, 0.4, col, 0.16 + 0.2 * lit, 0.16);
  c.globalCompositeOperation = 'source-over';
  if (TRN.in < 1 || TRN.out > 0) trnRipple(c, tt, v);
  trnTrack(c, 0, 1);
  if (o.w[4] < 0.98) trnSteam(c, o, v, tt);
  for (j = TRN.cars.length - 1; j >= 0; j--) {
    s = TRN.cars[j];
    q = lit;
    if (s[0].f === '~') q = 0.62 + 0.38 * Math.sin(tt * 7 * sc);
    // thinking, a light goes through the train from end to end
    else if (w[1] > 0.02)
      q = lit * (1 - 0.55 * w[1]) + w[1] * 0.62 * Math.pow(0.5 + 0.5 * Math.sin(s[1] * 5.2 - tt * 3.1 * sc), 4);
    trnCar(c, s[0].k, KC[s[0].k], s[1], s[2], s[3], q, s[0].f === '!', tt, s[0].n);
  }
  q = run('trnW', Math.min(11, v * 34) * sc);
  trnEngine(c, o, tt, q);
  if (o.w[4] >= 0.98) trnSteam(c, o, 0, tt);
  trnLamp(c, o);
  // it brakes hard
  if (w[4] > 0.02 && age < 1.1 && o.st === 4 && !rm) {
    c.globalCompositeOperation = 'lighter';
    c.beginPath();
    for (j = 0; j < 34; j++) {
      q = (age * (2 + rnd(j)) + rnd(j + 50)) % 1;
      s = trnAt(
        [0.116, 0.17, 0.224][j % 3] - q * 0.12 * (0.4 + rnd(j + 9)),
        -TRW,
        0.004 + q * (1 - q) * 0.12 * rnd(j + 20),
      );
      c.moveTo(s[0], s[1]);
      c.lineTo(s[0] - mn * 0.012 * (1 - q), s[1] + mn * 0.003);
    }
    strokes(c, '255,206,120', 0.9 * (1 - age / 1.1), mn * 0.0026);
    c.globalCompositeOperation = 'source-over';
  }
  // Ultracode, and work: sparks from the chimney
  if ((UL > 0.02 || w[2] > 0.3) && !rm) {
    c.globalCompositeOperation = 'lighter';
    c.beginPath();
    for (j = 0; j < 26; j++) {
      q = (rnd(j) + run('trnF', 0.9 * sc)) % 1;
      s = trnAt(0.057 + q * 0.75 * (0.5 + rnd(j + 4)), 0.03, 0.17 + 0.2 * Math.pow(q, 0.6) * (0.3 + rnd(j + 8)));
      l = mn * 0.0024 * (1 - q) * (1 + UL);
      c.moveTo(s[0] + l, s[1]);
      c.arc(s[0], s[1], l, 0, 6.283);
    }

    c.fillStyle = 'rgba(255,176,90,' + Math.min(1, 0.5 * w[2] + UL) + ')';
    c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  q = trnMeet(TRN.stop, o.st === 4, dt, 1.0);
  if (TRN.stop[0]) trnSignal(c, o, q - 0.16, tt);
  // the track of the subagents, in front
  if (planets.length) trnTrack(c, -0.24, 1);
  if (planets.length > 3) trnTrack(c, 1.15, 0.7);
}

// ---------- the calls and the subagents ----------
function trnSpot(s, cx, cy) {
  for (var i = 0; i < TRN.cars.length; i++)
    if (TRN.cars[i][0] === s) {
      var m = (TRN.cars[i][1] + TRN.cars[i][2]) / 2,
        p = trnAt(m, -TRW, 0.055);
      return [p[0], p[1], Math.max(8, 0.066 * p[2] * TRN.m)];
    }
  return [cx, cy, 0];
}
// The cars are drawn with the train: here only what broke
function trnChip(c, x, y, h, rgb, dim, s) {
  if (s.f !== '!') return;
  h = Math.min(h * 0.42, main.mn * 0.02);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - h, y - h);
  c.lineTo(x + h, y + h);
  c.moveTo(x + h, y - h);
  c.lineTo(x - h, y + h);
  strokes(c, '20,6,10', 0.7, h * 0.62);
  strokes(c, '255,80,62', 1, h * 0.36);
}
// Three in front, and beyond the train when there are more
function trnSeat(j, n, cx, cy, mn, tt, p) {
  var front = n <= 3 || j % 2 === 0,
    i = n <= 3 ? j : j >> 1,
    of = n <= 3 ? n : front ? Math.ceil(n / 2) : n >> 1,
    d = front ? -0.24 : 1.15,
    drift = 0.022 * Math.sin(tt * 0.23 * sc + p.sq * 2.4),
    // evenly spaced on the screen, not along the track
    X = front
      ? 0.1 - ((i + 0.5) / of) * Math.min(1.15, 0.42 * of)
      : -0.36 - ((i + 0.5) / of) * Math.min(0.88, 0.3 * of), // clear of the engine
    s,
    q;
  X = Math.max(-(TRN.x - 0.09 * mn) / mn, X + drift);
  // the s that lands on that X
  s = (d * TRS - X * (1 + d * TRC)) / (TRC + X * TRS);
  q = trnAt(s, d, front ? 0.04 : 0.05);
  return [q[0], q[1], 0.036 * Math.pow(q[2], front ? 1 : 0.6) * mn, 1.35];
}
// A railcar with its lights on, and its calls behind it
function trnBody(c, x, y, R, k, col, d, tt, ph) {
  var L = (d.calls || []).slice(-5),
    lit = d.st === 0 ? 0.4 : d.st === 1 ? 0.65 + 0.3 * Math.sin(tt * 3 * sc + ph) : 1,
    red = d.st === 4,
    dn = -0.15, // the slope of the track
    j,
    g;
  function box(x0, x1, y0, y1, fill) {
    c.beginPath();
    c.moveTo(x + x0 * R, y + (y0 + x0 * -dn) * R);
    c.lineTo(x + x1 * R, y + (y0 + x1 * -dn) * R);
    c.lineTo(x + x1 * R, y + (y1 + x1 * -dn) * R);
    c.lineTo(x + x0 * R, y + (y1 + x0 * -dn) * R);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  // its light in the water
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.5 * lit;
  c.drawImage(puff(col), x - R * 1.9, y + R * 0.7, R * 3.8, R * 2.7);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  L.forEach(function (z, i) {
    var at = -2.05 - (L.length - 1 - i) * 0.98,
      rgb = KC[z.charAt(0)] || KC.o,
      bad = z.charAt(1) === '!',
      on = z.charAt(1) === '~' ? 0.55 + 0.45 * Math.sin(tt * 7 * sc) : 1;
    box(at - 0.42, at + 0.42, -0.28, 0.72, bad ? 'rgb(52,20,28)' : 'rgb(' + mixTo(rgb, [12, 16, 34], 0.42) + ')');
    box(
      at - 0.28,
      at + 0.28,
      0,
      0.32,
      bad ? 'rgb(255,80,62)' : 'rgba(' + mixTo(rgb, [255, 255, 255], 0.45) + ',' + on + ')',
    );
  });
  c.fillStyle = '#05070f';
  c.beginPath();
  [-1, -0.55, 0.55, 1].forEach(function (u) {
    c.moveTo(x + (u + 0.24) * R, y + (0.86 - u * dn) * R);
    c.arc(x + u * R, y + (0.86 - u * dn) * R, 0.24 * R, 0, 6.283);
  });
  c.fill();
  box(-1.4, 1.36, -0.82, 0.74, 'rgb(' + mixTo(col, [12, 16, 34], 0.5) + ')');
  box(-1.4, 1.36, 0.4, 0.74, 'rgb(' + mixTo(col, [8, 11, 26], 0.76) + ')');
  box(-1.48, 1.44, -1, -0.8, 'rgb(' + mixTo(col, [255, 255, 255], 0.3) + ')');
  for (j = 0; j < 4; j++)
    box(-1.18 + j * 0.62, -0.74 + j * 0.62, -0.5, 0.12, 'rgba(' + mixTo(col, [255, 246, 222], 0.6) + ',' + lit + ')');
  c.globalCompositeOperation = 'lighter';
  puffAt2(
    c,
    x + 1.45 * R,
    y + (0.25 - 1.45 * dn) * R,
    R * (red ? 2.4 : 1.5),
    red ? '255,70,50' : col,
    red ? 0.6 + 0.4 * Math.sin(tt * 9 * sc) : 0.55 * lit,
  );
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(x + 1.38 * R, y + (0.25 - 1.38 * dn) * R, R * 0.17, 0, 6.283);
  c.fill();
  // another session: a train of its own, with its steam
  if (d.ses)
    for (j = 0; j < 7; j++) {
      g = (j / 7 + tt * 0.35 * sc + ph) % 1;
      puffAt2(
        c,
        x + (0.9 - g * 3) * R,
        y - (1.2 + g * 1.3) * R,
        R * (0.35 + 0.8 * g),
        mixTo(col, [200, 210, 240], 0.5),
        0.55 * (1 - g),
      );
    }
}
function puffAt2(c, x, y, r, col, a) {
  c.globalAlpha = Math.max(0, Math.min(1, a));
  c.drawImage(puff(col), x - r, y - r, r * 2, r * 2);
  c.globalAlpha = 1;
}
// The context, round the moon
function trnRing(c, cx, cy) {
  var m = main.mn,
    x = cx + TRM[0] * m,
    y = cy + TRM[1] * m,
    r = (TRM[2] + 0.03) * m,
    j,
    a;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(x, y, r, 0, 6.283);
  strokes(c, '214,226,255', 0.16, m * 0.0045);
  c.beginPath();
  for (j = 0; j < 10; j++) {
    a = j * 0.62832 - 1.5708;
    c.moveTo(x + Math.cos(a) * (r + m * 0.008), y + Math.sin(a) * (r + m * 0.008));
    c.lineTo(x + Math.cos(a) * (r + m * 0.014), y + Math.sin(a) * (r + m * 0.014));
  }
  strokes(c, '214,226,255', 0.3, m * 0.002);
  if (CUd > 0.004) {
    c.beginPath();
    c.arc(x, y, r, -1.5708, -1.5708 + 6.2831 * CUd);
    strokes(c, CUd > 0.75 ? '255,190,60' : ints(main.col), 0.95, m * 0.0075);
  }
}
// The end: it has arrived, and every car lets go of a paper lantern in its colour
function trnFin(c, cx, cy, mn, age, tt) {
  var out = 1 - ramp(age, 6, 8);
  stars.forEach(function (s, i) {
    var n = stars.length,
      f = age - FIN - 0.35 - ((n - 1 - i) / Math.max(1, n)) * 1.2,
      u,
      x,
      y,
      r,
      a,
      bad = s.f === '!';
    if (f <= 0 || !s.x || bad) return;
    u = 1 - Math.exp(-f * 0.42);
    x =
      s.x +
      Math.sin(tt * 0.9 + s.n * 2.3) * mn * 0.012 * Math.min(1, f) +
      (main.W * (0.12 + 0.78 * rnd(s.n + 4)) - s.x) * 0.72 * u; // they spread over the whole sky
    y = s.y - (0.16 + 0.4 * rnd(s.n + 70)) * mn * u * 1.25;
    r = mn * (0.012 + 0.012 * rnd(s.n + 31)) * Math.min(1, f * 2.2) * (1 - 0.25 * u);
    a = out * Math.min(1, f * 3);
    c.globalCompositeOperation = 'lighter';
    puffAt(c, x, y, r * 4.2, KC[s.k], 0.55 * a);
    puffAt(c, x, 2 * (cy + mn * 0.05) - y + mn * 0.1, r * 2.2, KC[s.k], 0.26 * a, r * 5);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = a * finO;
    c.fillStyle = 'rgb(' + mixTo(KC[s.k], [255, 240, 205], 0.35) + ')';
    c.beginPath();
    c.moveTo(x - r * 0.62, y + r);
    c.quadraticCurveTo(x - r * 1.15, y - r * 0.5, x - r * 0.5, y - r * 1.15);
    c.quadraticCurveTo(x, y - r * 1.45, x + r * 0.5, y - r * 1.15);
    c.quadraticCurveTo(x + r * 1.15, y - r * 0.5, x + r * 0.62, y + r);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,250,232,.95)';
    c.beginPath();
    c.ellipse(x, y + r * 0.55, r * 0.34, r * 0.42, 0, 0, 6.283);
    c.fill();
    c.globalAlpha = finO;
  });
}
theme('train', {
  es: 'Tren nocturno',
  en: 'Night train',
  states: [
    [104, 134, 204],
    [158, 132, 252],
    [255, 170, 92],
    [120, 222, 172],
    [255, 92, 70],
    [126, 196, 236],
  ],
  calls: {
    r: '112,176,255',
    e: '255,168,82',
    b: '104,216,148',
    w: '190,146,255',
    a: '255,122,170',
    o: '206,212,226',
  },
  main: trnMain,
  chip: trnChip,
  body: trnBody,
  spot: trnSpot,
  seat: trnSeat,
  ring: trnRing,
  core: [0.22, 0.12, 0.15],
  fin: trnFin,
  zoom: 0.6,
  halo: 0.12,
  hot: 0.35,
  pic: 20,
});
