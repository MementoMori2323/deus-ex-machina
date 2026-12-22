// Storm: a hurricane seen from orbit, turning around a charged core. Every tool call is a bolt
var SM = { key: '', b: [], r: 0, q: 0, t0: 0, f: [] };
function vnoise(x, y, px, s) {
  var X = Math.floor(x),
    Y = Math.floor(y),
    fx = x - X,
    fy = y - Y;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  function h(a, b) {
    a = ((a % px) + px) % px;
    var n = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  return (h(X, Y) * (1 - fx) + h(X + 1, Y) * fx) * (1 - fy) + (h(X, Y + 1) * (1 - fx) + h(X + 1, Y + 1) * fx) * fy;
}
function swirl(n, seed, twist, cover) {
  var v = layer(n, n),
    c = v.getContext('2d'),
    d = c.createImageData(n, n),
    i = 0,
    x,
    y,
    q,
    r,
    a,
    f,
    s,
    amp,
    m,
    lit;
  for (y = 0; y < n; y++)
    for (x = 0; x < n; x++, i += 4) {
      var X = (x / n - 0.5) * 2,
        Y = (y / n - 0.5) * 2;
      r = Math.sqrt(X * X + Y * Y);
      if (r > 1 || r < 0.035) continue;
      a = (Math.atan2(Y, X) / 6.28318 + Math.log(r) * twist + 9) * 6;
      q = Math.log(r) * 4 + 20;
      f = lit = 0;
      amp = 0.5;
      m = 1;
      for (s = 0; s < 4; s++) {
        var k = vnoise(a * m, q * m, 6 * m, seed + s);
        f += k * amp;
        if (s > 0) lit += k * amp;
        amp *= 0.52;
        m *= 2;
      }
      f = Math.max(0, Math.min(1, (f - cover) * 4.2)) * Math.min(1, (r - 0.035) * 9) * Math.min(1, (1 - r) * 4);
      m = 22 + lit * 118;
      d.data[i] = m * 0.72;
      d.data[i + 1] = m * 0.86;
      d.data[i + 2] = m * 1.12;
      d.data[i + 3] = f * 235;
    }
  c.putImageData(d, 0, 0);
  return v;
}
function bolt(x0, y0, x1, y1, sp, gen) {
  var P = [
      [x0, y0],
      [x1, y1],
    ],
    i,
    j,
    Q,
    l = Math.hypot(x1 - x0, y1 - y0),
    d = l * sp,
    out = [];
  for (i = 0; i < (gen ? 4 : 5); i++) {
    Q = [P[0]];
    for (j = 1; j < P.length; j++) {
      var a = P[j - 1],
        b = P[j],
        nx = -(b[1] - a[1]),
        ny = b[0] - a[0],
        L = Math.hypot(nx, ny) || 1,
        k = (Math.random() - 0.5) * d;
      Q.push([(a[0] + b[0]) / 2 + (nx / L) * k, (a[1] + b[1]) / 2 + (ny / L) * k], b);
    }
    P = Q;
    d *= 0.52;
  }
  out.push(P);
  if (!gen)
    for (i = 0; i < 3; i++) {
      j = 4 + Math.floor(Math.random() * (P.length - 10));
      var an = Math.atan2(y1 - y0, x1 - x0) + (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.5),
        q = l * (0.18 + 0.2 * Math.random());
      out = out.concat(bolt(P[j][0], P[j][1], P[j][0] + Math.cos(an) * q, P[j][1] + Math.sin(an) * q, sp, 1));
    }
  return out;
}
function trace(c, B) {
  c.beginPath();
  B.forEach(function (P) {
    P.forEach(function (p, i) {
      c[i ? 'lineTo' : 'moveTo'](p[0], p[1]);
    });
  });
}
function storm(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    rg = o.rg,
    still = 1 - 0.98 * w[4],
    mv = sc,
    j,
    a,
    r,
    x,
    y,
    f,
    g,
    q,
    age = tt - o.pulse,
    col = o.col
      .map(function (v) {
        return v | 0;
      })
      .join(','),
    k = W + 'x' + H + ':' + mn + '@' + res(),
    lw = 288,
    lh = Math.round((288 * H) / W);
  if (!SM.a) {
    SM.a = swirl(300, 1, 0.34, 0.4);
    SM.c = swirl(300, 7, 0.42, 0.47);
    SM.p = [];
    for (j = 0; j < 64; j++) SM.p.push([Math.random() * 6.283, 0.12 + 0.8 * Math.random(), 0.4 + Math.random()]);
  }
  if (SM.key !== k) {
    SM.key = k;
    SM.l = layer(lw, lh);
    SM.at = -1;
    SM.b = [];
    SM.fz = null;
    SM.sky = back(W, H);
    g = SM.sky.getContext('2d');
    g.fillStyle = 'rgba(225,235,255,.7)';
    for (j = 0; j < 130; j++) {
      q = 0.5 + 1.1 * rnd(j + 300);
      g.globalAlpha = 0.2 + 0.7 * rnd(j + 500);
      g.fillRect(rnd(j) * W, rnd(j + 150) * H, q, q);
    }
  }
  SM.r += dt * mv * still * (0.05 * w[0] + 0.12 * w[1] + 0.26 * w[2] + 0.05 * w[3] - 0.7 * w[5]);
  SM.o = (SM.o || 1) + (1 + 0.85 * w[3] + 0.12 * w[1] - 0.4 * w[5] - (SM.o || 1)) * Math.min(1, dt * 1.8);
  function strike(x1, y1, cl, wd, life) {
    SM.b.push({ p: bolt(cx, cy, x1, y1, 0.16), c: cl, w: wd, t: tt, l: life || 0.55, x: x1, y: y1 });
    if (SM.b.length > 9) SM.b.shift();
  }
  stars.forEach(function (s) {
    if (s.t0 > SM.t0 && tt - s.t0 < 1) {
      a = -1.5708 + (((s.n % 48) + 0.5) * 6.283) / 48;
      strike(
        cx + Math.cos(a) * mn * 0.385,
        cy + Math.sin(a) * mn * 0.385,
        s.f === '!' ? '255,90,80' : KC[s.k],
        1.5,
        0.9,
      );
    }
  });
  stars.forEach(function (s) {
    SM.t0 = Math.max(SM.t0, s.t0);
  });
  if (Math.random() < dt * mv * (1.7 * w[2] + 0.1 * w[0] + 0.25 * w[1] + 0.9 * w[5]) * still) {
    a = Math.random() * 6.283;
    r = mn * (w[1] > 0.5 ? 0.2 : 0.3 + 0.5 * Math.random());
    strike(cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r, col, 1);
  }
  SM.b = SM.b.filter(function (b) {
    return tt - b.t < b.l;
  });
  // light first, clouds over it: it shows through the gaps. Small, 20 times a second
  if (tt - SM.at > 0.045 * smo || tt < SM.at) {
    SM.at = tt;
    var l = SM.l.getContext('2d'),
      X = lw / 2,
      Y = lh / 2,
      u = Math.min(lw, lh),
      D = Math.max(lw, lh) * 1.32;
    l.globalCompositeOperation = 'copy';
    l.fillStyle = 'rgba(4,6,13,.0)';
    l.fillRect(0, 0, lw, lh);
    l.globalCompositeOperation = 'source-over';
    l.fillStyle = 'rgba(5,8,17,.82)';
    l.fillRect(0, 0, lw, lh);
    function blob(x, y, r, cl, al) {
      g = l.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + cl + ',' + al + ')');
      g.addColorStop(1, 'rgba(' + cl + ',0)');
      l.fillStyle = g;
      l.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function lights(m) {
      l.globalCompositeOperation = 'lighter';
      blob(
        X,
        Y,
        u * (0.42 + 0.25 * w[3] + 0.1 * w[4]),
        col,
        m * (0.42 + 0.1 * Math.sin(tt * 2 * sc) + 0.2 * w[1] + 0.12 * w[4] - 0.06 * w[3]),
      );
      SM.b.forEach(function (b) {
        var e = 1 - (tt - b.t) / b.l;
        e *= Math.random() < 0.25 ? 0.4 : 1;
        blob((b.x / W) * lw, (b.y / H) * lh, u * 0.3, b.c, m * 0.75 * e);
        blob(((b.x / W) * lw + X) / 2, ((b.y / H) * lh + Y) / 2, u * 0.26, b.c, m * 0.4 * e);
      });
      l.globalCompositeOperation = 'source-over';
    }
    function disc(v, rot, s) {
      l.save();
      l.translate(X, Y);
      l.rotate(rot);
      l.scale(s, s);
      l.drawImage(v, -D / 2, -D / 2, D, D);
      l.restore();
    }
    lights(1);
    disc(SM.a, SM.r, SM.o);
    lights(0.32);
    disc(SM.c, SM.r * 1.7 + 1, SM.o * 1.12);
    lights(0.13);
  }
  c.globalCompositeOperation = 'source-over';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.fillStyle = '#03050b';
  c.fillRect(0, 0, W, H);
  c.drawImage(SM.l, 0, 0, W, H);
  c.globalCompositeOperation = 'lighter';
  if (w[3] > 0.05) {
    c.globalAlpha = w[3];
    c.drawImage(SM.sky, 0, 0, W, H);
    c.globalAlpha = 1;
  }
  c.beginPath();
  SM.p.forEach(function (p) {
    p[0] +=
      (dt * mv * still * (0.12 * w[0] + 0.3 * w[1] + 0.75 * w[2] + 0.1 * w[3] - 1.8 * w[5]) * p[2]) / (0.3 + p[1]);
    if (w[5] > 0.1) {
      p[1] -= dt * 0.35 * w[5];
      if (p[1] < 0.08) p[1] = 0.95;
    }
    r = p[1] * mn;
    if (r < mn * 0.1 * SM.o) return;
    c.moveTo(cx + Math.cos(p[0]) * r * 1.25, cy + Math.sin(p[0]) * r);
    for (q = 1; q < 5; q++) {
      a = p[0] - q * 0.05 * (0.5 + w[2] + w[5]);
      c.lineTo(cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r);
    }
  });
  c.lineWidth = 1.1;
  c.strokeStyle = rg(0.28);
  c.stroke();
  // bolts
  SM.b.forEach(function (b) {
    f = 1 - (tt - b.t) / b.l;
    f = f > 0.75 ? 1 : f * (Math.random() < 0.3 ? 0.35 : 1);
    trace(c, b.p);
    strokes(c, b.c, 0.16 * f, 9 * b.w);
    strokes(c, b.c, 0.75 * f, 2.6 * b.w);
    strokes(c, '255,255,255', 0.9 * f, 1.1 * b.w);
  });
  if (w[4] > 0.05) {
    if (!SM.fz || (st === 4 && age < 0.05 && SM.fa !== o.pulse)) {
      SM.fa = o.pulse;
      SM.fz = [
        [-0.72, -0.36],
        [0.7, -0.3],
        [0.62, 0.42],
        [-0.6, 0.4],
      ].map(function (p) {
        return bolt(cx, cy, cx + p[0] * mn, cy + p[1] * mn, 0.13);
      });
    }
    f = w[4] * (0.75 + 0.25 * Math.sin(tt * 4 * sc));
    SM.fz.forEach(function (B) {
      trace(c, B);
      strokes(c, col, 0.15 * f, 13);
      strokes(c, col, 0.8 * f, 3.6);
      strokes(c, '255,255,255', 0.95 * f, 1.5);
    });
  } else if (w[4] < 0.02) SM.fz = null;
  // the core
  r = mn * (0.046 + 0.003 * Math.sin(tt * 2.2 * sc) + 0.012 * w[3] + 0.01 * w[4] - 0.01 * w[5]);
  g = c.createRadialGradient(cx, cy, 0, cx, cy, r * 3.4);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.16, 'rgba(' + mixTo(col, [255, 255, 255], 0.6) + ',.95)');
  g.addColorStop(0.32, rg(0.55));
  g.addColorStop(1, rg(0));
  c.fillStyle = g;
  c.fillRect(cx - r * 3.5, cy - r * 3.5, r * 7, r * 7);
  j = Math.floor(tt * 14 * sc);
  if (SM.q !== j) {
    SM.q = j;
    SM.f = [];
    for (q = 0; q < 3 + Math.round(5 * w[1] + 3 * w[2] + 2 * w[4]); q++) {
      a = Math.random() * 6.283;
      f = a + 0.7 + Math.random();
      var R = r * (1.7 + 1.3 * Math.random() * (1 + w[1]));
      SM.f = SM.f.concat(
        bolt(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(f) * R, cy + Math.sin(f) * R, 0.35, 1),
      );
    }
  }
  trace(c, SM.f);
  strokes(c, col, 0.5, 2.4);
  strokes(c, '255,255,255', 0.75, 0.9);
  c.beginPath();
  c.arc(cx, cy, r * 1.75, 0, 6.283);
  strokes(c, col, 0.45, 1.3);
  if (age < 1.7) {
    c.beginPath();
    c.arc(cx, cy, r + age * mn * 0.36, 0, 6.283);
    strokes(c, col, (1 - age / 1.7) * o.pa, 2.5);
  }
  if (UL > 0.01) fire(o, tt, dt, mv, 0.8);
  c.globalCompositeOperation = 'source-over';
}
function balloon(c, x, y, R, k, col, d, tt, ph) {
  var b = Math.sin(tt * 1.4 * sc + ph) * R * 0.12,
    Y = y - R * 0.45 + b,
    s = R * 0.95,
    on = d.st === 4 ? Math.sin(tt * 9) > 0 : Math.sin(tt * 3 + ph) > 0;
  c.beginPath();
  c.moveTo(x - s * 0.35, Y + s * 0.85);
  c.lineTo(x - R * 0.2, Y + s * 1.75);
  c.moveTo(x + s * 0.35, Y + s * 0.85);
  c.lineTo(x + R * 0.2, Y + s * 1.75);
  strokes(c, '210,220,240', 0.7, k);
  c.beginPath();
  c.moveTo(x, Y + s * 1.12);
  c.bezierCurveTo(x - s * 1.5, Y + s * 0.1, x - s * 1.05, Y - s, x, Y - s);
  c.bezierCurveTo(x + s * 1.05, Y - s, x + s * 1.5, Y + s * 0.1, x, Y + s * 1.12);
  c.fillStyle = 'rgba(' + col + ',.75)';
  c.fill();
  strokes(c, '235,240,255', 0.8, 1.2 * k);
  c.beginPath();
  c.ellipse(x, Y - s * 0.02, s * 0.42, s * 0.98, 0, 0, 6.283);
  strokes(c, '10,14,28', 0.4, k);
  c.beginPath();
  c.ellipse(x - s * 0.38, Y - s * 0.4, s * 0.13, s * 0.28, 0.5, 0, 6.283);
  c.fillStyle = 'rgba(255,255,255,.6)';
  c.fill();
  c.fillStyle = '#1b2236';
  c.fillRect(x - R * 0.3, Y + s * 1.7, R * 0.6, R * 0.4);
  c.fillStyle = on ? '#fff' : 'rgba(' + col + ',1)';
  c.beginPath();
  c.arc(x, Y + s * 1.7 + R * 0.2, (on ? 2.4 : 1.5) * k, 0, 6.283);
  c.fill();
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.3, R * 0.6, -0.4, 0, 6.283);
    strokes(c, col, 0.8, 1.3 * k);
  }
}
function spark(c, x, y, h, rgb, dim) {
  c.beginPath();
  c.arc(x, y, h * 1.75, 0, 6.283);
  c.fillStyle = 'rgba(6,10,20,' + 0.85 * dim + ')';
  c.fill();
  strokes(c, rgb, dim, h * 0.3);
  c.beginPath();
  c.moveTo(x + h * 0.35, y - h * 1.2);
  c.lineTo(x - h * 0.7, y + h * 0.2);
  c.lineTo(x - h * 0.05, y + h * 0.2);
  c.lineTo(x - h * 0.35, y + h * 1.2);
  c.lineTo(x + h * 0.7, y - h * 0.2);
  c.lineTo(x + h * 0.05, y - h * 0.2);
  c.closePath();
  c.fillStyle = 'rgba(' + mixTo(rgb, [255, 255, 255], 0.35) + ',' + dim + ')';
  c.fill();
}
function arcRing(c, cx, cy, R) {
  var j,
    a,
    r,
    n = Math.round(150 * CUd),
    s = Math.floor(performance.now() / 90);
  c.beginPath();
  c.arc(cx, cy, R - 4, 0, 6.283);
  c.moveTo(cx + R + 4, cy);
  c.arc(cx, cy, R + 4, 0, 6.283);
  strokes(c, '160,185,225', 0.2, 1);
  if (n < 1) return;
  c.beginPath();
  for (j = 0; j <= n; j++) {
    a = -1.5708 + (j / 150) * 6.28318;
    r = R + (rnd(j + (rm ? 0 : s) * 7) - 0.5) * 7;
    c[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  var h =
    CUd > 0.75
      ? '255,190,60'
      : main.col
          .map(function (v) {
            return v | 0;
          })
          .join(',');
  strokes(c, h, 0.25, 7);
  strokes(c, h, 0.95, 2.2);
  strokes(c, '255,255,255', 0.6, 0.8);
}
// The finale: the sky clears, and the northern lights cross it in the colours of the turn
function smFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    out = 1 - ramp(b, 4.2, 6.4),
    W = main.W,
    n = SAVE ? 20 : 38,
    j,
    q;
  if (b < 0 || !out) return;
  c.globalCompositeOperation = 'lighter';
  if (b < 0.9) puffAt(c, cx, cy, mn * (0.4 + b), '255,244,225', 0.5 * ramp(b, 0, 0.08) * Math.pow(1 - b / 0.9, 2));
  for (q = 0; q < 2; q++)
    for (j = 0; j <= n; j++) {
      var u = j / n,
        d = Math.abs(u - 0.5) * 2,
        f = ramp(b, 0.15 + d * 1.1 + q * 0.3, 1.5 + d * 1.1 + q * 0.3) * out,
        x = u * W + Math.sin(tt * 0.35 + u * 7 + q * 2) * W * 0.035,
        y =
          cy -
          mn * (0.26 - q * 0.1) +
          Math.sin(u * 6.5 + tt * 0.45 + q * 2.2) * mn * 0.085 +
          Math.sin(u * 15 - tt * 0.6) * mn * 0.02,
        a = (0.5 + 0.5 * Math.sin(u * 26 + tt * 0.9 + q * 3)) * 0.6 + 0.4,
        h = mn * (0.2 + 0.08 * Math.sin(u * 11 + tt * 0.5)) * (0.5 + 0.5 * f);
      if (f < 0.01) continue;
      c.globalAlpha = finO * f * a * (q ? 0.34 : 0.62);
      // bright foot, long veil upwards
      c.drawImage(puff(finCol(d)), 0, 0, 64, 32, x - W * 0.026, y - h * 1.5, W * 0.052, h * 1.5);
      c.drawImage(puff(finCol(d)), 0, 32, 64, 32, x - W * 0.026, y, W * 0.052, h * 0.22);
    }
  c.globalAlpha = finO;
}
theme('storm', {
  es: 'Tormenta',
  en: 'Storm',
  pic: 9,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [104, 132, 178],
    [156, 140, 255],
    [112, 212, 255],
    [255, 234, 186],
    [255, 188, 72],
    [116, 230, 200],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '110,180,255', e: '255,170,90', b: '120,240,170', w: '195,150,255', a: '255,140,190', o: '225,235,255' },
  main: storm,
  fin: smFin,
  ring: arcRing,
  chip: spark,
  body: balloon,
  halo: 0.3,
  hot: 0.8,
});
