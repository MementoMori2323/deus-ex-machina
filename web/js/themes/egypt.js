// Egypt: an eye of gold in a sealed tomb. Tool calls light the carvings on the pillars
var EG = { key: '', t0: 0, l: [], g: [], s: [] };
function hiero(c, n, x, y, s) {
  // stroke-only signs
  n = ((n % 10) + 10) % 10;
  var j;
  c.moveTo(x, y);
  if (n === 0) {
    c.moveTo(x + s * 0.3, y - s * 0.45);
    c.ellipse(x, y - s * 0.45, s * 0.3, s * 0.4, 0, 0, 6.283);
    c.moveTo(x, y - s * 0.05);
    c.lineTo(x, y + s * 0.9);
    c.moveTo(x - s * 0.5, y + s * 0.12);
    c.lineTo(x + s * 0.5, y + s * 0.12);
  } else if (n === 1) {
    for (j = 0; j < 3; j++) {
      var Y = y - s * 0.5 + j * s * 0.5,
        q;
      c.moveTo(x - s * 0.75, Y);
      for (q = 1; q < 7; q++) c.lineTo(x - s * 0.75 + q * s * 0.25, Y + (q % 2 ? -s * 0.2 : 0));
    }
  } else if (n === 2) {
    c.moveTo(x + s * 0.6, y);
    c.arc(x, y, s * 0.6, 0, 6.283);
    c.moveTo(x + s * 0.16, y);
    c.arc(x, y, s * 0.16, 0, 6.283);
  } else if (n === 3) {
    c.moveTo(x - s * 0.1, y + s * 0.9);
    c.quadraticCurveTo(x - s * 0.45, y - s * 0.5, x + s * 0.1, y - s * 0.9);
    c.quadraticCurveTo(x + s * 0.6, y - s * 0.5, x + s * 0.05, y + s * 0.5);
  } else if (n === 4) {
    c.moveTo(x - s * 0.8, y);
    c.quadraticCurveTo(x, y - s * 0.75, x + s * 0.8, y);
    c.quadraticCurveTo(x, y + s * 0.55, x - s * 0.8, y);
    c.moveTo(x + s * 0.2, y - s * 0.05);
    c.arc(x, y - s * 0.05, s * 0.2, 0, 6.283);
  } else if (n === 5) {
    c.moveTo(x - s * 0.7, y + s * 0.6);
    c.lineTo(x - s * 0.7, y + s * 0.2);
    c.lineTo(x - s * 0.25, y + s * 0.2);
    c.lineTo(x - s * 0.25, y - s * 0.2);
    c.lineTo(x + s * 0.2, y - s * 0.2);
    c.lineTo(x + s * 0.2, y - s * 0.6);
    c.lineTo(x + s * 0.7, y - s * 0.6);
    c.lineTo(x + s * 0.7, y + s * 0.6);
    c.closePath();
  } else if (n === 6) {
    c.moveTo(x - s * 0.8, y + s * 0.5);
    c.quadraticCurveTo(x - s * 0.1, y + s * 0.5, x + s * 0.05, y - s * 0.2);
    c.quadraticCurveTo(x + s * 0.05, y - s * 0.75, x + s * 0.4, y - s * 0.7);
    c.lineTo(x + s * 0.75, y - s * 0.5);
    c.moveTo(x + s * 0.4, y - s * 0.45);
    c.quadraticCurveTo(x + s * 0.55, y + s * 0.4, x - s * 0.1, y + s * 0.45);
    c.lineTo(x - s * 0.1, y + s * 0.85);
    c.moveTo(x + s * 0.15, y + s * 0.35);
    c.lineTo(x + s * 0.15, y + s * 0.85);
  } else if (n === 7) {
    c.moveTo(x - s * 0.7, y - s * 0.2);
    c.lineTo(x + s * 0.7, y - s * 0.2);
    c.quadraticCurveTo(x + s * 0.5, y + s * 0.55, x, y + s * 0.55);
    c.quadraticCurveTo(x - s * 0.5, y + s * 0.55, x - s * 0.7, y - s * 0.2);
  } else if (n === 8) {
    c.moveTo(x - s * 0.8, y + s * 0.6);
    c.lineTo(x, y - s * 0.7);
    c.lineTo(x + s * 0.8, y + s * 0.6);
    c.closePath();
    c.moveTo(x - s * 0.35, y - s * 0.12);
    c.lineTo(x + s * 0.35, y - s * 0.12);
  } else {
    c.moveTo(x - s * 0.7, y + s * 0.3);
    c.quadraticCurveTo(x - s * 0.35, y - s * 0.6, x, y + s * 0.1);
    c.quadraticCurveTo(x + s * 0.35, y + s * 0.7, x + s * 0.6, y - s * 0.3);
    c.lineTo(x + s * 0.75, y - s * 0.55);
  }
}
function egBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    g,
    j,
    q,
    x,
    y,
    d,
    s;
  if (EG.key === k) return;
  EG.key = k;
  EG.g = [];
  EG.bg = back(W, H);
  c = EG.bg.getContext('2d');
  g = c.createRadialGradient(cx, cy, mn * 0.05, cx, cy, Math.max(W, H) * 0.62);
  g.addColorStop(0, '#33230f');
  g.addColorStop(0.45, '#1a1109');
  g.addColorStop(1, '#060403');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // blocks
  c.beginPath();
  for (j = 0; j * mn * 0.1 < H; j++) {
    y = j * mn * 0.1;
    c.moveTo(0, y);
    c.lineTo(W, y);
    for (x = ((j % 2) * 0.5 + rnd(j) * 0.1) * mn * 0.24; x < W; x += mn * 0.24) {
      c.moveTo(x, y);
      c.lineTo(x, y + mn * 0.1);
    }
  }
  c.lineWidth = 1.4;
  c.strokeStyle = 'rgba(0,0,0,.35)';
  c.stroke();
  c.translate(0, 1.5);
  c.lineWidth = 0.8;
  c.strokeStyle = 'rgba(255,210,140,.05)';
  c.stroke();
  c.translate(0, -1.5);
  // night painted on the ceiling
  c.fillStyle = 'rgba(18,28,62,.75)';
  c.fillRect(0, 0, W, Math.max(0, cy - mn * 0.44));
  c.fillStyle = 'rgba(224,178,90,.75)';
  c.fillRect(0, Math.max(0, cy - mn * 0.44), W, 2);
  c.strokeStyle = 'rgba(235,200,120,.5)';
  c.lineWidth = 1;
  for (j = 0; j < ((W / 26) * Math.max(0, cy - mn * 0.44)) / 26; j++) {
    x = rnd(j) * W;
    y = rnd(j + 50) * (cy - mn * 0.46);
    c.beginPath();
    for (q = 0; q < 5; q++) {
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(q * 1.2566) * 3.6, y + Math.sin(q * 1.2566) * 3.6);
    }
    c.stroke();
  }
  // pillars
  c.lineCap = 'round';
  [-1, 1].forEach(function (d) {
    for (j = 0; j < 3; j++) {
      x = cx + d * mn * (0.58 + j * 0.27);
      s = mn * 0.062;
      if (x < -s * 1.5 || x > W + s * 1.5) continue;
      g = c.createLinearGradient(x - s, 0, x + s, 0);
      g.addColorStop(0, '#1a1008');
      g.addColorStop(d > 0 ? 0.25 : 0.75, '#5a3d1c');
      g.addColorStop(1, '#140c06');
      c.fillStyle = g;
      c.fillRect(x - s, 0, 2 * s, H);
      [cy - mn * 0.36, cy + mn * 0.37].forEach(function (y) {
        ['#a2712c', '#1f4a66', '#7c2c1c'].forEach(function (f, i) {
          c.fillStyle = f;
          c.globalAlpha = 0.7;
          c.fillRect(x - s, y + i * mn * 0.012, 2 * s, mn * 0.009);
        });
        c.globalAlpha = 1;
      });
      c.beginPath();
      c.moveTo(x - s * 1.7, cy - mn * 0.5);
      c.quadraticCurveTo(x - s * 0.9, cy - mn * 0.46, x - s, cy - mn * 0.38);
      c.lineTo(x + s, cy - mn * 0.38);
      c.quadraticCurveTo(x + s * 0.9, cy - mn * 0.46, x + s * 1.7, cy - mn * 0.5);
      c.closePath();
      c.fillStyle = '#3a2813';
      c.fill();
      for (q = 0; q < 9; q++) {
        y = cy - mn * 0.29 + q * mn * 0.075;
        EG.g.push([x, y, mn * 0.021, j * 31 + q * 7 + (d > 0 ? 3 : 0)]);
        c.beginPath();
        hiero(c, j * 31 + q * 7 + (d > 0 ? 3 : 0), x, y, mn * 0.021);
        c.lineWidth = 2.2;
        c.strokeStyle = 'rgba(0,0,0,.55)';
        c.stroke();
        c.lineWidth = 1;
        c.strokeStyle = 'rgba(230,180,100,.25)';
        c.stroke();
      }
    }
  });
  // a floor of sand
  c.beginPath();
  c.moveTo(0, H);
  for (x = 0; x <= W + 10; x += 10)
    c.lineTo(
      x,
      cy + mn * 0.42 + mn * 0.014 * Math.sin(((x - cx) / mn) * 6) + mn * 0.01 * Math.sin(((x - cx) / mn) * 17),
    );
  c.lineTo(W, H);
  c.closePath();
  g = c.createLinearGradient(0, cy + mn * 0.4, 0, H);
  g.addColorStop(0, '#4a3217');
  g.addColorStop(1, '#120b05');
  c.fillStyle = g;
  c.fill();
  EG.d = [];
  for (j = 0; j < 60; j++)
    EG.d.push([Math.random() * W, Math.random() * H, Math.random() * 6.283, 0.5 + Math.random()]);
}
function coffin(c, x, y, s) {
  c.moveTo(x, y - s * 1.5);
  c.bezierCurveTo(x + s * 0.42, y - s * 1.5, x + s * 0.5, y - s * 1.05, x + s * 0.42, y - s * 0.86);
  c.bezierCurveTo(x + s * 0.95, y - s * 0.75, x + s * 0.92, y - s * 0.2, x + s * 0.78, y + s * 0.4);
  c.lineTo(x + s * 0.5, y + s * 1.35);
  c.lineTo(x - s * 0.5, y + s * 1.35);
  c.lineTo(x - s * 0.78, y + s * 0.4);
  c.bezierCurveTo(x - s * 0.92, y - s * 0.2, x - s * 0.95, y - s * 0.75, x - s * 0.42, y - s * 0.86);
  c.bezierCurveTo(x - s * 0.5, y - s * 1.05, x - s * 0.42, y - s * 1.5, x, y - s * 1.5);
  c.closePath();
}
function egypt(o, tt, dt) {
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
    col = ints(o.col),
    gold = mixTo(col, [255, 205, 110], 0.5),
    pale = mixTo(col, [255, 246, 220], 0.6);
  egBuild(W, H, cx, cy, mn);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.drawImage(EG.bg, 0, 0, W, H);
  glowAt(c, cx, cy, mn * 0.6, col, 0.2 + 0.07 * Math.sin(tt * 7) * Math.sin(tt * 4.1) * 0.5 + 0.1 * w[3] + 0.08 * w[4]);
  // torches
  [-1, 1].forEach(function (d) {
    x = cx + d * mn * 0.445;
    y = cy + mn * 0.02;
    c.beginPath();
    c.moveTo(x, y + mn * 0.13);
    c.lineTo(x, y + mn * 0.02);
    strokes(c, '70,46,24', 1, mn * 0.013);
    c.beginPath();
    c.moveTo(x - mn * 0.022, y);
    c.lineTo(x + mn * 0.022, y);
    c.lineTo(x + mn * 0.009, y + mn * 0.035);
    c.lineTo(x - mn * 0.009, y + mn * 0.035);
    c.closePath();
    c.fillStyle = '#8a5f28';
    c.fill();
    glowAt(c, x, y - mn * 0.03, mn * 0.17, '255,150,60', 0.3 + 0.06 * Math.sin(tt * 11 + d));
    for (q = 0; q < 3; q++) {
      f = mn * (0.075 - 0.021 * q) * (1 + 0.14 * Math.sin(tt * (9 + q * 3) * sc + d * 2 + q));
      s = mn * (0.02 - 0.005 * q);
      a = Math.sin(tt * 6 * sc + q + d) * mn * 0.007;
      c.beginPath();
      c.moveTo(x - s, y);
      c.quadraticCurveTo(x - s * 1.4, y - f * 0.45, x + a, y - f);
      c.quadraticCurveTo(x + s * 1.4, y - f * 0.45, x + s, y);
      c.closePath();
      c.fillStyle = ['rgba(232,92,30,.85)', 'rgba(255,170,60,.9)', 'rgba(255,240,190,.95)'][q];
      c.fill();
    }
  });
  // carvings light up
  news(EG, function (a, cl) {
    if (EG.g.length) for (var i = 0; i < 3; i++) EG.l.push([(Math.random() * EG.g.length) | 0, cl, tt]);
    EG.s.push([a, cl, tt]);
  });
  if (EG.g.length && Math.random() < dt * mv * (7 * w[2] + 2 * w[1] + 5 * w[3]))
    EG.l.push([(Math.random() * EG.g.length) | 0, col, tt]);
  if (EG.l.length > 30) EG.l.shift();
  EG.l = EG.l.filter(function (l) {
    f = 1 - (tt - l[2]) / 2.4;
    var h = EG.g[l[0]];
    if (f <= 0 || !h) return false;
    c.beginPath();
    hiero(c, h[3], h[0], h[1], h[2]);
    strokes(c, l[1], 0.28 * f, 7);
    strokes(c, mixTo(l[1], [255, 255, 240], 0.5), f, 1.8);
    return true;
  });
  // the wheel of signs
  f = 0.35 * w[0] + w[1] + 0.5 * w[2] + 0.5 * w[3] + 0.8 * w[5];
  r = mn * (0.335 - 0.07 * w[5]);
  a = run('disc', (0.05 + 0.12 * w[1] - 0.9 * w[5]) * mv);
  c.beginPath();
  c.arc(cx, cy, r + mn * 0.03, 0, 6.283);
  c.moveTo(cx + r - mn * 0.03, cy);
  c.arc(cx, cy, r - mn * 0.03, 0, 6.283);
  strokes(c, gold, 0.35 * f, 1.2);
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < 20; j++) {
      if ((w[1] > 0.1 && (((j - Math.floor(tt * 5 * mv)) % 20) + 20) % 20 < 6) !== (q === 1)) continue;
      c.save();
      c.translate(cx, cy);
      c.rotate(a + j * 0.31416);
      hiero(c, j * 3 + 1, 0, -r, mn * 0.017);
      c.restore();
    }
    if (q) strokes(c, col, 0.35 * f, 6);
    strokes(c, q ? pale : gold, (q ? 1 : 0.5) * f, 1.5);
  }
  // done: wings and a sun disc
  if (w[3] > 0.02) {
    f = w[3];
    for (var d = -1; d < 2; d += 2)
      for (q = 0; q < 3; q++)
        for (j = 0; j < 11; j++) {
          a = (-0.32 + j * 0.085) * f - q * 0.03;
          s = mn * (0.44 - 0.095 * q - 0.013 * Math.abs(j - 3));
          x = cx + d * mn * 0.075;
          y = cy - mn * 0.02 + j * mn * 0.007;
          c.beginPath();
          c.moveTo(x, y);
          var ex = x + d * Math.cos(a) * s * f,
            ey = y + Math.sin(a) * s;
          c.lineTo(ex, ey);
          c.lineCap = 'round';
          c.lineWidth = mn * 0.0135;
          c.strokeStyle =
            'rgba(' + [mixTo(gold, [190, 120, 40], 0.3), '56,120,140', '176,70,44'][q] + ',' + 0.75 * f + ')';
          c.stroke();
          strokes(c, '30,18,8', 0.5 * f, 1);
        }
    glowAt(c, cx, cy, mn * 0.36, '255,214,120', 0.35 * f);
  }
  // the sarcophagus, and what is in it
  s = mn * (0.165 - 0.02 * w[5]);
  var op = w[4] * mn * (0.085 + 0.006 * Math.sin(tt * 5 * sc));
  y = cy + mn * 0.02;
  if (w[4] > 0.02) {
    c.beginPath();
    coffin(c, cx, y, s * 1.02);
    c.fillStyle = 'rgba(255,90,50,' + 0.9 * w[4] + ')';
    c.fill();
    glowAt(c, cx, y, mn * 0.42, '255,90,50', 0.45 * w[4]);
    c.beginPath();
    for (j = 0; j < 14; j++) {
      a = j * 0.4488 + tt * 0.1;
      c.moveTo(cx, y);
      c.lineTo(cx + Math.cos(a) * mn * 0.7, y + Math.sin(a) * mn * 0.7);
      c.lineTo(cx + Math.cos(a + 0.07) * mn * 0.7, y + Math.sin(a + 0.07) * mn * 0.7);
    }
    c.fillStyle = 'rgba(255,110,60,' + 0.16 * w[4] + ')';
    c.fill();
  }
  [-1, 1].forEach(function (d) {
    c.save();
    c.beginPath();
    c.rect(d < 0 ? 0 : cx + op, 0, d < 0 ? cx - op : W, H);
    c.clip();
    x = cx + d * op;
    c.beginPath();
    coffin(c, x, y, s);
    g = c.createLinearGradient(x - s, 0, x + s, 0);
    g.addColorStop(0, '#3a260f');
    g.addColorStop(0.35, '#8f6426');
    g.addColorStop(0.5, '#c08d3c');
    g.addColorStop(0.65, '#8f6426');
    g.addColorStop(1, '#33200c');
    c.fillStyle = g;
    c.fill();
    strokes(c, '255,220,140', 0.5, 1.4);
    c.save();
    c.clip();
    for (j = 0; j < 11; j++) {
      f = y + s * (0.42 + j * 0.1);
      c.fillStyle = ['#1d4d68', '#c5923f', '#8a2f1d'][j % 3];
      c.globalAlpha = 0.7;
      c.fillRect(x - s, f, 2 * s, s * 0.052);
    }
    for (j = 0; j < 9; j++) {
      c.fillStyle = j % 2 ? '#c5923f' : '#1b4660';
      c.beginPath();
      c.arc(x, y - s * 0.95, s * (1.02 - 0.04 * j), 0.2, 2.94);
      c.arc(x, y - s * 0.95, s * (0.98 - 0.04 * j), 2.94, 0.2, true);
      if (j < 5) c.fill();
    }
    c.globalAlpha = 1;
    c.restore();
    // the mask
    c.beginPath();
    c.moveTo(x - s * 0.4, y - s * 0.72);
    c.quadraticCurveTo(x - s * 0.56, y - s * 1.46, x, y - s * 1.47);
    c.quadraticCurveTo(x + s * 0.56, y - s * 1.46, x + s * 0.4, y - s * 0.72);
    c.closePath();
    c.fillStyle = '#1c4a66';
    c.fill();
    c.beginPath();
    for (q = -3; q < 4; q++) {
      c.moveTo(x + q * s * 0.1, y - s * 1.44);
      c.lineTo(x + q * s * 0.13, y - s * 0.72);
    }
    strokes(c, '214,164,74', 0.9, s * 0.035);
    c.beginPath();
    c.ellipse(x, y - s * 1.06, s * 0.23, s * 0.3, 0, 0, 6.283);
    c.fillStyle = '#dba850';
    c.fill();
    strokes(c, '60,34,10', 0.7, 1);
    for (q = -1; q < 2; q += 2) {
      c.beginPath();
      c.ellipse(x + q * s * 0.1, y - s * 1.1, s * 0.055, w[0] > 0.6 || w[5] > 0.6 ? s * 0.008 : s * 0.026, 0, 0, 6.283);
      c.fillStyle = '#120a04';
      c.fill();
      c.beginPath();
      c.moveTo(x + q * s * 0.05, y - s * 1.17);
      c.quadraticCurveTo(x + q * s * 0.11, y - s * 1.2, x + q * s * 0.17, y - s * 1.15);
      strokes(c, '18,10,4', 1, s * 0.02);
    }
    c.beginPath();
    c.moveTo(x - s * 0.06, y - s * 0.92);
    c.quadraticCurveTo(x, y - s * (0.92 - 0.035 * (w[3] * 2 - w[4])), x + s * 0.06, y - s * 0.92);
    strokes(c, '70,34,14', 1, s * 0.02);
    c.beginPath();
    c.moveTo(x - s * 0.035, y - s * 0.77);
    c.lineTo(x - s * 0.02, y - s * 0.55);
    c.lineTo(x + s * 0.02, y - s * 0.55);
    c.lineTo(x + s * 0.035, y - s * 0.77);
    c.closePath();
    c.fillStyle = '#1c4a66';
    c.fill();
    c.restore();
  });
  // the eye
  var lid = (0.1 + 0.9 * blink(tt, 5.1)) * (0.4 * w[0] + 0.85 * w[1] + w[2] + 0.75 * w[3] + 1.2 * w[4] + 0.12 * w[5]),
    e = mn * (0.12 + 0.01 * w[4]),
    lx = (Math.sin(tt * 0.7 * sc) * w[1] + Math.sin(tt * 2.3 * mv) * w[2] * 0.8) * e * 0.24,
    ly = -0.18 * e * w[1] * 0.6,
    Y = cy + mn * 0.015;
  glowAt(c, cx, Y, e * 2.1, col, 0.4);
  c.beginPath();
  c.moveTo(cx - e * 1.15, Y);
  c.quadraticCurveTo(cx - e * 0.1, Y - e * 1.05 * lid, cx + e * 1.1, Y + e * 0.04);
  c.quadraticCurveTo(cx, Y + e * 0.7 * Math.max(0.35, lid), cx - e * 1.15, Y);
  c.closePath();
  c.fillStyle = '#fbf1da';
  c.fill();
  c.save();
  c.clip();
  c.beginPath();
  c.arc(cx + lx, Y + ly - e * 0.06, e * 0.43, 0, 6.283);
  g = c.createRadialGradient(cx + lx, Y + ly, 0, cx + lx, Y + ly, e * 0.44);
  g.addColorStop(0, 'rgb(' + pale + ')');
  g.addColorStop(0.55, 'rgb(' + col + ')');
  g.addColorStop(1, 'rgb(' + mixTo(col, [0, 0, 0], 0.6) + ')');
  c.fillStyle = g;
  c.fill();
  c.beginPath();
  c.arc(cx + lx, Y + ly - e * 0.06, e * 0.17, 0, 6.283);
  c.fillStyle = '#0c0602';
  c.fill();
  c.beginPath();
  c.arc(cx + lx - e * 0.13, Y + ly - e * 0.2, e * 0.07, 0, 6.283);
  c.fillStyle = '#fff';
  c.fill();
  c.restore();
  function mk() {
    c.beginPath();
    c.moveTo(cx - e * 1.15, Y);
    c.quadraticCurveTo(cx - e * 0.1, Y - e * 1.05 * lid, cx + e * 1.1, Y + e * 0.04);
    c.lineTo(cx + e * 1.75, Y + e * 0.04);
    c.moveTo(cx - e * 1.15, Y);
    c.quadraticCurveTo(cx, Y + e * 0.7 * Math.max(0.35, lid), cx + e * 1.1, Y + e * 0.04);
    c.moveTo(cx - e * 1.2, Y - e * 0.55);
    c.quadraticCurveTo(cx - e * 0.1, Y - e * 1.5, cx + e * 1.7, Y - e * 0.5);
    c.moveTo(cx - e * 0.12, Y + e * 0.4);
    c.lineTo(cx - e * 0.2, Y + e * 1.2);
    c.lineTo(cx - e * 0.42, Y + e * 0.45);
    c.moveTo(cx + e * 0.2, Y + e * 0.42);
    c.quadraticCurveTo(cx + e * 0.62, Y + e * 1.4, cx + e * 1.3, Y + e * 1.12);
    c.bezierCurveTo(cx + e * 1.7, Y + e * 0.9, cx + e * 1.35, Y + e * 0.5, cx + e * 1.16, Y + e * 0.8);
  }
  mk();
  strokes(c, '22,12,4', 0.9, e * 0.2);
  strokes(c, gold, 1, e * 0.105);
  strokes(c, pale, 0.75, e * 0.03);
  // beams to each call
  EG.s = EG.s.filter(function (b) {
    f = 1 - (tt - b[2]) / 0.9;
    if (f <= 0) return false;
    c.beginPath();
    c.moveTo(cx + lx, Y);
    c.lineTo(cx + Math.cos(b[0]) * mn * 0.4, cy + Math.sin(b[0]) * mn * 0.4);
    strokes(c, b[1], 0.3 * f, 10 * f);
    strokes(c, '255,250,230', 0.9 * f, 1.6);
    return true;
  });
  // sand in the air
  c.globalCompositeOperation = 'lighter';
  c.beginPath();
  EG.d.forEach(function (p) {
    p[0] += (Math.sin(tt * 0.4 + p[2]) * 7 + (rnd(p[2]) > 0.5 ? 26 : 14) * w[2]) * dt * mv;
    p[1] += (7 - 24 * w[3] + 34 * w[4]) * p[3] * dt * mv;
    if (w[5] > 0.05) {
      var dx = p[0] - cx,
        dy = p[1] - cy;
      p[0] += (-dx * 0.7 - dy * 2.2) * dt * w[5];
      p[1] += (-dy * 0.7 + dx * 2.2) * dt * w[5];
      if (dx * dx + dy * dy < mn * mn * 0.012) {
        p[0] = Math.random() * W;
        p[1] = Math.random() * H;
      }
    }
    if (p[0] > W + 4) p[0] = -3;
    if (p[0] < -4) p[0] = W + 3;
    if (p[1] > H + 4) p[1] = -3;
    if (p[1] < -4) p[1] = H + 3;
    c.rect(p[0], p[1], 1.8 * p[3], 1.8 * p[3]);
  });
  c.fillStyle = 'rgba(' + gold + ',.65)';
  c.fill();
  shock(c, o, age, 0.12);
  if (UL > 0.01) fire(o, tt, dt, mv, 0.8);
  c.globalCompositeOperation = 'source-over';
}
function scarab(c, x, y, R, k, col, d, tt, ph, an) {
  var j,
    s,
    f = 0.5 + 0.5 * Math.sin(tt * (d.st === 2 ? 26 : 9) * sc + ph),
    dk = mixTo(col, [14, 18, 40], 0.45);
  c.save();
  c.translate(x, y + Math.sin(tt * 2 * sc + ph) * R * 0.12);
  for (s = -1; s < 2; s += 2) {
    c.beginPath();
    c.moveTo(s * R * 0.2, -R * 0.2);
    c.bezierCurveTo(
      s * R * 1.2,
      -R * (1.3 + 0.5 * f),
      s * R * 2.5,
      -R * (0.9 + 0.8 * f),
      s * R * 2.2,
      R * (0.05 - 0.5 * f),
    );
    c.bezierCurveTo(s * R * 1.6, R * 0.35, s * R * 0.8, R * 0.4, s * R * 0.2, R * 0.3);
    c.closePath();
    c.fillStyle = 'rgba(' + mixTo(col, [255, 240, 200], 0.4) + ',.5)';
    c.fill();
    strokes(c, '240,200,110', 0.8, 0.9 * k);
    c.beginPath();
    for (j = 0; j < 3; j++) {
      c.moveTo(s * R * (0.5 + j * 0.35), R * 0.2);
      c.lineTo(s * R * (0.8 + j * 0.45), -R * (0.65 + 0.55 * f));
    }
    strokes(c, '240,200,110', 0.5, 0.7 * k);
  }
  c.beginPath();
  for (s = -1; s < 2; s += 2)
    for (j = 0; j < 3; j++) {
      c.moveTo(s * R * 0.5, R * (-0.25 + j * 0.4));
      c.lineTo(s * R * 1.0, R * (-0.4 + j * 0.55));
      c.lineTo(s * R * 1.1, R * (-0.15 + j * 0.6));
    }
  strokes(c, '214,164,74', 0.9, 1.2 * k);
  c.beginPath();
  c.ellipse(0, R * 0.2, R * 0.72, R * 0.92, 0, 0, 6.283);
  c.fillStyle = 'rgb(' + col + ')';
  c.fill();
  strokes(c, '240,200,110', 1, 1.2 * k);
  c.beginPath();
  c.ellipse(0, -R * 0.68, R * 0.46, R * 0.34, 0, 0, 6.283);
  c.fillStyle = 'rgb(' + dk + ')';
  c.fill();
  strokes(c, '240,200,110', 1, k);
  c.beginPath();
  c.moveTo(-R * 0.64, -R * 0.2);
  c.quadraticCurveTo(0, R * 0.02, R * 0.64, -R * 0.2);
  c.moveTo(0, -R * 0.08);
  c.lineTo(0, R * 1.1);
  strokes(c, dk, 0.9, 1.1 * k);
  c.beginPath();
  c.ellipse(-R * 0.32, R * 0.05, R * 0.1, R * 0.3, 0.3, 0, 6.283);
  c.fillStyle = 'rgba(255,255,255,.5)';
  c.fill();
  c.beginPath();
  c.arc(-R * 0.17, -R * 0.74, R * 0.085, 0, 6.283);
  c.arc(R * 0.17, -R * 0.74, R * 0.085, 0, 6.283);
  c.fillStyle = '#fff6d8';
  c.fill();
  c.restore();
  sesRing(c, x, y, R, k, col, d);
}
function cartouche(c, x, y, h, rgb, dim, s) {
  h *= 1.15;
  c.beginPath();
  c.roundRect(x - h * 0.95, y - h * 1.35, h * 1.9, h * 2.7, h * 0.9);
  c.fillStyle = 'rgba(' + mixTo(rgb, [20, 12, 6], 0.62) + ',' + dim + ')';
  c.fill();
  strokes(c, rgb, dim, h * 0.26);
  c.beginPath();
  hiero(c, { r: 4, e: 3, b: 1, w: 2, a: 6, o: 0 }[s.k] || 0, x, y, h * 0.68);
  strokes(c, mixTo(rgb, [255, 250, 230], 0.55), dim, h * 0.2);
}
function beadRing(c, cx, cy, R) {
  var j,
    a,
    n = 72,
    hot = hotCol(),
    q;
  c.beginPath();
  c.arc(cx, cy, R - 8, 0, 6.283);
  c.moveTo(cx + R + 8, cy);
  c.arc(cx, cy, R + 8, 0, 6.283);
  strokes(c, '214,164,74', 0.28, 1);
  for (q = 0; q < 3; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if ((j < CUd * n ? (j % 6 === 0 ? 2 : 1) : 0) !== q) continue;
      a = -1.5708 + ((j + 0.5) / n) * 6.28318;
      var x = cx + Math.cos(a) * R,
        y = cy + Math.sin(a) * R,
        r = q === 0 ? 1.4 : q === 2 ? 4.6 : 3;
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, 6.283);
    }
    c.fillStyle = ['rgba(214,164,74,.35)', 'rgba(' + mixTo(hot, [255, 235, 180], 0.2) + ',.95)', 'rgba(236,186,92,1)'][
      q
    ];
    c.fill();
  }
}
// The finale: the Aten. A sun rises with a ray for each call, and every ray ends in an ankh
function egFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    L = finList(Math.max(14, Math.min(24, finK.length))),
    n = L.length,
    out = 1 - ramp(b, 4.4, 6.2);
  if (b < 0 || !out) return;
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  puffAt(c, cx, cy, mn * 0.55, '255,205,110', 0.4 * ramp(b, 0, 0.3) * (1 - ramp(b, 0.8, 4.5)));
  L.forEach(function (col, i) {
    // the first call at the top, then to both sides
    var a = -1.5708 + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 6.28318) / n + Math.sin(b * 0.5) * 0.09,
      f = ramp(b, (i / n) * 0.9, 1 + (i / n) * 0.9),
      r0 = mn * 0.2,
      r1 = r0 + mn * (0.29 + 0.05 * (i % 2)) * f,
      s = mn * 0.02 * ramp(f, 0.6, 1),
      x = cx + Math.cos(a) * r1,
      y = cy + Math.sin(a) * r1,
      g;
    if (!f) return;
    g = c.createLinearGradient(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, x, y);
    g.addColorStop(0, 'rgba(' + col + ',0)');
    g.addColorStop(1, 'rgba(' + col + ',' + 0.62 * out + ')');
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    c.lineTo(x + Math.sin(a) * mn * 0.008, y - Math.cos(a) * mn * 0.008);
    c.lineTo(x - Math.sin(a) * mn * 0.008, y + Math.cos(a) * mn * 0.008);
    c.fillStyle = g;
    c.fill();
    if (s < 0.5) return;
    puffAt(c, x, y, s * 3.2, col, 0.4 * out * (0.8 + 0.2 * Math.sin(tt * 3 + i)));
    c.save();
    c.translate(x, y);
    c.rotate(a - 1.5708);
    c.beginPath();
    c.moveTo(0, -s * 0.1);
    c.lineTo(0, s * 1.15);
    c.moveTo(-s * 0.6, s * 0.12);
    c.lineTo(s * 0.6, s * 0.12);
    c.moveTo(0, 0);
    c.bezierCurveTo(-s * 0.95, -s * 1.3, s * 0.95, -s * 1.3, 0, 0);
    strokes(c, mixTo(col, [255, 236, 190], 0.45), 0.95 * out, Math.max(1.4, mn * 0.0032));
    c.restore();
  });
}
theme('egypt', {
  es: 'Egipto',
  en: 'Egypt',
  pic: 14,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [198, 156, 92],
    [120, 140, 240],
    [70, 206, 196],
    [255, 214, 120],
    [255, 84, 50],
    [186, 120, 226],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '95,165,255', e: '255,160,70', b: '90,220,150', w: '185,130,245', a: '250,120,150', o: '240,215,150' },
  main: egypt,
  fin: egFin,
  ring: beadRing,
  chip: cartouche,
  body: scarab,
  core: [0, 0, 0.24],
  halo: 0.24,
  hot: 0.7,
});
