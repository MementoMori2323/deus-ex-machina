// Stained glass: a rose window in a dark nave. Each tool call lights a pane, so the finished window is the turn
var GS = { key: '' };
function gsBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    j,
    g,
    x,
    s,
    a;
  if (GS.key === k) return;
  GS.key = k;
  GS.at = -1;
  GS.m = [];
  function petal(r0, r1, h) {
    var p = new Path2D(),
      rm = (r0 + r1) / 2;
    p.moveTo(r0, -h * 0.45);
    p.quadraticCurveTo(rm, -h * 1.15, r1 * 0.94, -h);
    p.quadraticCurveTo(r1 * 1.04, 0, r1 * 0.94, h);
    p.quadraticCurveTo(rm, h * 1.15, r0, h * 0.45);
    p.closePath();
    return p;
  }
  GS.p1 = petal(mn * 0.088, mn * 0.162, mn * 0.0255);
  GS.p2 = new Path2D();
  for (j = 0; j < 4; j++) {
    a = j * 1.5708;
    GS.p2.moveTo(mn * 0.209 + Math.cos(a) * mn * 0.017 + mn * 0.0215, Math.sin(a) * mn * 0.017);
    GS.p2.arc(mn * 0.209 + Math.cos(a) * mn * 0.017, Math.sin(a) * mn * 0.017, mn * 0.0215, 0, 6.283);
  }
  GS.d2 = new Path2D();
  GS.d2.arc(mn * 0.209, 0, mn * 0.043, 0, 6.283);
  GS.p3 = new Path2D();
  s = 0.118;
  GS.p3.arc(0, 0, mn * 0.264, -s, s);
  GS.p3.lineTo(Math.cos(s) * mn * 0.318, Math.sin(s) * mn * 0.318);
  GS.p3.quadraticCurveTo(mn * 0.344, mn * 0.026, mn * 0.35, 0);
  GS.p3.quadraticCurveTo(mn * 0.344, -mn * 0.026, Math.cos(s) * mn * 0.318, -Math.sin(s) * mn * 0.318);
  GS.p3.closePath();
  GS.f = new Path2D();
  GS.f.moveTo(mn * 0.236, -mn * 0.017);
  GS.f.lineTo(mn * 0.253, 0);
  GS.f.lineTo(mn * 0.236, mn * 0.017);
  GS.f.lineTo(mn * 0.2, 0);
  GS.f.closePath();
  GS.g = new Path2D();
  GS.g.moveTo(mn * 0.128, 0);
  GS.g.lineTo(mn * 0.166, -mn * 0.012);
  GS.g.lineTo(mn * 0.18, 0);
  GS.g.lineTo(mn * 0.166, mn * 0.012);
  GS.g.closePath();
  // the wall
  GS.bg = back(W, H);
  c = GS.bg.getContext('2d');
  g = c.createRadialGradient(cx, cy, mn * 0.3, cx, cy, Math.max(W, H) * 0.62);
  g.addColorStop(0, '#0f0f15');
  g.addColorStop(1, '#040407');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(160,160,190,.05)';
  c.lineWidth = 1;
  c.beginPath();
  for (j = 0; j * mn * 0.075 < H; j++) {
    var y = j * mn * 0.075;
    c.moveTo(0, y);
    c.lineTo(W, y);
    for (x = (j % 2) * mn * 0.09; x < W; x += mn * 0.18) {
      c.moveTo(x, y);
      c.lineTo(x, y + mn * 0.075);
    }
  }
  c.stroke();
  [0.368, 0.384, 0.404].forEach(function (r, i) {
    c.beginPath();
    c.arc(cx, cy, mn * r, 0, 6.283);
    c.lineWidth = mn * [0.012, 0.01, 0.016][i];
    c.strokeStyle = ['#22222c', '#0a0a0f', '#1a1a23'][i];
    c.stroke();
    c.beginPath();
    c.arc(cx, cy, mn * (r + 0.004), -2.7, -0.45);
    c.lineWidth = 1;
    c.strokeStyle = 'rgba(210,205,230,.22)';
    c.stroke();
  });
  c.beginPath();
  c.arc(cx, cy, mn * 0.362, 0, 6.283);
  c.fillStyle = '#050508';
  c.fill();
  // lancets down the nave
  GS.l = [];
  [-1, 1].forEach(function (d) {
    for (j = 0; j < 3; j++) {
      x = cx + d * mn * (0.6 + j * 0.2);
      s = mn * (0.062 - j * 0.006);
      var t = cy - mn * (0.2 - j * 0.02),
        b = cy + mn * (0.26 - j * 0.03);
      if (x < -s || x > W + s) continue;
      GS.l.push([x, s, t, b]);
      arch(c, x, s * 1.25, t - s * 0.3, b + s * 0.25);
      c.fillStyle = '#1a1a22';
      c.fill();
      arch(c, x, s, t, b);
      c.fillStyle = '#050508';
      c.fill();
    }
  });
  for (j = 0; j < 54; j++)
    GS.m.push({ x: Math.random() * W, y: Math.random() * H, q: Math.random() * 6.283, z: 0.5 + Math.random() });
  var L = (mn / 800) * 1.6 + 0.4,
    z = mn * 0.76;
  GS.o = back(z, z);
  c = GS.o.getContext('2d');
  c.translate(z / 2, z / 2);
  c.lineJoin = 'round';
  for (j = 0; j < 60; j++) {
    x =
      j < 12
        ? [j * 0.5236, GS.p1]
        : j < 24
          ? [(j - 11.5) * 0.5236, GS.d2, GS.p2]
          : j < 48
            ? [(j - 23.5) * 0.2618, GS.p3]
            : [(j - 47.5) * 0.5236, GS.f];
    c.save();
    c.rotate(x[0]);
    x.slice(1).forEach(function (p) {
      c.lineWidth = L * 2.6;
      c.strokeStyle = '#050507';
      c.stroke(p);
      c.lineWidth = L * 0.8;
      c.strokeStyle = 'rgba(215,210,230,.22)';
      c.stroke(p);
    });
    if (j < 12) {
      c.rotate(0.2618);
      c.lineWidth = L * 2.6;
      c.strokeStyle = '#050507';
      c.stroke(GS.g);
    }
    c.restore();
  }
  GS.l.forEach(function (l) {
    var w = 2 * l[1],
      h = l[3] - l[2] + 2 * l[1],
      q;
    l[4] = back(w, h);
    c = l[4].getContext('2d');
    c.translate(l[1] - l[0], l[1] - l[2]);
    arch(c, l[0], l[1], l[2], l[3]);
    c.clip();
    c.beginPath();
    for (q = l[2] - l[1]; q < l[3] + l[1] * 2; q += l[1] * 0.8) {
      c.moveTo(l[0] - l[1], q);
      c.lineTo(l[0] + l[1], q - l[1] * 1.6);
      c.moveTo(l[0] - l[1], q - l[1] * 1.6);
      c.lineTo(l[0] + l[1], q);
    }
    c.lineWidth = 2;
    c.strokeStyle = '#050507';
    c.stroke();
    l[5] = w;
    l[6] = h;
  });
  GS.r = layer(150, 150);
  GS.b = layer(192, 120);
}
function arch(c, x, s, t, b) {
  c.beginPath();
  c.moveTo(x - s, b);
  c.lineTo(x - s, t + s);
  c.quadraticCurveTo(x - s * 0.9, t - s * 0.1, x, t - s * 0.9);
  c.quadraticCurveTo(x + s * 0.9, t - s * 0.1, x + s, t + s);
  c.lineTo(x + s, b);
  c.closePath();
}
function rose(o, c, tt, lead) {
  // around the origin
  var w = o.w,
    j,
    n,
    s,
    b,
    ang,
    ring,
    path,
    rot,
    pale = o.col.map(function (v) {
      return v | 0;
    }),
    cold = mixTo(pale, [40, 60, 190], 0.45),
    warm = mixTo(pale, [230, 60, 80], 0.3),
    flick = 0.5 + 0.5 * Math.sin(tt * 0.9 * sc) * Math.sin(tt * 0.37 * sc);
  function pane(p, col, a) {
    c.fillStyle = 'rgba(' + col + ',' + a + ')';
    c.fill(p);
  }
  for (n = 0; n < 60; n++) {
    ring = n < 12 ? 0 : n < 24 ? 1 : n < 48 ? 2 : 3;
    j = ring === 0 ? n : ring === 1 ? n - 12 : ring === 2 ? n - 24 : n - 48;
    ang =
      ring === 2 ? (j + 0.5) * 0.2618 : ring === 3 ? (j + 0.5) * 0.5236 : ring === 1 ? (j + 0.5) * 0.5236 : j * 0.5236;
    rot = ring < 2 ? (ring ? -1 : 1) * tt * 0.05 * sc * (w[1] + w[2] * 0.5 + w[5] * 3) * 0 : 0;
    var rr = [0.12, 0.21, 0.31, 0.23][ring];
    b =
      0.13 +
      0.07 * rnd(n) +
      0.05 * flick * w[0] +
      w[1] * 0.42 * Math.pow(Math.max(0, Math.sin(ang * 1.5 + rr * 9 - tt * 1.5 * sc)), 3) +
      w[2] * 0.34 * Math.pow(Math.max(0, Math.sin(rr * 26 - tt * 3.4 * sc)), 4) +
      w[3] * (0.36 + 0.1 * Math.sin(tt * 1.3 * sc + n)) +
      w[4] * (0.34 + 0.26 * Math.sin(tt * 5 * sc - rr * 8)) +
      w[5] * 0.55 * Math.pow(Math.max(0, Math.sin(rr * 24 + tt * 4 * sc)), 4);
    c.save();
    c.rotate(ang);
    path = [GS.p1, GS.d2, GS.p3, GS.f][ring];
    pane(path, [pale.join(','), cold, pale.join(','), warm][ring], Math.min(1, b * (ring === 3 ? 0.8 : 1)));
    if (ring === 1) pane(GS.p2, pale.join(','), Math.min(1, b + 0.1));
    if (ring === 0) {
      c.rotate(0.2618);
      pane(GS.g, warm, b * 0.8);
    }
    c.restore();
  }
  // the turn, pane by pane from the heart outwards
  calls(tt, function (s, gone) {
    n = s.n % 48;
    ring = n < 12 ? 0 : n < 24 ? 1 : 2;
    j = ring === 0 ? n : ring === 1 ? n - 12 : n - 24;
    ang = ring === 2 ? (j + 0.5) * 0.2618 : ring ? (j + 0.5) * 0.5236 : j * 0.5236;
    var age = tt - s.t0;
    if (age < 0.25) return;
    c.save();
    c.rotate(ang);
    b = s.f === '~' ? 0.55 + 0.35 * Math.sin(tt * 6 * sc) : 0.88;
    b += (0.35 - b) * w[4];
    gone *= ramp(age, 0.25, 0.45);
    pane([GS.p1, GS.p2, GS.p3][ring], s.f === '!' ? '90,16,22' : KC[s.k], b * (0.55 + 0.45 * Math.min(1, age)) * gone);
    if (age < 1.2) {
      c.fillStyle = 'rgba(255,255,255,' + (1.2 - age) * 0.7 * gone + ')';
      c.fill([GS.p1, GS.p2, GS.p3][ring]);
    }
    if (s.f === '!' && lead) {
      c.lineWidth = lead * 1.4;
      c.strokeStyle = 'rgba(255,95,80,.9)';
      c.beginPath();
      var q = [0.1, 0.18, 0.27][ring] * GS.mn,
        e = [0.155, 0.24, 0.34][ring] * GS.mn;
      c.moveTo(q, -GS.mn * 0.012);
      c.lineTo((q + e) / 2, GS.mn * 0.006);
      c.lineTo((q + e) / 2 + 2, -GS.mn * 0.008);
      c.lineTo(e, GS.mn * 0.01);
      c.stroke();
    }
    c.restore();
  });
}
function glass(o, tt, dt) {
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
    b,
    g,
    r,
    p,
    s,
    age = tt - o.pulse;
  GS.mn = mn;
  gsBuild(W, H, cx, cy, mn);
  c.globalCompositeOperation = 'source-over';
  c.lineJoin = 'round';
  c.drawImage(GS.bg, 0, 0, W, H);
  GS.l.forEach(function (l, i) {
    a =
      0.1 +
      0.05 * Math.sin(tt * 0.7 * sc + i) +
      0.28 * w[3] +
      0.25 * w[4] * (0.6 + 0.4 * Math.sin(tt * 5 * sc)) +
      0.12 * w[1] * Math.max(0, Math.sin(tt * 1.2 * sc - i));
    arch(c, l[0], l[1], l[2], l[3]);
    c.fillStyle = rg(a);
    c.fill();
    c.drawImage(l[4], l[0] - l[1], l[2] - l[1], l[5], l[6]);
  });
  c.save();
  c.translate(cx, cy);
  rose(o, c, tt, Math.max(0.8, mn / 800));
  c.drawImage(GS.o, -mn * 0.38, -mn * 0.38, mn * 0.76, mn * 0.76);
  // Claude: the sun in the middle pane
  r = mn * 0.074;
  b =
    0.55 + 0.1 * Math.sin(run('lamp', (1.3 + 3 * w[4]) * sc)) + 0.35 * (w[3] + w[4]) + 0.2 * (w[1] + w[2]) - 0.3 * w[5];
  c.fillStyle = '#050507';
  c.beginPath();
  c.arc(0, 0, r * 1.06, 0, 6.283);
  c.fill();
  c.fillStyle = rg(0.25 * b);
  c.beginPath();
  c.arc(0, 0, r, 0, 6.283);
  c.fill();
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j <= 32; j++) {
      a = (j / 32) * 6.28318 + run('rose', mv * (1 + 3 * w[2])) * (q ? -0.12 : 0.1);
      var z = j % 2 ? r * (q ? 0.42 : 0.5) : r * (q ? 0.72 : 0.96);
      c[j ? 'lineTo' : 'moveTo'](Math.cos(a) * z, Math.sin(a) * z);
    }
    c.closePath();
    c.fillStyle = q ? 'rgba(255,240,205,' + 0.75 * b + ')' : rg(0.8 * b);
    c.fill();
    c.lineWidth = 1.6;
    c.strokeStyle = '#050507';
    c.stroke();
  }
  c.fillStyle = 'rgba(255,250,235,' + Math.min(1, b + 0.2) + ')';
  c.beginPath();
  c.arc(0, 0, r * 0.3, 0, 6.283);
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#050507';
  c.stroke();
  if (age < 1.6) {
    c.lineWidth = 2;
    c.strokeStyle = rg((1 - age / 1.6) * o.pa);
    c.beginPath();
    c.arc(0, 0, mn * (0.08 + age * 0.2), 0, 6.283);
    c.stroke();
  }
  c.restore();
  GS.n = (GS.n || 0) + (Math.min(1, stars.length / 20) - (GS.n || 0)) * (1 - Math.exp(-dt * 4));
  // light through the glass: a tiny copy of the window, pulled towards you
  if (tt - GS.at > 0.031 * smo || tt < GS.at) {
    GS.at = tt;
    var R = GS.r.getContext('2d'),
      B = GS.b.getContext('2d');
    R.setTransform(1, 0, 0, 1, 0, 0);
    R.clearRect(0, 0, 150, 150);
    R.setTransform(150 / (mn * 0.74), 0, 0, 150 / (mn * 0.74), 75, 75);
    rose(o, R, tt, 0);
    R.fillStyle = rg(b);
    R.beginPath();
    R.arc(0, 0, mn * 0.06, 0, 6.283);
    R.fill();
    B.globalCompositeOperation = 'source-over';
    B.fillStyle = '#000';
    B.fillRect(0, 0, 192, 120);
    B.globalCompositeOperation = 'lighter';
    g = 0.05 + 0.05 * w[2] + 0.05 * w[1] + 0.055 * w[3] + 0.045 * w[4] + 0.02 * GS.n;
    for (j = 0; j < 9; j++) {
      a = 1 + j * 0.24;
      q = ((mn * 0.74 * a) / W) * 192;
      p = ((mn * 0.74 * a) / H) * 120;
      B.globalAlpha = g * (1 - j / 10);
      B.drawImage(GS.r, 96 - q / 2 + j * Math.sin(tt * 0.1 * sc) * 1.5, 60 - p / 2 + j * 2.2, q, p);
    }
    B.globalAlpha = 1;
  }
  c.globalCompositeOperation = 'lighter';
  c.drawImage(GS.b, 0, 0, W, H);
  c.beginPath();
  GS.m.forEach(function (p) {
    p.x += (Math.sin(tt * 0.3 + p.q) * 5 + w[5] * (cx - p.x) * 0.8) * dt * mv;
    p.y += ((3 - 14 * w[3]) * p.z + w[5] * (cy - p.y) * 0.8) * dt * mv;
    if (p.y > H + 4) p.y = -3;
    if (p.y < -4) p.y = H + 3;
    if (p.x < -4) p.x = W + 3;
    if (p.x > W + 4) p.x = -3;
    if (w[5] > 0.3 && Math.abs(p.x - cx) + Math.abs(p.y - cy) < mn * 0.08) {
      p.x = Math.random() * W;
      p.y = Math.random() * H;
    }
    c.rect(p.x, p.y, p.z * 1.6, p.z * 1.6);
  });
  c.fillStyle = rg(0.5);
  c.fill();
  if (UL > 0.01) fire(o, tt, dt, mv, 0.8);
  c.globalCompositeOperation = 'source-over';
}
function lancet(c, x, y, R, k, col, d, tt, ph, a) {
  var s = R * 0.8,
    t = y - R * 0.7,
    b = y + R * 1.35,
    f = 0.6 + 0.25 * Math.sin(tt * (d.st === 2 ? 6 : d.st === 4 ? 9 : 2) * sc + ph);
  arch(c, x, s * 1.22, t - s * 0.2, b + s * 0.2);
  c.fillStyle = '#17171e';
  c.fill();
  strokes(c, '200,195,220', 0.35, k);
  arch(c, x, s, t, b);
  c.fillStyle = 'rgba(' + col + ',' + f + ')';
  c.fill();
  c.beginPath();
  c.moveTo(x - s, y);
  c.lineTo(x, y - s * 1.1);
  c.lineTo(x + s, y);
  c.lineTo(x, y + s * 1.1);
  c.closePath();
  c.fillStyle = 'rgba(255,245,220,' + f * 0.55 + ')';
  c.fill();
  c.moveTo(x, t - s * 0.9);
  c.lineTo(x, y - s * 1.1);
  c.moveTo(x, y + s * 1.1);
  c.lineTo(x, b);
  strokes(c, '5,5,7', 1, 2 * k);
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(x, y, 1.8 * k, 0, 6.283);
  c.fill();
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.2, R * 0.6, -0.4, 0, 6.283);
    strokes(c, col, 0.8, 1.3 * k);
  }
}
function quarry(c, x, y, h, rgb, dim) {
  h *= 1.7;
  c.beginPath();
  c.moveTo(x, y - h);
  c.lineTo(x + h * 0.8, y);
  c.lineTo(x, y + h);
  c.lineTo(x - h * 0.8, y);
  c.closePath();
  strokes(c, '22,22,30', dim, h * 0.55);
  c.fillStyle = 'rgba(' + rgb + ',' + 0.9 * dim + ')';
  c.fill();
  c.beginPath();
  c.moveTo(x, y - h);
  c.lineTo(x + h * 0.8, y);
  c.lineTo(x, y);
  c.closePath();
  c.fillStyle = 'rgba(255,255,255,' + 0.35 * dim + ')';
  c.fill();
}
// The finale: the sun comes through the window and throws its colours across the nave
function gsFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    out = 1 - ramp(b, 4.2, 6.2),
    R = Math.hypot(main.W, main.H) * 0.52,
    n = 24,
    L = finList(12),
    j;
  if (b < 0 || !out) return;
  c.globalCompositeOperation = 'lighter';
  c.save();
  c.translate(cx, cy);
  c.rotate(-0.25 + b * 0.055);
  // each beam is a long soft spot of light
  for (j = 0; j < n; j++) {
    var k = j % 12,
      up = ramp(b, k * 0.07, 1.1 + k * 0.07) * out,
      len = R * (0.4 + 0.6 * ramp(b, k * 0.07, 1.6 + k * 0.07)),
      h = mn * (0.075 + 0.02 * Math.sin(tt * 0.9 + j * 1.7));
    c.globalAlpha = finO * up * (0.42 + 0.12 * Math.sin(tt * 0.7 + j * 2.3));
    c.save();
    c.rotate(j * 0.2618 + 0.03 * Math.sin(tt * 0.5 + j));
    c.drawImage(puff(L[k]), mn * 0.06, -h, len, h * 2);
    c.restore();
  }
  c.globalAlpha = finO;
  c.restore();
  // dust in the light
  L = finList(60);
  L.forEach(function (col, i) {
    var a = rnd(i) * 6.283 + b * 0.055,
      r = mn * (0.12 + 0.8 * rnd(i + 5)) + b * mn * 0.02,
      f = ramp(b, 0.3 + rnd(i) * 1.4, 1.2 + rnd(i) * 1.4) * out * (0.5 + 0.5 * Math.sin(tt * 2 + i));
    if (f < 0.03) return;
    c.fillStyle = 'rgba(' + mixTo(col, [255, 255, 255], 0.4) + ',' + 0.8 * f + ')';
    c.beginPath();
    c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, mn * (0.0012 + 0.0022 * rnd(i + 2)), 0, 6.283);
    c.fill();
  });
}
theme('glass', {
  es: 'Vitral',
  en: 'Stained glass',
  pic: 6,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [104, 118, 176],
    [128, 108, 250],
    [245, 168, 70],
    [255, 226, 160],
    [236, 48, 62],
    [62, 170, 226],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '70,130,250', e: '250,140,50', b: '60,200,120', w: '165,95,240', a: '240,90,140', o: '240,220,150' },
  main: glass,
  fin: gsFin,
  ring: [0.84, 0.16, 8, 0],
  chip: quarry,
  body: lancet,
  core: [0, 0, 0.27],
  halo: 0.3,
  hot: 0.7,
});
