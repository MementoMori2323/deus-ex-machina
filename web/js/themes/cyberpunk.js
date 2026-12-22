// Cyberpunk: neon grid, skyline and rain; Claude is a hexagonal core wired to the edges of the city
var CY = { g: 0, key: '' };
function cyBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + '@' + res(),
    d = res(),
    n,
    c,
    x,
    w,
    h,
    q,
    j,
    L,
    sd,
    y0,
    y1,
    x1,
    dy,
    ex,
    hh = H * 0.34;
  if (CY.key === k) return;
  CY.key = k;
  CY.hy = H * 0.64;
  CY.sh = hh;
  n = document.createElement('canvas');
  n.width = Math.max(1, W * d);
  n.height = Math.max(1, hh * d);
  c = n.getContext('2d');
  c.scale(d, d);
  for (L = 0; L < 2; L++) {
    x = -10;
    q = L * 500;
    while (x < W + 10) {
      q++;
      w = (L ? 26 : 18) + rnd(q) * (L ? 46 : 34);
      sd = Math.abs(x + w / 2 - cx) / (W / 2);
      h = hh * (L ? 0.16 + 0.42 * rnd(q + 0.3) : 0.34 + 0.62 * rnd(q + 0.3)) * (0.45 + 0.6 * sd);
      c.fillStyle = L ? '#080711' : '#14112a';
      c.fillRect(x, hh - h, w + 1, h);
      c.fillStyle = L ? 'rgba(130,120,220,.4)' : 'rgba(130,120,220,.2)';
      c.fillRect(x, hh - h, w, 1);
      if (rnd(q + 0.7) > 0.72) {
        c.fillRect(x + w / 2, hh - h - 14, 1, 14);
        c.fillStyle = 'rgba(255,60,90,.8)';
        c.fillRect(x + w / 2 - 1, hh - h - 15, 3, 2);
      }
      for (j = 0; j < (w * h) / (L ? 130 : 190); j++) {
        var wx = x + 3 + Math.floor((rnd(q * 31 + j) * (w - 6)) / 5) * 5,
          wy = hh - h + 5 + Math.floor((rnd(q * 17 + j * 3) * (h - 6)) / 6) * 6;
        c.fillStyle =
          ['rgba(90,190,255,', 'rgba(255,90,190,', 'rgba(255,190,110,'][Math.floor(rnd(q + j * 7) * 3)] +
          (0.22 + 0.6 * rnd(j + q * 3)) +
          ')';
        c.fillRect(wx, wy, 2, 2);
      }
      if (L && rnd(q + 0.9) > 0.78 && h > 30) {
        c.fillStyle = rnd(q + 0.2) > 0.5 ? 'rgba(255,50,180,.55)' : 'rgba(0,225,245,.5)';
        c.fillRect(x + w * 0.3, hh - h * 0.85, 3, h * 0.45);
      }
      x += w + (L ? rnd(q + 0.5) * 26 : 0);
    }
  }
  CY.sky = n;
  CY.tr = [];
  for (j = 0; j < 7; j++) {
    y0 = cy + (j - 3) * H * 0.125 + (rnd(j + 70) - 0.5) * H * 0.04;
    y1 = cy + (j - 3) * mn * 0.03;
    dy = Math.abs(y1 - y0);
    ex = cx - mn * 0.135 + Math.abs(j - 3) * mn * 0.008;
    x1 = Math.max(8, Math.min(ex - dy - 12, ex * (0.3 + 0.45 * rnd(j + 40))));
    for (q = 0; q < 2; q++) {
      var P = [
        [0, y0],
        [x1, y0],
        [x1 + Math.min(dy, Math.max(1, ex - x1 - 6)), y1],
        [ex, y1],
      ];
      if (q)
        P = P.map(function (p) {
          return [2 * cx - p[0], p[1]];
        }).reverse();
      var len = 0;
      P.forEach(function (p, z) {
        if (z) len += Math.hypot(p[0] - P[z - 1][0], p[1] - P[z - 1][1]);
      });
      CY.tr.push({ p: P, l: len, s: 0.35 + 0.3 * rnd(j * 2 + q + 9), o: rnd(j * 2 + q + 3) });
    }
  }
  CY.hc = [];
  w = mn * 0.052;
  for (j = -9; j <= 9; j++)
    for (q = -9; q <= 9; q++) {
      x = w * 1.5 * q;
      y0 = w * 1.732 * (j + (q & 1) / 2);
      L = Math.hypot(x, y0);
      if (L < mn * 0.5 && L > mn * 0.1) CY.hc.push([cx + x, cy + y0, L, rnd(j * 20 + q)]);
    }
  CY.hr = w * 0.88;
  CY.rain = [];
  for (j = 0; j < 150; j++) CY.rain.push([Math.random(), Math.random(), j % 3]);
}
var GLY = 'アイウエオカキクケコサシスセソ01<>{}/=+*';
function cyber(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    rg = o.rg,
    mv = sc * (1 + 0.35 * UL),
    hy,
    g,
    j,
    q,
    a,
    r,
    x,
    y,
    f,
    age = tt - o.pulse,
    fh,
    al = 0.55 + 0.45 * IN;
  cyBuild(W, H, cx, cy, mn);
  hy = CY.hy;
  fh = H - hy;
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#05040b';
  c.fillRect(0, 0, W, H);
  g = c.createLinearGradient(0, hy - H * 0.34, 0, hy);
  g.addColorStop(0, rg(0));
  g.addColorStop(1, rg(0.24 * al));
  c.fillStyle = g;
  c.fillRect(0, hy - H * 0.34, W, H * 0.34);
  c.drawImage(CY.sky, 0, hy - CY.sh, W, CY.sh);
  // floor
  CY.g += dt * mv * (0.35 + 0.7 * w[1] + 2.6 * w[2] + 0.4 * w[4] - 3.2 * w[5]);
  g = c.createLinearGradient(0, hy, 0, H);
  g.addColorStop(0, rg(0.08));
  g.addColorStop(0.25, rg(0.34 * al));
  g.addColorStop(1, rg(0.62 * al));
  c.strokeStyle = g;
  c.lineWidth = 1;
  c.beginPath();
  for (j = -22; j <= 22; j++) {
    c.moveTo(cx + j * W * 0.028, hy);
    c.lineTo(cx + j * W * 0.16, H);
  }
  for (j = 0; j < 14; j++) {
    f = ((((j + CY.g) % 14) + 14) % 14) / 14;
    y = hy + fh * Math.pow(f, 2.3);
    c.moveTo(0, y);
    c.lineTo(W, y);
  }
  c.stroke();
  c.fillStyle = rg(0.55 * al);
  c.fillRect(0, hy, W, 1);
  c.globalCompositeOperation = 'lighter';
  c.save();
  c.translate(cx, hy + fh * 0.42);
  c.scale(1, 0.16);
  r = mn * 0.5;
  g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, rg(0.3 * al));
  g.addColorStop(1, rg(0));
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
  // light shaft
  r = mn * 0.11 * (1 + 0.5 * w[3]);
  g = c.createLinearGradient(cx - r, 0, cx + r, 0);
  g.addColorStop(0, rg(0));
  g.addColorStop(0.5, rg((0.05 + 0.05 * w[1] + 0.16 * w[3] + 0.08 * w[5]) * al));
  g.addColorStop(1, rg(0));
  c.fillStyle = g;
  c.fillRect(cx - r, 0, 2 * r, hy + fh * 0.42);
  // rain
  for (q = 0; q < 3; q++) {
    f = [0.5, 0.8, 1.25][q];
    c.beginPath();
    for (j = q; j < CY.rain.length; j += 3) {
      var d = CY.rain[j];
      d[1] += dt * f * (rm ? 0.12 : 1.15);
      if (d[1] > 1.05) {
        d[1] -= 1.1;
        d[0] = Math.random();
      }
      x = d[0] * W * 1.1 - d[1] * H * 0.06;
      y = d[1] * H;
      c.moveTo(x, y);
      c.lineTo(x - H * 0.0024 * f, y + H * 0.04 * f);
    }
    c.lineWidth = [0.7, 1, 1.4][q];
    c.strokeStyle = 'rgba(130,160,255,' + [0.12, 0.17, 0.2][q] + ')';
    c.stroke();
  }
  // circuits: work travels in from one side of the city and out through the other
  a = 0.05 + 0.07 * w[1] + 0.2 * w[2];
  c.lineCap = 'butt';
  c.lineJoin = 'round';
  for (j = 0; j < CY.tr.length; j++) {
    var T = CY.tr[j];
    path(c, T.p);
    c.lineWidth = 1.2;
    c.strokeStyle = rg(a * al);
    c.stroke();
    if (w[2] > 0.03 || w[1] > 0.3) {
      r = Math.max(w[2], w[1] * 0.3);
      c.setLineDash([T.l * 0.13, T.l * 0.37]);
      c.lineDashOffset = -((tt * T.s * mv * (1 + M) * 0.75 + T.o) % 1) * T.l;
      c.lineWidth = 6;
      c.strokeStyle = rg(0.16 * r);
      c.stroke();
      c.lineWidth = 2.2;
      c.strokeStyle = rg(0.95 * r);
      c.stroke();
      c.setLineDash([]);
    }
    c.fillStyle = rg(Math.min(1, a * 2.5 * al));
    for (q = 1; q < 3; q++) c.fillRect(T.p[q][0] - 2, T.p[q][1] - 2, 4, 4);
  }
  // honeycomb: a wave on every change of state, and it stays lit when the turn is done
  var B = [[], [], []],
    wave = age * mn * 0.42;
  if (age < 1.7 || w[3] > 0.04) {
    CY.hc.forEach(function (h) {
      var b = Math.max(0, 1 - Math.abs(h[2] - wave) / (mn * 0.075)) * Math.max(0, 1 - age / 1.7) * o.pa * 1.5;
      b = Math.max(b, w[3] * (0.06 + 0.2 * Math.max(0, Math.sin(tt * 1.3 * sc + h[3] * 40))));
      if (b > 0.04) B[b > 0.45 ? 2 : b > 0.18 ? 1 : 0].push(h);
    });
    B.forEach(function (L, z) {
      if (!L.length) return;
      c.beginPath();
      L.forEach(function (h) {
        hex(c, h[0], h[1], CY.hr, 0);
      });
      c.lineWidth = 1.2;
      c.strokeStyle = rg([0.13, 0.34, 0.8][z] * al);
      c.stroke();
      if (z) {
        c.fillStyle = rg([0, 0.05, 0.18][z]);
        c.fill();
      }
    });
  }
  // core rings
  var blink = 0.55 + 0.45 * (Math.sin(tt * 7 * sc) > 0 ? 1 : 0);
  for (j = 0; j < 5; j++) {
    r = mn * (0.1 + 0.066 * j) * (1 + 0.02 * Math.sin(tt * 1.4 * mv + j));
    a =
      (w[0] * (j === 1 ? 0.28 : j === 0 ? 0.35 : 0) +
        w[1] * (0.62 - 0.07 * j) +
        w[2] * (j === 0 ? 0.6 : j === 1 ? 0.25 : 0) +
        w[3] * (j === 0 || j === 3 ? 0.5 : 0.12) +
        w[4] * (j % 2 ? 0.25 : 0.75) * blink +
        w[5] * (j === 0 ? 0.4 : 0)) *
      al;
    if (a < 0.015) continue;
    f = 1 - w[1] * (rm ? 0 : 1) * (1 - Math.abs(Math.cos(tt * 0.4 * (1 + j * 0.16) * (j % 2 ? -1 : 1) + j * 0.9)));
    c.beginPath();
    hex(c, cx, cy, r, tt * mv * 0.16 * (j % 2 ? -1 : 1) * (1 - w[3]) + 0.5236, Math.max(0.03, f), j * 1.0472 * w[1]);
    if (j % 2) c.setLineDash([r * 0.42, r * 0.16]);
    c.lineWidth = j % 2 ? 1.4 : 2;
    c.strokeStyle = rg(a);
    c.stroke();
    c.setLineDash([]);
    c.lineWidth = 7;
    c.strokeStyle = rg(a * 0.13);
    c.stroke();
  }
  // data glyphs while it thinks
  if (w[1] > 0.05) {
    c.font = '600 ' + Math.max(10, mn * 0.021).toFixed(0) + 'px ui-monospace,Menlo,Consolas,monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (j = 0; j < 30; j++) {
      a = j * 0.20944 + tt * 0.07 * sc;
      f = rnd(j + Math.floor(tt * 2.2 * sc + rnd(j) * 9) * 13);
      r = mn * (0.365 + 0.012 * (j % 2));
      c.fillStyle = rg(w[1] * (0.25 + 0.6 * f) * al);
      c.fillText(GLY.charAt(Math.floor(f * GLY.length)), cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
  }
  // compacting: the city folds into the core
  if (w[5] > 0.02) {
    for (j = 0; j < 6; j++) {
      f = (tt * 0.42 * mv + j / 6) % 1;
      c.beginPath();
      hex(c, cx, cy, Math.max(1, mn * 0.47 * (1 - f)), 0.5236 + f * 1.6);
      c.lineWidth = 1 + 2 * f;
      c.strokeStyle = rg(w[5] * 0.75 * f * al);
      c.stroke();
    }
    c.fillStyle = rg(0.85 * w[5]);
    for (j = 0; j < 54; j++) {
      f = (tt * (0.3 + 0.25 * rnd(j)) * mv + rnd(j + 5)) % 1;
      a = rnd(j + 9) * 6.283 + f * f * 3;
      r = mn * 0.6 * (1 - f) * (1 - f) + mn * 0.03;
      q = 1.5 + 3 * (1 - f);
      c.fillRect(cx + Math.cos(a) * r - q / 2, cy + Math.sin(a) * r - q / 2, q, q);
    }
  }
  // the core itself
  r = mn * (0.045 + 0.004 * Math.sin(tt * (1.2 + 3 * w[2] + 5 * w[4]) * mv) + 0.012 * w[3] + 0.018 * w[5]);
  g = c.createRadialGradient(cx, cy, 0, cx, cy, r * 3);
  g.addColorStop(0, rg(0.5 * al));
  g.addColorStop(1, rg(0));
  c.fillStyle = g;
  c.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6);
  c.beginPath();
  hex(c, cx, cy, r, 0.5236 - tt * 0.2 * mv);
  c.fillStyle = rg(0.55 + 0.3 * (1 - w[0]));
  c.fill();
  c.beginPath();
  hex(c, cx, cy, r * 0.45, 0.5236 - tt * 0.2 * mv);
  c.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.4 * (1 - w[0])) + ')';
  c.fill();
  // permission: brackets lock on
  if (w[4] > 0.03) {
    r = mn * (0.4 + 0.05 * Math.max(0, 1 - age * 2));
    q = mn * 0.07;
    c.lineWidth = 3;
    c.strokeStyle = rg(w[4] * blink);
    c.beginPath();
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].forEach(function (s) {
      c.moveTo(cx + s[0] * r, cy + s[1] * (r - q));
      c.lineTo(cx + s[0] * r, cy + s[1] * r);
      c.lineTo(cx + s[0] * (r - q), cy + s[1] * r);
    });
    c.stroke();
  }
  if (UL > 0.01) fire(o, tt, dt, mv, al);
  c.globalCompositeOperation = 'source-over';
  // glitch: torn slices when something needs you, and for an instant on every change
  f = rm ? 0 : w[4] > 0.3 && (tt * 0.7) % 1 < 0.2 ? 1 : age < 0.22 ? 0.6 : 0;
  if (f) {
    a = Math.floor(tt * 18);
    r = o.cv.width / W;
    for (j = 0; j < 6; j++) {
      y = Math.floor(rnd(a + j * 3.1) * H * 0.92);
      q = Math.floor(3 + rnd(a + j * 5.7) * H * 0.045);
      x = (rnd(a + j * 7.3) - 0.5) * W * 0.07 * f;
      c.drawImage(o.cv, 0, y * r, W * r, q * r, x, y, W, q);
      c.fillStyle = j % 2 ? 'rgba(255,40,170,.10)' : 'rgba(0,225,245,.10)';
      c.fillRect(0, y, W, q);
    }
  }
}
// Subagents fly as drones
function drone(c, x, y, R, k, col, d, tt, ph) {
  var s,
    z = d.st === 2 || d.st === 4 ? 1 : 0.4,
    q = R * 1.05;
  c.lineJoin = 'round';
  c.lineWidth = 1.6 * k;
  c.strokeStyle = 'rgba(' + col + ',.85)';
  for (s = -1; s < 2; s += 2) {
    c.beginPath();
    c.moveTo(x + s * q * 0.6, y - q * 0.15);
    c.lineTo(x + s * q * 1.45, y - q * 0.55);
    c.stroke();
    c.beginPath();
    c.ellipse(
      x + s * q * 1.45,
      y - q * 0.62,
      Math.max(1, q * 0.62 * Math.abs(Math.cos(tt * (rm ? 0 : 19) + ph + s))),
      q * 0.1,
      0,
      0,
      6.283,
    );
    c.stroke();
  }
  c.beginPath();
  c.moveTo(x - q, y);
  c.lineTo(x - q * 0.5, y - q * 0.5);
  c.lineTo(x + q * 0.5, y - q * 0.5);
  c.lineTo(x + q, y);
  c.lineTo(x + q * 0.5, y + q * 0.5);
  c.lineTo(x - q * 0.5, y + q * 0.5);
  c.closePath();
  c.fillStyle = '#0b0917';
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(' + col + ',1)';
  s = Math.sin(tt * (1 + 3 * z) * sc + ph) * q * 0.32;
  c.fillRect(x + s - q * 0.24, y - q * 0.12, q * 0.48, q * 0.24);
  if (d.st === 2 || d.st === 4) {
    c.setLineDash([4 * k, 5 * k]);
    c.lineWidth = 1.1 * k;
    c.strokeStyle = 'rgba(' + col + ',.6)';
    c.beginPath();
    hex(c, x, y, R * 2.1, tt * 0.8 * sc + ph);
    c.stroke();
    c.setLineDash([]);
  }
  if (d.ses) {
    c.lineWidth = 1.4 * k;
    c.strokeStyle = 'rgba(' + col + ',.7)';
    c.beginPath();
    c.ellipse(x, y, R * 2.3, R * 0.6, -0.4, 0, 6.283);
    c.stroke();
  }
}
function hexChip(c, x, y, h, rgb, dim) {
  c.fillStyle = 'rgba(' + rgb + ',' + 0.22 * dim + ')';
  c.beginPath();
  hex(c, x, y, h * 1.9, 0.5236);
  c.fill();
  c.lineWidth = h / 3;
  c.strokeStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.stroke();
  c.fillStyle = c.strokeStyle;
  c.fillRect(x - h * 0.45, y - h * 0.45, h * 0.9, h * 0.9);
}
theme('cyberpunk', {
  es: 'Cyberpunk',
  en: 'Cyberpunk',
  pic: 1,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [70, 120, 235],
    [255, 50, 180],
    [0, 225, 245],
    [70, 255, 150],
    [255, 215, 20],
    [150, 95, 255],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '60,170,255', e: '255,150,40', b: '60,255,150', w: '185,110,255', a: '255,70,170', o: '190,205,225' },
  main: cyber,
  ring: [0.62, 0.38, 5, 0],
  chip: hexChip,
  body: drone,
  halo: 0.24,
  hot: 0.88,
});
