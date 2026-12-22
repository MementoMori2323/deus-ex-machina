// Origami: one square sheet that is a crane, a half fold or a note, depending on what Claude is doing
var OG = { key: '', p: 0, f: 0 };
// the same nine corners, flat and folded: [x, y, z]
var OGF = [
    [0, 0, 0],
    [-1, 0, 0],
    [1, 0, 0],
    [0, -1, 0],
    [0, 1, 0],
    [-0.5, -0.5, 0],
    [0.5, -0.5, 0],
    [0.5, 0.5, 0],
    [-0.5, 0.5, 0],
    [-0.78, 0, 0],
    [-0.89, -0.11, 0],
    [-0.89, 0.11, 0],
  ],
  OGC = [
    [0, -0.1, 0],
    [-0.98, -0.38, 0],
    [0.98, -0.62, 0],
    [0, -0.8, -0.8],
    [0, -0.8, 0.8],
    [-0.2, 0.24, -0.05],
    [0.2, 0.24, -0.05],
    [0.2, 0.24, 0.05],
    [-0.2, 0.24, 0.05],
    [-0.72, -0.66, 0],
    [-0.66, -0.6, -0.035],
    [-0.66, -0.6, 0.035],
  ],
  OGT = [
    [0, 9, 10],
    [0, 10, 5],
    [9, 1, 10],
    [0, 9, 11],
    [0, 11, 8],
    [9, 1, 11],
    [0, 2, 6],
    [0, 2, 7],
    [0, 3, 5],
    [0, 3, 6],
    [0, 4, 8],
    [0, 4, 7],
  ];
