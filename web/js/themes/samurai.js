// Samurai: a ronin before the moon. The scarf carries the state, and every tool call is a cut
var SA = { key: '', h: 0, t0: 0, s: [], p: [] };
function saBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    g,
    j,
    q,
    x,
    y,
    gy = cy + mn * 0.24;
  if (SA.key === k) return;
  SA.key = k;
  SA.bg = back(W, H);
  c = SA.bg.getContext('2d');
  g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#05060f');
  g.addColorStop(0.55, '#141329');
  g.addColorStop(0.75, '#2a1a30');
  g.addColorStop(1, '#07060d');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  for (j = 0; j < 90; j++) {
    c.fillStyle = 'rgba(225,225,255,' + (0.1 + 0.4 * rnd(j)) + ')';
    c.fillRect(rnd(j + 7) * W, rnd(j + 99) * gy * 0.8, 1.2, 1.2);
  }
  SA.hill = back(W, H);
  c = SA.hill.getContext('2d');
  for (q = 0; q < 3; q++) {
    c.beginPath();
    c.moveTo(0, H);
    for (x = 0; x <= W + 12; x += 12) {
      y =
        gy -
        mn * [0.13, 0.065, 0.0][q] * (0.55 + 0.45 * Math.sin(((x - cx) / mn) * [5.2, 3.4, 2][q] + q * 2.1 + 1)) -
        mn * [0.05, 0.02, 0][q] * Math.sin(((x - cx) / mn) * [13, 9, 5][q] + q);
      c.lineTo(x, y);
    }
    c.lineTo(W, H);
    c.closePath();
    c.fillStyle = ['#1a1730', '#100f20', '#07070d'][q];
    c.fill();
    g = c.createLinearGradient(0, gy - mn * 0.15, 0, gy + mn * 0.02);
    g.addColorStop(0, 'rgba(150,120,170,0)');
    g.addColorStop(1, 'rgba(150,120,170,' + [0.2, 0.11, 0][q] + ')');
    if (q < 2) {
      c.fillStyle = g;
      c.fillRect(0, gy - mn * 0.15, W, mn * 0.17);
    }
  }
  // pagoda and pines, far off
  function roof(x, y, w) {
    c.beginPath();
    c.moveTo(x - w, y + w * 0.12);
    c.quadraticCurveTo(x - w * 0.6, y, x - w * 0.42, y - w * 0.3);
    c.lineTo(x + w * 0.42, y - w * 0.3);
    c.quadraticCurveTo(x + w * 0.6, y, x + w, y + w * 0.12);
    c.closePath();
    c.fill();
  }
  c.fillStyle = '#0b0a17';
  x = cx + mn * 0.72;
  for (j = 0; j < 4; j++) {
    q = mn * (0.085 - j * 0.013);
    y = gy - mn * (0.07 + j * 0.058);
    roof(x, y, q);
    c.fillRect(x - q * 0.5, y, q, mn * 0.05);
  }
  c.fillRect(x - 1.5, gy - mn * 0.34, 3, mn * 0.1);
  for (j = 0; j < 14; j++) {
    x = cx + (j < 7 ? -1 : 1) * mn * (0.5 + 0.09 * (j % 7) + 0.04 * rnd(j));
    if (j > 6 && j < 11) continue;
    q = mn * (0.05 + 0.07 * rnd(j + 3));
    c.fillStyle = '#08080f';
    c.fillRect(x - 2, gy - q * 1.6, 4, q * 1.7);
    for (y = 0; y < 4; y++) {
      c.beginPath();
      c.ellipse(x + q * 0.3 * (y % 2 ? 1 : -1), gy - q * (0.75 + 0.3 * y), q * (0.62 - 0.1 * y), q * 0.13, 0, 0, 6.283);
      c.fill();
    }
  }
  // the gate
  c.fillStyle = '#1b0a10';
  var a = mn * 0.29,
    t = gy - mn * 0.5;
  [-1, 1].forEach(function (s) {
    c.beginPath();
    c.moveTo(cx + s * (a - mn * 0.012), t);
    c.lineTo(cx + s * (a + mn * 0.016), t);
    c.lineTo(cx + s * (a + mn * 0.036), gy + mn * 0.02);
    c.lineTo(cx + s * a, gy + mn * 0.02);
    c.closePath();
    c.fill();
  });
  c.fillRect(cx - a * 1.18, t + mn * 0.085, a * 2.36, mn * 0.026);
  c.fillRect(cx - mn * 0.012, t, mn * 0.024, mn * 0.09);
  c.beginPath();
  c.moveTo(cx - a * 1.42, t - mn * 0.045);
  c.quadraticCurveTo(cx, t + mn * 0.008, cx + a * 1.42, t - mn * 0.045);
  c.lineTo(cx + a * 1.36, t + mn * 0.014);
  c.quadraticCurveTo(cx, t + mn * 0.038, cx - a * 1.36, t + mn * 0.014);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(255,120,100,.28)';
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(cx - a * 1.42, t - mn * 0.045);
  c.quadraticCurveTo(cx, t + mn * 0.008, cx + a * 1.42, t - mn * 0.045);
  c.stroke();
  c.strokeStyle = '#050509';
  c.lineWidth = 1.2;
  for (j = 0; j < W / 5; j++) {
    x = j * 5 + 3 * rnd(j);
    y = gy + mn * 0.02 + rnd(j + 5) * 8;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 2, y - mn * 0.02, x + 5 + 4 * rnd(j + 9), y - mn * (0.015 + 0.03 * rnd(j + 2)));
    c.stroke();
  }
  SA.p = [];
  for (j = 0; j < 54; j++)
    SA.p.push([Math.random() * W, Math.random() * H, Math.random() * 6.283, 0.5 + Math.random()]);
}
function katana(c, x, y, a, L, out, k) {
  // out: how far it is drawn
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.globalAlpha = k;
  c.lineCap = 'round';
  if (out < 1) {
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(L * 0.5, -L * 0.05, L, 0);
    c.lineWidth = L * 0.036;
    c.strokeStyle = '#0c0a14';
    c.stroke();
    c.lineWidth = 1.2;
    c.strokeStyle = 'rgba(255,255,255,.22)';
    c.stroke();
  }
  var s = -out * L;
  c.beginPath();
  c.moveTo(s, L * 0.0);
  c.quadraticCurveTo(s + L * 0.5 * out, -L * 0.026, Math.min(0, s + L), 0);
  if (out > 0.02) {
    c.lineWidth = L * 0.026;
    c.strokeStyle = '#dfe6f5';
    c.stroke();
    c.lineWidth = L * 0.008;
    c.strokeStyle = '#8c97b4';
    c.stroke();
  }
  c.beginPath();
  c.moveTo(s - L * 0.01, 0);
  c.lineTo(s - L * 0.26, L * 0.012);
  c.lineWidth = L * 0.034;
  c.strokeStyle = '#1c1622';
  c.stroke();
  c.setLineDash([L * 0.014, L * 0.018]);
  c.lineWidth = L * 0.02;
  c.strokeStyle = '#c9b48c';
  c.stroke();
  c.setLineDash([]);
  c.beginPath();
  c.ellipse(s, 0, L * 0.012, L * 0.045, 0, 0, 6.283);
  c.fillStyle = '#d8a94e';
  c.fill();
  c.restore();
}
function samurai(o, tt, dt) {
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
    col = ints(o.col),
    gy = cy + mn * 0.24,
    mx = cx,
    my = cy - mn * 0.05;
  saBuild(W, H, cx, cy, mn);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.drawImage(SA.bg, 0, 0, W, H);
  // the moon
  r = mn * (0.235 + 0.006 * Math.sin(tt * 0.8 * sc) + 0.02 * w[4] - 0.05 * w[5]);
  f = mixTo(col, [214, 64, 52], 0.3);
  glowAt(c, mx, my, r * 2.4, f, 0.3 + 0.08 * w[3] + 0.12 * w[4]);
  g = c.createRadialGradient(mx - r * 0.3, my - r * 0.35, r * 0.1, mx, my, r);
  g.addColorStop(0, 'rgb(' + mixTo(f, [255, 240, 220], 0.42) + ')');
  g.addColorStop(0.7, 'rgb(' + f + ')');
  g.addColorStop(1, 'rgb(' + mixTo(f, [60, 14, 30], 0.4) + ')');
  c.fillStyle = g;
  c.beginPath();
  c.arc(mx, my, r, 0, 6.283);
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = 'rgba(70,10,30,.14)';
  [
    [-0.35, -0.2, 0.26],
    [0.25, 0.15, 0.34],
    [0.42, -0.42, 0.16],
    [-0.15, 0.5, 0.2],
    [-0.62, 0.3, 0.12],
  ].forEach(function (m) {
    c.beginPath();
    c.arc(mx + m[0] * r, my + m[1] * r, m[2] * r, 0, 6.283);
    c.fill();
  });
  if (w[1] + w[5] > 0.03) {
    a = (0.62 * w[5] + Math.sin(tt * 0.4 * mv) * w[1]) / (w[5] + w[1]);
    c.beginPath();
    c.arc(mx + r * (a > 0 ? 2.05 - 1.75 * Math.abs(a) : -2.05 + 1.75 * Math.abs(a)), my, r * 1.02, 0, 6.283);
    c.fillStyle = 'rgba(8,7,20,' + 0.72 * Math.max(w[1], w[5]) + ')';
    c.fill();
  }
  c.restore();
  // clouds cross it
  c.fillStyle = 'rgba(16,14,34,.62)';
  for (j = 0; j < 4; j++) {
    x = ((tt * (5 + j * 2) * mv + j * mn * 0.7) % (W + mn * 0.8)) - mn * 0.4;
    y = my + mn * (-0.17 + 0.1 * j);
    for (q = 0; q < 3; q++) {
      c.beginPath();
      c.ellipse(x + (q - 1) * mn * 0.09, y + (q % 2) * mn * 0.012, mn * 0.12, mn * 0.011, 0, 0, 6.283);
      c.fill();
    }
  }
  if (w[1] > 0.02) {
    c.beginPath();
    for (j = 0; j < 3; j++) {
      a = (tt * 0.16 * mv + j / 3) % 1;
      c.moveTo(mx + r * (1 + a * 0.75), my);
      c.arc(mx, my, r * (1 + a * 0.75), 0, 6.283);
    }
    strokes(c, col, 0.25 * w[1], 1.3);
  }
  c.drawImage(SA.hill, 0, 0, W, H);
  // lanterns rise when it is done
  if (w[3] > 0.02)
    for (j = 0; j < 16; j++) {
      f = (tt * 0.05 * mv + rnd(j)) % 1;
      x = cx + (rnd(j + 20) - 0.5) * Math.min(W, mn * 1.9) + Math.sin(tt + j) * 6;
      y = gy - f * mn * 0.75;
      q = mn * 0.012 * (1.3 - f * 0.5);
      a = ramp(f, 0, 0.08) * (1 - ramp(f, 0.88, 1));
      glowAt(c, x, y, q * 4, '255,190,100', 0.4 * a * w[3] * (1 - f));
      c.fillStyle = 'rgba(255,206,130,' + a * w[3] * (1 - f * 0.7) + ')';
      c.beginPath();
      c.roundRect(x - q, y - q * 1.3, 2 * q, q * 2.4, q * 0.5);
      c.fill();
    }
  // cuts
  news(SA, function (a, cl) {
    SA.s.push([
      cx + Math.cos(a) * mn * 0.24,
      cy + Math.sin(a) * mn * 0.24,
      a + 1.5708 + (Math.random() - 0.5) * 0.9,
      cl,
      tt,
      mn * 0.36,
    ]);
  });
  if (Math.random() < dt * mv * 1.7 * w[2])
    SA.s.push([
      cx + (Math.random() - 0.5) * mn * 0.8,
      cy + (Math.random() - 0.6) * mn * 0.45,
      Math.random() * 3.14,
      col,
      tt,
      mn * (0.15 + 0.22 * Math.random()),
    ]);
  if (SA.s.length > 9) SA.s.shift();
  var swing = 9;
  SA.s = SA.s.filter(function (s) {
    var u = (tt - s[4]) / 0.8,
      L = s[5];
    if (u > 1) return false;
    swing = Math.min(swing, tt - s[4]);
    f = Math.min(1, u * 7);
    q = 1 - u;
    c.save();
    c.translate(s[0], s[1]);
    c.rotate(s[2]);
    c.beginPath();
    c.moveTo(-L, 0);
    c.quadraticCurveTo(-L + L * f, -L * 0.24 * f, -L + 2 * L * f, 0);
    c.quadraticCurveTo(-L + L * f, -L * (0.24 - 0.06 * q) * f, -L, 0);
    c.closePath();
    c.fillStyle = 'rgba(255,255,255,' + q + ')';
    c.fill();
    strokes(c, s[3], 0.3 * q, 9 * q);
    strokes(c, s[3], 0.9 * q, 2);
    c.restore();
    return true;
  });
  // the ronin
  var u = mn * 0.1 * (1 - 0.12 * w[5]),
    hand = (SA.h += ((swing < 0.4 ? 1 : 0) - SA.h) * (1 - Math.exp(-dt * 16))),
    lean = 0.12 * hand + 0.05 * w[2],
    by = gy + mn * 0.02,
    br = Math.sin(tt * 1.5 * sc) * u * 0.015,
    X = cx,
    wd = Math.sin(tt * 2.2 * mv);
  c.save();
  c.translate(X, by);
  c.rotate(-lean);
  // scarf: the state, in the wind
  for (q = 0; q < 2; q++) {
    c.beginPath();
    c.moveTo(u * 0.1, -u * 1.68 + br);
    var n = 9;
    for (j = 1; j <= n; j++) {
      f = j / n;
      c.lineTo(
        u * (0.1 + f * (2.1 - 0.4 * q) * (1 + 0.3 * w[2] - 0.5 * w[5])),
        -u * (1.7 - 0.12 * q) -
          u * f * (0.25 + 0.35 * w[2] - 0.8 * w[0] * 0.4) +
          br +
          Math.sin(f * 6 - run('scarf', (4 + 4 * w[2] + 5 * w[4]) * sc) + q) * u * 0.17 * f,
      );
    }
    c.lineWidth = u * (0.2 - 0.05 * q);
    c.strokeStyle = 'rgba(' + (q ? mixTo(col, [10, 8, 20], 0.35) : col) + ',1)';
    c.stroke();
  }
  c.fillStyle = '#050409';
  c.beginPath();
  c.moveTo(-u * 0.34, -u * 1.72 + br);
  c.bezierCurveTo(-u * 0.72, -u * 1.3, -u * 0.62, -u * 0.5, -u * (0.78 - 0.05 * wd), 0);
  c.lineTo(-u * 0.2, 0);
  c.lineTo(-u * 0.08, -u * 0.35);
  c.lineTo(u * 0.12, 0);
  c.lineTo(u * (0.85 + 0.1 * wd), -u * 0.02);
  c.bezierCurveTo(u * 0.6, -u * 0.6, u * 0.66, -u * 1.3, u * 0.34, -u * 1.72 + br);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(-u * 0.42, -u * 1.6 + br);
  c.bezierCurveTo(-u * 0.72, -u * 1.2, -u * 0.6, -u * 0.5, -u * 0.76, 0);
  strokes(c, col, 0.55, 1.4);
  c.beginPath();
  c.ellipse(0, -u * 1.86 + br, u * 0.2, u * 0.25, 0, 0, 6.283);
  c.fillStyle = '#0a0810';
  c.fill();
  if (w[4] > 0.05) {
    glowAt(c, -u * 0.07, -u * 1.86 + br, u * 0.35, '255,70,50', w[4]);
    c.fillStyle = 'rgba(255,220,200,' + w[4] + ')';
    c.fillRect(-u * 0.14, -u * 1.88 + br, u * 0.07, u * 0.03);
    c.fillRect(u * 0.02, -u * 1.88 + br, u * 0.07, u * 0.03);
  }
  c.beginPath();
  c.moveTo(-u * 0.82, -u * 1.86 + br);
  c.quadraticCurveTo(-u * 0.2, -u * 2.2 + br, 0, -u * 2.4 + br);
  c.quadraticCurveTo(u * 0.2, -u * 2.2 + br, u * 0.82, -u * 1.86 + br);
  c.quadraticCurveTo(0, -u * 1.72 + br, -u * 0.82, -u * 1.86 + br);
  c.closePath();
  c.fillStyle = '#0b0911';
  c.fill();
  c.beginPath();
  c.moveTo(-u * 0.82, -u * 1.86 + br);
  c.quadraticCurveTo(-u * 0.2, -u * 2.2 + br, 0, -u * 2.4 + br);
  c.quadraticCurveTo(u * 0.2, -u * 2.2 + br, u * 0.82, -u * 1.86 + br);
  strokes(c, mixTo(col, [255, 235, 215], 0.4), 0.75, 1.3);
  f = 1 - ramp(w[4], 0.15, 0.5);
  if (f > 0) {
    if (hand > 0.02) {
      c.save();
      c.translate(-u * 0.4, -u * 1.15);
      c.rotate(-2.5 + Math.min(0.5, swing) * 3.4);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(u * 0.9, -u * 0.12, u * 1.75, 0);
      strokes(c, '235,240,255', f * hand, u * 0.05);
      c.restore();
    }
    if (hand < 0.98) katana(c, u * 0.1, -u * 0.95, 0.42, u * 1.25, 0.01, f * (1 - hand));
  }
  c.restore();
  // your word is needed: half drawn
  if (w[4] > 0.02) {
    f = w[4] * (1 + 0.03 * Math.sin(tt * 7 * sc));
    y = cy - mn * 0.135;
    katana(c, cx + mn * 0.0, y, 0.0, mn * 0.4, 0.44 * f, Math.min(1, w[4] * 1.3));
    q = (tt * 0.7 * sc) % 1;
    glowAt(c, cx - mn * 0.17 * q, y - mn * 0.004, mn * 0.05, '255,255,255', 0.9 * w[4] * Math.sin(q * 3.14));
  }
  // petals
  c.fillStyle = 'rgba(' + mixTo(col, [255, 170, 185], 0.55) + ',.85)';
  SA.p.forEach(function (p) {
    p[0] += (14 + 60 * w[2] + 20 * Math.sin(tt + p[2])) * p[3] * dt * mv;
    p[1] += (16 - 34 * w[3] * 0.6) * p[3] * dt * mv;
    if (w[5] > 0.05) {
      var dx = p[0] - mx,
        dy = p[1] - my;
      p[0] += (-dx * 0.8 - dy * 1.6) * dt * w[5];
      p[1] += (-dy * 0.8 + dx * 1.6) * dt * w[5];
      if (dx * dx + dy * dy < mn * mn * 0.006) {
        p[0] = Math.random() * W;
        p[1] = Math.random() * H;
      }
    }
    if (p[0] > W + 8) p[0] = -8;
    if (p[1] > H + 8) p[1] = -8;
    if (p[1] < -9) p[1] = H + 6;
    a = tt * 1.6 * sc * p[3] + p[2];
    c.beginPath();
    c.ellipse(p[0], p[1], 3.4 * p[3], 1.1 + 1.4 * Math.abs(Math.sin(a)), a, 0, 6.283);
    c.fill();
  });
  c.globalCompositeOperation = 'lighter';
  shock(c, o, age, 0.23);
  if (UL > 0.01) fire(o, tt, dt, mv, 0.8);
  c.globalCompositeOperation = 'source-over';
}
function lantern(c, x, y, R, k, col, d, tt, ph) {
  var a = Math.sin(tt * 2 * sc + ph) * 0.14,
    s = R * 1.05,
    b = (tt + ph) % 3.9 < 0.14 ? 0.15 : 1,
    j,
    f = 0.75 + 0.25 * Math.sin(tt * 9 + ph) * Math.sin(tt * 5.3 + ph);
  c.save();
  c.translate(x, y - s * 1.4);
  c.rotate(a);
  c.beginPath();
  c.moveTo(0, -s * 0.4);
  c.lineTo(0, s * 0.3);
  strokes(c, '220,200,190', 0.6, k);
  c.translate(0, s * 1.4);
  c.beginPath();
  c.ellipse(0, 0, s * 0.95, s * 1.1, 0, 0, 6.283);
  var g = c.createRadialGradient(0, s * 0.2, 0, 0, 0, s * 1.15);
  g.addColorStop(0, 'rgb(' + mixTo(col, [255, 250, 225], 0.7 * f) + ')');
  g.addColorStop(1, 'rgb(' + mixTo(col, [50, 14, 24], 0.32) + ')');
  c.fillStyle = g;
  c.fill();
  c.beginPath();
  for (j = -2; j < 3; j++) {
    f = s * 0.95 * Math.sqrt(1 - Math.pow((j * 0.38) / 1.1, 2));
    c.moveTo(-f, j * s * 0.38);
    c.quadraticCurveTo(0, j * s * 0.38 + s * 0.12, f, j * s * 0.38);
  }
  strokes(c, '60,16,26', 0.35, 0.9 * k);
  c.fillStyle = '#1a0d14';
  c.fillRect(-s * 0.45, -s * 1.22, s * 0.9, s * 0.24);
  c.fillRect(-s * 0.45, s * 1.0, s * 0.9, s * 0.24);
  for (j = -1; j < 2; j += 2) {
    c.beginPath();
    c.ellipse(j * s * 0.3, -s * 0.05, s * 0.1, s * 0.17 * b, 0, 0, 6.283);
    c.fill();
  }
  c.beginPath();
  c.moveTo(0, s * 1.24);
  c.lineTo(-a * s * 2, s * 1.95);
  strokes(c, col, 0.9, 1.6 * k);
  c.restore();
  sesRing(c, x, y, R, k, col, d);
}
function shuriken(c, x, y, h, rgb, dim, s) {
  var j,
    a = s.n * 0.7 + (performance.now() / 1000) * (s.f === '~' ? 7 : 0.25) * sc;
  h *= 1.25;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  for (j = 0; j < 8; j++)
    c[j ? 'lineTo' : 'moveTo'](
      Math.cos(j * 0.7854) * h * (j % 2 ? 0.55 : 1.6),
      Math.sin(j * 0.7854) * h * (j % 2 ? 0.55 : 1.6),
    );
  c.closePath();
  c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.fill();
  strokes(c, '255,255,255', 0.55 * dim, h * 0.14);
  c.beginPath();
  c.arc(0, 0, h * 0.28, 0, 6.283);
  c.fillStyle = 'rgba(8,8,18,' + dim + ')';
  c.fill();
  c.restore();
}
function bladeRing(c, cx, cy, R) {
  var j,
    a,
    r,
    hot = hotCol(),
    n = Math.max(2, Math.round(180 * CUd)),
    e = -1.5708 + 6.28318 * CUd;
  c.beginPath();
  c.arc(cx, cy, R, 0, 6.283);
  strokes(c, '190,185,215', 0.16, 1.2);
  if (CUd < 0.004) return;
  c.lineCap = 'butt';
  c.beginPath();
  c.arc(cx, cy, R, -1.5708, e);
  strokes(c, hot, 0.22, 12);
  strokes(c, mixTo(hot, [230, 235, 250], 0.45), 0.9, 5);
  c.beginPath();
  for (j = 0; j <= n; j++) {
    a = -1.5708 + (j / n) * 6.28318 * CUd;
    r = R + 0.4 + 1.7 * Math.sin(j * 0.9) * Math.sin(j * 0.37);
    c[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  strokes(c, '40,40,66', 0.8, 1.2);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(cx + Math.cos(e) * (R - 10), cy + Math.sin(e) * (R - 10));
  c.lineTo(cx + Math.cos(e) * (R + 10), cy + Math.sin(e) * (R + 10));
  strokes(c, '224,176,84', 1, 4);
}
// The finale: one cut. The picture slides along it, closes again, and petals pour out of the wound
function saFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    W = main.W,
    H = main.H,
    R = W + H,
    an = -0.34,
    d = mn * 0.075 * ramp(b, 0.1, 0.32) * (1 - ramp(b, 0.55, 1.5)) * finO,
    cut = ramp(b, 0, 0.13),
    s,
    j,
    ux = Math.cos(an),
    uy = Math.sin(an);
  if (b < 0) return;
  if (d > 0.2) {
    c.globalAlpha = 1;
    for (s = -1; s < 2; s += 2) {
      c.save();
      c.beginPath();
      c.translate(cx, cy);
      c.rotate(an);
      c.rect(-R, s < 0 ? -R : 0, 2 * R, R);
      c.rotate(-an);
      c.translate(-cx, -cy);
      c.clip();
      c.drawImage(main.cv, s * d * ux, s * d * uy, W, H);
      c.restore();
    }
    c.globalAlpha = finO;
  }
  c.globalCompositeOperation = 'lighter';
  if (b < 1.6) {
    var a = 1 - ramp(b, 0.3, 1.6),
      L = W * 0.75;
    c.save();
    c.translate(cx, cy);
    c.rotate(an);
    [
      ['255,255,255', 1, 0.0045],
      [ints(main.col), 0.32, 0.022],
    ].forEach(function (v) {
      var h = mn * v[2] * (0.25 + 0.75 * a);
      c.beginPath();
      c.moveTo(-L, 0);
      c.quadraticCurveTo(-L + L * cut, -h, -L + 2 * L * cut, 0);
      c.quadraticCurveTo(-L + L * cut, h, -L, 0);
      c.fillStyle = 'rgba(' + v[0] + ',' + v[1] * a + ')';
      c.fill();
    });
    c.restore();
  }
  c.globalCompositeOperation = 'source-over';
  finList(SAVE ? 60 : 130).forEach(function (col, i, P) {
    var u = (((i * 37) % P.length) / P.length - 0.5) * W * 1.05,
      f = (b - 0.2 - rnd(i) * 1.3) / (3 + 1.6 * rnd(i + 2)),
      e = 1 - Math.pow(1 - Math.max(0, f), 2),
      q = (i % 2 ? 1 : -1) * mn * (0.05 + 0.34 * rnd(i + 6)) * e,
      x = cx + u * ux - q * uy + f * mn * 0.2,
      y = cy + u * uy + q * ux + f * f * mn * 0.16 + Math.sin(tt * 2 + i) * mn * 0.008,
      r = mn * (0.006 + 0.006 * rnd(i + 4));
    if (f <= 0 || f >= 1) return;
    c.beginPath();
    c.ellipse(x, y, r, r * (0.25 + 0.4 * Math.abs(Math.sin(tt * 2.4 + i))), i + tt * 1.2, 0, 6.283);
    c.fillStyle =
      'rgba(' +
      mixTo(finCol(Math.abs(u) / (W * 0.53)), [255, 235, 235], 0.2) +
      ',' +
      0.95 * ramp(f, 0, 0.05) * (1 - ramp(f, 0.6, 1)) +
      ')';
    c.fill();
  });
}
theme('samurai', {
  es: 'Samurái',
  en: 'Samurai',
  pic: 13,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [206, 120, 112],
    [150, 140, 236],
    [112, 196, 232],
    [255, 206, 130],
    [255, 58, 44],
    [176, 116, 214],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '125,180,255', e: '255,160,90', b: '130,215,160', w: '190,150,250', a: '255,140,170', o: '230,215,205' },
  main: samurai,
  fin: saFin,
  ring: bladeRing,
  chip: shuriken,
  body: lantern,
  core: [0, 0.06, 0.2],
  halo: 0.36,
  hot: 0.7,
});
