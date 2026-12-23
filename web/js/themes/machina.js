// Machina: the god from the machine. A baroque automaton: a gear train that really meshes, an armillary sphere, and an eye behind a shutter
var MC = { key: '', th: 0, r: [0, 0, 0, 0], ap: 0.2, gx: 0, gy: 0, sp: [], m: [] };
function gearPath(N, u, spokes) {
  // N teeth, u = pixels per tooth of radius; the teeth sit at multiples of 2pi/N
  var p = new Path2D(),
    r = N * u,
    d = u * 1.75,
    s = 6.28318 / N,
    j,
    a,
    q,
    ri = r - d * 2.6,
    rh = Math.max(u * 4, r * 0.2);
  for (j = 0; j < N; j++) {
    a = j * s;
    [
      [-0.29, -d],
      [-0.15, d * 0.85],
      [0.15, d * 0.85],
      [0.29, -d],
    ].forEach(function (t, i) {
      q = a + t[0] * s;
      p[j || i ? 'lineTo' : 'moveTo'](Math.cos(q) * (r + t[1]), Math.sin(q) * (r + t[1]));
    });
  }
  p.closePath();
  if (ri > rh * 1.5)
    for (j = 0; j < spokes; j++) {
      a = (j * 6.28318) / spokes;
      q = 3.14159 / spokes;
      var g = u * 1.5;
      p.moveTo(Math.cos(a + g / ri) * ri, Math.sin(a + g / ri) * ri);
      p.arc(0, 0, ri, a + g / ri, a + 2 * q - g / ri);
      p.arc(0, 0, rh, a + 2 * q - g / rh, a + g / rh, true);
      p.closePath();
    }
  p.moveTo(u * 1.6, 0);
  p.arc(0, 0, u * 1.6, 0, 6.28318, true);
  p.closePath();
  return p;
}
function mcBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn + '@' + res(),
    j,
    q,
    a,
    r,
    x,
    y,
    g,
    c,
    u = mn * 0.0054;
  if (MC.key === k) return;
  MC.key = k;
  // [parent, direction, teeth]: every gear touches its parent, so the whole train is driven from the centre
  MC.g = [];
  [
    [-1, 0, 40],
    [0, 2.78, 34],
    [1, -2.35, 58],
    [1, 2.0, 46],
    [2, 2.75, 30],
    [0, -0.42, 28],
    [5, 0.35, 64],
    [6, -1.75, 26],
    [6, 1.95, 38],
    [4, 1.9, 52],
    [7, -0.3, 44],
  ].forEach(function (d, i) {
    var P = MC.g[d[0]],
      o = {
        n: d[2],
        r: d[2] * u,
        a: d[1],
        p: P,
        x: cx,
        y: cy,
        rot: 0,
        path: gearPath(d[2], u, d[2] > 50 ? 8 : d[2] > 32 ? 6 : 5),
      };
    if (P) {
      o.x = P.x + Math.cos(d[1]) * (P.r + o.r);
      o.y = P.y + Math.sin(d[1]) * (P.r + o.r);
      o.mx = P.x + Math.cos(d[1]) * P.r;
      o.my = P.y + Math.sin(d[1]) * P.r;
    }
    o.see = o.x > -o.r * 1.1 && o.x < W + o.r * 1.1 && o.y > -o.r * 1.1 && o.y < H + o.r * 1.1;
    MC.g.push(o);
  });
  MC.l = back(W, H);
  MC.acc = 9;
  // the plate behind: night sky engraved in copper
  MC.bg = back(W, H);
  c = MC.bg.getContext('2d');
  g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.62);
  g.addColorStop(0, '#0d1020');
  g.addColorStop(0.5, '#080a14');
  g.addColorStop(1, '#030408');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(205,170,110,.075)';
  c.lineWidth = 1;
  for (j = 0; j < 7; j++) {
    c.beginPath();
    c.arc(cx, cy, mn * (0.52 + j * 0.11), 0, 6.283);
    c.stroke();
  }
  c.beginPath();
  for (j = 0; j < 72; j++) {
    a = j * 0.08727;
    r = j % 6 ? 0.61 : 0.52;
    c.moveTo(cx + Math.cos(a) * mn * r, cy + Math.sin(a) * mn * r);
    c.lineTo(cx + Math.cos(a) * mn * 0.63, cy + Math.sin(a) * mn * 0.63);
  }
  c.stroke();
  c.beginPath();
  c.ellipse(cx, cy, mn * 0.95, mn * 0.4, -0.41, 0, 6.283);
  c.ellipse(cx, cy, mn * 0.98, mn * 0.42, -0.41, 0, 6.283);
  c.stroke();
  MC.s = [];
  for (j = 0; j < 64; j++) {
    x = rnd(j + 1) * W;
    y = rnd(j + 201) * H;
    q = 0.6 + 1.5 * Math.pow(rnd(j + 401), 3);
    MC.s.push([x, y]);
    c.fillStyle = 'rgba(240,225,190,' + (0.25 + 0.4 * rnd(j + 77)) + ')';
    c.beginPath();
    c.arc(x, y, q, 0, 6.283);
    c.fill();
    if (q > 1.5) {
      c.strokeStyle = 'rgba(240,225,190,.3)';
      c.beginPath();
      c.moveTo(x - 6, y);
      c.lineTo(x + 6, y);
      c.moveTo(x, y - 6);
      c.lineTo(x, y + 6);
      c.stroke();
    }
  }
  // constellations: short chains of near neighbours
  MC.k = [];
  var used = {};
  for (j = 0; j < 64 && MC.k.length < 9; j++) {
    if (used[j]) continue;
    var ch = [j],
      cur = j;
    used[j] = 1;
    for (q = 0; q < 4; q++) {
      var b = -1,
        bd = mn * 0.34;
      for (a = 0; a < 64; a++)
        if (!used[a]) {
          r = Math.hypot(MC.s[a][0] - MC.s[cur][0], MC.s[a][1] - MC.s[cur][1]);
          if (r < bd && r > mn * 0.05) {
            bd = r;
            b = a;
          }
        }
      if (b < 0) break;
      used[b] = 1;
      ch.push(b);
      cur = b;
    }
    if (ch.length > 2) MC.k.push(ch);
  }
  MC.m = [];
  for (j = 0; j < 70; j++)
    MC.m.push({ x: Math.random() * W, y: Math.random() * H, q: Math.random() * 6.283, z: 0.4 + Math.random() });
}
function band(c, cx, cy, R, wd, ti, ya, front, ticks) {
  // half of an armillary ring, seen in perspective, with its graduation
  var N = 72,
    j,
    a,
    x,
    y,
    z,
    x2,
    y2,
    z2,
    f,
    pen = false,
    ct = Math.cos(ti),
    st = Math.sin(ti),
    cy2 = Math.cos(ya),
    sy = Math.sin(ya),
    A = [],
    B = [];
  for (j = 0; j <= N; j++) {
    a = (j / N) * 6.28318;
    var X = Math.cos(a) * R,
      Y = Math.sin(a) * R;
    A.push(pt(X, Y, wd));
    B.push(pt(X, Y, -wd));
  }
  function pt(X, Y, Z) {
    y = Y * ct - Z * st;
    z = Y * st + Z * ct;
    x2 = X * cy2 - y * sy;
    y2 = X * sy + y * cy2;
    f = 1 / (1 + z / (R * 7));
    return [cx + x2 * f, cy + y2 * f, z];
  }
  c.beginPath();
  [A, B].forEach(function (L) {
    pen = false;
    for (j = 0; j <= N; j++) {
      if (L[j][2] <= 0 === front) {
        c[pen ? 'lineTo' : 'moveTo'](L[j][0], L[j][1]);
        pen = true;
      } else pen = false;
    }
  });
  c.stroke();
  c.beginPath();
  for (j = 0; j < N; j += ticks)
    if (A[j][2] <= 0 === front) {
      c.moveTo(A[j][0], A[j][1]);
      c.lineTo(B[j][0], B[j][1]);
    }
  c.stroke();
}
function machina(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    rg = o.rg,
    mv = sc,
    al = 0.6 + 0.4 * IN,
    j,
    q,
    a,
    r,
    x,
    y,
    f,
    g,
    p,
    age = tt - o.pulse,
    G,
    E = mn * 0.118,
    BR = '205,165,100';
  mcBuild(W, H, cx, cy, mn);
  c.globalCompositeOperation = 'source-over';
  c.lineCap = 'butt';
  c.lineJoin = 'round';
  // the train: an escapement ticks at rest, work lets it run, compacting turns it back
  MC.th += dt * mv * (0.5 * w[0] + 0.55 * w[1] + 2.6 * w[2] + 0.5 * w[3] - 3.2 * w[5] + 0.25 * w[4]);
  f = MC.th / 0.157;
  q = Math.floor(f);
  x = f - q;
  y = Math.min(1, x * 4.5);
  y = y < 1 ? y * y * (3 - 2 * y) * 1.12 - 0.12 * y * y * y : 1;
  a = (q + y) * 0.157;
  f = Math.min(1, w[0] + w[1] * 0.7 + w[4]);
  a = a * f + MC.th * (1 - f);
  G = MC.g;
  G[0].rot = a;
  for (j = 1; j < G.length; j++) {
    g = G[j];
    p = g.p;
    g.rot = g.a + 3.14159 - 3.14159 / g.n + (p.n * (g.a - p.rot)) / g.n;
  }
  // armillary sphere: wanders while thinking, races while working, lines up when it is done
  var al0 = Math.min(1, w[3]),
    RT = [],
    sp = 0.16 * w[0] + 0.62 * w[1] + 1.5 * w[2] + 0.1 * w[4] + 2.4 * w[5];
  for (j = 0; j < 4; j++) {
    MC.r[j] += dt * mv * sp * [1, -0.77, 0.58, -0.43][j];
    a = (1.15 - 0.12 * j) * Math.cos(MC.r[j] * 0.8 + j * 1.3);
    y = MC.r[j] * 0.55 + j * 0.8;
    a = a * (1 - al0) * (1 - w[4]) + 0.0001 * al0 + (j % 2 ? 1.13 : -1.13) * (1 - j * 0.09) * w[4];
    y = y * (1 - w[4]);
    if (w[4] > 0.01) y += 0;
    r = mn * (0.165 + 0.032 * j) * (1 - 0.24 * w[5]);
    RT.push([r, a, y]);
  }
  var want =
      0.2 * w[0] + 0.5 * w[1] + 0.62 * w[2] + 0.86 * w[3] + (0.9 + 0.08 * Math.sin(tt * 6 * sc)) * w[4] + 0.1 * w[5],
    bl = (tt + 0.6 * Math.sin(tt * 0.31)) % 5.2;
  if (bl < 0.22 && w[4] + w[3] < 0.4) want *= Math.abs(bl / 0.11 - 1);
  MC.ap += (want - MC.ap) * Math.min(1, dt * 14);
  f = (0.5 * w[1] + 0.35 * w[2] + 0.2 * w[0]) * (1 - w[4]);
  x = Math.sin(Math.floor(tt * 0.55 * sc) * 2.4) * f;
  y = Math.cos(Math.floor(tt * 0.55 * sc) * 4.1) * f * 0.6;
  MC.gx += (x - MC.gx) * Math.min(1, dt * 6);
  MC.gy += (y - MC.gy) * Math.min(1, dt * 6);
  // when the theme opens, the sphere comes down on its cable, as gods did on stage
  if (o.enter || MC.t0 === undefined) MC.t0 = tt;
  o.enter = false;
  var z = rm ? 1 : Math.min(1, (tt - MC.t0) / 2.6),
    drop = -0.95 * mn * Math.pow(1 - z, 3) * Math.cos(z * 7);
  // drawn at half the retina size, 30 times a second: they sit out of focus behind the sphere
  MC.acc = (MC.acc || 0) + dt;
  if (MC.acc > 0.031 * smo || o.fresh) {
    MC.acc = 0;
    o.fresh = false;
    var b = MC.l.getContext('2d');
    b.drawImage(MC.bg, 0, 0, W, H);
    for (j = G.length - 1; j >= 0; j--) {
      g = G[j];
      if (!g.see) continue;
      f = j ? 0.5 : 0.8;
      b.save();
      b.translate(g.x, g.y);
      b.rotate(g.rot);
      b.fillStyle = ['#15120f', '#1a1510', '#120f10'][j % 3];
      b.fill(g.path, 'evenodd');
      b.lineWidth = 1.3;
      b.strokeStyle = 'rgba(' + BR + ',' + (0.2 + 0.12 * w[2]) * f * 2 * al + ')';
      b.stroke(g.path);
      b.restore();
      // light from above falls on the rims
      b.lineWidth = 2;
      b.strokeStyle = 'rgba(255,220,160,' + 0.3 * f * al + ')';
      b.beginPath();
      b.arc(g.x, g.y, g.r - mn * 0.0135, -2.7, -1.2);
      b.stroke();
      b.lineWidth = 1;
      b.strokeStyle = 'rgba(' + BR + ',' + 0.3 * f + ')';
      b.beginPath();
      b.arc(g.x, g.y, g.r * 0.2, 0, 6.283);
      b.stroke();
      if (w[2] + w[5] > 0.05) {
        b.lineWidth = 1.6;
        b.strokeStyle = rg(0.4 * (w[2] + w[5]) * al);
        b.beginPath();
        b.arc(g.x, g.y, g.r * 0.62, g.rot * 2, g.rot * 2 + 1.5);
        b.stroke();
      }
    }
  }
  c.imageSmoothingQuality = 'low';
  c.drawImage(MC.l, 0, 0, W, H);
  // thinking draws constellations between the stars
  f = w[1] * 0.9 + w[3] * 0.5;
  if (f > 0.03) {
    c.beginPath();
    MC.k.forEach(function (ch, i) {
      var n = ch.length - 1,
        u = ((tt * 0.16 * mv + i * 0.37) % 1.6) * n * 1.25;
      for (q = 0; q < n && q < u; q++) {
        x = MC.s[ch[q]];
        y = MC.s[ch[q + 1]];
        a = Math.min(1, u - q);
        c.moveTo(x[0], x[1]);
        c.lineTo(x[0] + (y[0] - x[0]) * a, x[1] + (y[1] - x[1]) * a);
      }
    });
    c.lineWidth = 1.2;
    c.strokeStyle = rg(0.55 * f);
    c.stroke();
  }
  // the glory: engraved rays, short and long
  f = w[3] * 0.95 + w[4] * 0.55 + w[2] * 0.12 + w[0] * 0.07;
  if (f > 0.03)
    for (q = 0; q < 2; q++) {
      c.beginPath();
      for (j = q; j < 144; j += 2) {
        a = j * 0.043633 + tt * 0.012 * mv;
        r = j % 12 < 6 ? 0.5 + 0.42 * rnd(Math.floor(j / 12)) : 0.36 + 0.1 * rnd(j);
        r *= 0.72 + 0.28 * w[3] + 0.1 * Math.sin(run('rays', (1.5 + 5 * w[4]) * sc) + Math.floor(j / 12) * 1.7);
        x = mn * (0.2 + 0.02 * rnd(j + 9));
        r = Math.max(r * mn, x);
        c.moveTo(cx + Math.cos(a) * x, cy + Math.sin(a) * x);
        c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      c.lineWidth = q ? 1 : 2;
      c.strokeStyle = rg((q ? 0.3 : 0.42) * f * al);
      c.stroke();
    }
  c.globalCompositeOperation = 'lighter';
  // sparks where the teeth meet
  if (w[2] > 0.2 && MC.sp.length < 70)
    for (j = 1; j < G.length; j++)
      if (G[j].see && Math.random() < dt * 7 * w[2] * mv) {
        a = G[j].a + (Math.random() < 0.5 ? 1.57 : -1.57) + (Math.random() - 0.5);
        r = mn * (0.12 + 0.3 * Math.random());
        MC.sp.push([G[j].mx, G[j].my, Math.cos(a) * r, Math.sin(a) * r, 0.35 + 0.4 * Math.random()]);
      }
  if (MC.sp.length) {
    c.beginPath();
    MC.sp = MC.sp.filter(function (s) {
      s[4] -= dt;
      if (s[4] <= 0) return false;
      s[3] += mn * 0.7 * dt;
      s[0] += s[2] * dt;
      s[1] += s[3] * dt;
      c.moveTo(s[0], s[1]);
      c.lineTo(s[0] - s[2] * 0.05, s[1] - s[3] * 0.05);
      return true;
    });
    c.lineWidth = 1.8;
    c.strokeStyle = 'rgba(255,215,140,.85)';
    c.stroke();
  }
  // gold dust
  c.beginPath();
  for (j = 0; j < MC.m.length; j++) {
    p = MC.m[j];
    x = p.x - cx;
    y = p.y - cy;
    r = Math.sqrt(x * x + y * y) || 1;
    var vx = Math.sin(tt * 0.5 + p.q) * 6,
      vy = -5 * p.z - 30 * w[3] * p.z;
    vx += (-y / r) * (20 * w[1] + 150 * w[5]) - x * 1.1 * w[5];
    vy += (x / r) * (20 * w[1] + 150 * w[5]) - y * 1.1 * w[5];
    p.x += vx * dt * mv;
    p.y += vy * dt * mv;
    if (w[5] > 0.3 && r < E) {
      a = Math.random() * 6.283;
      p.x = cx + Math.cos(a) * mn * 0.7;
      p.y = cy + Math.sin(a) * mn * 0.6;
    }
    if (p.y < -4) p.y = H + 3;
    else if (p.y > H + 4) p.y = -3;
    if (p.x < -4) p.x = W + 3;
    else if (p.x > W + 4) p.x = -3;
    c.rect(p.x, p.y, p.z * 1.7, p.z * 1.7);
  }
  c.fillStyle = 'rgba(255,215,150,.5)';
  c.fill();
  if (age < 1.8) {
    f = 1 - age / 1.8;
    r = E + age * mn * 0.36;
    c.lineWidth = 2;
    c.strokeStyle = rg(f * o.pa * 0.8);
    c.beginPath();
    c.arc(cx, cy, r, 0, 6.283);
    for (j = 0; j < 48; j++) {
      a = j * 0.1309;
      c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      c.lineTo(cx + Math.cos(a) * (r + mn * 0.016), cy + Math.sin(a) * (r + mn * 0.016));
    }
    c.stroke();
  }
  if (z < 1) {
    cy += drop;
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(235,195,125,' + 0.7 * Math.min(1, (1 - z) * 4) + ')';
    c.beginPath();
    c.moveTo(cx, 0);
    c.lineTo(cx, cy - mn * 0.13);
    c.stroke();
  }
  function sphere(front) {
    RT.forEach(function (t, j) {
      c.lineWidth = front ? 1.7 : 1;
      c.strokeStyle = j % 2 ? 'rgba(230,190,120,' + (front ? 0.75 : 0.2) * al + ')' : rg((front ? 0.9 : 0.24) * al);
      band(c, cx, cy, t[0], mn * 0.0065, t[1], t[2], front, j % 2 ? 3 : 2);
    });
  }
  sphere(false);
  // the eye
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#07070c';
  c.beginPath();
  c.arc(cx, cy, E * 1.12, 0, 6.283);
  c.fill();
  g = c.createRadialGradient(cx + MC.gx * E * 0.3, cy + MC.gy * E * 0.3, 0, cx, cy, E * 0.96);
  g.addColorStop(0, 'rgba(255,250,235,1)');
  g.addColorStop(0.3, rg(1));
  g.addColorStop(0.75, rg(0.5));
  g.addColorStop(1, rg(0.16));
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, E * 0.96, 0, 6.283);
  c.fill();
  x = cx + MC.gx * E * 0.3;
  y = cy + MC.gy * E * 0.3;
  c.beginPath();
  for (j = 0; j < 48; j++) {
    a = j * 0.1309 + 0.04 * Math.sin(j * 5);
    r = E * (0.62 + 0.2 * rnd(j));
    c.moveTo(x + Math.cos(a) * E * 0.27, y + Math.sin(a) * E * 0.27);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.lineWidth = 1.2;
  c.strokeStyle = 'rgba(10,8,14,.5)';
  c.stroke();
  r = E * (0.2 - 0.05 * w[4] + 0.05 * w[1]);
  c.fillStyle = '#050509';
  c.beginPath();
  c.arc(x, y, r, 0, 6.283);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)';
  c.beginPath();
  c.arc(x - r * 0.38, y - r * 0.42, r * 0.22, 0, 6.283);
  c.fill();
  // shutter: nine blades around a polygon that opens
  var n = 9,
    s = 6.28318 / n,
    A = Math.max(0.012, MC.ap) * E * 0.93,
    tw = -1.25 * MC.ap + 0.3,
    V = [],
    R2 = E * 0.98;
  for (j = 0; j < n; j++) {
    a = j * s + tw;
    V.push([cx + Math.cos(a) * A, cy + Math.sin(a) * A, a]);
  }
  c.beginPath();
  c.arc(cx, cy, R2, 0, 6.283);
  c.closePath();
  for (j = n - 1; j >= 0; j--) c[j < n - 1 ? 'lineTo' : 'moveTo'](V[j][0], V[j][1]);
  c.closePath();
  c.fillStyle = '#1d1812';
  c.fill('evenodd');
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      p = V[j];
      a = V[(j + 1) % n];
      x = p[0] - a[0];
      y = p[1] - a[1];
      r = Math.sqrt(x * x + y * y) || 1;
      if (A < E * 0.03) {
        x = Math.cos(p[2] - 1.2);
        y = Math.sin(p[2] - 1.2);
        r = 1;
      }
      x /= r;
      y /= r;
      var dx = p[0] - cx,
        dy = p[1] - cy,
        b = dx * x + dy * y,
        t = -b + Math.sqrt(Math.max(0, b * b - dx * dx - dy * dy + R2 * R2));
      c.moveTo(q ? a[0] : p[0], q ? a[1] : p[1]);
      c.lineTo(p[0] + x * (q ? 0 : t), p[1] + y * (q ? 0 : t));
    }
    c.lineWidth = q ? 2 : 1.4;
    c.strokeStyle = q ? rg(0.95) : 'rgba(' + BR + ',.6)';
    c.stroke();
  }
  // bezel and rivets
  c.lineWidth = E * 0.13;
  c.strokeStyle = '#2a2116';
  c.beginPath();
  c.arc(cx, cy, E * 1.05, 0, 6.283);
  c.stroke();
  c.lineWidth = 1.4;
  c.strokeStyle = 'rgba(235,195,125,.8)';
  c.beginPath();
  c.arc(cx, cy, E * 0.985, 0, 6.283);
  c.moveTo(cx + E * 1.12, cy);
  c.arc(cx, cy, E * 1.12, 0, 6.283);
  c.stroke();
  c.beginPath();
  for (j = 0; j < 18; j++) {
    a = j * 0.34907;
    x = cx + Math.cos(a) * E * 1.052;
    y = cy + Math.sin(a) * E * 1.052;
    c.moveTo(x + E * 0.022, y);
    c.arc(x, y, E * 0.022, 0, 6.283);
  }
  c.fillStyle = 'rgba(255,225,165,.85)';
  c.fill();
  c.globalCompositeOperation = 'lighter';
  sphere(true);
  if (UL > 0.01) fire(o, tt, dt, mv, al);
  c.globalCompositeOperation = 'source-over';
}
function dial(c, cx, cy, R) {
  // a clock face: one mark per percent, and a hand
  var j,
    a,
    l,
    n = Math.round(CUd * 100),
    hot = CUd > 0.75 ? 'rgba(255,190,60,1)' : main.rg(0.95),
    q;
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < 100; j++) {
      if (j < n !== (q === 1)) continue;
      a = -1.5708 + j * 0.0628318;
      l = j % 10 ? (j % 5 ? 5 : 8) : 12;
      c.moveTo(cx + Math.cos(a) * (R + 3), cy + Math.sin(a) * (R + 3));
      c.lineTo(cx + Math.cos(a) * (R + 3 - l), cy + Math.sin(a) * (R + 3 - l));
    }
    c.lineCap = 'butt';
    c.lineWidth = q ? 2.2 : 1.2;
    c.strokeStyle = q ? hot : 'rgba(205,165,100,.35)';
    c.stroke();
  }
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(205,165,100,.4)';
  c.beginPath();
  c.arc(cx, cy, R + 4, 0, 6.283);
  c.moveTo(cx + R + 8, cy);
  c.arc(cx, cy, R + 8, 0, 6.283);
  c.stroke();
  if (CUd > 0.004) {
    a = -1.5708 + 6.28318 * CUd;
    c.save();
    c.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    c.rotate(a);
    c.fillStyle = hot;
    c.beginPath();
    c.moveTo(14, 0);
    c.lineTo(0, -5);
    c.lineTo(-20, 0);
    c.lineTo(0, 5);
    c.closePath();
    c.fill();
    c.restore();
  }
}
function seraph(c, x, y, R, k, col, d, tt, ph, a) {
  // a small winged automaton under a halo
  var fl = Math.sin(tt * (d.st === 2 ? 10 : d.st === 4 ? 14 : 3.2) * sc + ph),
    q = R * 0.62,
    j,
    s,
    b,
    l,
    m;
  c.lineCap = 'round';
  for (s = -1; s < 2; s += 2) {
    for (j = 0; j < 5; j++) {
      b = -0.95 + j * 0.36 + fl * (0.34 - 0.05 * j);
      l = R * (2.35 - 0.27 * j);
      var tx = x + s * Math.cos(b) * l,
        ty = y + Math.sin(b) * l,
        mx = x + s * Math.cos(b - 0.42) * l * 0.62,
        my = y + Math.sin(b - 0.42) * l * 0.62;
      c.beginPath();
      c.moveTo(x + s * q * 0.7, y);
      c.quadraticCurveTo(mx, my, tx, ty);
      c.quadraticCurveTo(
        x + s * Math.cos(b + 0.16) * l * 0.6,
        y + Math.sin(b + 0.16) * l * 0.6,
        x + s * q * 0.7,
        y + q * 0.3,
      );
      c.fillStyle = 'rgba(' + col + ',' + (0.42 - 0.05 * j) + ')';
      c.fill();
      c.lineWidth = 0.9 * k;
      c.strokeStyle = 'rgba(' + col + ',.95)';
      c.stroke();
    }
  }
  c.fillStyle = '#120e0b';
  c.beginPath();
  c.arc(x, y, q, 0, 6.283);
  c.fill();
  c.lineWidth = 1.7 * k;
  c.strokeStyle = 'rgba(240,205,140,1)';
  c.stroke();
  m = d.st === 3 ? 0.12 : 1;
  c.fillStyle = 'rgba(' + col + ',1)';
  c.beginPath();
  c.ellipse(x, y, q * 0.6, q * 0.6 * m, 0, 0, 6.283);
  c.fill();
  if (m === 1) {
    c.fillStyle = '#0a0808';
    c.beginPath();
    c.arc(x + q * 0.12 * Math.sin(tt * 0.9 + ph), y, q * 0.24, 0, 6.283);
    c.fill();
  }
  c.lineWidth = 1.3 * k;
  c.strokeStyle = 'rgba(255,225,160,.95)';
  c.beginPath();
  c.ellipse(x, y - q * 1.75, q * 0.85, q * 0.24, 0, 0, 6.283);
  c.stroke();
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.6, R * 0.7, -0.4, 0, 6.283);
    c.stroke();
  }
}
function coin(c, x, y, h, rgb, dim, s) {
  // a struck medal: eye, quill, prompt, globe, wings, star
  var r = h * 1.75,
    l = h * 0.85;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.fillStyle = 'rgba(20,16,12,' + dim + ')';
  c.beginPath();
  c.arc(x, y, r, 0, 6.283);
  c.fill();
  c.fillStyle = 'rgba(' + rgb + ',' + 0.24 * dim + ')';
  c.fill();
  c.lineWidth = h * 0.3;
  c.strokeStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.stroke();
  c.lineWidth = h * 0.3;
  c.beginPath();
  if (s.k === 'r') {
    c.moveTo(x - l, y);
    c.quadraticCurveTo(x, y - l * 1.3, x + l, y);
    c.quadraticCurveTo(x, y + l * 1.3, x - l, y);
    c.moveTo(x + l * 0.2, y);
    c.arc(x, y, l * 0.2, 0, 6.283);
  } else if (s.k === 'e') {
    c.moveTo(x - l * 0.8, y + l * 0.8);
    c.lineTo(x + l * 0.8, y - l * 0.8);
    c.moveTo(x - l * 0.1, y + l * 0.1);
    c.quadraticCurveTo(x + l * 0.9, y + l * 0.4, x + l * 0.8, y - l * 0.8);
  } else if (s.k === 'b') {
    c.moveTo(x - l * 0.7, y - l * 0.7);
    c.lineTo(x, y);
    c.lineTo(x - l * 0.7, y + l * 0.7);
    c.moveTo(x + l * 0.1, y + l * 0.7);
    c.lineTo(x + l * 0.8, y + l * 0.7);
  } else if (s.k === 'w') {
    c.arc(x, y, l * 0.85, 0, 6.283);
    c.moveTo(x - l * 0.85, y);
    c.lineTo(x + l * 0.85, y);
    c.moveTo(x + l * 0.35, y);
    c.ellipse(x, y, l * 0.35, l * 0.85, 0, 0, 6.283);
  } else if (s.k === 'a') {
    c.moveTo(x, y + l * 0.5);
    c.quadraticCurveTo(x - l * 0.2, y - l * 0.6, x - l, y - l * 0.6);
    c.moveTo(x, y + l * 0.5);
    c.quadraticCurveTo(x + l * 0.2, y - l * 0.6, x + l, y - l * 0.6);
  } else {
    c.moveTo(x, y - l * 0.8);
    c.lineTo(x, y + l * 0.8);
    c.moveTo(x - l * 0.8, y);
    c.lineTo(x + l * 0.8, y);
  }
  c.stroke();
}
// The finale: a grand conjunction. The calls are planets, and for a moment they all stand in line
function mcFin(c, cx, cy, mn, age) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    L = finList(Math.max(6, Math.min(10, finK.length))),
    n = L.length,
    out = 1 - ramp(b, 4.6, 6.2),
    line = ramp(b, 0, 2.2),
    dir = -0.62 + 0.1 * Math.max(0, b - 2),
    fl = ramp(b, 1.8, 2.2) * (1 - ramp(b, 2.3, 4)),
    j;
  if (b < 0 || !out) return;
  c.globalCompositeOperation = 'lighter';
  if (fl > 0.01)
    for (j = 0; j < 2; j++) {
      c.save();
      c.translate(cx, cy);
      c.rotate(dir);
      var g = c.createLinearGradient(-mn * 0.95, 0, mn * 0.95, 0);
      g.addColorStop(0, 'rgba(255,225,160,0)');
      g.addColorStop(0.5, 'rgba(255,240,205,' + fl * (j ? 0.9 : 0.16) + ')');
      g.addColorStop(1, 'rgba(255,225,160,0)');
      c.fillStyle = g;
      c.fillRect(-mn * 0.95, j ? -1.2 : -mn * 0.022, mn * 1.9, j ? 2.4 : mn * 0.044);
      c.restore();
    }
  L.forEach(function (col, i) {
    var R = mn * (0.17 + (0.42 * (i + 0.5)) / n),
      up = ramp(b, (i / n) * 0.5, 0.5 + (i / n) * 0.5) * out,
      a = dir + (i % 2 ? 3.1416 : 0) + (1 - line) * (3.5 + 5 * rnd(i + 3)) * (i % 2 ? -1 : 1),
      r = mn * (0.012 + 0.011 * rnd(i + 8)) * up,
      x = cx + Math.cos(a) * R,
      y = cy + Math.sin(a) * R;
    if (!up) return;
    c.globalCompositeOperation = 'lighter';
    c.beginPath();
    c.arc(cx, cy, R, 0, 6.283);
    strokes(c, '240,205,130', 0.2 * up, 1);
    c.beginPath();
    c.arc(cx, cy, R, a, a + (i % 2 ? -1 : 1) * -(0.12 + 1.5 * (1 - line)), i % 2 === 0);
    strokes(c, col, 0.65 * up, 2);
    puffAt(c, x, y, r * (3.6 + 2 * fl), col, 0.55 * up);
    c.globalCompositeOperation = 'source-over';
    // lit from the sphere
    g = c.createRadialGradient(x - Math.cos(a) * r * 0.55, y - Math.sin(a) * r * 0.55, r * 0.1, x, y, r * 1.15);
    g.addColorStop(0, 'rgb(' + mixTo(col, [255, 250, 230], 0.65) + ')');
    g.addColorStop(0.55, 'rgb(' + col + ')');
    g.addColorStop(1, 'rgb(' + mixTo(col, [10, 8, 20], 0.8) + ')');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 6.283);
    c.fill();
    if (i % 4 === 2) {
      c.beginPath();
      c.ellipse(x, y, r * 1.9, r * 0.5, 0.5, 0, 6.283);
      strokes(c, '245,220,160', 0.75 * up, 1.4);
    }
  });
}
theme('machina', {
  es: 'Machina',
  en: 'Machina',
  pic: 5,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [176, 152, 110],
    [142, 140, 255],
    [242, 158, 66],
    [255, 232, 178],
    [255, 84, 72],
    [84, 204, 182],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '120,175,255', e: '255,165,85', b: '120,225,165', w: '190,150,255', a: '255,150,170', o: '225,205,165' },
  main: machina,
  fin: mcFin,
  ring: dial,
  chip: coin,
  body: seraph,
  core: [0, 0, 0.19],
  halo: 0.26,
  hot: 0.8,
});
