// Silk: a masked weaver on a thread, in a cavern of bells. Every tool call is a throw of the needle
var SK = { key: '', t0: 0, s: [], d: [], e: 0 };
function skBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    g,
    j,
    q,
    x,
    y,
    w,
    h;
  if (SK.key === k) return;
  SK.key = k;
  SK.bg = back(W, H);
  c = SK.bg.getContext('2d');
  g = c.createRadialGradient(cx, cy - mn * 0.05, 0, cx, cy, Math.max(W, H) * 0.6);
  g.addColorStop(0, '#33202c');
  g.addColorStop(0.4, '#1c131e');
  g.addColorStop(1, '#07060b');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // halls behind halls
  for (q = 0; q < 3; q++) {
    c.fillStyle = ['rgba(74,48,62,.36)', 'rgba(36,24,36,.75)', '#0b080e'][q];
    w = mn * [0.15, 0.23, 0.34][q];
    for (j = -6; j <= 6; j++) {
      x = cx + (j + (q % 2 ? 0.5 : 0)) * w * 1.32;
      if (q === 2 && Math.abs(x - cx) < mn * 0.56) continue;
      if (q === 1 && Math.abs(x - cx) < mn * 0.2) continue;
      h = w * 0.14 * (1 + q * 0.3);
      c.fillRect(x - h, 0, 2 * h, H);
      for (y = 0; y < H; y += w * 1.5) {
        c.beginPath();
        c.moveTo(x - h * 1.7, y + w * 0.5);
        c.lineTo(x + h * 1.7, y + w * 0.5);
        c.lineTo(x + h, y + w * 0.62);
        c.lineTo(x - h, y + w * 0.62);
        c.fill();
      }
      c.beginPath();
      c.moveTo(x, cy - mn * (0.12 + 0.1 * q));
      c.quadraticCurveTo(x + w * 0.1, cy - mn * (0.3 + 0.08 * q), x + w * 0.66, cy - mn * (0.4 + 0.06 * q));
      c.quadraticCurveTo(x + w * 1.2, cy - mn * (0.3 + 0.08 * q), x + w * 1.32, cy - mn * (0.12 + 0.1 * q));
      c.lineTo(x + w * 1.32, 0);
      c.lineTo(x, 0);
      if (q < 2) c.fill();
    }
    g = c.createLinearGradient(0, H * 0.5, 0, H);
    g.addColorStop(0, 'rgba(150,90,90,0)');
    g.addColorStop(1, 'rgba(150,90,90,' + [0.12, 0.06, 0][q] + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  // thorns in front
  c.fillStyle = '#050408';
  c.strokeStyle = '#050408';
  c.lineCap = 'round';
  for (j = 0; j < 9; j++) {
    x = ((j + 0.5) / 9) * W;
    h = H * (0.1 + 0.1 * rnd(j + 5)) * (0.5 + Math.abs(j - 4) / 4);
    c.lineWidth = mn * 0.014;
    c.beginPath();
    c.moveTo(x - mn * 0.12, H + 5);
    c.quadraticCurveTo(x - mn * 0.05, H - h * 1.2, x + mn * 0.1, H - h);
    c.stroke();
    for (q = 1; q < 5; q++) {
      y = q / 5;
      w = x - mn * 0.12 * (1 - y) * (1 - y) + mn * 0.1 * y * y - mn * 0.1 * y * (1 - y);
      g = H - h * 2.4 * y * (1 - y) - h * y * y;
      c.beginPath();
      c.moveTo(w - mn * 0.012, g);
      c.lineTo(w + (q % 2 ? 1 : -1) * mn * 0.03, g - mn * 0.035);
      c.lineTo(w + mn * 0.012, g);
      c.fill();
    }
  }
  SK.b = [];
  for (j = 0; j < 11; j++) {
    x = cx + (j % 2 ? 1 : -1) * mn * (0.25 + (j >> 1) * 0.15 + 0.05 * rnd(j + 3));
    SK.b.push([x, H * (0.06 + 0.36 * rnd(j + 31)), mn * (0.022 + 0.03 * rnd(j + 41)), rnd(j + 51) * 6.283]);
  }
  SK.d = [];
  for (j = 0; j < 46; j++)
    SK.d.push([Math.random() * W, Math.random() * H, Math.random() * 6.283, 0.5 + Math.random()]);
}
function bellPath(c, s) {
  c.moveTo(-s * 0.18, -s);
  c.bezierCurveTo(-s * 0.75, -s * 0.9, -s * 0.55, s * 0.25, -s, s * 0.62);
  c.quadraticCurveTo(0, s * 0.95, s, s * 0.62);
  c.bezierCurveTo(s * 0.55, s * 0.25, s * 0.75, -s * 0.9, s * 0.18, -s);
  c.closePath();
}
function needle(c, x, y, a, L, k) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(L * 0.5, 0);
  c.quadraticCurveTo(L * 0.1, -L * 0.045, -L * 0.36, -L * 0.022);
  c.lineTo(-L * 0.36, L * 0.022);
  c.quadraticCurveTo(L * 0.1, L * 0.045, L * 0.5, 0);
  c.fillStyle = 'rgba(228,226,236,' + k + ')';
  c.fill();
  strokes(c, '40,28,40', 0.7 * k, 1);
  c.beginPath();
  c.moveTo(-L * 0.36, 0);
  c.lineTo(L * 0.44, 0);
  strokes(c, '130,120,140', 0.7 * k, 1);
  c.beginPath();
  c.ellipse(-L * 0.44, 0, L * 0.085, L * 0.045, 0, 0, 6.283);
  strokes(c, '228,226,236', k, L * 0.022);
  c.restore();
}
function weaver(c, x, y, u, col, look, sway, blink, glowE) {
  // origin: middle of the cloak
  var i,
    s,
    my = y - u * 1.08;
  // folded wings
  for (s = -1; s < 2; s += 2) {
    c.beginPath();
    c.moveTo(x + s * u * 0.1, y - u * 0.55);
    c.bezierCurveTo(
      x + s * u * 0.9,
      y - u * (1.15 + 0.12 * sway * s),
      x + s * u * 1.75,
      y - u * (0.55 + 0.2 * sway * s),
      x + s * u * 1.5,
      y + u * (0.12 - 0.12 * sway * s),
    );
    c.quadraticCurveTo(x + s * u * 1.3, y + u * 0.3, x + s * u * 1.12, y + u * 0.3);
    c.quadraticCurveTo(x + s * u * 1.28, y + u * 0.85, x + s * u * 0.95, y + u * 1.02);
    c.quadraticCurveTo(x + s * u * 0.5, y + u * 0.7, x + s * u * 0.1, y - u * 0.1);
    c.closePath();
    c.fillStyle = '#d9cdbd';
    c.fill();
    strokes(c, '20,8,14', 0.85, u * 0.045);
    c.beginPath();
    c.arc(x + s * u * 1.12, y - u * 0.32, u * 0.17, 0, 6.283);
    c.fillStyle = 'rgb(' + col + ')';
    c.fill();
    c.beginPath();
    c.arc(x + s * u * 1.12, y - u * 0.32, u * 0.075, 0, 6.283);
    c.fillStyle = '#f4ead8';
    c.fill();
    c.beginPath();
    for (i = 0; i < 3; i++) {
      c.moveTo(x + s * u * 0.35, y - u * (0.45 - i * 0.22));
      c.lineTo(x + s * u * (0.85 + 0.06 * i), y + u * (-0.28 + i * 0.42));
    }
    strokes(c, '110,80,90', 0.5, u * 0.03);
  }
  // the shawl
  c.beginPath();
  c.moveTo(x - u * 0.2, y - u * 0.62);
  c.bezierCurveTo(
    x - u * 0.62,
    y - u * 0.3,
    x - u * 0.72 + sway * u * 0.1,
    y + u * 0.5,
    x - u * 0.86 + sway * u * 0.22,
    y + u * 0.98,
  );
  for (i = 0; i < 5; i++) {
    s = x - u * 0.86 + sway * u * 0.22 + (i + 0.5) * u * 0.344;
    c.quadraticCurveTo(
      s - u * 0.02,
      y + u * (0.72 + 0.05 * (i % 2)),
      s + u * 0.172,
      y + u * (0.98 + 0.06 * Math.sin(i * 2 + sway * 3)),
    );
  }
  c.bezierCurveTo(x + u * 0.72 + sway * u * 0.1, y + u * 0.5, x + u * 0.62, y - u * 0.3, x + u * 0.2, y - u * 0.62);
  c.closePath();
  c.fillStyle = 'rgb(' + col + ')';
  c.fill();
  strokes(c, '20,8,14', 0.9, u * 0.045);
  c.beginPath();
  for (i = -1; i < 2; i++) {
    c.moveTo(x + i * u * 0.12, y - u * 0.4);
    c.quadraticCurveTo(x + i * u * 0.26, y + u * 0.2, x + i * u * 0.42 + sway * u * 0.16, y + u * 0.78);
  }
  strokes(c, '20,8,14', 0.4, u * 0.04);
  // collar of silk
  c.beginPath();
  c.ellipse(x, y - u * 0.55, u * 0.4, u * 0.16, 0, 0, 6.283);
  c.fillStyle = 'rgb(' + mixTo(col, [240, 232, 225], 0.62) + ')';
  c.fill();
  strokes(c, '20,8,14', 0.8, u * 0.035);
  // combed feelers, drooping outwards
  for (s = -1; s < 2; s += 2) {
    var P = function (v) {
      return [x + s * u * (0.12 + 0.95 * v), my - u * (0.42 + 0.95 * v - 1.05 * v * v) - u * 0.06 * sway * v];
    };
    c.beginPath();
    for (i = 0; i <= 10; i++) {
      var p = P(i / 10);
      c[i ? 'lineTo' : 'moveTo'](p[0], p[1]);
    }
    strokes(c, '233,226,218', 1, u * 0.05);
    c.beginPath();
    for (i = 2; i <= 10; i++) {
      var p = P(i / 10),
        h = u * 0.17 * Math.sin((i / 11) * 3.14);
      c.moveTo(p[0] - s * h * 0.4, p[1] - h);
      c.lineTo(p[0], p[1]);
      c.lineTo(p[0] + s * h * 0.2, p[1] + h);
    }
    strokes(c, '233,226,218', 0.9, u * 0.032);
  }
  // the mask
  c.beginPath();
  c.moveTo(x - u * 0.44, my - u * 0.12);
  c.bezierCurveTo(x - u * 0.42, my - u * 0.6, x + u * 0.42, my - u * 0.6, x + u * 0.44, my - u * 0.12);
  c.bezierCurveTo(x + u * 0.42, my + u * 0.24, x + u * 0.16, my + u * 0.5, x, my + u * 0.54);
  c.bezierCurveTo(x - u * 0.16, my + u * 0.5, x - u * 0.42, my + u * 0.24, x - u * 0.44, my - u * 0.12);
  c.fillStyle = '#f1ebe3';
  c.fill();
  strokes(c, '20,8,14', 0.9, u * 0.045);
  for (s = -1; s < 2; s += 2) {
    c.beginPath();
    c.ellipse(x + s * u * 0.19 + look * u * 0.07, my + u * 0.02, u * 0.1, u * 0.2 * blink, s * 0.18, 0, 6.283);
    c.fillStyle = glowE > 0.3 ? 'rgb(150,14,22)' : '#120a12';
    c.fill();
  }
  c.beginPath();
  c.moveTo(x, my - u * 0.46);
  c.lineTo(x + u * 0.05, my - u * 0.32);
  c.lineTo(x, my - u * 0.18);
  c.lineTo(x - u * 0.05, my - u * 0.32);
  c.closePath();
  c.fillStyle = 'rgb(' + col + ')';
  c.fill();
}
function silk(o, tt, dt) {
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
    s,
    age = tt - o.pulse,
    col = o.col
      .map(function (v) {
        return v | 0;
      })
      .join(','),
    pale = mixTo(col, [255, 250, 245], 0.55);
  skBuild(W, H, cx, cy, mn);
  c.globalCompositeOperation = 'source-over';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.drawImage(SK.bg, 0, 0, W, H);
  g = c.createRadialGradient(cx, cy, 0, cx, cy, mn * 0.55);
  g.addColorStop(0, rg(0.17 + 0.05 * w[1] + 0.08 * w[3] + 0.06 * w[4]));
  g.addColorStop(1, rg(0));
  c.fillStyle = g;
  c.fillRect(cx - mn * 0.55, cy - mn * 0.55, mn * 1.1, mn * 1.1);
  // bells
  SK.b.forEach(function (b) {
    a =
      Math.sin(run('bells', (1.1 + 2.2 * w[3] + 1.2 * w[2]) * sc) + b[3]) * (0.03 + 0.05 * w[2] + 0.3 * w[3]) +
      w[4] * Math.sin(tt * 21 * sc + b[3]) * 0.05;
    c.save();
    c.translate(b[0], 0);
    c.rotate(a * 0.35);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, b[1] - b[2]);
    strokes(c, '225,215,220', 0.35, 1);
    c.translate(0, b[1]);
    c.rotate(a);
    s = b[2];
    c.beginPath();
    c.arc(0, s * 0.78, s * 0.2, 0, 6.283);
    c.fillStyle = '#3a2413';
    c.fill();
    c.beginPath();
    bellPath(c, s);
    g = c.createLinearGradient(-s, 0, s, 0);
    g.addColorStop(0, '#3b2413');
    g.addColorStop(0.35, w[3] > 0.3 ? '#e9b45a' : '#a97636');
    g.addColorStop(1, '#2a180e');
    c.fillStyle = g;
    c.fill();
    strokes(c, '20,10,8', 0.8, 1.2);
    c.beginPath();
    c.moveTo(-s * 0.68, s * 0.3);
    c.quadraticCurveTo(0, s * 0.55, s * 0.68, s * 0.3);
    c.moveTo(-s * 0.45, -s * 0.45);
    c.quadraticCurveTo(0, -s * 0.3, s * 0.45, -s * 0.45);
    strokes(c, '255,214,140', 0.35, 1.1);
    c.restore();
    if (w[3] > 0.1) {
      c.beginPath();
      for (q = 0; q < 2; q++) {
        f = (tt * 0.8 * sc + b[3] + q * 0.5) % 1;
        r = s * (1.2 + 3.2 * f);
        c.moveTo(b[0] + r, b[1]);
        c.arc(b[0], b[1], r, 0, 6.283);
      }
      strokes(c, col, 0.16 * w[3], 1.2);
    }
  });
  // thinking: a web is woven and unpicked
  f = 0.12 * w[0] + w[1] + 0.18 * w[2] + 0.5 * w[3] + 0.3 * w[4];
  var n = 12,
    rot = tt * 0.05 * mv,
    pr = 0.75 - (0.25 + 0.5 * Math.cos(tt * 0.35 * mv + 1.2)) * w[1],
    cyW = cy - mn * 0.02;
  c.beginPath();
  for (j = 0; j < n; j++) {
    a = rot + j * 0.5236;
    c.moveTo(cx + Math.cos(a) * mn * 0.07, cyW + Math.sin(a) * mn * 0.07);
    c.lineTo(cx + Math.cos(a) * mn * 0.355, cyW + Math.sin(a) * mn * 0.355);
  }
  strokes(c, pale, 0.3 * f, 1);
  c.beginPath();
  for (q = 0; q < 7; q++) {
    r = mn * (0.1 + 0.041 * q);
    for (j = 0; j < n; j++) {
      if ((q * n + j) / (7 * n) > pr) break;
      a = rot + j * 0.5236;
      g = a + 0.5236;
      s = r * 0.9;
      c.moveTo(cx + Math.cos(a) * r, cyW + Math.sin(a) * r);
      c.quadraticCurveTo(
        cx + Math.cos(a + 0.2618) * s * 0.97,
        cyW + Math.sin(a + 0.2618) * s * 0.97,
        cx + Math.cos(g) * r,
        cyW + Math.sin(g) * r,
      );
    }
  }
  strokes(c, col, 0.16 * f, 4);
  strokes(c, pale, 0.62 * f, 1.1);
  if (w[1] > 0.1) {
    q = Math.min(6, Math.floor(pr * 7));
    j = (pr * 7 - q) * n;
    a = rot + j * 0.5236;
    r = mn * (0.1 + 0.041 * q);
    needle(
      c,
      cx + Math.cos(a) * r,
      cyW + Math.sin(a) * r,
      a + 1.5708 * (Math.sin(tt * 0.35 * mv + 1.2) > 0 ? 1 : -1),
      mn * 0.07,
      w[1],
    );
  }
  // alarm: every thread goes taut
  if (w[4] > 0.02) {
    c.beginPath();
    for (j = 0; j < 15; j++) {
      a = j * 0.4189 + 0.2;
      f = Math.sin(tt * 30 * sc + j * 2) * mn * 0.004;
      x = cx + Math.cos(a) * mn * 1.2;
      y = cy + Math.sin(a) * mn * 0.8;
      c.moveTo(cx + Math.cos(a) * mn * 0.13, cy + Math.sin(a) * mn * 0.13);
      c.quadraticCurveTo((cx + x) / 2 + f, (cy + y) / 2 - f, x, y);
    }
    strokes(c, col, 0.2 * w[4], 5);
    strokes(c, mixTo(col, [255, 255, 255], 0.3), 0.8 * w[4], 1.4);
    c.beginPath();
    for (j = 0; j < 15; j++) {
      a = j * 0.4189 + 0.2;
      r = mn * (0.26 + 0.1 * (j % 3));
      x = cx + Math.cos(a) * r;
      y = cy + Math.sin(a) * r * 0.8;
      c.save();
      c.translate(x, y + mn * 0.012);
      c.rotate(Math.sin(tt * 24 * sc + j) * 0.3);
      c.beginPath();
      bellPath(c, mn * 0.011);
      c.fillStyle = 'rgba(236,180,90,' + w[4] + ')';
      c.fill();
      c.restore();
    }
  }
  // the thread it stands on
  var bob = Math.sin(tt * 1.5 * sc) * mn * 0.005,
    fy = cy + mn * 0.128 + bob,
    wv = function (k) {
      return Math.sin(tt * 18 * sc) * mn * 0.004 * k;
    };
  c.beginPath();
  c.moveTo(0, cy + mn * 0.02);
  c.quadraticCurveTo(cx * 0.55, cy + mn * 0.09 + wv(w[2]), cx, fy);
  c.quadraticCurveTo(W - cx * 0.55, cy + mn * 0.09 - wv(w[2]), W, cy + mn * 0.0);
  strokes(c, col, 0.2, 4);
  strokes(c, pale, 0.8, 1.4);
  // throws
  stars.forEach(function (s) {
    if (s.t0 > SK.t0 && tt - s.t0 < 1) {
      a = -1.5708 + (((s.n % 48) + 0.5) * 6.283) / 48;
      SK.s.push([
        cx + Math.cos(a) * mn * 0.385,
        cy + Math.sin(a) * mn * 0.385,
        s.f === '!' ? '255,80,70' : KC[s.k],
        tt,
      ]);
    }
  });
  stars.forEach(function (s) {
    SK.t0 = Math.max(SK.t0, s.t0);
  });
  if (Math.random() < dt * mv * 1.8 * w[2]) {
    a = Math.random() * 6.283;
    SK.s.push([cx + Math.cos(a) * mn * (0.4 + 0.35 * Math.random()), cy + Math.sin(a) * mn * 0.33, col, tt]);
  }
  if (SK.s.length > 9) SK.s.shift();
  var lookX = Math.sin(tt * 0.4 * sc) * 0.6 * (1 - w[4]),
    out = false;
  SK.s = SK.s.filter(function (t) {
    var u = (tt - t[3]) / 0.24,
      k = u < 1 ? 1 : Math.max(0, 1 - (u - 1) * 0.3),
      h = Math.min(1, u);
    if (k <= 0) return false;
    x = cx + (t[0] - cx) * h;
    y = cy - mn * 0.01 + (t[1] - cy + mn * 0.01) * h;
    a = Math.atan2(t[1] - cy, t[0] - cx);
    c.beginPath();
    c.moveTo(cx, cy - mn * 0.01);
    var sg = u > 1 ? Math.min(1, (u - 1) * 0.5) * mn * 0.04 : 0;
    c.quadraticCurveTo((cx + x) / 2, (cy + y) / 2 + sg, x, y);
    strokes(c, t[2], 0.22 * k, 6);
    strokes(c, mixTo(t[2], [255, 255, 255], 0.5), 0.95 * k, 1.6);
    if (u < 2.6) {
      out = true;
      lookX = Math.cos(a);
      needle(c, x, y, a, mn * 0.1, Math.min(1, (2.6 - u) * 2));
    }
    if (u > 0.8 && u < 2.2) {
      f = (u - 0.8) / 1.4;
      c.beginPath();
      c.arc(x, y, mn * 0.055 * (0.5 + f), a - 1.2, a + 1.2);
      c.arc(
        x - Math.cos(a) * mn * 0.018,
        y - Math.sin(a) * mn * 0.018,
        mn * 0.055 * (0.5 + f),
        a + 1.05,
        a - 1.05,
        true,
      );
      c.closePath();
      c.fillStyle = 'rgba(255,250,245,' + 0.85 * (1 - f) + ')';
      c.fill();
    }
    return true;
  });
  // the weaver, and the cocoon
  var u = mn * 0.082 * (1 - 0.1 * w[5]),
    cl = mixTo('78,44,104', o.col, 0.24 + 0.16 * w[3] + 0.2 * w[4]);
  if (!out && w[5] < 0.5) needle(c, cx + u * 1.02, cy + u * 0.35 + bob, -1.35, mn * 0.17, 1);
  weaver(
    c,
    cx,
    cy + u * 0.55 + bob,
    u,
    cl,
    lookX,
    Math.sin(tt * 1.7 * sc) * 0.5 + w[2] * Math.sin(tt * 6 * mv) * 0.7,
    (0.12 + 0.88 * blink(tt, 4.3)) * (1 - 0.28 * ramp(w[0], 0.3, 0.9)) * (1 - 0.88 * ramp(w[5], 0.3, 0.9)),
    w[4],
  );
  if (w[5] > 0.03) {
    f = w[5] * (0.72 + 0.28 * Math.sin(tt * 1.6 * mv));
    for (q = 0; q < 2; q++) {
      c.beginPath();
      for (j = 0; j < 20; j++) {
        s = j / 19;
        if (s > f) break;
        y = cy - mn * 0.15 + s * mn * 0.3;
        r = mn * 0.115 * Math.sin(0.25 + s * 2.64);
        a = Math.sin(j * 1.9 + tt * 0.6) * mn * 0.018;
        c.moveTo(cx - r, y + a);
        c.quadraticCurveTo(cx, y + mn * 0.035 - a, cx + r, y - a);
      }
      strokes(c, q ? pale : col, q ? 0.9 : 0.35, q ? 2 : 6);
    }
    c.beginPath();
    for (j = 0; j < 8; j++) {
      g = (tt * 0.45 * mv + j / 8) % 1;
      a = j * 0.7854 + g * 4;
      r = mn * (0.12 + 0.5 * (1 - g));
      c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8);
      for (q = 1; q < 7; q++) {
        s = a - q * 0.09;
        x = r + q * mn * 0.008;
        c.lineTo(cx + Math.cos(s) * x, cy + Math.sin(s) * x * 0.8);
      }
    }
    strokes(c, pale, 0.7 * w[5], 1.3);
  }
  // dust, and petals of silk
  c.globalCompositeOperation = 'lighter';
  c.beginPath();
  SK.d.forEach(function (p) {
    p[0] += (Math.sin(tt * 0.5 + p[2]) * 8 + 30 * w[2] * p[3]) * dt * mv;
    p[1] += (-5 - 22 * w[3]) * p[3] * dt * mv;
    if (w[5] > 0.1) {
      p[0] += (cx - p[0]) * dt * w[5] * 0.7;
      p[1] += (cy - p[1]) * dt * w[5] * 0.7;
      if (Math.hypot(p[0] - cx, p[1] - cy) < mn * 0.1) {
        p[0] = Math.random() * W;
        p[1] = Math.random() * H;
      }
    }
    if (p[1] < -4) p[1] = H + 3;
    if (p[1] > H + 5) p[1] = -3;
    if (p[0] > W + 4) p[0] = -3;
    if (p[0] < -5) p[0] = W + 3;
    c.moveTo(p[0] + p[3] * 1.5, p[1]);
    c.arc(p[0], p[1], p[3] * 1.5, 0, 6.283);
  });
  c.fillStyle = rg(0.55);
  c.fill();
  if (age < 1.7) {
    c.beginPath();
    c.arc(cx, cy, mn * (0.1 + age * 0.32), 0, 6.283);
    strokes(c, col, (1 - age / 1.7) * o.pa, 2);
  }
  if (UL > 0.01) fire(o, tt, dt, mv, 0.8);
  c.globalCompositeOperation = 'source-over';
}
function bug(c, x, y, R, k, col, d, tt, ph, a) {
  var b = (tt + ph) % 3.9 < 0.14 ? 0.12 : 1,
    Y = y + Math.sin(tt * 2.2 * sc + ph) * R * 0.1;
  c.beginPath();
  c.moveTo(x, Y - R * 1.2);
  c.lineTo(x, Y - R * 3.4);
  strokes(c, '230,222,226', 0.4, k);
  needle(c, x + R * 1.0, Y + R * 0.3, d.st === 2 ? -0.5 + Math.sin(tt * 9 + ph) * 0.7 : -1.35, R * 2.3, 1);
  c.beginPath();
  c.moveTo(x - R * 0.3, Y - R * 0.1);
  c.quadraticCurveTo(x - R * 0.9, Y + R * 0.5, x - R * 0.85, Y + R * 1.25);
  c.lineTo(x - R * 0.3, Y + R);
  c.lineTo(x, Y + R * 1.3);
  c.lineTo(x + R * 0.3, Y + R);
  c.lineTo(x + R * 0.85, Y + R * 1.25);
  c.quadraticCurveTo(x + R * 0.9, Y + R * 0.5, x + R * 0.3, Y - R * 0.1);
  c.fillStyle = 'rgb(' + col + ')';
  c.fill();
  strokes(c, '20,8,14', 0.9, k);
  c.beginPath();
  c.ellipse(x, Y - R * 0.5, R * 0.68, R * 0.66, 0, 0, 6.283);
  c.moveTo(x - R * 0.55, Y - R * 0.8);
  c.lineTo(x - R * 0.75, Y - R * 1.55);
  c.lineTo(x - R * 0.12, Y - R * 1.08);
  c.lineTo(x + R * 0.12, Y - R * 1.08);
  c.lineTo(x + R * 0.75, Y - R * 1.55);
  c.lineTo(x + R * 0.55, Y - R * 0.8);
  c.fillStyle = '#f1ebe3';
  c.fill();
  for (var s = -1; s < 2; s += 2) {
    c.beginPath();
    c.ellipse(x + s * R * 0.27, Y - R * 0.45, R * 0.15, R * 0.25 * b, 0, 0, 6.283);
    c.fillStyle = '#140c14';
    c.fill();
  }
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.4, R * 0.6, -0.4, 0, 6.283);
    strokes(c, col, 0.8, 1.3 * k);
  }
}
function bellChip(c, x, y, h, rgb, dim, s) {
  c.save();
  c.translate(x, y);
  c.rotate(0.2 * Math.sin((performance.now() / 500) * sc + s.n));
  c.beginPath();
  c.arc(0, h * 1.5, h * 0.42, 0, 6.283);
  c.fillStyle = 'rgba(' + mixTo(rgb, [30, 16, 16], 0.45) + ',' + dim + ')';
  c.fill();
  c.beginPath();
  bellPath(c, h * 1.75);
  c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.fill();
  strokes(c, '24,12,16', 0.8 * dim, h * 0.2);
  c.beginPath();
  c.moveTo(-h * 1.05, h * 0.5);
  c.quadraticCurveTo(0, h * 0.95, h * 1.05, h * 0.5);
  strokes(c, '255,255,255', 0.55 * dim, h * 0.2);
  c.restore();
}
function stitches(c, cx, cy, R) {
  var q,
    j,
    a,
    b,
    n = 60,
    hot =
      CUd > 0.75
        ? '255,190,60'
        : main.col
            .map(function (v) {
              return v | 0;
            })
            .join(',');
  c.beginPath();
  c.arc(cx, cy, R, 0, 6.283);
  strokes(c, '225,215,222', 0.18, 1);
  c.beginPath();
  for (j = 0; j < n * CUd; j++) {
    a = -1.5708 + (j / n) * 6.28318;
    b = a + 0.075;
    c.moveTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6));
    c.lineTo(cx + Math.cos(b) * (R + 6), cy + Math.sin(b) * (R + 6));
    c.moveTo(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6));
    c.lineTo(cx + Math.cos(b) * (R - 6), cy + Math.sin(b) * (R - 6));
  }
  strokes(c, hot, 0.25, 5);
  strokes(c, mixTo(hot, [255, 255, 255], 0.35), 0.95, 1.5);
  a = -1.5708 + CUd * 6.28318;
  needle(c, cx + Math.cos(a + 0.05) * R, cy + Math.sin(a + 0.05) * R, a + 1.5708, 30, 1);
}
// The finale: the threads of the turn weave a rosette, and the pattern keeps changing as it turns
function skFin(c, cx, cy, mn, age) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    n = SAVE ? 60 : 110,
    out = 1 - ramp(b, 4.4, 6.2),
    R = mn * (0.12 + 0.25 * ramp(b, 0, 1.6)),
    m = 2 + 2.2 * ramp(b, 0.4, 6.4),
    rot = -1.5708 + b * 0.12,
    show = n * ramp(b, 0, 2.1),
    by = {},
    j,
    q;
  if (b < 0 || !out) return;
  c.globalCompositeOperation = 'lighter';
  for (j = 0; j < show; j++) {
    q = finCol(j / n);
    (by[q] = by[q] || []).push(j);
  }
  Object.keys(by).forEach(function (k) {
    c.beginPath();
    by[k].forEach(function (j) {
      var a = rot + (j / n) * 6.28318,
        z = rot + ((j * m) / n) * 6.28318;
      c.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      c.lineTo(cx + Math.cos(z) * R, cy + Math.sin(z) * R);
    });
    strokes(c, k, 0.1 * out, 3.4);
    strokes(c, k, 0.62 * out, 1);
  });
  c.beginPath();
  c.arc(cx, cy, R, rot, rot + 6.283 * Math.min(1, show / n));
  strokes(c, '255,235,200', 0.7 * out, 1.6);
  // and the bells answer
  for (j = 0; j < 7; j++) {
    q = (b - 0.25 - j * 0.3) / 1.7;
    if (q <= 0 || q >= 1) continue;
    var x = cx + (((j * 3) % 7) - 3) * main.W * 0.14,
      y = cy - mn * (0.3 + 0.08 * rnd(j));
    for (var i = 0; i < 2; i++) {
      c.beginPath();
      c.arc(x, y, mn * 0.17 * Math.max(0, q - i * 0.18), 0, 6.283);
      strokes(c, finCol(j / 7), 0.6 * (1 - q) * (i ? 0.5 : 1), 1.6);
    }
  }
}
theme('silk', {
  es: 'Seda',
  en: 'Silk',
  pic: 12,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [196, 180, 186],
    [158, 164, 240],
    [128, 212, 226],
    [255, 212, 132],
    [255, 66, 66],
    [196, 130, 226],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '135,185,255', e: '255,165,90', b: '130,220,165', w: '190,150,255', a: '255,135,165', o: '235,215,185' },
  main: silk,
  fin: skFin,
  ring: stitches,
  chip: bellChip,
  body: bug,
  core: [0, 0, 0.18],
  halo: 0.2,
  hot: 0.75,
});