function crane(c, x, y, s, p, flap, yaw, col, dark, lines) {
  var e = p * p * (3 - 2 * p),
    V = OGF.map(function (f, i) {
      var g = OGC[i],
        b = Math.sin(e * 3.14159) * 0.25,
        X,
        Y,
        Z,
        cy = Math.cos(yaw * e),
        sy = Math.sin(yaw * e),
        t = 0.42 * e,
        u;
      g = g.slice();
      if (i === 3 || i === 4) {
        u = 0.62 + flap;
        g[1] = -0.08 - Math.sin(u) * 1.12;
        g[2] = (i === 3 ? -1 : 1) * Math.cos(u) * 1.12;
        g[0] = 0.05;
      }
      X = f[0] + (g[0] - f[0]) * e;
      Y = f[1] + (g[1] - f[1]) * e;
      Z = f[2] + (g[2] - f[2]) * e + b * (i > 4 && i < 9 ? 1 : -0.4);
      u = X * cy + Z * sy;
      Z = -X * sy + Z * cy;
      X = u;
      u = Y * Math.cos(t) + Z * Math.sin(t);
      Z = -Y * Math.sin(t) + Z * Math.cos(t);
      u = u;
      var q = 1 + Z * 0.16;
      return [x + X * s * q, y + u * s * q, Z * s];
    });
  var F = OGT.map(function (T, i) {
    var A = V[T[0]],
      B = V[T[1]],
      C = V[T[2]],
      ux = B[0] - A[0],
      uy = B[1] - A[1],
      uz = B[2] - A[2],
      vx = C[0] - A[0],
      vy = C[1] - A[1],
      vz = C[2] - A[2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx,
      l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    if (nz < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    return [A, B, C, A[2] + B[2] + C[2], 0.5 + 0.62 * Math.max(0, (-0.42 * nx - 0.66 * ny + 0.62 * nz) / l), i];
  }).sort(function (a, b) {
    return a[3] - b[3];
  });
  F.forEach(function (f) {
    var k = f[4] * dark;
    c.beginPath();
    c.moveTo(f[0][0], f[0][1]);
    c.lineTo(f[1][0], f[1][1]);
    c.lineTo(f[2][0], f[2][1]);
    c.closePath();
    c.fillStyle =
      'rgb(' +
      Math.min(255, (col[0] * k) | 0) +
      ',' +
      Math.min(255, (col[1] * k) | 0) +
      ',' +
      Math.min(255, (col[2] * k) | 0) +
      ')';
    c.fill();
    c.lineWidth = lines;
    c.strokeStyle = 'rgba(20,16,22,' + (0.28 + 0.25 * e) + ')';
    c.stroke();
  });
  return V;
}
function origami(o, tt, dt) {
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
    r,
    x,
    y,
    f,
    s,
    age = tt - o.pulse,
    k = W + 'x' + H + ':' + mn + '@' + res(),
    g;
  if (OG.key !== k) {
    OG.key = k;
    OG.v = back(W, H);
    OG.at = -1;
  }
  // the table: a folded sheet, every facet catching the light in turn
  if (tt - OG.at > 0.05 * smo || tt < OG.at) {
    OG.at = tt;
    g = OG.v.getContext('2d');
    s = mn / 6.5;
    var nx = Math.ceil(W / s) + 2,
      ny = Math.ceil(H / s) + 2,
      C = o.col;
    for (j = -1; j < ny; j++)
      for (q = -1; q < nx; q++) {
        for (var h = 0; h < 2; h++) {
          var zz = function (a, b) {
              return [
                a * s + (b % 2 ? s * 0.28 : -s * 0.28) + W / 2 - Math.floor(nx / 2) * s,
                b * s + H / 2 - Math.floor(ny / 2) * s,
              ];
            },
            A = zz(q, j),
            B = zz(q + 1, j),
            D = zz(q, j + 1),
            E = zz(q + 1, j + 1),
            T = h ? [B, E, D] : [A, B, D];
          x = (T[0][0] + T[1][0] + T[2][0]) / 3 - cx;
          y = (T[0][1] + T[1][1] + T[2][1]) / 3 - cy;
          r = Math.sqrt(x * x + y * y) / mn;
          f =
            0.32 +
            0.2 * rnd(q * 7 + j * 31 + h * 3) +
            (h ? 0.12 : 0) +
            0.12 * w[0] * Math.sin(tt * 0.6 * sc + r * 5) +
            0.32 * w[1] * Math.sin(r * 13 - tt * 2.2 * mv) +
            0.34 * w[2] * Math.sin((x / mn) * 7 - tt * 4.2 * mv + j) +
            0.4 * w[3] * Math.max(0, 1 - Math.abs(r - (run('table', 0.55) % 1.6)) * 4) +
            0.34 * w[4] * Math.sin(tt * 5 * sc) * Math.max(0, 1 - r) +
            0.36 * w[5] * Math.sin(r * 13 + tt * 4 * mv);
          f = Math.max(0, f) * Math.max(0.25, 1.1 - r * 0.75);
          g.fillStyle =
            'rgb(' +
            ((9 + (16 + C[0] * 0.13) * f) | 0) +
            ',' +
            ((9 + (16 + C[1] * 0.13) * f) | 0) +
            ',' +
            ((13 + (18 + C[2] * 0.13) * f) | 0) +
            ')';
          g.beginPath();
          g.moveTo(T[0][0], T[0][1]);
          g.lineTo(T[1][0], T[1][1]);
          g.lineTo(T[2][0], T[2][1]);
          g.closePath();
          g.fill();
          g.lineWidth = 1;
          g.strokeStyle = g.fillStyle;
          g.stroke();
        }
      }
    g.beginPath();
    for (j = -1; j < ny; j++)
      for (q = -1; q <= nx; q++) {
        A = zz(q, j);
        B = zz(q, j + 1);
        D = zz(q + 1, j);
        g.moveTo(B[0], B[1]);
        g.lineTo(A[0], A[1]);
        g.lineTo(D[0], D[1]);
      }
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(235,225,255,.05)';
    g.stroke();
  }
  c.globalCompositeOperation = 'source-over';
  c.lineJoin = 'round';
  c.drawImage(OG.v, 0, 0, W, H);
  // fold lines: measured while it thinks, collapsing when it compacts
  f = w[1] * 0.6 + w[5] * 0.8;
  if (f > 0.04) {
    c.setLineDash([9, 7]);
    for (q = 0; q < 5; q++) {
      a = (run('folds', (0.11 * w[1] - 0.4 * w[5]) * mv) + q / 5) % 1;
      if (a < 0) a++;
      r = mn * (0.2 + 0.5 * a);
      s = (q % 2 ? 0.3 : -0.3) * a * (1 + 3 * w[5]);
      c.beginPath();
      for (j = 0; j <= 4; j++) {
        var b = j * 1.5708 + s;
        c[j ? 'lineTo' : 'moveTo'](cx + Math.cos(b) * r, cy + Math.sin(b) * r);
      }
      c.lineWidth = 1.4;
      c.strokeStyle = rg(f * (1 - a) * 0.9);
      c.stroke();
    }
    c.setLineDash([]);
  }
  // paper planes carry the work
  if (w[2] > 0.04)
    for (j = 0; j < 11; j++) {
      f = (tt * (0.13 + 0.09 * rnd(j)) * mv + rnd(j + 20)) % 1;
      x = -W * 0.08 + f * W * 1.16;
      y = cy + (rnd(j + 40) - 0.5) * H * 0.86 + Math.sin(f * 7 + j) * H * 0.03;
      s = mn * (0.018 + 0.016 * rnd(j + 60));
      a = Math.cos(f * 7 + j) * 0.18;
      var ca = Math.cos(a),
        sa = Math.sin(a),
        P = function (u, v) {
          return [x + (u * ca - v * sa) * s, y + (u * sa + v * ca) * s];
        },
        p0 = P(1.6, 0),
        p1 = P(-1, -0.9),
        p2 = P(-0.6, 0),
        p3 = P(-1, 0.55),
        p4 = P(-0.75, 0.62);
      [
        [p0, p1, p2, 0.95],
        [p0, p2, p4, 0.55],
        [p0, p2, p3, 0.75],
      ].forEach(function (t) {
        c.beginPath();
        c.moveTo(t[0][0], t[0][1]);
        c.lineTo(t[1][0], t[1][1]);
        c.lineTo(t[2][0], t[2][1]);
        c.closePath();
        c.fillStyle =
          'rgba(' +
          o.col
            .map(function (v) {
              return (v * t[3]) | 0;
            })
            .join(',') +
          ',' +
          0.75 * w[2] +
          ')';
        c.fill();
      });
    }
  // finished: a flock
  if (w[3] > 0.04)
    for (j = 0; j < 18; j++) {
      f = (age * 0.11 + rnd(j + 3)) % 1;
      a = j * 2.39996 + f * 1.2;
      r = mn * (0.22 + 0.75 * f);
      s = mn * 0.034 * Math.min(1, f * 5) * Math.min(1, (1 - f) * 5) * w[3];
      if (s > 1)
        crane(
          c,
          cx + Math.cos(a) * r * 1.3,
          cy + Math.sin(a) * r * 0.8,
          s,
          1,
          Math.sin(tt * 7 * sc + j) * 0.5,
          Math.cos(a) > 0 ? 2.6 : 0.5,
          j % 3 ? o.col : [245, 240, 232],
          0.85,
          0.6,
        );
    }
  // the sheet itself
  var want =
    1 * w[0] +
    (0.62 + 0.38 * Math.sin(tt * 0.9 * mv)) * w[1] +
    w[2] +
    w[3] +
    0 * w[4] +
    (0.35 + 0.35 * Math.sin(tt * 2.6 * mv)) * w[5];
  OG.p += (Math.max(0, Math.min(1, want)) - OG.p) * Math.min(1, dt * 3.4);
  var fl =
      0.12 * Math.sin(tt * 1.3 * sc) * w[0] +
      0.62 * Math.sin(tt * 6.5 * mv) * w[2] +
      0.4 * Math.sin(tt * 3.4 * sc) * w[3] +
      0.1 * w[1],
    big = mn * (0.225 + 0.012 * w[3] + 0.03 * w[4] - 0.085 * w[5]),
    X = cx,
    Y =
      cy + mn * 0.045 * OG.p + Math.sin(tt * 1.1 * sc) * mn * 0.008 + Math.sin(tt * 6.5 * mv + 1.3) * mn * 0.008 * w[2];
  c.save();
  c.translate(cx, cy + mn * 0.3 * OG.p + mn * 0.03);
  c.scale(1, 0.2 + 0.8 * (1 - OG.p));
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.beginPath();
  for (j = 0; j < 4; j++) {
    a = j * 1.5708;
    c[j ? 'lineTo' : 'moveTo'](Math.cos(a) * big * 1.02, Math.sin(a) * big * 1.02);
  }
  c.fill();
  c.restore();
  if (w[5] > 0.05) {
    c.save();
    c.translate(cx, cy);
    c.rotate(Math.sin(tt * 1.3 * mv) * 0.8 * w[5]);
    c.translate(-cx, -cy);
  }
  var V = crane(
    c,
    X,
    Y,
    big,
    OG.p,
    fl,
    0.62 + 0.14 * Math.sin(tt * 0.4 * sc),
    o.col.map(function (v) {
      return Math.min(255, v * 0.92 + 22);
    }),
    1,
    1.2,
  );
  if (w[5] > 0.05) c.restore();
  // opened: the note
  f = w[4] * Math.max(0, 1 - OG.p * 4);
  if (f > 0.02) {
    c.lineCap = 'round';
    c.fillStyle = 'rgba(35,12,12,' + 0.85 * f + ')';
    c.fillRect(X - mn * 0.011, Y - mn * 0.13, mn * 0.022, mn * 0.085);
    c.beginPath();
    c.arc(X, Y - mn * 0.02, mn * 0.013, 0, 6.283);
    c.fill();
    c.beginPath();
    [
      [0.115, 0.03],
      [0.095, 0.06],
      [0.06, 0.09],
    ].forEach(function (l, i) {
      q = Math.min(1, Math.max(0, age * 1.6 - 0.5 - i * 0.45));
      if (q > 0) {
        c.moveTo(X - mn * l[0], Y + mn * l[1]);
        c.lineTo(X - mn * l[0] + 2 * mn * l[0] * q, Y + mn * l[1]);
      }
    });
    c.lineWidth = mn * 0.0065;
    c.strokeStyle = 'rgba(35,12,12,' + 0.6 * f + ')';
    c.stroke();
  }
  if (OG.p > 0.9 && w[5] < 0.3) {
    x = V[9][0] * 0.45 + V[1][0] * 0.55;
    y = V[9][1] * 0.62 + V[1][1] * 0.38;
    c.fillStyle = 'rgba(20,16,22,.9)';
    c.beginPath();
    c.arc(x, y, mn * 0.0035, 0, 6.283);
    c.fill();
  }
  if (age < 1.7) {
    r = mn * (0.1 + age * 0.34);
    c.beginPath();
    for (j = 0; j <= 4; j++) {
      a = j * 1.5708;
      c[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    c.lineWidth = 2;
    c.strokeStyle = rg((1 - age / 1.7) * o.pa);
    c.stroke();
  }
  if (UL > 0.01) {
    c.globalCompositeOperation = 'lighter';
    fire(o, tt, dt, mv, 0.7);
    c.globalCompositeOperation = 'source-over';
  }
}
function bird(c, x, y, R, k, col, d, tt, ph, a) {
  crane(
    c,
    x,
    y + R * 0.5,
    R * 2.5,
    d.st === 4 ? 0.75 + 0.25 * Math.sin(tt * 5) : 1,
    Math.sin(tt * (d.st === 2 ? 9 : 3) * sc + ph) * (d.st === 3 ? 0.05 : 0.45),
    Math.cos(a + 1.5708) > 0 ? 2.6 : 0.55,
    col.split(',').map(Number),
    1.05,
    0.8 * k,
  );
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.4, R * 0.6, -0.4, 0, 6.283);
    strokes(c, col, 0.8, 1.3 * k);
  }
}
function foldChip(c, x, y, h, rgb, dim, s) {
  var q,
    a = 0.785 + (s.n % 4) * 0.2,
    r = h * 2.1,
    C = rgb.split(',').map(Number);
  for (q = 0; q < 4; q++) {
    var b = a + q * 1.5708,
      m = b + 0.7854;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r);
    c.lineTo(x + Math.cos(m) * r * 0.72, y + Math.sin(m) * r * 0.72);
    c.closePath();
    c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
    c.fill();
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(m) * r * 0.72, y + Math.sin(m) * r * 0.72);
    c.lineTo(x + Math.cos(b + 1.5708) * r * 0.55, y + Math.sin(b + 1.5708) * r * 0.55);
    c.closePath();
    c.fillStyle =
      'rgba(' +
      C.map(function (v) {
        return (v * 0.55) | 0;
      }).join(',') +
      ',' +
      dim +
      ')';
    c.fill();
  }
}
function paperRing(c, cx, cy, R) {
  var q,
    j,
    a,
    b,
    n = 56,
    hot = CUd > 0.75;
  for (q = 0; q < 3; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      var on = j < CUd * n;
      if (q === 0 ? on : !on || (j % 2 === 1) !== (q === 2)) continue;
      a = -1.5708 + (j / n) * 6.28318;
      b = a + 6.28318 / n;
      var r0 = R + (j % 2 ? 6 : -6),
        r1 = R + (j % 2 ? -6 : 6);
      c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      c.lineTo(cx + Math.cos(b) * r0 * 1, cy + Math.sin(b) * r0);
      c.lineTo(cx + Math.cos((a + b) / 2 + 0.056) * r1, cy + Math.sin((a + b) / 2 + 0.056) * r1);
      c.closePath();
    }
    c.fillStyle =
      q === 0
        ? 'rgba(210,205,220,.14)'
        : hot
          ? q > 1
            ? 'rgb(170,120,40)'
            : 'rgb(255,190,60)'
          : main.rg(q > 1 ? 0.5 : 0.95);
    c.fill();
  }
}
// The finale: each call folds itself into a crane, and the flock flies out towards you
function ogFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    L = finList(SAVE ? 12 : 22);
  if (b < 0 || b > 6.4) return;
  c.globalCompositeOperation = 'source-over';
  L.map(function (col, i) {
    return [col, i, (b - i * 0.085) / 4.3];
  })
    .reverse()
    .forEach(function (v) {
      var i = v[1],
        f = v[2],
        e,
        a;
      if (f <= 0 || f >= 1) return;
      e = 0.1 * f + 0.9 * f * f * (1.6 - 0.6 * f);
      a = i * 2.39996 + 0.9 * f;
      c.globalAlpha = finO * ramp(f, 0, 0.06) * (1 - ramp(f, 0.72, 1));
      crane(
        c,
        cx + Math.cos(a) * main.W * 0.56 * e,
        cy + Math.sin(a) * mn * 0.5 * e - mn * 0.06 * Math.sin(f * 3.14),
        mn * (0.016 + 0.062 * e),
        ramp(f, 0.02, 0.2),
        Math.sin(tt * 7 + i * 1.3) * 0.5,
        Math.cos(a) > 0 ? 0.35 : 2.8,
        v[0].split(',').map(Number),
        1.05,
        0.8,
      );
    });
  c.globalAlpha = finO;
}
theme('origami', {
  es: 'Origami',
  en: 'Origami',
  pic: 10,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [204, 192, 176],
    [150, 138, 228],
    [92, 182, 226],
    [242, 204, 112],
    [240, 92, 70],
    [150, 196, 146],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '105,165,235', e: '240,150,85', b: '125,200,140', w: '175,140,225', a: '240,140,165', o: '225,215,195' },
  main: origami,
  fin: ogFin,
  ring: paperRing,
  chip: foldChip,
  body: bird,
  halo: 0.1,
  hot: 0.75,
});
