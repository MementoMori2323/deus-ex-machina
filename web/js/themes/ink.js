// Ink: long brush strokes on dark paper that run dry behind the hand
var INK = { sp: [], pulse: -9, ens: -9 };
// path: fn(u) gives a point; the stroke goes from u0 (oldest) to u1 (the tip). Dry gaps belong to the paper, so they stay put
function brush(c, fn, u0, u1, wd, rgb, a, sd, o) {
  var N = 40,
    n = 17,
    P = [],
    j,
    q,
    b,
    u,
    p,
    m,
    dx,
    dy,
    l,
    z,
    off,
    g = o || {},
    pen;
  for (q = 0; q <= N; q++) {
    u = u0 + ((u1 - u0) * q) / N;
    P.push(fn(u).concat([u, q / N]));
  }
  for (q = 0; q <= N; q++) {
    p = P[Math.max(0, q - 1)];
    m = P[Math.min(N, q + 1)];
    dx = m[0] - p[0];
    dy = m[1] - p[1];
    l = Math.sqrt(dx * dx + dy * dy) || 1;
    z = P[q][3];
    z = g.keep
      ? (1 - 0.55 * z) * Math.min(1, z * 14 + 0.35) * Math.min(1, (1 - z) * 9 + 0.15)
      : Math.min(1, z * 2.2 + 0.1) * Math.min(1, (1 - z) * 14 + 0.3) * (0.8 + 0.2 * Math.sin(P[q][2] * 3 + sd));
    P[q].push((-dy / l) * wd * z, (dx / l) * wd * z);
  }
  function al(z) {
    return a * (g.keep ? 1 - 0.35 * z : Math.pow(z, 1.35));
  }
  for (b = 0; b < 10; b++) {
    var s0 = b * 4,
      s1 = s0 + 4,
      A = al((b + 0.6) / 10);
    if (A < 0.02) continue;
    c.fillStyle = 'rgba(' + rgb + ',' + A * 0.5 + ')';
    c.beginPath();
    for (q = s0; q <= s1; q++) c[q > s0 ? 'lineTo' : 'moveTo'](P[q][0] + P[q][4] * 0.36, P[q][1] + P[q][5] * 0.36);
    for (q = s1; q >= s0; q--) c.lineTo(P[q][0] - P[q][4] * 0.36, P[q][1] - P[q][5] * 0.36);
    c.closePath();
    c.fill();
    for (var h = 0; h < 2; h++) {
      c.beginPath();
      for (j = h; j < n; j += 2) {
        off = ((j + 0.5) / n - 0.5) * 1.08 + (rnd(j + sd) - 0.5) * 0.05;
        pen = false;
        for (q = s0; q <= s1; q++) {
          p = P[q];
          z = rnd(sd + j * 3.3 + Math.floor(p[2] * (g.k || 3) + rnd(j + sd) * 4) * 1.9);
          if (z < 0.1 + Math.abs(off) * 0.5 + (g.keep ? p[3] * 0.75 - 0.1 : (1 - p[3]) * 0.25)) {
            pen = false;
            continue;
          }
          c[pen ? 'lineTo' : 'moveTo'](p[0] + p[4] * off, p[1] + p[5] * off);
          pen = true;
        }
      }
      c.lineWidth = Math.max(0.6, (wd / n) * (h ? 0.75 : 1.25));
      c.strokeStyle = 'rgba(' + rgb + ',' + A * (h ? 0.95 : 0.75) + ')';
      c.stroke();
    }
  }
}
function blot(c, x, y, r, sd) {
  // a soft, uneven drop
  var q,
    a,
    f,
    P = [],
    n = 10,
    m,
    m0;
  for (q = 0; q < n; q++) {
    a = (q / n) * 6.283;
    f = r * (0.9 + 0.2 * rnd(sd * 7.7 + q));
    P.push([x + Math.cos(a) * f, y + Math.sin(a) * f]);
  }
  c.beginPath();
  m0 = [(P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2];
  c.moveTo(m0[0], m0[1]);
  for (q = 0; q < n; q++) {
    m = [(P[q][0] + P[(q + 1) % n][0]) / 2, (P[q][1] + P[(q + 1) % n][1]) / 2];
    c.quadraticCurveTo(P[q][0], P[q][1], m[0], m[1]);
  }
  c.closePath();
}
function ink(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    mv = sc,
    j,
    q,
    a,
    r,
    x,
    y,
    f,
    age = tt - o.pulse,
    al = 0.6 + 0.4 * IN,
    rgb = o.col
      .map(function (v) {
        return v | 0;
      })
      .join(','),
    B;
  c.globalCompositeOperation = 'source-over';
  c.lineCap = 'round';
  c.fillStyle = '#0f0e0c';
  c.fillRect(0, 0, W, H);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  // the circle is painted once per ending; if the last one is still there it stays
  if (INK.st !== o.st) {
    INK.st = o.st;
    if (o.st === 3 && w[3] < 0.1) INK.ens = tt;
  }
  if (INK.pulse !== o.pulse) {
    INK.pulse = o.pulse;
    for (j = 0; j < (o.pa > 0.5 ? 22 : 9); j++) {
      a = Math.random() * 6.283;
      r = mn * (0.1 + 0.36 * Math.sqrt(Math.random()));
      INK.sp.push([
        cx + Math.cos(a) * r * 1.3,
        cy + Math.sin(a) * r,
        mn * (0.003 + 0.014 * Math.pow(Math.random(), 3)),
        Math.random() * 0.35,
        Math.random() * 99,
        o.pulse,
      ]);
    }
  }
  // each spatter dries at its own pace, also when a new one falls
  INK.sp = INK.sp.filter(function (q) {
    var g = tt - q[5];
    if (g > q[3] && g < 5) {
      c.fillStyle = 'rgba(' + rgb + ',' + 0.75 * (1 - g / 5) + ')';
      blot(c, q[0], q[1], q[2] * Math.min(1, (g - q[3]) * 7), q[4]);
      c.fill();
    }
    return g < 5;
  });
  function circ(r, wob) {
    return function (u) {
      var z = r + mn * 0.01 * Math.sin(u * 1.7 + wob);
      return [cx + Math.cos(u) * z, cy + Math.sin(u) * z];
    };
  }
  INK.t = (INK.t || 0) + dt * mv * (0.75 + 1.3 * w[1] + 1.5 * w[4]);
  // the ensō is Claude; thinking adds more hands
  f = Math.max(w[0] * 0.6, w[1] * 0.95, w[4] * 0.9);
  if (f > 0.04) {
    a = INK.t;
    brush(c, circ(mn * (0.24 - 0.08 * w[1]), 0), a - 4.9, a, mn * 0.055, rgb, f * al, 3);
  }
  if (w[1] > 0.04)
    for (j = 1; j < 3; j++) {
      a = INK.t * (j % 2 ? -0.8 : 0.9) + j * 2.1;
      q = j % 2 ? -1 : 1;
      brush(
        c,
        circ(mn * (0.16 + 0.1 * j), j * 2),
        a - q * 4.2,
        a,
        mn * (0.052 - 0.008 * j),
        rgb,
        w[1] * 0.85 * al,
        j * 17,
      );
    }
  // finished: one full, confident circle, and it stays
  if (w[3] > 0.03) {
    f = 1 - Math.pow(1 - Math.min(1, Math.max(0, tt - INK.ens) / 1.1), 2.4);
    if (f > 0.02)
      brush(
        c,
        function (u) {
          var z = mn * (0.29 + 0.012 * Math.sin(u * 0.8));
          return [cx + Math.cos(u) * z, cy + Math.sin(u) * z];
        },
        -2,
        -2 + 5.95 * f,
        mn * 0.1,
        rgb,
        w[3] * al,
        41,
        { keep: 1, k: 3.4 },
      );
  }
  // work: lines written across the page
  if (w[2] > 0.04)
    for (j = 0; j < 5; j++) {
      q = rnd(j + 2);
      f = ((tt * (0.3 + 0.09 * q) * mv + rnd(j + 8)) % 1) * 1.75;
      (function (j) {
        brush(
          c,
          function (u) {
            return [W * u, cy + (j - 2) * H * 0.15 + Math.sin(u * 6.5 + j * 2.2) * H * 0.035];
          },
          f - 0.7,
          f,
          mn * (0.035 + 0.03 * rnd(j + 5)),
          rgb,
          w[2] * 0.85 * al,
          j * 23 + 5,
          { k: 9 },
        );
      })(j);
    }
  // compacting: everything winds into the drop
  if (w[5] > 0.04)
    for (j = 0; j < 4; j++) {
      f = ((tt * 0.26 * mv + j / 4) % 1) * 1.35;
      (function (j) {
        brush(
          c,
          function (u) {
            var z = Math.max(0, Math.min(1, u)),
              r = mn * (0.5 * Math.pow(1 - z, 1.3) + 0.03) - Math.min(0, u) * mn * 0.7,
              b = j * 1.57 + u * 7;
            return [cx + Math.cos(b) * r, cy + Math.sin(b) * r];
          },
          f - 0.5,
          f,
          mn * 0.055,
          rgb,
          w[5] * 0.9 * al * Math.min(1, (1.35 - f) * 4) * ramp(f, 0, 0.25),
          j * 11 + 7,
          { k: 9 },
        );
      })(j);
    }
  // the drop
  r = mn * (0.042 + 0.004 * Math.sin(run('drop', (1.2 + 2 * w[1] + 4 * w[4]) * sc)) + 0.012 * w[3] + 0.02 * w[5]);
  c.fillStyle = 'rgb(15,14,12)';
  c.beginPath();
  c.arc(cx, cy, r * 1.35, 0, 6.283);
  c.fill();
  c.fillStyle = 'rgba(' + rgb + ',.35)';
  blot(c, cx, cy, r * 1.18, 3);
  c.fill();
  c.fillStyle = 'rgb(' + rgb + ')';
  blot(c, cx, cy, r, 1);
  c.fill();
  c.fillStyle = 'rgba(15,14,12,.22)';
  blot(c, cx + r * 0.18, cy + r * 0.2, r * 0.62, 5);
  c.fill();
  // permission: the seal
  if (w[4] > 0.02) {
    // stamped: it comes down onto the paper
    q = mn * 0.085 * (1 + 0.5 * (1 - ramp(w[4], 0.02, 0.5)));
    a = ramp(w[4], 0.02, 0.4);
    x = cx - mn * 0.27;
    y = cy - mn * 0.25;
    c.save();
    c.translate(x, y);
    c.rotate(-0.06);
    c.globalAlpha = a;
    c.fillStyle = 'rgba(200,45,35,' + (0.75 + 0.25 * Math.sin(tt * 5 * sc)) + ')';
    c.fillRect(-q / 2, -q / 2, q, q);
    c.strokeStyle = 'rgb(240,225,200)';
    c.lineWidth = q * 0.05;
    c.strokeRect(-q * 0.4, -q * 0.4, q * 0.8, q * 0.8);
    c.fillStyle = 'rgb(240,225,200)';
    c.fillRect(-q * 0.055, -q * 0.27, q * 0.11, q * 0.33);
    c.fillRect(-q * 0.055, q * 0.14, q * 0.11, q * 0.11);
    c.restore();
  }
  if (UL > 0.01) fire(o, tt, dt, mv, al * 0.35);
}
function drop(c, x, y, R, k, col, d, tt, ph, a) {
  // a comma of ink, swimming head first
  var q = R * 1.05,
    t = a + 1.5708,
    j,
    f,
    b = Math.sin(tt * (d.st === 2 ? 6 : 2.5) * sc + ph) * 0.25;
  c.fillStyle = 'rgba(' + col + ',.95)';
  blot(c, x, y, q, Math.floor(ph * 3));
  c.fill();
  c.lineCap = 'round';
  for (j = 1; j < 7; j++) {
    f = j / 7;
    c.fillStyle = 'rgba(' + col + ',' + 0.8 * (1 - f) + ')';
    c.beginPath();
    c.arc(
      x - Math.cos(t + b * f * 3) * q * (0.7 + 2.1 * f),
      y - Math.sin(t + b * f * 3) * q * (0.7 + 2.1 * f) * 0.6,
      q * 0.62 * (1 - f),
      0,
      6.283,
    );
    c.fill();
  }
  c.fillStyle = 'rgb(15,14,12)';
  c.beginPath();
  c.arc(x + Math.cos(t) * q * 0.25, y + Math.sin(t) * q * 0.2, q * 0.24, 0, 6.283);
  c.fill();
  if (d.ses) {
    c.lineWidth = 1.4 * k;
    c.strokeStyle = 'rgba(' + col + ',.7)';
    c.beginPath();
    c.ellipse(x, y, R * 2.1, R * 0.6, -0.4, 0, 6.283);
    c.stroke();
  }
}
function inkChip(c, x, y, h, rgb, dim, s) {
  c.fillStyle = 'rgba(' + rgb + ',' + 0.25 * dim + ')';
  blot(c, x, y, h * 1.9, s.n);
  c.fill();
  c.fillStyle = 'rgba(' + rgb + ',' + 0.95 * dim + ')';
  blot(c, x, y, h * 1.15, s.n + 4);
  c.fill();
}
// The finale: a plum branch is painted across the circle, with a blossom for each call
var IKB = [
  [
    [-0.78, 0.2],
    [-0.5, 0.02],
    [-0.24, -0.02],
    [0, -0.17],
    [0.27, -0.2],
    [0.44, -0.33],
    [0.68, -0.36],
  ],
  [
    [-0.38, 0],
    [-0.32, -0.12],
    [-0.35, -0.24],
    [-0.27, -0.34],
  ],
  [
    [0.06, -0.18],
    [0.1, -0.28],
    [0.07, -0.38],
  ],
  [
    [0.3, -0.21],
    [0.4, -0.14],
    [0.55, -0.13],
    [0.62, -0.06],
  ],
];
function ikAt(P, f) {
  var n = P.length - 1,
    i = Math.min(n - 1, Math.floor(f * n)),
    t = f * n - i,
    p = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n, i + 2)]];
  return [0, 1].map(function (k) {
    return (
      0.5 *
      (2 * p[1][k] +
        (p[2][k] - p[0][k]) * t +
        (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t +
        (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t)
    );
  });
}
function ikFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    out = 1 - ramp(b, 4.4, 6),
    j,
    q;
  if (b < 0 || !out) return;
  c.globalCompositeOperation = 'source-over';
  c.lineCap = 'round';
  IKB.forEach(function (P, z) {
    var f = ramp(b, z ? 0.45 + z * 0.22 : 0, z ? 1.3 + z * 0.22 : 1.5),
      n = z ? 14 : 44,
      o = [cx + P[0][0] * mn, cy + P[0][1] * mn];
    for (j = 1; j <= n * f; j++) {
      q = ikAt(P, j / n);
      q = [cx + q[0] * mn, cy + q[1] * mn];
      c.beginPath();
      c.moveTo(o[0], o[1]);
      c.lineTo(q[0], q[1]);
      strokes(
        c,
        '214,208,190',
        0.92 * out,
        mn * (z ? 0.0085 : 0.017) * (1 - (0.72 * j) / n) * (0.75 + 0.5 * rnd(j + z * 50)),
      );
      o = q;
    }
  });
  var L = finList(Math.max(9, Math.min(22, finK.length)));
  L.forEach(function (col, i) {
    var u = (i + 0.5) / L.length,
      z = i % 5 === 1 ? 1 : i % 5 === 3 ? 2 : i % 5 === 4 ? 3 : 0,
      p = ikAt(IKB[z], z ? 0.35 + 0.65 * rnd(i + 2) : 0.12 + 0.88 * u),
      f = ramp(b, 0.7 + u * 1.5, 1.35 + u * 1.5),
      r = mn * (0.021 + 0.009 * rnd(i)) * f,
      x = cx + p[0] * mn + (rnd(i + 5) - 0.5) * mn * 0.025,
      y = cy + p[1] * mn + (rnd(i + 7) - 0.5) * mn * 0.025,
      a;
    if (!f) return;
    puffAt(c, x, y, r * 3.4, col, 0.22 * out);
    c.fillStyle = 'rgba(' + mixTo(col, [255, 250, 240], 0.25) + ',' + 0.86 * out + ')';
    c.beginPath();
    for (q = 0; q < 5; q++) {
      a = q * 1.2566 + i + (1 - f) * 1.2;
      c.moveTo(x, y);
      c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, 0, 6.283);
    }
    c.fill();
    c.beginPath();
    for (q = 0; q < 7; q++) {
      a = q * 0.8976 + i;
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5);
    }
    strokes(c, '60,30,24', 0.6 * out, 1);
    // one petal falls from each
    f = (b - 2.6 - rnd(i + 3) * 1.6) / 2.4;
    if (f <= 0 || f >= 1) return;
    c.beginPath();
    c.ellipse(
      x + Math.sin(f * 5 + i) * mn * 0.03 + f * mn * 0.05,
      y + f * mn * 0.32,
      mn * 0.009,
      mn * 0.005,
      f * 5 + i,
      0,
      6.283,
    );
    c.fillStyle = 'rgba(' + col + ',' + 0.8 * (1 - f) * out + ')';
    c.fill();
  });
}
theme('ink', {
  es: 'Tinta',
  en: 'Ink',
  pic: 3,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [196, 186, 168],
    [158, 138, 208],
    [226, 98, 62],
    [128, 182, 138],
    [232, 172, 66],
    [112, 152, 206],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '128,168,214', e: '226,128,72', b: '134,184,138', w: '170,146,210', a: '222,130,150', o: '200,190,172' },
  main: ink,
  fin: ikFin,
  ring: null,
  chip: inkChip,
  body: drop,
  halo: 0,
  hot: 0.7,
});
