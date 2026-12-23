// Dragon: asleep on its hoard. Every tool call is a breath of fire in the tool's colour
var DR = { key: '', t0: 0, f: [], c: [], s: [] };
function drBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    c,
    g,
    j,
    q,
    x,
    y,
    s,
    gy = cy + mn * 0.2;
  if (DR.key === k) return;
  DR.key = k;
  DR.bg = back(W, H);
  c = DR.bg.getContext('2d');
  g = c.createRadialGradient(cx, cy - mn * 0.05, 0, cx, cy, Math.max(W, H) * 0.6);
  g.addColorStop(0, '#33212a');
  g.addColorStop(0.4, '#1b1219');
  g.addColorStop(1, '#060407');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  for (q = 0; q < 3; q++) {
    c.fillStyle = ['#20151c', '#140d13', '#09060a'][q];
    for (j = -9; j < 10; j++) {
      x = cx + (j + 0.5 * rnd(j + q * 20)) * mn * [0.13, 0.17, 0.24][q];
      s = Math.abs(x - cx) / mn;
      y = mn * [0.12, 0.09, 0.04][q] + H / 2 - mn * 0.5 + mn * (0.1 + 0.22 * rnd(j + 30 + q * 9)) * (0.4 + s * 1.1);
      g = mn * (0.03 + 0.03 * rnd(j + q * 5)) * (1 + q * 0.4);
      c.beginPath();
      c.moveTo(x - g * 1.6, -2);
      c.lineTo(x - g, y * 0.4);
      c.lineTo(x, y);
      c.lineTo(x + g * 0.8, y * 0.45);
      c.lineTo(x + g * 1.7, -2);
      c.closePath();
      c.fill();
      if (s > 0.52 + 0.1 * (2 - q)) {
        y = H - mn * (0.12 + 0.28 * rnd(j + 60 + q * 9)) * (0.3 + s * 0.5);
        c.beginPath();
        c.moveTo(x - g * 2, H + 2);
        c.lineTo(x - g * 0.5, y + g);
        c.lineTo(x, y);
        c.lineTo(x + g * 0.9, y + g * 1.4);
        c.lineTo(x + g * 2.2, H + 2);
        c.closePath();
        c.fill();
      }
    }
  }
  // the hoard
  function heap(x) {
    return gy + mn * 0.02 + mn * 0.26 * (1 - Math.exp(-Math.pow((x - cx) / mn / 0.62, 2)));
  }
  c.beginPath();
  c.moveTo(0, H);
  for (x = 0; x <= W + 8; x += 8) c.lineTo(x, heap(x));
  c.lineTo(W, H);
  c.closePath();
  g = c.createLinearGradient(0, gy, 0, H);
  g.addColorStop(0, '#8a5d1f');
  g.addColorStop(0.45, '#4a2f12');
  g.addColorStop(1, '#120a06');
  c.fillStyle = g;
  c.fill();
  DR.g = [];
  for (j = 0; j < 900; j++) {
    x = rnd(j) * W;
    s = rnd(j + 0.37);
    y = heap(x) + s * s * (H - heap(x)) + 2;
    q = mn * (0.008 + 0.006 * rnd(j + 5));
    f = 1 - s * 0.75;
    c.beginPath();
    c.ellipse(x, y, q, q * (0.35 + 0.5 * rnd(j + 11)), rnd(j + 2) * 3, 0, 6.283);
    c.fillStyle =
      'rgba(' +
      [226, 168, 70]
        .map(function (v) {
          return (v * f * (0.65 + 0.5 * rnd(j + 3))) | 0;
        })
        .join(',') +
      ',1)';
    c.fill();
    c.lineWidth = 0.8;
    c.strokeStyle = 'rgba(50,26,8,.7)';
    c.stroke();
    if (j % 9 === 0) DR.g.push([x, y]);
  }
  var f,
    G = ['220,60,80', '70,150,240', '80,210,140', '180,110,240'];
  for (j = 0; j < 18; j++) {
    x = cx + (rnd(j + 70) - 0.5) * Math.min(W, mn * 1.7);
    y = heap(x) + mn * (0.02 + 0.12 * rnd(j + 71));
    q = mn * 0.014;
    c.beginPath();
    c.moveTo(x - q, y);
    c.lineTo(x - q * 0.5, y - q * 0.7);
    c.lineTo(x + q * 0.5, y - q * 0.7);
    c.lineTo(x + q, y);
    c.lineTo(x, y + q);
    c.closePath();
    c.fillStyle = 'rgb(' + G[j % 4] + ')';
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.5)';
    c.lineWidth = 0.9;
    c.stroke();
  }
  [
    [-0.52, -0.4],
    [0.47, 0.5],
  ].forEach(function (p) {
    x = cx + p[0] * mn;
    y = heap(x);
    c.save();
    c.translate(x, y);
    c.rotate(p[1]);
    c.fillStyle = '#b9bccb';
    c.fillRect(-mn * 0.006, -mn * 0.13, mn * 0.012, mn * 0.15);
    c.fillStyle = '#d39b3c';
    c.fillRect(-mn * 0.03, -mn * 0.14, mn * 0.06, mn * 0.011);
    c.fillRect(-mn * 0.005, -mn * 0.185, mn * 0.01, mn * 0.05);
    c.beginPath();
    c.arc(0, -mn * 0.19, mn * 0.01, 0, 6.283);
    c.fill();
    c.restore();
  });
  DR.e = [];
  for (j = 0; j < 50; j++)
    DR.e.push([Math.random() * W, Math.random() * H, Math.random() * 6.283, 0.5 + Math.random()]);
}
function drWing(c, x, y, d, s, op, col, k) {
  // op 0 folded .. 1 spread
  var j,
    a0 = -0.9 - 0.55 * op,
    ex = x + d * s * (0.45 + 0.35 * op),
    ey = y - s * (0.55 + 0.5 * op),
    T = [];
  for (j = 0; j < 4; j++) {
    var a = a0 + 0.35 + j * (0.3 + 0.22 * op),
      L = s * (0.55 + 0.75 * op) * (1 - 0.08 * j);
    T.push([ex + d * Math.cos(a) * L * (0.55 + 0.45 * op), ey + Math.sin(a) * L * 0.7 + s * (1 - op) * 0.35]);
  }
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(ex, ey);
  c.lineTo(T[0][0], T[0][1]);
  for (j = 1; j < 4; j++)
    c.quadraticCurveTo(
      ((T[j - 1][0] + T[j][0]) / 2) * 0.75 + ex * 0.25,
      ((T[j - 1][1] + T[j][1]) / 2) * 0.75 + ey * 0.25,
      T[j][0],
      T[j][1],
    );
  c.quadraticCurveTo((x + T[3][0]) / 2, (y + T[3][1]) / 2 - s * 0.05, x, y + s * 0.2);
  c.closePath();
  c.fillStyle = 'rgba(' + mixTo(col, [26, 8, 18], 0.58) + ',' + k + ')';
  c.fill();
  strokes(c, '14,6,12', 0.7 * k, 1.4);
  c.beginPath();
  for (j = 0; j < 4; j++) {
    c.moveTo(ex, ey);
    c.lineTo(T[j][0], T[j][1]);
  }
  strokes(c, mixTo(col, [20, 8, 16], 0.25), k, s * 0.03);
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(ex, ey);
  strokes(c, mixTo(col, [20, 8, 16], 0.15), k, s * 0.075);
  c.beginPath();
  c.moveTo(ex, ey);
  c.lineTo(ex + d * s * 0.03, ey - s * 0.13);
  strokes(c, '236,222,196', k, s * 0.035);
}
function drHead(c, x, y, u, col, lid, look, jaw, red) {
  // frontal
  var s,
    j,
    dk = mixTo(col, [18, 8, 16], 0.5),
    lt = mixTo(col, [255, 238, 205], 0.35);
  for (s = -1; s < 2; s += 2) {
    c.beginPath();
    c.moveTo(x + s * u * 0.35, y - u * 0.68);
    c.bezierCurveTo(x + s * u * 0.75, y - u * 1.15, x + s * u * 1.35, y - u * 1.15, x + s * u * 1.3, y - u * 1.95);
    c.bezierCurveTo(x + s * u * 1.75, y - u * 1.15, x + s * u * 1.25, y - u * 0.55, x + s * u * 0.78, y - u * 0.38);
    c.closePath();
    c.fillStyle = '#e2d3b6';
    c.fill();
    strokes(c, '40,24,18', 0.85, u * 0.05);
    c.beginPath();
    for (j = 0; j < 4; j++) {
      c.moveTo(x + s * u * (0.62 + 0.2 * j), y - u * (0.86 + 0.12 * j));
      c.lineTo(x + s * u * (0.86 + 0.17 * j), y - u * (0.58 + 0.22 * j));
    }
    strokes(c, '120,92,66', 0.7, u * 0.04);
    c.beginPath();
    c.moveTo(x + s * u * 0.82, y - u * 0.32);
    c.lineTo(x + s * u * 1.55, y - u * 0.5);
    c.lineTo(x + s * u * 1.25, y - u * 0.14);
    c.lineTo(x + s * u * 1.42, y + u * 0.14);
    c.lineTo(x + s * u * 0.75, y + u * 0.2);
    c.closePath();
    c.fillStyle = 'rgb(' + dk + ')';
    c.fill();
    strokes(c, '20,10,16', 0.8, u * 0.04);
  }
  if (jaw > 0.02) {
    c.beginPath();
    c.moveTo(x - u * 0.42, y + u * 0.75);
    c.quadraticCurveTo(x - u * 0.38, y + u * (1.2 + jaw * 0.75), x, y + u * (1.28 + jaw * 0.8));
    c.quadraticCurveTo(x + u * 0.38, y + u * (1.2 + jaw * 0.75), x + u * 0.42, y + u * 0.75);
    c.closePath();
    c.fillStyle = 'rgb(' + dk + ')';
    c.fill();
    c.beginPath();
    c.ellipse(x, y + u * (1.08 + jaw * 0.25), u * 0.27, u * (0.1 + jaw * 0.42), 0, 0, 6.283);
    c.fillStyle = 'rgb(' + (red > 0.4 ? '255,130,60' : '70,14,22') + ')';
    c.fill();
    c.beginPath();
    for (s = -1; s < 2; s += 2) {
      c.moveTo(x + s * u * 0.24, y + u * (1.2 + jaw * 0.55));
      c.lineTo(x + s * u * 0.19, y + u * (1.0 + jaw * 0.35));
      c.lineTo(x + s * u * 0.13, y + u * (1.24 + jaw * 0.6));
    }
    c.fillStyle = '#f4ead6';
    c.fill();
  }
  c.beginPath();
  c.moveTo(x, y - u * 0.88);
  for (s = 1; s > -2; s -= 2) {
    if (s > 0) {
      c.bezierCurveTo(x + u * 0.5, y - u * 0.98, x + u * 0.98, y - u * 0.62, x + u * 0.92, y - u * 0.12);
      c.quadraticCurveTo(x + u * 0.6, y + u * 0.18, x + u * 0.5, y + u * 0.62);
      c.quadraticCurveTo(x + u * 0.52, y + u * 1.12, x + u * 0.22, y + u * 1.18);
      c.quadraticCurveTo(x, y + u * 1.1, x - u * 0.22, y + u * 1.18);
    } else {
      c.quadraticCurveTo(x - u * 0.52, y + u * 1.12, x - u * 0.5, y + u * 0.62);
      c.quadraticCurveTo(x - u * 0.6, y + u * 0.18, x - u * 0.92, y - u * 0.12);
      c.bezierCurveTo(x - u * 0.98, y - u * 0.62, x - u * 0.5, y - u * 0.98, x, y - u * 0.88);
    }
  }
  c.closePath();
  var g = c.createLinearGradient(x, y - u, x, y + u * 1.2);
  g.addColorStop(0, 'rgb(' + mixTo(col, [18, 8, 16], 0.22) + ')');
  g.addColorStop(0.55, 'rgb(' + col + ')');
  g.addColorStop(1, 'rgb(' + lt + ')');
  c.fillStyle = g;
  c.fill();
  strokes(c, '20,10,16', 0.9, u * 0.055);
  for (j = 0; j < 4; j++) {
    f = y - u * 0.68 + j * u * 0.29;
    s = u * (0.17 - 0.022 * j);
    c.beginPath();
    c.moveTo(x, f - s);
    c.lineTo(x + s * 0.8, f);
    c.lineTo(x, f + s);
    c.lineTo(x - s * 0.8, f);
    c.closePath();
    c.fillStyle = 'rgb(' + dk + ')';
    c.fill();
  }
  var f;
  for (s = -1; s < 2; s += 2) {
    c.beginPath();
    c.ellipse(x + s * u * 0.22, y + u * 0.86, u * 0.06, u * 0.095, s * 0.5, 0, 6.283);
    c.fillStyle = 'rgba(18,8,14,.9)';
    c.fill();
    c.save();
    c.translate(x + s * u * 0.52, y - u * 0.12);
    c.rotate(s * -0.3);
    c.beginPath();
    c.ellipse(0, 0, u * 0.27, u * 0.17 * Math.max(0.1, lid), 0, 0, 6.283);
    if (lid < 0.16) {
      c.restore();
      c.beginPath();
      c.moveTo(x + s * u * 0.28, y - u * 0.02);
      c.quadraticCurveTo(x + s * u * 0.5, y + u * 0.1, x + s * u * 0.76, y - u * 0.17);
      strokes(c, '20,10,16', 0.95, u * 0.07);
    } else {
      c.fillStyle = red > 0.4 ? '#ffcf50' : '#ffe9a0';
      c.fill();
      c.save();
      c.clip();
      c.beginPath();
      c.ellipse(look * u * 0.1, 0, u * (0.055 + 0.02 * red), u * 0.17, s * 0.3, 0, 6.283);
      c.fillStyle = '#160a0a';
      c.fill();
      c.restore();
      strokes(c, '20,10,16', 0.95, u * 0.045);
      c.restore();
    }
    c.beginPath();
    c.moveTo(x + s * u * 0.2, y - u * (0.2 - 0.05 * red));
    c.quadraticCurveTo(x + s * u * 0.55, y - u * 0.5, x + s * u * 0.95, y - u * 0.42);
    strokes(c, dk, 1, u * 0.11);
  }
  c.beginPath();
  c.moveTo(x - u * 0.42, y + u * 0.98);
  c.quadraticCurveTo(x, y + u * 1.12, x + u * 0.42, y + u * 0.98);
  strokes(c, '20,10,16', 0.5, u * 0.04);
}
function dragon(o, tt, dt) {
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
    col = mixTo(ints(o.col), [60, 40, 60], 0.16),
    hue = ints(o.col);
  drBuild(W, H, cx, cy, mn);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.drawImage(DR.bg, 0, 0, W, H);
  glowAt(c, cx, cy, mn * 0.6, hue, 0.17 + 0.1 * w[3] + 0.14 * w[4]);
  var br = Math.sin(run('breath', (1.1 + 0.6 * w[2] + 1.3 * w[4]) * sc)),
    op = 0.12 * w[1] + 0.42 * w[2] + 0.65 * w[3] + w[4] - 0.05 * w[0];
  ((op = Math.max(0, op + 0.06 * Math.sin(tt * 2 * mv) * (w[2] + w[3]))), (cy0 = cy + mn * 0.13));
  drWing(c, cx - mn * 0.1, cy0 - mn * 0.03, -1, mn * 0.27, op, col, 1);
  drWing(c, cx + mn * 0.1, cy0 - mn * 0.03, 1, mn * 0.27, op, col, 1);
  // the coils
  var P = [],
    n = 58;
  for (j = 0; j < n; j++) {
    f = j / (n - 1);
    a = 0.5 - f * 7.6;
    r = 1 - 0.36 * f - 0.12 * w[5];
    P.push([
      cx + Math.cos(a) * mn * 0.33 * r,
      cy0 + Math.sin(a) * mn * 0.125 * r + mn * 0.03 * (1 - f) - mn * 0.035 * f,
      mn *
        (0.012 + 0.062 * Math.pow(Math.sin(Math.min(1, f * 1.12 + 0.03) * 1.75), 1.15)) *
        (1 + 0.035 * br * Math.sin(f * 3.14)),
      j,
      a,
    ]);
  }
  var gl = (tt * 9 * mv) % n;
  P.slice()
    .sort(function (p, q) {
      return p[1] - q[1];
    })
    .forEach(function (p) {
      f = 0.5 + 0.5 * Math.sin(p[4]);
      c.beginPath();
      c.arc(p[0], p[1], p[2], 0, 6.283);
      c.fillStyle = 'rgb(' + mixTo(col, [14, 6, 14], 0.5 - 0.38 * f) + ')';
      c.fill();
      strokes(c, '14,6,12', 0.55, 1.2);
      if (f > 0.25) {
        c.beginPath();
        c.arc(p[0], p[1] + p[2] * 0.1, p[2] * 0.72, 0.5, 2.64);
        strokes(c, mixTo(col, [255, 232, 190], 0.5), 0.5 * f, p[2] * 0.16);
      }
      if (p[3] % 2 === 0 && p[2] > mn * 0.018) {
        c.beginPath();
        c.moveTo(p[0] - p[2] * 0.28, p[1] - p[2] * 0.86);
        c.lineTo(p[0] + p[2] * 0.1, p[1] - p[2] * 1.42);
        c.lineTo(p[0] + p[2] * 0.36, p[1] - p[2] * 0.82);
        c.closePath();
        c.fillStyle = 'rgb(' + mixTo(col, [255, 224, 170], 0.4) + ')';
        c.fill();
      }
      // the two sparks slide from one coil to the next
      var gd = (p[3] - gl + n) % 29;
      gd = 1 - Math.min(gd, 29 - gd);
      if (w[2] + w[1] > 0.02 && gd > 0) {
        c.beginPath();
        c.arc(p[0], p[1], p[2] * 0.9, 0, 6.283);
        c.fillStyle = 'rgba(255,225,170,' + 0.35 * gd * (w[2] + 0.5 * w[1]) + ')';
        c.fill();
      }
    });
  // neck and head
  var hx = cx + Math.sin(tt * 0.8 * sc) * mn * 0.012 * (1 - w[0]),
    hy =
      cy +
      mn * (0.075 * w[0] - 0.05 * w[1] - 0.035 * w[2] - 0.055 * w[3] - 0.085 * w[4] + 0.11 * w[5]) +
      br * mn * 0.005,
    u = mn * (0.088 + 0.018 * w[4] - 0.008 * w[5]);
  for (j = 0; j < 9; j++) {
    f = j / 8;
    x = cx + mn * 0.06 * Math.sin(f * 3.14) * (1 - w[0] * 0.5) + (hx - cx) * f;
    y = cy0 - mn * 0.0 + (hy - cy0 - mn * 0.0) * f;
    r = mn * (0.062 - 0.014 * f);
    c.beginPath();
    c.arc(x, y, r, 0, 6.283);
    c.fillStyle = 'rgb(' + mixTo(col, [14, 6, 14], 0.22) + ')';
    c.fill();
    strokes(c, '14,6,12', 0.5, 1.2);
    c.beginPath();
    c.arc(x, y, r * 0.6, 0.4, 2.74);
    strokes(c, mixTo(col, [255, 232, 190], 0.55), 0.6, r * 0.18);
  }
  // fire
  news(DR, function (a, cl) {
    DR.f.push([a, cl, tt, 1]);
  });
  if (Math.random() < dt * mv * 0.9 * w[2]) DR.f.push([Math.random() * 6.283, hue, tt, 0.8]);
  if (DR.f.length > 6) DR.f.shift();
  var jaw = 0.22 * w[4] * (1 + 0.3 * br),
    mx = hx,
    my = hy + u * 1.15;
  DR.f.forEach(function (b) {
    f = tt - b[2];
    if (f < 0.6) jaw = Math.max(jaw, 0.55 * Math.sin(Math.min(1, f * 2.2) * 2.2));
  });
  drHead(
    c,
    hx,
    hy,
    u,
    col,
    (0.1 + 0.9 * blink(tt, 4.7)) * (0.02 * w[0] + 0.62 * w[1] + 0.9 * w[2] + 0.1 * w[3] + 1.25 * w[4] + 0.02 * w[5]),
    Math.sin(tt * 0.7 * sc) * (1 - w[4]),
    jaw,
    w[4],
  );
  c.globalCompositeOperation = 'lighter';
  DR.f = DR.f.filter(function (b) {
    f = (tt - b[2]) / 0.95;
    if (f > 1) return false;
    var L = mn * 0.36 * b[3],
      X = Math.cos(b[0]),
      Y = Math.sin(b[0]);
    for (j = 0; j < 16; j++) {
      q = j / 15;
      if (q > f * 3.2 || q < f * 1.25 - 0.35) continue;
      r = mn * (0.008 + 0.045 * q) * (1 - 0.4 * f) * (0.8 + 0.3 * rnd(j + Math.floor(tt * 22)));
      x = mx + (cx + X * L * 1.1 - mx) * q + Math.sin(j * 2.3 + tt * 17) * mn * 0.007 * q * 2;
      y = my + (cy + Y * L * 1.1 - my) * q + Math.cos(j * 1.7 + tt * 15) * mn * 0.007 * q * 2;
      c.beginPath();
      c.arc(x, y, r, 0, 6.283);
      c.fillStyle = 'rgba(' + (q < 0.35 ? mixTo(b[1], [255, 255, 240], 0.65) : b[1]) + ',' + 0.42 * (1 - f) + ')';
      c.fill();
    }
    glowAt(
      c,
      mx + (cx + X * L - mx) * 0.5,
      my + (cy + Y * L - my) * 0.5,
      mn * 0.17,
      b[1],
      0.3 * ramp(f, 0, 0.12) * (1 - f),
    );
    return true;
  });
  c.globalCompositeOperation = 'source-over';
  // smoke rings
  f = 0.45 * w[0] + w[1] + 0.4 * w[4];
  for (j = 0; j < 5; j++) {
    a = (tt * 0.13 * mv + j / 5) % 1;
    x = hx + Math.sin(a * 4 + j) * mn * 0.05;
    y = hy + u * 0.8 - a * mn * 0.4;
    c.beginPath();
    c.ellipse(
      x + (j % 2 ? 1 : -1) * mn * (0.03 + 0.1 * a),
      y,
      mn * (0.012 + 0.045 * a),
      mn * (0.006 + 0.017 * a),
      0.2 * Math.sin(j + tt),
      0,
      6.283,
    );
    strokes(c, mixTo(hue, [235, 230, 240], 0.6), 0.5 * f * (1 - a) * Math.min(1, a * 6), 2.2);
  }
  // asleep
  if (w[0] > 0.1) {
    c.font = '600 ' + mn * 0.035 + 'px Georgia,serif';
    for (j = 0; j < 3; j++) {
      a = (tt * 0.22 * sc + j / 3) % 1;
      c.fillStyle = 'rgba(235,228,240,' + 0.6 * w[0] * Math.sin(a * 3.14) + ')';
      c.fillText('z', cx + mn * (0.11 + 0.09 * a) + Math.sin(a * 6) * 5, cy - mn * (0.0 + 0.17 * a));
    }
  }
  // coins rain when it is done, and whirl in while it compacts
  if (w[3] + w[5] > 0.03) {
    for (j = 0; j < 26; j++) {
      if (w[3] > w[5]) {
        a = (tt * (0.28 + 0.2 * rnd(j)) * mv + rnd(j + 4)) % 1;
        x = cx + (rnd(j + 9) - 0.5) * mn * 0.95;
        y = cy - mn * 0.45 + a * mn * 0.68;
      } else {
        a = (tt * 0.35 * mv + rnd(j)) % 1;
        r = mn * 0.55 * (1 - a);
        q = rnd(j + 3) * 6.283 + a * 7;
        x = cx + Math.cos(q) * r;
        y = cy0 + Math.sin(q) * r * 0.5;
      }
      f = Math.max(w[3], w[5]) * Math.sin(a * 3.14);
      q = Math.abs(Math.cos(tt * 5 * sc + j));
      r = mn * 0.0115;
      c.beginPath();
      c.ellipse(x, y, r * (0.2 + 0.8 * q), r, 0, 0, 6.283);
      c.fillStyle = 'rgba(255,' + ((190 + 45 * q) | 0) + ',90,' + f + ')';
      c.fill();
      strokes(c, '110,66,16', 0.8 * f, 1);
    }
  }
  c.globalCompositeOperation = 'lighter';
  c.beginPath();
  DR.g.forEach(function (p, i) {
    f = Math.sin(tt * (0.9 + rnd(i)) * sc + i * 2.4);
    if (f < 0.86) return;
    q = mn * 0.012 * (f - 0.86) * 7;
    c.moveTo(p[0] - q, p[1]);
    c.lineTo(p[0] + q, p[1]);
    c.moveTo(p[0], p[1] - q);
    c.lineTo(p[0], p[1] + q);
  });
  strokes(c, '255,240,190', 0.9, 1.2);
  c.beginPath();
  DR.e.forEach(function (p) {
    p[0] += Math.sin(tt * 0.7 + p[2]) * 9 * dt * mv;
    p[1] -= (9 + 26 * w[2] + 50 * w[4]) * p[3] * dt * mv;
    if (p[1] < -4) {
      p[1] = H + 3;
      p[0] = Math.random() * W;
    }
    c.moveTo(p[0] + p[3] * 1.3, p[1]);
    c.arc(p[0], p[1], p[3] * 1.3, 0, 6.283);
  });
  c.fillStyle = 'rgba(' + mixTo(hue, [255, 150, 70], 0.5) + ',.6)';
  c.fill();
  shock(c, o, age, 0.15);
  if (UL > 0.01) fire(o, tt, dt, mv, 0.8);
  c.globalCompositeOperation = 'source-over';
}
function hatchling(c, x, y, R, k, col, d, tt, ph) {
  var f = 0.5 + 0.5 * Math.sin(tt * (d.st === 2 ? 13 : 5) * sc + ph),
    b = (tt + ph) % 3.5 < 0.14;
  y += Math.sin(tt * 2.4 * sc + ph) * R * 0.12;
  c.beginPath();
  c.moveTo(x, y + R * 0.9);
  c.quadraticCurveTo(x + R * 0.9, y + R * 1.9, x + R * 1.5 * Math.cos(tt * 2 + ph) * 0.3 + R * 0.9, y + R * 2.2);
  strokes(c, col, 1, R * 0.22);
  drWing(c, x - R * 0.3, y + R * 0.7, -1, R * 1.35, 0.35 + 0.6 * f, col.split(',').map(Number), 0.95);
  drWing(c, x + R * 0.3, y + R * 0.7, 1, R * 1.35, 0.35 + 0.6 * f, col.split(',').map(Number), 0.95);
  c.beginPath();
  c.ellipse(x, y + R * 0.8, R * 0.42, R * 0.55, 0, 0, 6.283);
  c.fillStyle = 'rgb(' + mixTo(col, [255, 238, 205], 0.35) + ')';
  c.fill();
  strokes(c, '20,10,16', 0.7, k);
  drHead(c, x, y - R * 0.15, R * 0.72, col, b ? 0.1 : 1.35, Math.sin(tt + ph), 0, 0);
  sesRing(c, x, y, R, k, col, d);
}
function gemChip(c, x, y, h, rgb, dim, s) {
  h *= 1.35;
  var j,
    a = s.f === '~' ? 0.2 * Math.sin((performance.now() / 140) * sc) : 0;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(-h, -h * 0.25);
  c.lineTo(-h * 0.55, -h * 0.9);
  c.lineTo(h * 0.55, -h * 0.9);
  c.lineTo(h, -h * 0.25);
  c.lineTo(0, h * 1.05);
  c.closePath();
  c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.fill();
  strokes(c, '16,8,16', 0.6 * dim, h * 0.3);
  strokes(c, mixTo(rgb, [255, 255, 255], 0.5), dim, h * 0.12);
  c.beginPath();
  c.moveTo(-h, -h * 0.25);
  c.lineTo(h, -h * 0.25);
  c.moveTo(-h * 0.55, -h * 0.9);
  c.lineTo(-h * 0.3, -h * 0.25);
  c.lineTo(0, h * 1.05);
  c.lineTo(h * 0.3, -h * 0.25);
  c.lineTo(h * 0.55, -h * 0.9);
  strokes(c, '255,255,255', 0.6 * dim, h * 0.09);
  c.restore();
}
function scaleRing(c, cx, cy, R) {
  var q,
    j,
    a,
    n = 54,
    hot = hotCol(),
    b;
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if (j < CUd * n !== (q === 1)) continue;
      a = -1.5708 + (j / n) * 6.28318;
      b = 6.28318 / n;
      c.moveTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6));
      c.quadraticCurveTo(
        cx + Math.cos(a + b * 0.7) * (R - 7),
        cy + Math.sin(a + b * 0.7) * (R - 7),
        cx + Math.cos(a + b * 1.35) * R,
        cy + Math.sin(a + b * 1.35) * R,
      );
      c.quadraticCurveTo(
        cx + Math.cos(a + b * 0.7) * (R + 7),
        cy + Math.sin(a + b * 0.7) * (R + 7),
        cx + Math.cos(a) * (R + 6),
        cy + Math.sin(a) * (R + 6),
      );
      c.closePath();
    }
    c.fillStyle = q ? 'rgba(' + hot + ',.8)' : 'rgba(200,170,190,.08)';
    c.fill();
    strokes(c, q ? mixTo(hot, [255, 245, 225], 0.55) : '220,195,210', q ? 0.9 : 0.22, 1);
  }
}
// The finale: it breathes, and the flame crosses the cave in the colours of the turn
function drFin(c, cx, cy, mn, age, tt) {
  var y0 = cy + mn * 0.035;
  gather(c, cx, y0, mn, age);
  var b = age - FIN,
    n = SAVE ? 60 : 130,
    j,
    q;
  if (b < 0 || b > 5) return;
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  for (j = 0; j < n; j++) {
    var u = j / n,
      t = b - u * 2.5,
      f = t / 1.25,
      a = -2.95 + 2.75 * ramp(u, 0, 1) + (rnd(j) - 0.5) * 0.2,
      e = 1 - Math.pow(1 - Math.max(0, f), 1.7),
      d = mn * 0.72 * e,
      r = mn * (0.018 + 0.115 * f),
      x = cx + Math.cos(a) * d + Math.sin(tt * 9 + j) * mn * 0.012 * f,
      y = y0 + Math.sin(a) * d * 0.72 - f * f * mn * 0.05,
      z = ramp(f, 0, 0.06) * Math.pow(1 - f, 1.3);
    if (f <= 0 || f >= 1) continue;
    puffAt(c, x, y, r, finCol(u), 0.55 * z);
    if (f < 0.45) puffAt(c, x, y, r * 0.55, '255,236,180', 0.6 * z * (1 - f / 0.45));
  }
  // embers
  finList(SAVE ? 30 : 70).forEach(function (col, i, L) {
    var f = (b - (i / L.length) * 2.6 - 0.25) / (1.4 + rnd(i)),
      a = -2.95 + (2.75 * i) / L.length + (rnd(i + 3) - 0.5) * 0.4;
    if (f <= 0 || f >= 1) return;
    q = mn * (0.3 + 0.5 * rnd(i + 1)) * (1 - Math.pow(1 - f, 2));
    c.fillStyle = 'rgba(' + mixTo(col, [255, 240, 200], 0.4) + ',' + (1 - f) + ')';
    c.beginPath();
    c.arc(cx + Math.cos(a) * q, y0 + Math.sin(a) * q * 0.75 - f * mn * 0.09, mn * 0.0028, 0, 6.283);
    c.fill();
  });
}
theme('dragon', {
  es: 'Dragón',
  en: 'Dragon',
  pic: 17,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [128, 140, 134],
    [138, 128, 232],
    [70, 190, 150],
    [240, 190, 84],
    [230, 58, 42],
    [170, 100, 204],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '100,170,255', e: '255,150,60', b: '110,230,140', w: '190,130,255', a: '255,120,170', o: '255,230,190' },
  main: dragon,
  fin: drFin,
  ring: scaleRing,
  chip: gemChip,
  body: hatchling,
  core: [0, 0.05, 0.26],
  halo: 0.18,
  hot: 0.75,
});
