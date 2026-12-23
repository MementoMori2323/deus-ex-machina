// Vinyl: a record on a turntable at night. Every tool call cuts a coloured track, so the disc is the turn
var VN = { key: '', t0: 0, a: 0, v: 0, l: 0, n: [], h: [] };
function note(c, x, y, s, n, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a || 0);
  c.beginPath();
  c.ellipse(-s * 0.3, s * 0.6, s * 0.36, s * 0.27, -0.35, 0, 6.283);
  if (n % 2) {
    c.ellipse(s * 0.75, s * 0.42, s * 0.36, s * 0.27, -0.35, 0, 6.283);
    c.rect(-s * 0.02, -s * 0.85, s * 0.13, s * 1.45);
    c.rect(s * 1.0, -s * 1.03, s * 0.13, s * 1.45);
    c.moveTo(-s * 0.02, -s * 0.85);
    c.lineTo(s * 1.13, -s * 1.05);
    c.lineTo(s * 1.13, -s * 0.72);
    c.lineTo(-s * 0.02, -s * 0.52);
    c.closePath();
  } else {
    c.rect(-s * 0.02, -s * 0.95, s * 0.13, s * 1.55);
    c.moveTo(s * 0.1, -s * 0.95);
    c.bezierCurveTo(s * 0.25, -s * 0.5, s * 0.85, -s * 0.45, s * 0.5, s * 0.15);
    c.bezierCurveTo(s * 0.6, -s * 0.2, s * 0.35, -s * 0.35, s * 0.1, -s * 0.4);
    c.closePath();
  }
  c.fill();
  c.restore();
}
function vnBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    g,
    j,
    q,
    x,
    y,
    h,
    R = mn * 0.285;
  if (VN.key === k) return;
  VN.key = k;
  VN.bg = back(W, H);
  c = VN.bg.getContext('2d');
  g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#150d1c');
  g.addColorStop(0.5, '#1a1018');
  g.addColorStop(1, '#08060a');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // a window on the city
  [-1, 1].forEach(function (d) {
    x = cx + d * mn * 0.79;
    var a = mn * 0.2,
      t = cy - mn * 0.42,
      b = cy + mn * 0.12;
    c.save();
    c.beginPath();
    c.rect(x - a, t, 2 * a, b - t);
    c.clip();
    g = c.createLinearGradient(0, t, 0, b);
    g.addColorStop(0, '#0c1230');
    g.addColorStop(1, '#43254e');
    c.fillStyle = g;
    c.fillRect(x - a, t, 2 * a, b - t);
    for (j = 0; j < 8; j++) {
      h = (b - t) * (0.25 + 0.45 * rnd(j + (d > 0 ? 20 : 0)));
      y = x - a + j * a * 0.26;
      c.fillStyle = '#0b0a18';
      c.fillRect(y, b - h, a * 0.24, h);
      for (q = 0; q < 14; q++)
        if (rnd(q + j * 17 + (d > 0 ? 9 : 0)) > 0.5) {
          c.fillStyle = 'rgba(255,' + (170 + 60 * rnd(q)) + ',120,.7)';
          c.fillRect(y + a * (0.03 + 0.06 * (q % 3)), b - h + 6 + ((q / 3) | 0) * mn * 0.02, mn * 0.005, mn * 0.007);
        }
    }
    c.restore();
    c.lineWidth = mn * 0.012;
    c.strokeStyle = '#0a070c';
    c.strokeRect(x - a, t, 2 * a, b - t);
    c.beginPath();
    c.moveTo(x, t);
    c.lineTo(x, b);
    c.moveTo(x - a, (t + b) / 2);
    c.lineTo(x + a, (t + b) / 2);
    c.lineWidth = mn * 0.007;
    c.stroke();
  });
  // the deck
  x = mn * 0.4;
  c.beginPath();
  c.roundRect(cx - x * 1.12, cy - x * 0.98, x * 2.24, x * 1.96, mn * 0.03);
  g = c.createLinearGradient(0, cy - x, 0, cy + x);
  g.addColorStop(0, '#3a2419');
  g.addColorStop(1, '#1c100c');
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  c.lineWidth = 1;
  for (j = 0; j < 46; j++) {
    y = cy - x + j * x * 0.045;
    c.beginPath();
    c.moveTo(cx - x * 1.2, y);
    c.bezierCurveTo(cx - x * 0.4, y + 5 * rnd(j) * 2, cx + x * 0.4, y - 9 * rnd(j + 3), cx + x * 1.2, y + 4);
    c.strokeStyle = 'rgba(0,0,0,' + (0.1 + 0.2 * rnd(j + 9)) + ')';
    c.stroke();
  }
  c.restore();
  c.beginPath();
  c.roundRect(cx - x * 1.12, cy - x * 0.98, x * 2.24, x * 1.96, mn * 0.03);
  c.strokeStyle = 'rgba(255,200,150,.2)';
  c.lineWidth = 1.4;
  c.stroke();
  c.beginPath();
  c.arc(cx, cy, R * 1.07, 0, 6.283);
  c.fillStyle = '#0c0a0c';
  c.fill();
  c.strokeStyle = 'rgba(210,205,215,.35)';
  c.lineWidth = 1.5;
  c.stroke();
  for (j = 0; j < 90; j++) {
    c.beginPath();
    c.arc(cx + Math.cos(j * 0.0698) * R * 1.045, cy + Math.sin(j * 0.0698) * R * 1.045, 1.1, 0, 6.283);
    c.fillStyle = 'rgba(230,225,235,.4)';
    c.fill();
  }
  [
    [-1, 1],
    [-1, -1],
  ].forEach(function (p, i) {
    x = cx + p[0] * mn * 0.385;
    y = cy + p[1] * mn * 0.33;
    c.beginPath();
    c.arc(x, y, mn * 0.024, 0, 6.283);
    c.fillStyle = '#8d8791';
    c.fill();
    c.beginPath();
    c.arc(x, y, mn * 0.017, 0, 6.283);
    c.fillStyle = '#322d36';
    c.fill();
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + mn * 0.011, y - mn * 0.012);
    c.strokeStyle = '#e8e2ea';
    c.lineWidth = 1.6;
    c.stroke();
  });
  // the disc
  VN.d = back(2 * R, 2 * R);
  c = VN.d.getContext('2d');
  c.translate(R, R);
  c.beginPath();
  c.arc(0, 0, R, 0, 6.283);
  c.fillStyle = '#0a090b';
  c.fill();
  for (j = 0; j < 56; j++) {
    c.beginPath();
    c.arc(0, 0, R * (0.39 + j * 0.0106), 0, 6.283);
    c.lineWidth = j % 9 === 0 ? 1.8 : 0.7;
    c.strokeStyle = 'rgba(255,255,255,' + (j % 9 === 0 ? 0.02 : 0.045 + 0.05 * rnd(j)) + ')';
    c.stroke();
  }
  VN.m = [];
  for (j = 0; j < 40; j++)
    VN.m.push([Math.random() * W, Math.random() * H, Math.random() * 6.283, 0.5 + Math.random()]);
}
function vinyl(o, tt, dt) {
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
    pale = mixTo(col, [255, 250, 240], 0.55),
    R = mn * 0.285;
  vnBuild(W, H, cx, cy, mn);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.drawImage(VN.bg, 0, 0, W, H);
  glowAt(c, cx, cy, mn * 0.62, col, 0.15 + 0.08 * w[3] + 0.1 * w[4]);
  VN.v += ((0.45 * w[0] + 1.1 * w[1] + 3.4 * w[2] + 1.7 * w[3] - 5 * w[5]) * mv - VN.v) * Math.min(1, dt * 2.4);
  VN.a += VN.v * dt;
  var rot = VN.a + w[4] * 0.09 * Math.sin(tt * 16 * sc) * (Math.sin(tt * 2.6 * sc) > 0 ? 1 : 0);
  // the sound: bars round the platter
  f = 0.1 * w[0] + 0.32 * w[1] + w[2] + 0.7 * w[3] + 0.55 * w[4] + 0.4 * w[5];
  var n = 72;
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      a = (j / n) * 6.28318 - 1.5708;
      var m = j < n / 2 ? j : n - j,
        v = 0.5 + 0.5 * Math.sin(tt * 2.4 * mv - m * 0.42);
      v +=
        (Math.abs(Math.sin(tt * 5.3 * mv + m * 0.9) * Math.sin(tt * 3.1 * mv + m * 0.37)) - v) * ramp(w[2], 0.05, 0.6);
      v += (rnd(m + Math.floor(tt * 11 * sc)) - v) * ramp(w[4], 0.2, 0.8);
      r = R * 1.11;
      x = mn * (0.006 + 0.062 * v * f);
      c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      c.lineTo(cx + Math.cos(a) * (r + x), cy + Math.sin(a) * (r + x));
    }
    strokes(c, q ? pale : col, q ? 0.9 : 0.3, q ? mn * 0.005 : mn * 0.012);
  }
  // the record
  c.save();
  c.translate(cx, cy);
  c.scale(1 - 0.06 * w[5], 1 - 0.06 * w[5]);
  c.save();
  c.rotate(rot);
  c.drawImage(VN.d, -R, -R, 2 * R, 2 * R);
  c.lineCap = 'butt';
  var all = stars.length > 24 ? stars.length - 24 : 0;
  calls(tt, function (s, gone, i) {
    if (gone === 1) i -= all;
    if (i < 0 || i > 23) return;
    r = R * (0.955 - i * 0.0228);
    a = s.n * 2.4;
    f = Math.min(1, (tt - s.t0) * 1.6);
    c.beginPath();
    c.arc(0, 0, r, a, a + 6.283 * f);
    strokes(c, s.f === '!' ? '255,80,70' : KC[s.k], 0.6 * gone, R * 0.0125);
    if (tt - s.t0 < 1.2) strokes(c, '255,255,255', 0.8 * gone * (1 - (tt - s.t0) / 1.2), R * 0.012);
  });
  c.lineCap = 'round';
  // the label
  r = R * 0.34;
  g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, 'rgb(' + mixTo(col, [255, 255, 255], 0.2) + ')');
  g.addColorStop(1, 'rgb(' + mixTo(col, [30, 12, 24], 0.3) + ')');
  c.beginPath();
  c.arc(0, 0, r, 0, 6.283);
  c.fillStyle = g;
  c.fill();
  strokes(c, '255,245,230', 0.55, 1.6);
  c.beginPath();
  for (j = 0; j < 12; j++) {
    a = j * 0.5236;
    c.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
    c.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
  }
  strokes(c, '20,10,18', 0.5, r * 0.07);
  c.beginPath();
  c.arc(0, 0, r * 0.5, 0, 6.283);
  strokes(c, '20,10,18', 0.45, 1.4);
  c.fillStyle = 'rgba(20,10,18,.7)';
  note(c, -r * 0.08, -r * 0.27, r * 0.15, 1);
  c.restore();
  // light on the grooves does not turn
  c.beginPath();
  c.arc(0, 0, R, 0, 6.283);
  c.arc(0, 0, R * 0.35, 6.283, 0, true);
  c.clip();
  [0.7, 3.84].forEach(function (b, i) {
    for (q = 0; q < 4; q++) {
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, R, b - 0.24 + q * 0.055 + 0.05 * Math.sin(tt * 0.7 + i), b + 0.24 - q * 0.055);
      c.closePath();
      c.fillStyle = 'rgba(' + mixTo(col, [255, 255, 255], 0.6) + ',.045)';
      c.fill();
    }
  });
  c.restore();
  c.beginPath();
  c.arc(cx, cy, mn * 0.006, 0, 6.283);
  c.fillStyle = '#e9e5ee';
  c.fill();
  // thinking: the groove, magnified into a wave
  if (w[1] > 0.02)
    for (q = 0; q < 3; q++) {
      c.beginPath();
      for (j = 0; j <= 90; j++) {
        a = j * 0.069813;
        r =
          R * (0.5 + 0.17 * q) +
          mn *
            0.008 *
            Math.sin(a * (8 + q * 4) + tt * (2 + q) * mv * (q % 2 ? -1 : 1)) *
            (0.5 + 0.5 * Math.sin(a * 2 + tt));
        c[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      strokes(c, q % 2 ? pale : col, 0.55 * w[1], 1.5);
    }
  // the arm
  var px = cx + mn * 0.385,
    py = cy - mn * 0.3,
    up = w[4],
    pr =
      0.9 -
      0.45 * (VN.l += (Math.min(1, stars.length / 24) - VN.l) * (1 - Math.exp(-dt * 5))) -
      0.03 * Math.sin(tt * 2),
    na = 0.62 - 0.2 * w[0] * 0,
    tx = cx + Math.cos(na) * R * pr,
    ty = cy + Math.sin(na) * R * pr;
  tx += (cx + mn * 0.33 - tx) * 0.55 * up;
  ty -= mn * (0.04 + 0.01 * Math.sin(tt * 6 * sc)) * up;
  function arm(dx, dy) {
    c.beginPath();
    c.moveTo(px + dx, py + dy);
    c.quadraticCurveTo(cx + mn * 0.38 + dx, cy + mn * 0.06 + dy, tx + dx, ty + dy);
  }
  arm(5 + 16 * up, 6 + 18 * up);
  strokes(c, '0,0,0', 0.45, mn * 0.012);
  c.beginPath();
  c.arc(px, py, mn * 0.042, 0, 6.283);
  c.fillStyle = '#1d181e';
  c.fill();
  strokes(c, '210,205,215', 0.5, 1.5);
  c.beginPath();
  c.arc(px, py, mn * 0.024, 0, 6.283);
  c.fillStyle = '#a49daa';
  c.fill();
  arm(0, 0);
  strokes(c, '60,54,64', 1, mn * 0.013);
  strokes(c, '218,213,224', 1, mn * 0.008);
  a = Math.atan2(ty - cy - mn * 0.06, tx - cx - mn * 0.38);
  c.save();
  c.translate(tx, ty);
  c.rotate(a);
  c.fillStyle = '#17131a';
  c.fillRect(-mn * 0.012, -mn * 0.013, mn * 0.045, mn * 0.026);
  c.fillStyle = 'rgb(' + col + ')';
  c.fillRect(mn * 0.018, -mn * 0.009, mn * 0.011, mn * 0.018);
  c.restore();
  if (up > 0.05) {
    c.beginPath();
    for (j = 0; j < 9; j++) {
      a = na + j * 0.02;
      r = R * (0.42 + 0.065 * j);
      c[j ? 'lineTo' : 'moveTo'](
        cx + Math.cos(a + (j % 2 ? 0.1 : -0.06)) * r,
        cy + Math.sin(a + (j % 2 ? 0.1 : -0.06)) * r,
      );
    }
    f = up * (0.65 + 0.35 * Math.sin(tt * 8 * sc));
    strokes(c, col, 0.3 * f, 8);
    strokes(c, pale, f, 2);
  } else {
    f = Math.random();
    glowAt(c, tx, ty, mn * 0.03, pale, 0.35 + 0.25 * f * w[2]);
  }
  // notes
  news(VN, function (a, cl, s) {
    VN.n.push([tx, ty, a, cl, tt, s.n]);
  });
  if (Math.random() < dt * mv * (1.6 * w[2] + 1.1 * w[3] + 0.25 * w[0]))
    VN.n.push([tx, ty, -0.4 - Math.random() * 2.4, w[3] > 0.4 ? pale : col, tt, (Math.random() * 9) | 0]);
  if (VN.n.length > 14) VN.n.shift();
  VN.n = VN.n.filter(function (p) {
    f = (tt - p[4]) / 2.2;
    if (f > 1) return false;
    r = mn * 0.42 * (1 - Math.pow(1 - f, 2));
    a = p[2] + 0.35 * Math.sin(f * 5 + p[5]);
    c.fillStyle = 'rgba(' + p[3] + ',' + Math.min(1, (1 - f) * 2) + ')';
    note(
      c,
      p[0] + (cx - p[0]) * f * 0.6 + Math.cos(a) * r,
      p[1] + (cy - p[1]) * f * 0.6 + Math.sin(a) * r - mn * 0.05 * f,
      mn * 0.02 * (0.8 + 0.5 * f),
      p[5],
      0.25 * Math.sin(f * 8 + p[5]),
    );
    return true;
  });
  c.globalCompositeOperation = 'lighter';
  c.beginPath();
  VN.m.forEach(function (p) {
    p[0] += Math.sin(tt * 0.4 + p[2]) * 6 * dt * mv;
    p[1] -= (4 + 14 * w[3]) * p[3] * dt * mv;
    if (w[5] > 0.05) {
      p[0] += (cx - p[0]) * 0.8 * dt * w[5];
      p[1] += (cy - p[1]) * 0.8 * dt * w[5];
      if (Math.hypot(p[0] - cx, p[1] - cy) < mn * 0.3) {
        p[0] = Math.random() * W;
        p[1] = Math.random() * H;
      }
    }
    if (p[1] < -4) p[1] = H + 3;
    c.moveTo(p[0] + p[3] * 1.4, p[1]);
    c.arc(p[0], p[1], p[3] * 1.4, 0, 6.283);
  });
  c.fillStyle = 'rgba(255,215,170,.35)';
  c.fill();
  shock(c, o, age, 0.29);
  if (UL > 0.01) fire(o, tt, dt, mv, 0.8);
  c.globalCompositeOperation = 'source-over';
}
function single(c, x, y, R, k, col, d, tt, ph) {
  var j,
    a = tt * (d.st === 2 ? 5 : d.st === 4 ? 0 : 1.6) * sc + ph,
    r = R * 1.25;
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.arc(0, 0, r, 0, 6.283);
  c.fillStyle = '#0b090c';
  c.fill();
  strokes(c, mixTo(col, [255, 255, 255], 0.3), 0.8, 1.2 * k);
  c.beginPath();
  for (j = 0; j < 4; j++) {
    c.moveTo(r * (0.62 + j * 0.09), 0);
    c.arc(0, 0, r * (0.62 + j * 0.09), 0, 6.283);
  }
  strokes(c, '255,255,255', 0.13, 0.8 * k);
  c.rotate(a);
  for (j = 0; j < 2; j++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r * 0.94, j * 3.14, j * 3.14 + 0.42);
    c.closePath();
    c.fillStyle = 'rgba(255,255,255,.13)';
    c.fill();
  }
  c.beginPath();
  c.arc(0, 0, r * 0.52, 0, 6.283);
  c.fillStyle = 'rgb(' + col + ')';
  c.fill();
  c.rotate(-a + 0.12 * Math.sin(tt * 3 + ph));
  for (j = -1; j < 2; j += 2) {
    c.beginPath();
    c.ellipse(j * r * 0.18, -r * 0.06, r * 0.065, r * 0.11 * ((tt + ph) % 3.6 < 0.14 ? 0.15 : 1), 0, 0, 6.283);
    c.fillStyle = '#160d14';
    c.fill();
  }
  c.beginPath();
  c.arc(0, r * 0.1, r * 0.13, 0.3, 2.84);
  strokes(c, '22,13,20', 0.9, 1.2 * k);
  c.restore();
  sesRing(c, x, y, R, k, col, d);
}
function noteChip(c, x, y, h, rgb, dim, s) {
  c.fillStyle = 'rgba(' + mixTo(rgb, [0, 0, 0], 0.6) + ',' + 0.8 * dim + ')';
  c.beginPath();
  c.arc(x, y, h * 1.75, 0, 6.283);
  c.fill();
  strokes(c, rgb, 0.6 * dim, h * 0.16);
  c.fillStyle = 'rgba(' + mixTo(rgb, [255, 255, 255], 0.15) + ',' + dim + ')';
  note(
    c,
    x - (s.n % 2 ? h * 0.32 : h * 0.05),
    y + h * 0.12,
    h * 0.95,
    s.n,
    s.f === '~' ? 0.3 * Math.sin((performance.now() / 130) * sc) : 0,
  );
}
function vuRing(c, cx, cy, R) {
  var q,
    j,
    a,
    n = 90,
    hot = hotCol(),
    tt = (performance.now() / 1000) * sc,
    s;
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if (j < CUd * n !== (q === 1)) continue;
      a = -1.5708 + ((j + 0.5) / n) * 6.28318;
      s = q ? 4 + 5 * Math.abs(Math.sin(j * 1.7) * Math.sin(j * 0.6 + tt * 0.9)) : 2.5;
      c.moveTo(cx + Math.cos(a) * (R - s), cy + Math.sin(a) * (R - s));
      c.lineTo(cx + Math.cos(a) * (R + s), cy + Math.sin(a) * (R + s));
    }
    if (q) strokes(c, hot, 0.25, 6);
    strokes(c, q ? mixTo(hot, [255, 255, 255], 0.15) : '235,220,225', q ? 0.95 : 0.25, q ? 2.4 : 1.4);
  }
}
// The finale: the needle plays the turn. Each groove lights up in its colour, and the mirror ball starts to turn
function vnFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    L = finList(Math.max(9, Math.min(14, finK.length))),
    n = L.length,
    out = 1 - ramp(b, 4.4, 6.2),
    W = main.W,
    H = main.H,
    j;
  if (b < 0 || !out) return;
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  L.forEach(function (col, i) {
    var f = ramp(b, (i / n) * 1.5, 0.9 + (i / n) * 1.5),
      r = mn * (0.108 + (0.155 * i) / n),
      a = 0.6 + b * 0.9,
      p = 0.7 + 0.3 * Math.sin(tt * 6 - i * 0.7);
    if (!f) return;
    c.beginPath();
    c.arc(cx, cy, r, a - 6.283 * f, a);
    strokes(c, col, 0.16 * out * p, mn * 0.011);
    strokes(c, col, 0.9 * out * p, mn * 0.0028);
  });
  // the ball's spots, wrapped round the room
  var m = SAVE ? 40 : 84;
  for (j = 0; j < m; j++) {
    var row = j % 7,
      lon = ((Math.floor(j / 7) + (row % 2) * 0.5) / (m / 7)) * 6.283 + b * 0.38,
      z = Math.cos(lon),
      f = ramp(b, 0.5 + rnd(j) * 0.9, 1.4 + rnd(j) * 0.9) * out * ramp(z, 0, 0.35),
      x = cx + Math.sin(lon) * W * 0.6,
      y = cy + ((row - 3) / 3) * H * 0.44 * (1 - 0.18 * Math.abs(Math.sin(lon)));
    if (f < 0.02) continue;
    puffAt(c, x, y, mn * 0.034, finCol(rnd(j + 7)), 0.85 * f, mn * 0.025);
    c.fillStyle = 'rgba(255,250,235,' + 0.5 * f + ')';
    c.beginPath();
    c.ellipse(x, y, mn * 0.01 * (0.4 + z * 0.6), mn * 0.008, Math.sin(lon) * 0.5, 0, 6.283);
    c.fill();
  }
}
theme('vinyl', {
  es: 'Vinilo',
  en: 'Vinyl',
  pic: 16,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [186, 142, 132],
    [156, 134, 250],
    [255, 138, 92],
    [255, 212, 122],
    [255, 62, 72],
    [190, 112, 226],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '110,175,255', e: '255,165,85', b: '120,222,160', w: '190,140,255', a: '255,130,170', o: '235,220,210' },
  main: vinyl,
  fin: vnFin,
  ring: vuRing,
  chip: noteChip,
  body: single,
  core: [0, 0, 0.29],
  halo: 0.2,
  hot: 0.75,
});
