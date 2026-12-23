// Wizardry: a spellbook afloat among candles, with a castle asleep behind it. Every tool call is a spell
var WZ = { key: '', t0: 0, s: [], p: [], f: 0 };
function glyph(c, n, x, y, s, a) {
  var co = Math.cos(a) * s,
    si = Math.sin(a) * s,
    k,
    p,
    q,
    m = 3 + (n % 3);
  for (k = 0; k < m; k++) {
    p = [Math.floor(rnd(n * 9 + k) * 3) - 1, Math.floor(rnd(n * 7 + k + 3) * 3) - 1];
    q = [Math.floor(rnd(n * 5 + k + 8) * 3) - 1, Math.floor(rnd(n * 3 + k + 13) * 3) - 1];
    if (p[0] === q[0] && p[1] === q[1]) q[1] = -p[1] || 1;
    c.moveTo(x + p[0] * co - p[1] * si, y + p[0] * si + p[1] * co);
    c.lineTo(x + q[0] * co - q[1] * si, y + q[0] * si + q[1] * co);
  }
}
function wzBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    g,
    j,
    x,
    y,
    w,
    h,
    q;
  if (WZ.key === k) return;
  WZ.key = k;
  WZ.bg = back(W, H);
  c = WZ.bg.getContext('2d');
  g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#060817');
  g.addColorStop(0.62, '#111531');
  g.addColorStop(0.8, '#0d1026');
  g.addColorStop(1, '#04050d');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#dfe6ff';
  for (j = 0; j < 150; j++) {
    c.globalAlpha = 0.15 + 0.6 * rnd(j + 3);
    q = 0.5 + rnd(j + 8);
    c.fillRect(rnd(j + 21) * W, rnd(j + 55) * H * 0.7, q, q);
  }
  c.globalAlpha = 1;
  x = cx + mn * 0.62;
  y = cy - mn * 0.24;
  g = c.createRadialGradient(x, y, mn * 0.05, x, y, mn * 0.34);
  g.addColorStop(0, 'rgba(190,200,255,.26)');
  g.addColorStop(1, 'rgba(190,200,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.beginPath();
  c.arc(x, y, mn * 0.066, 0, 6.283);
  c.fillStyle = '#b9c0dc';
  c.fill();
  c.fillStyle = 'rgba(90,98,140,.35)';
  [
    [-0.02, -0.015, 0.014],
    [0.022, 0.012, 0.018],
    [-0.012, 0.03, 0.009],
  ].forEach(function (m) {
    c.beginPath();
    c.arc(x + m[0] * mn, y + m[1] * mn, m[2] * mn, 0, 6.283);
    c.fill();
  });
  var base = cy + mn * 0.33,
    lit = [];
  for (q = 0; q < 2; q++) {
    var col = ['#141836', '#090b1b'][q];
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, H);
    for (j = 0; j <= 24; j++)
      c.lineTo(
        (j / 24) * W,
        base + mn * (0.03 * q - 0.03 * Math.sin(j * 1.3 + q * 2) - 0.035 * Math.abs(j / 24 - 0.5) * 2),
      );
    c.lineTo(W, H);
    c.fill();
    [-1, 1].forEach(function (d) {
      for (j = 0; j < 7; j++) {
        x = cx + d * mn * (0.36 + j * 0.105 + q * 0.05);
        w = mn * (0.026 + 0.02 * rnd(j + q * 9 + d * 4 + 40));
        h = mn * (0.16 + 0.3 * rnd(j + q * 13 + d * 7 + 60)) * (q ? 0.72 : 1);
        y = base - h;
        c.fillRect(x - w, y, 2 * w, h + mn * 0.08);
        c.beginPath();
        c.moveTo(x - w * 1.3, y);
        c.lineTo(x, y - w * (2.6 + 2 * rnd(j + 70)));
        c.lineTo(x + w * 1.3, y);
        c.fill();
        c.fillRect(x, base - h * 0.45, d * mn * 0.12, h * 0.5);
        for (var b = 0; b < 4; b++)
          if (rnd(j * 5 + b + q * 31 + d * 11) > 0.42)
            lit.push([x + (rnd(b + j) - 0.5) * w, y + h * (0.12 + 0.2 * b), mn * 0.0045, q]);
      }
    });
  }
  lit.forEach(function (l) {
    c.fillStyle = l[3] ? 'rgba(255,200,110,.85)' : 'rgba(255,190,110,.5)';
    c.fillRect(l[0], l[1], l[2], l[2] * 1.9);
  });
  c.fillStyle = '#080a19';
  c.fillRect(0, base + mn * 0.045, W, H);
  g = c.createLinearGradient(0, base + mn * 0.045, 0, H);
  g.addColorStop(0, 'rgba(120,140,220,.16)');
  g.addColorStop(1, 'rgba(120,140,220,0)');
  c.fillStyle = g;
  c.fillRect(0, base + mn * 0.045, W, H - base);
  WZ.g = layer(64, 64);
  g = WZ.g.getContext('2d').createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,196,110,.5)');
  g.addColorStop(0.3, 'rgba(255,170,80,.17)');
  g.addColorStop(1, 'rgba(255,160,70,0)');
  q = WZ.g.getContext('2d');
  q.fillStyle = g;
  q.fillRect(0, 0, 64, 64);
  WZ.c = [];
  for (j = 0; j < 25; j++) {
    x = rnd(j + 200) * W;
    y = rnd(j + 230) * H * 0.62 + H * 0.08;
    if (Math.hypot(x - cx, y - cy) < mn * 0.25) x = cx + (x < cx ? -1 : 1) * mn * (0.3 + 0.5 * rnd(j + 9));
    WZ.c.push([x, y, 0.45 + 0.75 * rnd(j + 260), rnd(j + 290) * 6.283]);
  }
}
function spell(cx, cy, x, y, col, t) {
  WZ.s.push([cx, cy, x, y, col, t, (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random())]);
  if (WZ.s.length > 9) WZ.s.shift();
}
function wizard(o, tt, dt) {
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
      .join(',');
  wzBuild(W, H, cx, cy, mn);
  var by = cy + mn * 0.075 + Math.sin(tt * 0.9 * sc) * mn * 0.008;
  c.globalCompositeOperation = 'source-over';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.drawImage(WZ.bg, 0, 0, W, H);
  // candles
  var fl = [];
  c.beginPath();
  WZ.c.forEach(function (k) {
    x = k[0];
    y = k[1] + Math.sin(tt * 0.6 * sc + k[3]) * mn * 0.012;
    if (w[5] > 0.01) {
      x += (cx - x) * 0.4 * w[5];
      y += (by - y) * 0.4 * w[5];
    }
    if (w[2] > 0.01) x += Math.sin(tt * 2.2 * mv + k[3]) * mn * 0.012 * w[2];
    s = k[2] * mn;
    c.rect(x - s * 0.006, y, s * 0.012, s * 0.05);
    fl.push(x, y, s, k[3]);
  });
  c.fillStyle = '#b9ab8c';
  c.fill();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.75 - 0.35 * w[5];
  for (j = 0; j < fl.length; j += 4) {
    r = fl[j + 2] * 0.075;
    c.drawImage(WZ.g, fl[j] - r, fl[j + 1] - r * 1.15, 2 * r, 2 * r);
  }
  c.globalAlpha = 1;
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < fl.length; j += 4) {
      s = fl[j + 2] * (q ? 0.006 : 0.0105);
      a = Math.sin(tt * 9 * sc + fl[j + 3] * 5) * s * 0.5;
      x = fl[j];
      y = fl[j + 1];
      f = s * (3 + 0.7 * Math.sin(tt * 13 * sc + fl[j + 3]) + 1.6 * w[4] + w[3]);
      c.moveTo(x - s * 0.7, y - s * 0.6);
      c.quadraticCurveTo(x - s, y - f * 0.6, x + a, y - f);
      c.quadraticCurveTo(x + s, y - f * 0.6, x + s * 0.7, y - s * 0.6);
      c.closePath();
    }
    f = w[4] + w[3] * 0.4 + w[1] * 0.5;
    c.fillStyle = q ? 'rgba(255,250,220,.95)' : 'rgb(' + mixTo('255,170,70', o.col, Math.min(1, f)) + ')';
    c.fill();
  }
  // the magic circle
  f = 0.16 * w[0] + 0.95 * w[1] + 0.4 * w[2] + 0.55 * w[3] + 0.75 * w[4] + 0.7 * w[5];
  s = (1 - 0.45 * w[5] * (0.5 + 0.5 * Math.sin(tt * 1.7 * mv))) * (1 + 0.05 * w[3]);
  a = run('circle', (0.08 + 0.22 * w[1] + 0.3 * w[2] - 1.1 * w[5]) * mv * (1 - 0.8 * w[4]));
  WZ.f += 0;
  var R = mn * 0.33 * s,
    K = cy;
  c.beginPath();
  [1, 0.93, 0.72].forEach(function (z) {
    c.moveTo(cx + R * z, K);
    c.arc(cx, K, R * z, 0, 6.283);
  });
  for (q = 0; q < 2; q++)
    for (j = 0; j <= 7; j++) {
      g = j * 3 * 0.8976 + a * (q ? -1 : 1);
      r = R * (q ? 0.5 : 0.72);
      c[j ? 'lineTo' : 'moveTo'](cx + Math.cos(g) * r, K + Math.sin(g) * r);
    }
  strokes(c, col, 0.12 * f, 5);
  strokes(c, col, 0.6 * f, 1.2);
  c.beginPath();
  for (j = 0; j < 24; j++) {
    g = (j / 24) * 6.28318 - a * 0.7;
    glyph(c, j + 3, cx + Math.cos(g) * R * 0.825, K + Math.sin(g) * R * 0.825, mn * 0.0105 * s, g + 1.5708);
  }
  strokes(c, mixTo(col, [255, 255, 255], 0.4), f * (0.6 + 0.3 * Math.sin(tt * 3 * sc)), 1.4);
  // light out of the pages
  f = 0.28 + 0.25 * w[1] + 0.3 * w[2] + 0.35 * w[3] + 0.2 * w[4] - 0.15 * w[5] + 0.03 * Math.sin(tt * 5 * sc);
  g = c.createLinearGradient(0, by, 0, by - mn * 0.34);
  g.addColorStop(0, rg(f));
  g.addColorStop(1, rg(0));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(cx - mn * 0.075, by);
  c.lineTo(cx - mn * 0.2, by - mn * 0.34);
  c.lineTo(cx + mn * 0.2, by - mn * 0.34);
  c.lineTo(cx + mn * 0.075, by);
  c.fill();
  g = c.createRadialGradient(cx, by - mn * 0.02, 0, cx, by - mn * 0.02, mn * 0.24);
  g.addColorStop(0, rg(0.38 * f + 0.1));
  g.addColorStop(1, rg(0));
  c.fillStyle = g;
  c.fillRect(cx - mn * 0.25, by - mn * 0.27, mn * 0.5, mn * 0.5);
  // letters that lift off the page
  c.beginPath();
  for (j = 0; j < 16; j++) {
    q = (run('letters', (0.05 + 0.13 * w[1] + 0.2 * w[2] + 0.12 * w[3] - 0.55 * w[5]) * mv) + j / 16) % 1;
    if (q < 0) q++;
    x = cx + Math.sin(j * 2.4 + q * 4) * mn * (0.03 + 0.13 * q);
    y = by - mn * (0.02 + 0.3 * q);
    if (Math.sin(q * 3.14) > 0.25) glyph(c, j + 30, x, y, mn * 0.0085 * Math.sin(q * 3.14), q * 2 - 1);
  }
  strokes(c, mixTo(col, [255, 255, 255], 0.55), 0.85, 1.3);
  // the book
  c.globalCompositeOperation = 'source-over';
  var op = 1 - 0.8 * w[5] * (0.6 + 0.4 * Math.sin(tt * 2.6 * mv)),
    bw = mn * 0.155,
    ph = mn * 0.088,
    tw = mn * 0.024;
  function page(th, k, fill, line, z) {
    var ex = Math.cos(th) * bw * z,
      ey = -Math.sin(th) * bw * 0.86 * z,
      b = mn * 0.03 * Math.sin(th * 1) + mn * 0.022,
      X0 = cx,
      Y0 = by - ph * 0.42,
      Y1 = by + ph * 0.58;
    c.beginPath();
    c.moveTo(X0, Y0);
    c.quadraticCurveTo(X0 + ex * 0.45, Y0 + ey * 0.45 - b, X0 + ex * 0.93, Y0 + ey);
    c.lineTo(X0 + ex * 1.08, Y1 + ey);
    c.quadraticCurveTo(X0 + ex * 0.5, Y1 + ey * 0.45 - b, X0, Y1);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (line) {
      c.lineWidth = 1;
      c.strokeStyle = line;
      c.stroke();
    }
    if (k) {
      c.beginPath();
      for (var i = 1; i < 6; i++) {
        var v = i / 6,
          yy = Y0 + (Y1 - Y0) * v;
        c.moveTo(X0 + ex * 0.14, yy + ey * 0.14 - b * 0.45);
        c.quadraticCurveTo(
          X0 + ex * 0.5,
          yy + ey * 0.48 - b * 0.75,
          X0 + ex * (0.82 + 0.1 * v) * (i === 5 ? 0.6 : 1),
          yy + ey * 0.9 * (i === 5 ? 0.6 : 1) - b * 0.1,
        );
      }
      c.lineWidth = 1.3;
      c.strokeStyle = 'rgba(' + mixTo('90,60,40', o.col, 0.35 + 0.4 * w[2]) + ',.6)';
      c.stroke();
    }
  }
  var l0 = 0.16 + (1 - op) * 1.35;
  c.save();
  c.translate(0, tw * 0.45);
  page(l0 - 0.03, 0, '#3b1f1a', 'rgba(220,170,90,.7)', 1.08);
  page(3.14159 - l0 + 0.03, 0, '#3b1f1a', 'rgba(220,170,90,.7)', 1.08);
  c.restore();
  for (q = 2; q >= 0; q--) {
    c.save();
    c.translate(0, q * mn * 0.0045);
    page(l0, q ? 0 : 1, q ? '#a8977a' : '#e2d3b2', 'rgba(70,45,30,.5)', 1);
    page(3.14159 - l0, q ? 0 : 1, q ? '#a8977a' : '#d8c7a4', 'rgba(70,45,30,.5)', 1);
    c.restore();
  }
  f = w[1] + w[2] * 1.4;
  if (f > 0.02 && op > 0.8)
    for (j = 0; j < 3; j++) {
      s = Math.min(1, f) * ramp(op, 0.8, 0.97) * (j === 2 ? ramp(w[2], 0.25, 0.75) : 1);
      q = (run('pages', (0.45 * w[1] + 1.1 * w[2]) * mv) + j * 0.37) % 1;
      q = q * q * (3 - 2 * q);
      page(0.2 + q * 2.74, 0, 'rgba(236,222,192,' + 0.95 * s + ')', 'rgba(70,45,30,' + 0.5 * s + ')', 0.98);
    }
  // spells
  stars.forEach(function (s) {
    if (s.t0 > WZ.t0 && tt - s.t0 < 1) {
      a = -1.5708 + (((s.n % 48) + 0.5) * 6.283) / 48;
      spell(
        cx,
        by - mn * 0.03,
        cx + Math.cos(a) * mn * 0.385,
        cy + Math.sin(a) * mn * 0.385,
        s.f === '!' ? '255,80,70' : KC[s.k],
        tt,
      );
    }
  });
  stars.forEach(function (s) {
    WZ.t0 = Math.max(WZ.t0, s.t0);
  });
  if (Math.random() < dt * mv * 1.5 * w[2]) {
    a = Math.random() * 6.283;
    spell(cx, by - mn * 0.03, cx + Math.cos(a) * mn * 0.75, cy - Math.abs(Math.sin(a)) * mn * 0.36, col, tt);
  }
  c.globalCompositeOperation = 'lighter';
  WZ.s = WZ.s.filter(function (s) {
    var u = (tt - s[5]) / 0.75,
      L = Math.hypot(s[2] - s[0], s[3] - s[1]) || 1,
      nx = -(s[3] - s[1]) / L,
      ny = (s[2] - s[0]) / L,
      i,
      v,
      A,
      k = u > 1 ? Math.max(0, 1 - (u - 1) * 2) : 1;
    if (k <= 0) return false;
    var hd = Math.min(1, u);
    for (q = 0; q < 2; q++) {
      c.beginPath();
      for (i = 0; i <= 26; i++) {
        v =
          Math.max(0, hd - 0.55 * (1 - Math.max(0, u - 1))) +
          ((hd - Math.max(0, hd - 0.55 * (1 - Math.max(0, u - 1)))) * i) / 26;
        A = Math.sin(v * 17 + q * 3.14) * mn * 0.02 * Math.sin(v * 3.14) + Math.sin(v * 3.14) * L * 0.13 * s[6];
        x = s[0] + (s[2] - s[0]) * v + nx * A;
        y = s[1] + (s[3] - s[1]) * v + ny * A;
        c[i ? 'lineTo' : 'moveTo'](x, y);
      }
      strokes(c, s[4], 0.25 * k, 7);
      strokes(c, mixTo(s[4], [255, 255, 255], 0.4), 0.95 * k, 1.8);
    }
    if (u < 1 && WZ.p.length < 110)
      WZ.p.push([x, y, (Math.random() - 0.5) * 70, (Math.random() - 0.5) * 70, 0.7, s[4]]);
    if (u >= 1 && !s[7]) {
      s[7] = 1;
      for (i = 0; i < 14; i++) {
        A = Math.random() * 6.283;
        WZ.p.push([s[2], s[3], Math.cos(A) * mn * 0.15, Math.sin(A) * mn * 0.15, 0.9, s[4]]);
      }
    }
    return true;
  });
  // a bird of light when it is done
  if (w[3] > 0.03) {
    a = tt * 0.75 * mv + 1;
    var pr = null;
    for (j = 16; j >= 0; j--) {
      g = a - j * 0.045;
      x = cx + Math.cos(g) * mn * 0.3 * 1.25;
      y = cy - mn * 0.05 + Math.sin(g) * mn * 0.2;
      if (pr) {
        c.beginPath();
        c.moveTo(pr[0], pr[1]);
        c.lineTo(x, y);
        strokes(c, col, w[3] * 0.5 * (1 - j / 17), (17 - j) * mn * 0.0011);
      }
      pr = [x, y];
    }
    g = Math.atan2(Math.cos(a) * 0.2, -Math.sin(a) * 0.375);
    f = Math.sin(tt * 7 * sc);
    c.save();
    c.translate(x, y);
    c.rotate(g);
    if (Math.cos(g) < 0) c.scale(1, -1);
    r = mn * 0.052;
    c.beginPath();
    c.moveTo(r * 1.15, -r * 0.1);
    c.quadraticCurveTo(r * 0.5, -r * 0.42, -r * 0.3, -r * 0.1);
    c.quadraticCurveTo(-r * 1.1, r * 0.1, -r * 1.9, -r * 0.15);
    c.quadraticCurveTo(-r * 1.1, r * 0.42, -r * 0.2, r * 0.24);
    c.quadraticCurveTo(r * 0.6, r * 0.25, r * 1.15, -r * 0.1);
    [0.0, 0.35].forEach(function (z) {
      c.moveTo(r * (0.45 - z), -r * 0.1);
      c.quadraticCurveTo(r * (0.2 - z), -r * 1.2 * f - r * 0.3, -r * (0.7 + z), -r * 1.75 * f - r * 0.2);
      c.quadraticCurveTo(-r * (0.35 + z), -r * 0.6 * f, -r * (0.45 + z * 0.4), r * 0.05);
      c.closePath();
    });
    c.fillStyle = 'rgba(' + mixTo(col, [255, 255, 255], 0.55) + ',' + 0.75 * w[3] + ')';
    c.fill();
    strokes(c, '255,255,255', 0.7 * w[3], 1);
    c.restore();
    if (Math.random() < dt * 50) WZ.p.push([x, y, (Math.random() - 0.5) * 20, Math.random() * 30, 1.2, col]);
  }
  c.lineWidth = 1.2;
  WZ.p = WZ.p.filter(function (p) {
    p[4] -= dt;
    p[0] += p[2] * dt;
    p[1] += p[3] * dt;
    p[3] += 30 * dt;
    if (p[4] <= 0) return false;
    s = mn * 0.007 * Math.min(1, p[4] * 1.6);
    c.beginPath();
    c.moveTo(p[0] - s, p[1]);
    c.lineTo(p[0] + s, p[1]);
    c.moveTo(p[0], p[1] - s * 1.5);
    c.lineTo(p[0], p[1] + s * 1.5);
    c.strokeStyle = 'rgba(' + p[5] + ',' + Math.min(1, p[4] * 1.5) + ')';
    c.stroke();
    return true;
  });
  if (WZ.p.length > 140) WZ.p.splice(0, WZ.p.length - 140);
  // a sealed letter when it needs you
  if (w[4] > 0.02) {
    c.globalCompositeOperation = 'source-over';
    f = Math.min(1, Math.max(0, st === 4 ? age * 1.5 : 1)) * w[4];
    f = f * f * (3 - 2 * f);
    x = cx;
    y = by - mn * 0.06 - mn * 0.13 * f;
    r = mn * 0.118 * f;
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(tt * 1.8 * sc) * 0.07);
    c.fillStyle = '#d9c9a5';
    c.fillRect(-r, -r * 0.66, 2 * r, r * 1.32);
    strokesRect(c, -r, -r * 0.66, 2 * r, r * 1.32);
    c.beginPath();
    c.moveTo(-r, r * 0.66);
    c.lineTo(-r * 0.12, -r * 0.02);
    c.moveTo(r, r * 0.66);
    c.lineTo(r * 0.12, -r * 0.02);
    strokes(c, '90,60,40', 0.5, 1.2);
    c.beginPath();
    c.moveTo(-r, -r * 0.66);
    c.lineTo(0, r * 0.16);
    c.lineTo(r, -r * 0.66);
    c.closePath();
    c.fillStyle = '#e8dab8';
    c.fill();
    strokes(c, '90,60,40', 0.6, 1.2);
    c.beginPath();
    for (j = 0; j <= 20; j++) {
      g = (j / 20) * 6.28318;
      q = r * (0.27 + 0.025 * Math.sin(j * 2.7));
      c[j ? 'lineTo' : 'moveTo'](Math.cos(g) * q, r * 0.12 + Math.sin(g) * q);
    }
    c.fillStyle = 'rgb(' + mixTo(col, [120, 10, 20], 0.35) + ')';
    c.fill();
    c.beginPath();
    c.arc(0, r * 0.12, r * 0.19, 0, 6.283);
    strokes(c, '255,190,170', 0.5, 1.3);
    c.fillStyle = '#ffe9d6';
    c.fillRect(-r * 0.026, 0, r * 0.052, r * 0.14);
    c.fillRect(-r * 0.026, r * 0.18, r * 0.052, r * 0.052);
    c.restore();
    c.globalCompositeOperation = 'lighter';
  }
  if (age < 1.7) {
    c.beginPath();
    c.arc(cx, cy, mn * (0.08 + age * 0.32), 0, 6.283);
    strokes(c, col, (1 - age / 1.7) * o.pa, 2);
  }
  if (UL > 0.01) fire(o, tt, dt, mv, 0.8);
  c.globalCompositeOperation = 'source-over';
}
function strokesRect(c, x, y, w, h) {
  c.beginPath();
  c.rect(x, y, w, h);
  strokes(c, '90,60,40', 0.7, 1.2);
}
function owl(c, x, y, R, k, col, d, tt, ph) {
  var f = Math.sin(tt * (d.st === 2 ? 9 : 4) * sc + ph),
    s,
    b = (tt + ph) % 3.7 < 0.14 ? 0.12 : 1;
  for (s = -1; s < 2; s += 2) {
    c.beginPath();
    c.moveTo(x + s * R * 0.45, y - R * 0.25);
    c.quadraticCurveTo(x + s * R * 1.4, y - R * (0.75 + 0.8 * f), x + s * R * 2.05, y - R * 0.75 * f);
    c.lineTo(x + s * R * 1.6, y + R * (0.12 - 0.4 * f));
    c.lineTo(x + s * R * 1.35, y + R * (0.02 - 0.25 * f));
    c.lineTo(x + s * R * 1.02, y + R * 0.42);
    c.lineTo(x + s * R * 0.45, y + R * 0.5);
    c.closePath();
    c.fillStyle = 'rgb(' + mixTo(col, [45, 38, 50], 0.5) + ')';
    c.fill();
    strokes(c, col, 0.7, 0.9 * k);
  }
  c.beginPath();
  c.moveTo(x - R * 0.62, y - R * 1.05);
  c.quadraticCurveTo(x, y - R * 0.72, x + R * 0.62, y - R * 1.05);
  c.bezierCurveTo(x + R * 0.9, y + R * 0.2, x + R * 0.6, y + R * 1.1, x, y + R * 1.2);
  c.bezierCurveTo(x - R * 0.6, y + R * 1.1, x - R * 0.9, y + R * 0.2, x - R * 0.62, y - R * 1.05);
  c.fillStyle = 'rgb(' + mixTo(col, [235, 225, 215], 0.4) + ')';
  c.fill();
  c.beginPath();
  for (s = 0; s < 6; s++) {
    var X = x + ((s % 3) - 1) * R * 0.27,
      Y = y + R * (0.32 + 0.28 * ((s / 3) | 0));
    c.moveTo(X - R * 0.1, Y);
    c.lineTo(X, Y + R * 0.11);
    c.lineTo(X + R * 0.1, Y);
  }
  strokes(c, '50,40,50', 0.5, 0.9 * k);
  for (s = -1; s < 2; s += 2) {
    c.beginPath();
    c.arc(x + s * R * 0.29, y - R * 0.42, R * 0.27, 0, 6.283);
    c.fillStyle = '#fff6df';
    c.fill();
    c.beginPath();
    c.ellipse(x + s * R * 0.29, y - R * 0.42, R * 0.14, R * 0.16 * b, 0, 0, 6.283);
    c.fillStyle = '#16121c';
    c.fill();
  }
  c.beginPath();
  c.moveTo(x - R * 0.09, y - R * 0.26);
  c.lineTo(x + R * 0.09, y - R * 0.26);
  c.lineTo(x, y - R * 0.04);
  c.fillStyle = '#e8a13c';
  c.fill();
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.5, R * 0.6, -0.4, 0, 6.283);
    strokes(c, col, 0.8, 1.3 * k);
  }
}
function vial(c, x, y, h, rgb, dim, s) {
  h *= 1.15;
  var a = 0.25 * Math.sin(s.n * 2.1),
    r = h * 1.15;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(-h * 0.36, -h * 1.7);
  c.lineTo(-h * 0.36, -h * 0.65);
  c.arc(0, h * 0.4, r, -2.0, 5.14 - 6.283, true);
  c.lineTo(h * 0.36, -h * 1.7);
  c.closePath();
  c.fillStyle = 'rgba(14,16,34,' + 0.85 * dim + ')';
  c.fill();
  strokes(c, '225,232,255', 0.75 * dim, h * 0.2);
  c.beginPath();
  c.arc(0, h * 0.4, r * 0.76, -0.15, 3.29);
  c.closePath();
  c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.fill();
  c.fillStyle = 'rgba(190,140,90,' + dim + ')';
  c.fillRect(-h * 0.42, -h * 2.05, h * 0.84, h * 0.45);
  c.beginPath();
  c.arc(-h * 0.4, h * 0.05, h * 0.17, 0, 6.283);
  c.fillStyle = 'rgba(255,255,255,' + 0.7 * dim + ')';
  c.fill();
  c.restore();
}
function runeRing(c, cx, cy, R) {
  var q,
    j,
    a,
    n = 48,
    hot =
      CUd > 0.75
        ? '255,190,60'
        : main.col
            .map(function (v) {
              return v | 0;
            })
            .join(',');
  c.beginPath();
  c.arc(cx, cy, R - 9, 0, 6.283);
  c.moveTo(cx + R + 9, cy);
  c.arc(cx, cy, R + 9, 0, 6.283);
  strokes(c, '170,175,225', 0.2, 1);
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if (j < CUd * n !== (q === 1)) continue;
      a = -1.5708 + ((j + 0.5) / n) * 6.28318;
      glyph(c, j + 60, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 4.6, a + 1.5708);
    }
    if (q) strokes(c, hot, 0.3, 5);
    strokes(c, q ? mixTo(hot, [255, 255, 255], 0.25) : '170,175,225', q ? 1 : 0.25, q ? 1.8 : 1.2);
  }
}
// The finale: every call is a spell that leaves the book and bursts into sparks around its rune
function wzFin(c, cx, cy, mn, age) {
  gather(c, cx, cy + mn * 0.1, mn, age);
  var b = age - FIN,
    L = finList(Math.max(8, Math.min(14, finK.length)));
  if (b < 0) return;
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  L.forEach(function (col, i) {
    var t = b - (i / L.length) * 2.3,
      s = i % 2 ? 1 : -1,
      x = cx + s * mn * (0.16 + 0.56 * rnd(i * 3 + 1)),
      y = cy - mn * (0.08 + 0.3 * rnd(i * 5 + 4)),
      f,
      j,
      a,
      r,
      p;
    if (t < 0 || t > 2.2) return;
    function at(q) {
      q = 1 - (1 - q) * (1 - q);
      return [cx + (x - cx) * q + s * Math.sin(q * 3.14) * mn * -0.07, cy + mn * 0.1 + (y - cy - mn * 0.1) * q];
    }
    if (t < 0.55) {
      f = t / 0.55;
      c.beginPath();
      for (j = 0; j < 7; j++) {
        p = at(Math.max(0, f - 0.32 + j * 0.0533));
        c[j ? 'lineTo' : 'moveTo'](p[0], p[1]);
      }
      strokes(c, col, 0.3, 6);
      strokes(c, mixTo(col, [255, 255, 255], 0.5), 0.9, 1.8);
      puffAt(c, p[0], p[1], mn * 0.025, col, 0.9);
      return;
    }
    f = (t - 0.55) / 1.65;
    if (f < 0.4) puffAt(c, x, y, mn * 0.14, col, 0.7 * ramp(f, 0, 0.06) * Math.pow(1 - f / 0.4, 2));
    c.beginPath();
    for (j = 0; j < 26; j++) {
      a = j * 0.2417 * 2 + i;
      r = mn * (0.06 + 0.075 * rnd(i * 9 + j)) * (1 - Math.pow(1 - f, 3));
      p = mn * 0.02 * (1 - f) * (1 - f) + 0.6;
      c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r + f * f * mn * 0.07);
      c.lineTo(x + Math.cos(a) * (r + p), y + Math.sin(a) * (r + p) + f * f * mn * 0.07);
    }
    strokes(c, col, 0.95 * (1 - f * f), 2);
    c.beginPath();
    glyph(c, i * 3 + 2, x, y, mn * 0.026 * ramp(f, 0, 0.2), 0);
    strokes(c, mixTo(col, [255, 255, 255], 0.6), 0.9 * (1 - ramp(f, 0.4, 1)), 1.8);
  });
}
theme('magic', {
  es: 'Hechicería',
  en: 'Wizardry',
  pic: 11,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [196, 166, 116],
    [150, 138, 255],
    [98, 208, 190],
    [255, 222, 150],
    [232, 70, 58],
    [178, 118, 236],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '105,170,255', e: '255,160,75', b: '100,225,150', w: '185,125,250', a: '250,115,160', o: '240,215,150' },
  main: wizard,
  fin: wzFin,
  ring: runeRing,
  chip: vial,
  body: owl,
  core: [0, 0, 0.18],
  halo: 0.25,
  hot: 0.75,
});
