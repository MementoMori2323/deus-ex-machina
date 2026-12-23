// Swarm: the god from the machine, a face the size of a building made of ten thousand small machines
var GX = { key: '', t0: 0, s: [], yaw: 0 };
function swZ(x, y) {
  var ax = Math.abs(x),
    e = function (v, m, s) {
      v = (v - m) / s;
      return Math.exp(-v * v);
    },
    rx = swR(y),
    z =
      0.95 * Math.sqrt(Math.max(0, 1 - (x / rx) * (x / rx))) * Math.pow(Math.max(0, 1 - (y / 1.36) * (y / 1.36)), 0.3);
  var n = Math.max(0, Math.min(1, (y + 0.28) / 0.6));
  z +=
    (y < 0.36 ? 0.12 + 0.3 * n : 0.42 * e(y, 0.36, 0.06)) *
    e(x, 0, 0.09 + 0.06 * n) *
    (y > -0.35 ? 1 : e(y, -0.35, 0.1));
  z += 0.1 * e(ax, 0.16, 0.06) * e(y, 0.3, 0.07);
  z +=
    0.17 * e(y, -0.34, 0.09) * e(ax, 0.4, 0.28) -
    0.3 * e(ax, 0.39, 0.19) * e(y, -0.1, 0.13) +
    0.13 * e(ax, 0.39, 0.12) * e(y, -0.09, 0.07) +
    0.11 * e(ax, 0.52, 0.2) * e(y, 0.24, 0.17);
  return (
    z +
    0.14 * e(x, 0, 0.24) * e(y, 0.62, 0.055) +
    0.15 * e(x, 0, 0.2) * e(y, 0.79, 0.06) -
    0.2 * e(x, 0, 0.3) * e(y, 0.7, 0.028) -
    0.07 * e(x, 0, 0.3) * e(y, 0.92, 0.05) +
    0.13 * e(x, 0, 0.22) * e(y, 1.08, 0.12)
  );
}
function swR(y) {
  return Math.max(0.05, Math.sqrt(Math.max(0, 1 - (y / 1.32) * (y / 1.32))) * (y > 0 ? 1 - 0.2 * y * y : 1));
}
function swBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    g,
    j,
    q,
    x,
    y,
    w,
    h;
  if (GX.key === k) return;
  GX.key = k;
  GX.bg = back(W, H);
  c = GX.bg.getContext('2d');
  g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.62);
  g.addColorStop(0, '#101c24');
  g.addColorStop(0.45, '#0a1017');
  g.addColorStop(1, '#030406');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // cables
  c.lineCap = 'round';
  for (j = 0; j < 26; j++) {
    x = rnd(j) * W;
    w = (rnd(j + 9) - 0.5) * mn * 0.5;
    h = H * (0.12 + 0.3 * rnd(j + 3)) * (0.4 + (Math.abs(x - cx) / W) * 1.8);
    c.beginPath();
    c.moveTo(x, -5);
    c.bezierCurveTo(x, h, x + w, h, x + w, -5);
    c.lineWidth = 2 + 5 * rnd(j + 5);
    c.strokeStyle = '#05080c';
    c.stroke();
    c.lineWidth = 0.8;
    c.strokeStyle = 'rgba(150,190,205,.1)';
    c.stroke();
  }
  // the machine city
  for (q = 0; q < 3; q++) {
    x = -10;
    j = q * 200;
    while (x < W + 20) {
      j++;
      w = mn * (0.02 + 0.05 * rnd(j));
      h = mn * (0.05 + 0.2 * rnd(j + 0.5)) * [1.3, 0.95, 0.6][q] * (0.5 + (0.9 * Math.abs(x - cx)) / mn);
      y = H - (H / 2 - mn * [0.32, 0.38, 0.44][q]) - h * 0.6;
      c.fillStyle = ['#0f1a21', '#0a1218', '#05090d'][q];
      c.beginPath();
      c.moveTo(x, H);
      c.lineTo(x + w * 0.12, y + h * 0.3);
      c.lineTo(x + w * 0.35, y + h * 0.22);
      c.lineTo(x + w * 0.5, y);
      c.lineTo(x + w * 0.62, y + h * 0.2);
      c.lineTo(x + w * 0.9, y + h * 0.35);
      c.lineTo(x + w, H);
      c.closePath();
      c.fill();
      for (g = 0; g < 5; g++)
        if (rnd(j * 7 + g) > 0.45) {
          c.fillStyle = rnd(j + g * 3) > 0.25 ? 'rgba(255,170,90,.55)' : 'rgba(120,220,240,.5)';
          c.fillRect(x + w * (0.2 + 0.6 * rnd(j + g)), y + h * (0.4 + 0.8 * rnd(j * 3 + g)), 1.8, 1.8);
        }
      x += w * 0.85;
    }
  }
  if (GX.p) return;
  GX.p = [];
  var st = 0.043,
    lx = -0.42,
    ly = -0.6,
    lz = 0.68;
  for (y = -1.3; y < 1.3; y += st)
    for (x = -1.02; x < 1.02; x += st) {
      var X = x + (rnd(x * 91 + y * 17) - 0.5) * st * 0.7,
        Y = y + (rnd(x * 13 + y * 71) - 0.5) * st * 0.7,
        R = swR(Y);
      if (Math.abs(X) > R * 0.985) continue;
      var e = 0.02,
        z = swZ(X, Y),
        dx = (swZ(X + e, Y) - swZ(X - e, Y)) / (2 * e),
        dy = (swZ(X, Y + e) - swZ(X, Y - e)) / (2 * e),
        n = Math.sqrt(dx * dx + dy * dy + 1),
        b = (-dx * lx - dy * ly + lz) / n;
      GX.p.push([X, Y, z, Math.max(0, Math.min(1, 0.08 + 0.95 * b)), Math.random(), Math.random() * 6.283]);
    }
  GX.h = [];
  for (j = 0; j < 96; j++) {
    var a = -3.5 + (j / 95) * 3.86;
    q = rnd(j + 3);
    GX.h.push([a, 0.35 + 0.85 * q * q + 0.2 * Math.sin(j * 0.7), rnd(j + 8) * 6.283, rnd(j + 2) - 0.5]);
  }
  GX.m = [];
  for (j = 0; j < 70; j++)
    GX.m.push([Math.random() * 6.283, 0.26 + 0.4 * Math.random(), 0.4 + Math.random(), Math.random() * 6.283]);
}
function swarm(o, tt, dt) {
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
    z,
    r,
    f,
    g,
    age = tt - o.pulse,
    col = ints(o.col),
    pale = mixTo(col, [255, 250, 240], 0.6);
  swBuild(W, H, cx, cy, mn);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.drawImage(GX.bg, 0, 0, W, H);
  glowAt(c, cx, cy, mn * 0.6, col, 0.16 + 0.12 * w[3] + 0.13 * w[4]);
  if (w[3] > 0.02) {
    c.beginPath();
    for (j = 0; j < 26; j++) {
      a = j * 0.24166 + tt * 0.03 * mv;
      r = 0.022 + 0.02 * rnd(j);
      c.moveTo(cx, cy);
      c.lineTo(cx + Math.cos(a - r) * mn, cy + Math.sin(a - r) * mn);
      c.lineTo(cx + Math.cos(a + r) * mn, cy + Math.sin(a + r) * mn);
    }
    c.fillStyle = rg(0.13 * w[3]);
    c.fill();
  }
  var S = mn * (0.2 + 0.055 * w[4] + 0.012 * w[3] - 0.045 * w[5] + 0.002 * Math.sin(tt * 1.3 * sc)),
    yw = 0.42 * Math.sin(tt * 0.34 * sc) * (w[0] * 0.5 + w[1] + 0.55 * w[2] + 0.3 * w[3]) * (1 - w[4]),
    pt = -0.16 * w[1] + 0.1 * w[0] + 0.05 * Math.sin(tt * 0.5 * sc) + 0.08 * w[4],
    cs = Math.cos(yw),
    sn = Math.sin(yw),
    cp = Math.cos(pt),
    sp = Math.sin(pt),
    oy = cy - S * 0.06;
  var talk =
      w[2] * (0.35 + 0.65 * Math.abs(Math.sin(tt * 5.7 * mv) * Math.sin(tt * 2.3 * mv + 1))) +
      w[4] * (0.85 + 0.15 * Math.sin(tt * 13 * sc)) +
      0.05 * w[1],
    loose = 0.55 * w[0] + 0.12 * w[1] + 0.08 * w[2] + 0.05 * w[4],
    ball = w[5],
    smile = w[3];
  function pj(x, y, z) {
    var X = x * cs + z * sn,
      Z = z * cs - x * sn,
      Y = y * cp - Z * sp;
    Z = Z * cp + y * sp;
    f = 1 / (1 - Z * 0.16);
    return [cx + X * S * f, oy + Y * S * f, Z];
  }
  // the mane: arms and cables standing off the head
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = q; j < GX.h.length; j += 2) {
      var h = GX.h[j];
      a = h[0] + 0.05 * Math.sin(run('hair', (0.8 + w[2]) * sc) + h[2]);
      r =
        h[1] *
        (0.55 * w[0] + 0.85 * w[1] + w[2] + 1.15 * w[3] + 1.5 * w[4] + 0.25 * w[5]) *
        (1 + 0.06 * Math.sin(tt * 3 * mv + h[2]));
      x = Math.cos(a) * (0.9 - 0.3 * ball);
      y = (Math.sin(a) * 1.1 - 0.12) * (1 - 0.42 * ball);
      var A = pj(x, y, -0.05),
        B = pj(x * (1 + r * 0.55) + h[3] * 0.16, y * (1 + r * 0.5), -0.3),
        D = pj(
          x * (1 + r) + 0.12 * Math.sin(tt * 1.7 * mv + h[2]) * r,
          y * (1 + r * 0.9) + 0.12 * Math.cos(tt * 1.4 * mv + h[2]) * r,
          -0.1,
        );
      c.moveTo(A[0], A[1]);
      c.quadraticCurveTo(B[0], B[1], D[0], D[1]);
      if (q) c.rect(D[0] - 1.5, D[1] - 1.5, 3, 3);
    }
    strokes(c, q ? mixTo(col, [20, 28, 36], 0.35) : mixTo(col, [14, 20, 26], 0.68), 0.9, q ? mn * 0.0028 : mn * 0.0055);
  }
  // the face
  var B = [[], [], [], [], [], [], []],
    n = B.length,
    wy = ((tt * 0.55 * mv) % 1.6) * 2.1 - 1.7,
    sz = S * 0.03;
  GX.p.forEach(function (p) {
    var X = p[0],
      Y = p[1],
      Z = p[2],
      b = p[3];
    if (Y > 0.66 && talk > 0.01) {
      f = Math.max(0, 1 - Math.abs(X) / 0.75) * Math.min(1, (Y - 0.66) / 0.05);
      Y += talk * 0.24 * f;
    }
    if (smile > 0.02 && Y > 0.5 && Y < 0.95)
      Y -= smile * 0.13 * Math.pow(Math.min(1, Math.abs(X) / 0.36), 2) * (Math.abs(X) < 0.55 ? 1 : 0.3);
    if (loose > 0.01) {
      a = tt * (0.5 + p[4]) * sc + p[5];
      f = loose * (0.06 + 0.32 * p[4] * p[4] * p[4]);
      X += Math.cos(a) * f;
      Y += Math.sin(a * 1.3) * f;
      Z += Math.sin(a) * f;
    }
    if (ball > 0.01) {
      a = p[5] + tt * (1.4 + p[4] * 1.8) * mv;
      f = Math.acos(2 * p[4] - 1);
      r = 0.7 + 0.12 * Math.sin(tt * 3 + p[5]);
      X += (Math.cos(a) * Math.sin(f) * r - X) * ball;
      Z += (Math.sin(a) * Math.sin(f) * r - Z) * ball;
      Y += (Math.cos(f) * r - Y) * ball;
      b += (0.5 + 0.4 * Z - b) * ball;
    }
    var P = pj(X, Y, Z);
    b *= 1 - 0.35 * w[0];
    if (w[1] > 0.05) {
      f = (p[1] - wy) / 0.16;
      b += 0.5 * w[1] * Math.exp(-f * f);
    }
    if (w[2] > 0.05 && rnd(p[4] * 99 + Math.floor(tt * 6)) > 0.965) b += 0.6 * w[2];
    B[Math.max(0, Math.min(n - 1, (b * n) | 0))].push(P[0], P[1]);
  });
  c.fillStyle = 'rgba(3,6,9,.78)';
  c.beginPath();
  for (j = 0; j <= 36; j++) {
    a = j * 0.17453;
    y = Math.sin(a) * 1.28;
    var E = pj(
      Math.cos(a) * swR(y * 0.98) * 0.97 * (1 - ball * 0.4),
      y * (1 - ball * 0.5) + (y > 0.6 ? talk * 0.12 : 0),
      0,
    );
    c[j ? 'lineTo' : 'moveTo'](E[0], E[1]);
  }
  c.closePath();
  c.globalAlpha = 1 - 0.45 * w[0];
  c.fill();
  c.globalAlpha = 1;
  B.forEach(function (L, i) {
    if (!L.length) return;
    f = (i + 0.6) / n;
    r = sz * (0.62 + 0.62 * f);
    c.beginPath();
    for (j = 0; j < L.length; j += 2) c.rect(L[j] - r / 2, L[j + 1] - r / 2, r, r * 0.82);
    c.fillStyle =
      'rgb(' +
      mixTo(mixTo(col, [8, 12, 18], Math.max(0, 0.9 - f * 1.12)), [255, 250, 238], Math.max(0, f - 0.62) * 1.5) +
      ')';
    c.fill();
  });
  // eyes, and the light in the mouth
  var lid = (0.1 + 0.9 * blink(tt, 5.3)) * (0.12 * w[0] + 0.75 * w[1] + w[2] + 0.35 * w[3] + 1.25 * w[4]) * (1 - ball);
  c.globalCompositeOperation = 'lighter';
  if (talk > 0.08 && ball < 0.5) {
    x = pj(0, 0.71 + talk * 0.1, 0.72);
    glowAt(c, x[0], x[1], S * (0.24 + 0.3 * talk), w[4] > 0.4 ? '255,90,50' : col, 0.5 * talk);
  }
  for (q = -1; q < 2; q += 2) {
    x = pj(q * 0.39, -0.095, 0.72);
    if (lid < 0.02) continue;
    glowAt(c, x[0], x[1], S * (0.26 + 0.22 * w[4]), col, 0.75 * Math.min(1, lid));
    c.beginPath();
    c.ellipse(x[0], x[1], S * 0.1, S * 0.052 * lid, q * (0.06 + 0.22 * w[4]), 0, 6.283);
    c.fillStyle = 'rgba(' + pale + ',.95)';
    c.fill();
  }
  if (ball > 0.05) {
    glowAt(c, cx, cy, S * 0.75, pale, 0.55 * ball);
  }
  // machines on the wing
  c.beginPath();
  GX.m.forEach(function (m) {
    m[0] += dt * mv * m[2] * (0.12 + 0.25 * w[1] + 0.95 * w[2] + 0.2 * w[3] + 0.5 * w[4] - 1.7 * w[5]);
    r = mn * m[1] * (1 + 0.07 * Math.sin(tt + m[3])) * (1 - 0.3 * w[5]);
    for (q = 0; q < 4; q++) {
      a = m[0] - q * 0.03 * (1 + w[2] * 1.5) * (w[5] > 0.5 ? -1 : 1);
      x = cx + Math.cos(a) * r * 1.25;
      y = cy + Math.sin(a + m[3] * 0.12) * r * (0.75 + 0.25 * Math.sin(m[3]));
      c[q ? 'lineTo' : 'moveTo'](x, y);
    }
  });
  strokes(c, mixTo(col, [255, 220, 170], 0.3), 0.55, 1.7);
  // each call sends a column of them out
  news(GX, function (a, cl) {
    GX.s.push([a, cl, tt]);
  });
  if (Math.random() < dt * mv * 0.8 * w[2]) GX.s.push([Math.random() * 6.283, col, tt]);
  if (GX.s.length > 8) GX.s.shift();
  GX.s = GX.s.filter(function (s) {
    f = (tt - s[2]) / 1.1;
    if (f > 1) return false;
    c.beginPath();
    var bx = Math.cos(s[0]),
      by = Math.sin(s[0]);
    for (j = 0; j < 30; j++) {
      q = f * 1.5 - j * 0.018;
      if (q < 0 || q > 1) continue;
      a = Math.sin(q * 7 + j * 0.9) * mn * 0.02 * Math.sin(q * 3.14);
      r = mn * 0.415 * q;
      x = cx + bx * r - by * a;
      y = cy + by * r + bx * a;
      c.moveTo(x + 1.9, y);
      c.arc(x, y, 1.2 + 1.4 * (1 - j / 30), 0, 6.283);
    }
    c.fillStyle = 'rgba(' + mixTo(s[1], [255, 255, 255], 0.25) + ',.95)';
    c.fill();
    c.beginPath();
    c.moveTo(cx + bx * mn * 0.2, cy + by * mn * 0.2);
    c.lineTo(cx + bx * mn * 0.41 * Math.min(1, f * 1.5), cy + by * mn * 0.41 * Math.min(1, f * 1.5));
    strokes(c, s[1], 0.3 * (1 - f), 6);
    return true;
  });
  if (w[4] > 0.02) {
    c.beginPath();
    for (j = 0; j < 3; j++) {
      a = (tt * 0.55 * sc + j / 3) % 1;
      c.moveTo(cx + mn * (0.25 + 0.45 * a), cy);
      c.arc(cx, cy, mn * (0.25 + 0.45 * a), 0, 6.283);
    }
    strokes(c, col, 0.28 * w[4], 2);
  }
  shock(c, o, age, 0.22);
  if (UL > 0.01) fire(o, tt, dt, mv, 0.7);
  c.globalCompositeOperation = 'source-over';
}
function sentry(c, x, y, R, k, col, d, tt, ph, an) {
  var j,
    a,
    q,
    sp = d.st === 2 ? 7 : 3;
  c.save();
  c.translate(x, y);
  c.rotate(0.25 * Math.sin(tt * 0.9 * sc + ph));
  c.beginPath();
  for (j = 0; j < 7; j++) {
    a = (j - 3) * 0.2;
    c.moveTo((j - 3) * R * 0.2, R * 0.4);
    for (q = 1; q < 6; q++)
      c.lineTo(
        (j - 3) * R * 0.2 + Math.sin(a) * q * R * 0.45 + Math.sin(tt * sp * sc + q * 0.9 + j) * R * 0.12 * q * 0.5,
        R * 0.4 + q * R * 0.42,
      );
  }
  strokes(c, mixTo(col, [16, 22, 30], 0.3), 0.95, R * 0.11);
  c.beginPath();
  c.moveTo(-R * 0.95, R * 0.35);
  c.bezierCurveTo(-R * 1.1, -R * 0.95, R * 1.1, -R * 0.95, R * 0.95, R * 0.35);
  c.quadraticCurveTo(0, R * 0.85, -R * 0.95, R * 0.35);
  c.closePath();
  c.fillStyle = 'rgb(' + mixTo(col, [18, 24, 32], 0.6) + ')';
  c.fill();
  strokes(c, mixTo(col, [255, 255, 255], 0.2), 0.9, 1.2 * k);
  c.beginPath();
  c.moveTo(-R * 0.75, -R * 0.2);
  c.quadraticCurveTo(0, R * 0.1, R * 0.75, -R * 0.2);
  strokes(c, col, 0.6, k);
  for (j = 0; j < 5; j++) {
    a = (j - 2) * R * 0.3;
    q = (j % 2 ? R * 0.12 : R * 0.19) * (d.st === 4 && Math.sin(tt * 9) > 0 ? 1.4 : 1);
    c.beginPath();
    c.arc(a, R * (0.18 + (j % 2 ? 0.12 : 0)), q, 0, 6.283);
    c.fillStyle = 'rgb(' + mixTo(col, [255, 255, 255], 0.45) + ')';
    c.fill();
  }
  c.restore();
  sesRing(c, x, y, R, k, col, d);
}
function lensChip(c, x, y, h, rgb, dim, s) {
  var j,
    a = s.n + (s.f === '~' ? (performance.now() / 300) * sc : 0);
  h *= 1.15;
  c.beginPath();
  for (j = 0; j < 6; j++) {
    c.moveTo(x + Math.cos(a + j * 1.0472) * h, y + Math.sin(a + j * 1.0472) * h);
    c.lineTo(x + Math.cos(a + j * 1.0472 + 0.25) * h * 1.75, y + Math.sin(a + j * 1.0472 + 0.25) * h * 1.75);
  }
  strokes(c, rgb, 0.9 * dim, h * 0.24);
  c.beginPath();
  c.arc(x, y, h * 1.05, 0, 6.283);
  c.fillStyle = 'rgba(' + mixTo(rgb, [10, 16, 22], 0.7) + ',' + dim + ')';
  c.fill();
  strokes(c, rgb, dim, h * 0.26);
  c.beginPath();
  c.arc(x, y, h * 0.48, 0, 6.283);
  c.fillStyle = 'rgba(' + mixTo(rgb, [255, 255, 255], 0.4) + ',' + dim + ')';
  c.fill();
}
function plugRing(c, cx, cy, R) {
  var q,
    j,
    a,
    b,
    n = 48,
    hot = hotCol();
  c.beginPath();
  c.arc(cx, cy, R - 6, 0, 6.283);
  strokes(c, '150,185,200', 0.2, 1);
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if (j < CUd * n !== (q === 1)) continue;
      a = -1.5708 + ((j + 0.2) / n) * 6.28318;
      b = a + (0.6 * 6.28318) / n;
      c.moveTo(cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3));
      c.arc(cx, cy, R - 3, a, b);
      c.lineTo(cx + Math.cos(b) * (R + 3), cy + Math.sin(b) * (R + 3));
      c.arc(cx, cy, R + 3, b, a, true);
      c.closePath();
      a = (a + b) / 2;
      c.moveTo(cx + Math.cos(a) * (R + 3), cy + Math.sin(a) * (R + 3));
      c.lineTo(cx + Math.cos(a) * (R + (j % 4 ? 7 : 12)), cy + Math.sin(a) * (R + (j % 4 ? 7 : 12)));
    }
    c.fillStyle = q ? 'rgba(' + hot + ',.85)' : 'rgba(150,185,200,.1)';
    c.fill();
    strokes(c, q ? mixTo(hot, [255, 255, 255], 0.3) : '150,185,200', q ? 0.95 : 0.3, 1.1);
  }
}
// The finale: light runs out of the face along every cable, and the whole machine lights up
function swFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    n = SAVE ? 22 : 40,
    out = 1 - ramp(b, 4.2, 6.2),
    R = Math.max(main.W, main.H) * 0.62,
    f,
    j,
    q;
  if (b < 0 || !out) return;
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'butt';
  c.lineJoin = 'round';
  if (b < 1.6) {
    f = ramp(b, 0, 0.15) * Math.pow(1 - b / 1.6, 2);
    puffAt(c, cx, cy, mn * 1.1, '255,214,150', 0.6 * f, mn * 0.035);
    puffAt(c, cx, cy, mn * 0.035, '255,214,150', 0.6 * f, mn * 0.7);
    puffAt(c, cx, cy, mn * 0.4, '255,226,180', 0.4 * f);
  }
  for (j = 0; j < n; j++) {
    var u = (j * 7) % n,
      a = (j / n) * 6.28318 + 0.07,
      col = finCol(u / n),
      t = ramp(b, 0.1 + 0.03 * u, 1.5 + 0.03 * u),
      len = R - mn * 0.24;
    if (!t) continue;
    c.beginPath();
    for (q = 0; q <= 9; q++) {
      var r = mn * 0.24 + (len * q) / 9,
        z = a + Math.sin(q * 0.8 + j * 2.1 + tt * 0.5) * 0.05 * (q / 9) + 0.16 * Math.sin(j * 3.7) * (q / 9) * (q / 9);
      c[q ? 'lineTo' : 'moveTo'](cx + Math.cos(z) * r, cy + Math.sin(z) * r);
    }
    // the cable fills, then pulses keep travelling along it
    c.setLineDash([len * t * 1.05, len * 3]);
    strokes(c, col, 0.09 * out, mn * 0.012);
    strokes(c, col, 0.5 * out, 1.5);
    c.setLineDash([len * 0.07, len * 0.43]);
    c.lineDashOffset = -(b * 0.5 + rnd(j)) * len;
    if (t > 0.98)
      strokes(c, mixTo(col, [255, 245, 220], 0.5), 0.9 * out * ramp(b, 1.6 + 0.03 * u, 2.4 + 0.03 * u), 2.4);
    c.setLineDash([]);
    c.lineDashOffset = 0;
  }
}
theme('swarm', {
  es: 'Enjambre',
  en: 'Swarm',
  pic: 18,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [132, 156, 168],
    [150, 140, 255],
    [84, 208, 232],
    [255, 212, 140],
    [255, 70, 46],
    [196, 120, 240],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '110,180,255', e: '255,165,80', b: '120,230,165', w: '190,145,255', a: '255,130,165', o: '215,230,240' },
  main: swarm,
  fin: swFin,
  ring: plugRing,
  chip: lensChip,
  body: sentry,
  core: [0, 0, 0.26],
  halo: 0.26,
  hot: 0.8,
});
