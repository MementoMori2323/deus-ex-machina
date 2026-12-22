// Cyberpunk: neon grid, skyline and rain; Claude is a hexagonal core wired to the edges of the city
var CY = { g: 0, key: '' };
function cyBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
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
  CY.b = [];
  CY.win = [];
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
      if (L) {
        // what stands in front hides the windows behind
        CY.win = CY.win.filter(function (z) {
          return z[0] < x || z[0] > x + w || z[1] < hh - h;
        });
      }
      CY.b.push([x, w, h, L, Math.min(1, sd), rnd(q + 0.6)]);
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
        CY.win.push([wx, wy, Math.min(1, Math.abs(wx - cx) / (W / 2)), rnd(j * 5 + q), L]);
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
  CY.air = layer(Math.ceil(W / 8), Math.ceil(H / 8));
  CY.hs = Math.ceil((CY.hr * 2 + 4) * d);
  CY.hx = layer(CY.hs * 3, CY.hs);
  CY.fl = back(W, H - CY.hy + 1);
  CY.ik = '';
  CY.rain = [];
  for (j = 0; j < 150; j++) CY.rain.push([Math.random(), Math.random(), j % 3]);
}
// The finale: a blackout, then the city lights up window by window, from the core outwards,
// in the colours of the turn's calls: the first ones at the centre, the last at the edges
function cyAt(d, z) {
  return FIN + 0.05 + 1.5 * Math.pow(d, 0.85) + 0.5 * z;
}
function cyCol(d, z) {
  var n = finK.length;
  return n ? KC[finK[Math.max(0, Math.min(n - 1, Math.floor((d + (z - 0.5) * 0.12) * n)))]] : S[3].rgb.join();
}
// The glow is soft: it is mixed in a small layer, and drawn once
function cyGlow(o, W, cx, hy, fh, fa) {
  var c = CY.air.getContext('2d'),
    top = hy - CY.sh * 1.05,
    H = CY.sh * 1.05 + fh * 0.8,
    m = o.ctx,
    far = 0; // how much of the width is lit, from the centre
  c.setTransform(CY.air.width / W, 0, 0, CY.air.height / H, 0, (-top * CY.air.height) / H);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#000';
  c.fillRect(0, top, W, H);
  c.globalCompositeOperation = 'lighter';
  for (var j = -5; j <= 5; j++) {
    var d = Math.abs(j) / 5,
      a = finO * ramp(fa, cyAt(d, 0) - 0.1, cyAt(d, 0) + 0.7) * (1 - ramp(fa, 5, 7.6)),
      x = cx + (j / 5) * W * 0.5,
      r = W * 0.13,
      v;
    if (a < 0.01) continue;
    far = Math.max(far, Math.min(1, d + 0.26));
    v = puff(cyCol(d, 0.5));
    c.globalAlpha = a * 0.42;
    c.drawImage(v, x - r, hy - CY.sh * 1.05, r * 2, CY.sh * 2.1);
    c.globalAlpha = a * 0.15; // and its reflection on the wet floor
    c.drawImage(v, 0, 32, 64, 32, x - r * 0.9, hy, r * 1.8, fh * 0.8);
  }
  c.globalAlpha = 1;
  if (!far) return;
  m.globalCompositeOperation = 'lighter';
  v = CY.air;
  m.drawImage(v, (v.width / 2) * (1 - far), 0, v.width * far, v.height, cx - (W / 2) * far, top, W * far, H);
  m.globalCompositeOperation = 'source-over';
}
// The lines of the floor that run to the horizon never move, and a cell of the honeycomb is always the same:
// both are drawn once, and again only when the color changes
function cyInk(o, hy, fh, al) {
  var k = ints(o.col) + '|' + al,
    d = res(),
    n = CY.hs,
    c,
    j,
    g;
  if (CY.ik === k) return;
  CY.ik = k;
  c = CY.fl.getContext('2d');
  c.clearRect(0, 0, o.W, fh + 1);
  c.strokeStyle = cyFloor(c, o, 0, fh, al, 1);
  c.beginPath();
  for (j = -22; j <= 22; j++) {
    c.moveTo(o.cx + j * o.W * 0.028, 0);
    c.lineTo(o.cx + j * o.W * 0.16, fh);
  }
  c.stroke();
  c = CY.hx.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, n * 3, n);
  for (j = 0; j < 3; j++) {
    c.setTransform(d, 0, 0, d, (j + 0.5) * n, n / 2);
    c.beginPath();
    hex(c, 0, 0, CY.hr, 0);
    strokes(c, ints(o.col), [0.13, 0.34, 0.8][j] * al, 1.2);
    c.fillStyle = o.rg([0, 0.05, 0.18][j]);
    c.fill();
  }
}
function cyFloor(c, o, y, fh, al, pw) {
  var g = c.createLinearGradient(0, y, 0, y + fh);
  g.addColorStop(0, o.rg(0.08 * pw));
  g.addColorStop(0.25, o.rg(0.34 * al * pw));
  g.addColorStop(1, o.rg(0.62 * al * pw));
  return g;
}
function cyLit(c, hy, fa, tt) {
  var B = {},
    top = hy - CY.sh,
    n = 0;
  function put(col, a, edge) {
    a = Math.round(Math.min(1, a) * 5);
    if (!a) return null;
    var k = edge + col + '|' + a;
    return B[k] || (B[k] = { c: col, a: a / 5, e: edge, l: [] });
  }
  CY.win.forEach(function (z, i) {
    if (SAVE && i % 2) return;
    var t0 = cyAt(z[2], z[3]),
      f = fa - t0,
      b;
    if (f <= 0) return;
    // it flickers on, stays, and goes back to normal at its own time
    b =
      ramp(f, 0, 0.22) * (1 - ramp(fa, 4.4 + z[3] * 2, 5.8 + z[3] * 2)) * (0.85 + 0.15 * Math.sin(tt * 2 + z[3] * 50));
    if ((b = put(cyCol(z[2], z[3]), b * (z[4] ? 1 : 0.7), 0))) b.l.push(z[0], z[1]);
    if (f < 0.45 && (b = put('255,255,255', 1 - f / 0.45, 0))) b.l.push(z[0], z[1]);
  });
  CY.b.forEach(function (z) {
    if (!z[3] && z[5] < 0.5) return;
    var f = fa - cyAt(z[4], z[5] * 0.6),
      b = put(cyCol(z[4], z[5]), ramp(f, 0, 0.4) * (1 - ramp(fa, 4 + z[5], 6 + z[5])) * (z[3] ? 0.9 : 0.45), 1);
    if (f > 0 && b) b.l.push(z[0], z[1], z[2]);
  });
  c.globalCompositeOperation = 'lighter';
  c.lineWidth = 1.4;
  Object.keys(B).forEach(function (k) {
    var b = B[k],
      l = b.l;
    c.beginPath();
    if (b.e) {
      for (n = 0; n < l.length; n += 3) {
        c.moveTo(l[n], hy - l[n + 2] * 0.55);
        c.lineTo(l[n], hy - l[n + 2]);
        c.lineTo(l[n] + l[n + 1], hy - l[n + 2]);
        c.lineTo(l[n] + l[n + 1], hy - l[n + 2] * 0.8);
      }
      c.strokeStyle = 'rgba(' + b.c + ',' + b.a * 0.7 * finO + ')';
      c.stroke();
    } else {
      for (n = 0; n < l.length; n += 2) c.rect(l[n] - 0.5, top + l[n + 1] - 0.5, 3, 3);
      c.fillStyle = 'rgba(' + b.c + ',' + b.a * finO + ')';
      c.fill();
    }
  });
  c.globalCompositeOperation = 'source-over';
}
// Every call runs to the core along a circuit; the core then sends a wave over the ground
function cyFin(c, cx, cy, mn, age) {
  var k = Math.max(1, mn / 480),
    f,
    q;
  c.globalCompositeOperation = 'lighter';
  c.lineJoin = 'round';
  c.lineCap = 'butt';
  if (age < FIN + 0.1) {
    stars.forEach(function (s, i) {
      if (!s.x) return;
      f = (age - (i / stars.length) * 0.22) / (FIN - 0.2);
      if (f <= 0 || f >= 1.25) return;
      var dx = s.x - cx,
        dy = s.y - cy,
        m = Math.min(Math.abs(dx), Math.abs(dy)),
        x = cx + (dx < 0 ? -m : m),
        y = cy + (dy < 0 ? -m : m),
        l = Math.hypot(s.x - x, s.y - y) + m * 1.414,
        z = l * 0.25;
      f = f * f * (l + z);
      c.beginPath();
      c.moveTo(s.x, s.y);
      c.lineTo(x, y);
      c.lineTo(cx, cy);
      c.lineWidth = 1 * k;
      c.strokeStyle = 'rgba(' + KC[s.k] + ',' + 0.25 * Math.max(0, 1 - f / (l + z)) + ')';
      c.stroke();
      c.setLineDash([z, l * 3]);
      c.lineDashOffset = z - f;
      [7, 2.4].forEach(function (b, j) {
        c.lineWidth = b * k;
        c.strokeStyle = 'rgba(' + KC[s.k] + ',' + (j ? 0.95 : 0.2) + ')';
        c.stroke();
      });
      c.setLineDash([]);
    });
    return;
  }
  // a column of light, and rings over the floor
  f = age - FIN;
  if (f < 1.1) {
    var a = ramp(f, 0, 0.12) * Math.pow(1 - f / 1.1, 2),
      r = mn * (0.03 + 0.16 * f),
      g = c.createLinearGradient(cx - r, 0, cx + r, 0);
    g.addColorStop(0, main.rg(0));
    g.addColorStop(0.5, 'rgba(255,255,255,' + 0.55 * a + ')');
    g.addColorStop(1, main.rg(0));
    c.fillStyle = g;
    c.fillRect(cx - r, 0, r * 2, CY.hy + main.H * 0.14);
  }
  for (q = 0; q < 3; q++) {
    var u = (f - q * 0.16) / 1.7;
    if (u <= 0 || u >= 1) continue;
    c.save();
    c.beginPath();
    c.rect(0, CY.hy, main.W, main.H);
    c.clip();
    c.save();
    c.translate(cx, CY.hy + main.H * 0.14);
    c.scale(1, 0.24);
    c.beginPath();
    c.arc(0, 0, main.W * 0.75 * (1 - Math.pow(1 - u, 2.2)) + 1, 0, 6.283);
    c.restore();
    c.lineWidth = (q ? 1.4 : 3) * k;
    c.strokeStyle = main.rg((q ? 0.4 : 0.8) * (1 - u) * (1 - u));
    c.stroke();
    c.restore();
  }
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
    mv = sc,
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
    al = 0.55 + 0.45 * IN,
    fa = tt - finT,
    // the power goes out before the finale and comes back with it
    pw = fa < 3 ? 1 - 0.9 * finO * ramp(fa, 0, 0.5) * (1 - ramp(fa, FIN, 2.4)) : 1;
  cyBuild(W, H, cx, cy, mn);
  hy = CY.hy;
  fh = H - hy;
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#05040b';
  c.fillRect(0, 0, W, H);
  g = c.createLinearGradient(0, hy - H * 0.34, 0, hy);
  g.addColorStop(0, rg(0));
  g.addColorStop(1, rg(0.24 * al * pw));
  c.fillStyle = g;
  c.fillRect(0, hy - H * 0.34, W, H * 0.34);
  var lit = fa > FIN && fa < 8.2 && finO > 0;
  if (lit) cyGlow(o, W, cx, hy, fh, fa);
  c.globalAlpha = 0.12 + 0.88 * pw;
  c.drawImage(CY.sky, 0, hy - CY.sh, W, CY.sh);
  c.globalAlpha = 1;
  if (lit) cyLit(c, hy, fa, tt);
  // floor
  CY.g += dt * mv * (0.35 + 0.7 * w[1] + 2.6 * w[2] + 0.4 * w[4] - 3.2 * w[5]);
  cyInk(o, hy, fh, al);
  c.globalAlpha = pw;
  c.drawImage(CY.fl, 0, Math.round(hy * res()) / res(), CY.fl.width / res(), CY.fl.height / res());
  c.globalAlpha = 1;
  c.fillStyle = cyFloor(c, o, hy, fh, al, pw);
  for (j = 0; j < 14; j++) {
    f = ((((j + CY.g) % 14) + 14) % 14) / 14;
    c.fillRect(0, hy + fh * Math.pow(f, 2.3) - 0.5, W, 1);
  }
  c.fillStyle = rg(0.55 * al * pw);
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
  g.addColorStop(0.5, rg((0.05 + 0.05 * w[1] + 0.16 * w[3] + 0.08 * w[5]) * al * pw));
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
  var wave = age * mn * 0.42,
    z = CY.hs;
  r = res();
  if (age < 1.7 || w[3] > 0.04)
    CY.hc.forEach(function (h) {
      var b = Math.max(0, 1 - Math.abs(h[2] - wave) / (mn * 0.075)) * Math.max(0, 1 - age / 1.7) * o.pa * 1.5;
      b = Math.max(b, w[3] * (0.06 + 0.2 * Math.max(0, Math.sin(tt * 1.3 * sc + h[3] * 40))));
      if (b < 0.04) return;
      b = b > 0.45 ? 2 : b > 0.18 ? 1 : 0;
      c.drawImage(
        CY.hx,
        b * z,
        0,
        z,
        z,
        Math.round(h[0] * r - z / 2) / r,
        Math.round(h[1] * r - z / 2) / r,
        z / r,
        z / r,
      );
    });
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
    hex(
      c,
      cx,
      cy,
      r,
      run('rings', mv * 0.16 * (1 - w[3])) * (j % 2 ? -1 : 1) + 0.5236,
      Math.max(0.03, f),
      j * 1.0472 * w[1],
    );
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
  r = mn * (0.045 + 0.004 * Math.sin(run('core', (1.2 + 3 * w[2] + 5 * w[4]) * mv)) + 0.012 * w[3] + 0.018 * w[5]);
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
  // glitch: torn slices when something needs you
  f = rm ? 0 : (tt * 0.7) % 1 < 0.2 ? ramp(w[4], 0.3, 0.9) : 0;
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
  fin: cyFin,
  ring: [0.62, 0.38, 5, 0],
  chip: hexChip,
  body: drone,
  halo: 0.24,
  hot: 0.88,
});
