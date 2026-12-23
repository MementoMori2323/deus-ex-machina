// Disco: Clawd at the decks of a club full of little ones. Every call is one more on the dance floor, with the hat of
// its kind, on a tile of its colour. Nothing here flashes more than about twice a second
var DSC = {
    key: '',
    m: 0,
    m0: 0,
    mt: -9, // when the scene last changed
    y: 0,
    y0: 0,
    at: {}, // where each call is dancing
    paper: [], // confetti
    fin: -99,
    ask: 'permission',
    z: 1,
  },
  DSC_COLS = 12,
  DSC_FLOOR = [0.175, 0.222, 0.274, 0.332, 0.397], // the edges of the rows of tiles, in short sides below the centre
  DSC_SEATS = []; // the 48 tiles, from the middle of the floor outwards
for (i = 0; i < 48; i++) DSC_SEATS.push([Math.floor(i / DSC_COLS), i % DSC_COLS]);
DSC_SEATS.sort(function (a, b) {
  function far(p) {
    return Math.pow((p[1] - 5.5) / 6, 2) + 0.5 * Math.pow((p[0] - 1.4) / 2, 2) + 0.22 * rnd(p[0] * 12 + p[1]);
  }
  return far(a) - far(b);
});
function dscBox(c, col, x, y, w, h) {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
// where a point of the floor is: f from 0 to 1 across it, y in pixels
function dscAcross(f, y) {
  var G = DSC,
    d = (y - G.fy[0]) / (G.fy[4] - G.fy[0]);
  return G.cx + (f * 2 - 1) * (G.far + (G.near - G.far) * d);
}
function dscTile(c, r, q) {
  var a = DSC.fy[r],
    b = DSC.fy[r + 1] - 1;
  c.moveTo(dscAcross(q / DSC_COLS, a) + 0.5, a);
  c.lineTo(dscAcross((q + 1) / DSC_COLS, a) - 0.5, a);
  c.lineTo(dscAcross((q + 1) / DSC_COLS, b) - 0.5, b);
  c.lineTo(dscAcross(q / DSC_COLS, b) + 0.5, b);
  c.closePath();
}
// what never moves: the room, the truss, the frame of the screen and the speakers
function dscBuild(cw, ch, cx, cy, u) {
  var G = DSC,
    half = cw / u / 2,
    p = Math.max(2, Math.floor(Math.min(u * 0.0187, (cw * 0.9) / 62))),
    c,
    j,
    x,
    y,
    s;
  G.cw = cw;
  G.ch = ch;
  G.cx = cx;
  G.cy = cy;
  G.u = u;
  G.far = Math.min(0.6, half * 0.78) * u;
  G.near = Math.min(0.86, half * 1.02) * u;
  G.fy = DSC_FLOOR.map(function (v) {
    return Math.round(cy + v * u);
  });
  G.truss = Math.round(cy - 0.385 * u);
  G.ball = [cx, Math.round(cy - 0.312 * u), Math.round(u * 0.06)];
  G.wall = { x: cx - 31 * p, y: Math.round(cy - 0.212 * u), w: 62 * p, h: 11 * p, p: p }; // the screen: 62 by 11 lights
  G.desk = Math.round(cy + 0.088 * u);
  G.top = Math.round(cy + 0.042 * u); // of the speakers
  G.sp = [-1, 1].map(function (q) {
    return Math.round(cx + q * Math.min(0.395 * u, cw / 2 - 0.1 * u));
  });
  G.s = Math.max(1, Math.round(u * 0.0093)); // a block of a little one, and of Clawd
  G.S = Math.max(2, Math.round(u * 0.0186));
  G.bg = layer(cw, ch);
  c = G.bg.getContext('2d');
  s = G.fy[0];
  for (y = 0; y < s; y += 4) {
    j = ramp(y / s, 0.1, 1);
    dscBox(c, 'rgb(' + mixTo([9, 7, 18], [31, 19, 48], j) + ')', 0, y, cw, 4);
  }
  // panels on the wall
  for (x = (cx % 22) - 22; x < cw; x += 22) {
    dscBox(c, 'rgba(0,0,0,.28)', x, 0, 1, s);
    dscBox(c, 'rgba(170,130,255,.05)', x + 1, 0, 1, s);
    for (y = cy % 30; y < s; y += 30) dscBox(c, 'rgba(0,0,0,.22)', x, y, 22, 1);
  }
  dscBox(c, '#07050d', 0, s, cw, ch - s);
  for (y = s; y < ch; y += 3) dscBox(c, 'rgba(150,110,230,' + 0.07 * (1 - (y - s) / (ch - s)) + ')', 0, y, cw, 1);
  dscBox(c, '#2b1e40', 0, s - 1, cw, 1);
  // the truss the lights hang from
  y = G.truss;
  for (x = (cx % 60) - 60; x < cw; x += 60) dscBox(c, '#120e1c', x, 0, 1, y);
  dscBox(c, '#2c2738', 0, y, cw, 1);
  dscBox(c, '#201c2b', 0, y + 6, cw, 1);
  for (x = -6; x < cw; x += 6) for (j = 0; j < 6; j++) dscBox(c, '#1b1725', x + ((x / 6) % 2 ? j : 5 - j), y + j, 1, 1);
  dscBox(c, '#3a3448', cx, y + 6, 1, G.ball[1] - y);
  // the screen
  x = G.wall;
  dscBox(c, '#040308', x.x - 3, x.y - 3, x.w + 6, x.h + 6);
  dscBox(c, '#2a2338', x.x - 3, x.y - 3, x.w + 6, 1);
  dscBox(c, '#1a1526', x.x - 3, x.y + x.h + 2, x.w + 6, 1);
  G.net = layer(x.w, x.h); // the dark lines between its lights
  c = G.net.getContext('2d');
  for (j = 0; j < 62; j++) dscBox(c, '#07050c', (j + 1) * p - 1, 0, 1, x.h);
  for (j = 0; j < 11; j++) dscBox(c, '#07050c', 0, (j + 1) * p - 1, x.w, 1);
  c = G.bg.getContext('2d');
  // the speakers
  G.sp.forEach(function (X) {
    var w = Math.round(u * 0.155),
      h = G.fy[0] + 2 - G.top;
    dscBox(c, '#0b0911', X - w / 2, G.top, w, h);
    dscBox(c, '#2b2539', X - w / 2, G.top, w, 1);
    dscBox(c, '#1b1726', X - w / 2, G.top, 1, h);
    dscBox(c, '#050409', X + w / 2 - 1, G.top, 1, h);
    dscBox(c, '#050409', X - w / 2, G.top + h * 0.34, w, 1);
  });
}
// ---------- how they dance ----------
// m: what the scene is doing · n: who it is · B: the beat. Gives the pose, and how far it is from its place in blocks
function dscMoves(m, n, tt, B) {
  var b = B + rnd(n + 8) * 0.1,
    hop = Math.abs(Math.sin(b * 3.14159)),
    side = Math.sin(b * 3.14159),
    way = Math.floor(rnd(n * 3 + 1) * 5),
    q = { eye: (tt * 0.31 + rnd(n)) % 1 < 0.03 ? '-' : 'o', al: 0, ar: 0, x: 0, y: 0 };
  if (m === 0) {
    q.leg = 0;
    q.sq = 0.9 + 0.06 * Math.sin(tt * 1.5 * sc + n * 1.7);
    q.eye = '-';
  } else if (m === 1) {
    // it listens, and rocks from side to side
    q.x = side * 1.4;
    q.sq = 0.97 + 0.05 * hop;
    q.ey = -0.6;
    q.ex = side * 0.5;
  } else if (m === 5) {
    // everybody down, until the music comes back
    q.leg = 0;
    q.sq = 0.62 + 0.03 * Math.sin(tt * 9 * sc + n);
    q.ey = -0.5;
    q.al = q.ar = -1;
  } else {
    if (m === 3) q.eye = '^';
    if (way === 0) {
      q.y = hop * 2.4;
      q.sq = hop < 0.3 ? 0.84 : 1.03;
      q.al = q.ar = hop * 3;
    } else if (way === 1) {
      q.x = side * 2.2;
      q.step = b * 6.283;
      q.al = side > 0 ? 3.5 : 0;
      q.ar = side > 0 ? 0 : 3.5;
    } else if (way === 2) {
      q.sq = 0.8 + 0.24 * hop;
      q.al = q.ar = 2 - 2 * hop;
      q.ey = 0.5 - hop;
    } else if (way === 3) {
      q.al = Math.floor(b) % 4 < 2 ? 4.5 : -0.5;
      q.ar = 4 - q.al;
      q.x = side;
      q.y = hop * 0.8;
      q.ex = side * 0.8;
    } else {
      q.y = Math.floor(b) % 2 ? hop * 3.2 : 0;
      q.sq = Math.floor(b) % 2 ? 1.04 : 0.9 + 0.1 * hop;
      q.al = q.ar = Math.floor(b) % 2 ? 4 : 0.5;
    }
    if (m === 3) {
      q.al += 1.5;
      q.ar += 1.5;
      q.y *= 1.3;
    }
    // the music stopped: caught in the middle of a step, looking at you
    if (m === 4) {
      q.eye = '!';
      q.ex = q.ey = 0;
    }
  }
  return q;
}
function dscKid(c, x, y, s, q, rgb, clay) {
  return critter(
    c,
    x + (q.x || 0) * s,
    y - (q.y || 0) * s,
    s,
    q,
    'rgb(' + mixTo(rgb, [225, 130, 95], clay === undefined ? 0.25 : clay) + ')',
    'rgb(' + mixTo(rgb, [30, 14, 24], 0.5) + ')',
    'rgb(' + mixTo(rgb, [255, 255, 255], 0.45) + ')',
  );
}
// each one notices a change a little before or after the others
function dscMood(n, tt) {
  return tt - DSC.mt > 0.4 * rnd(n + 77) * (DSC.m === 4 ? 0.3 : 1) ? DSC.m : DSC.m0;
}
function dscPlace(n) {
  var p = DSC_SEATS[n % 48],
    y = Math.round(DSC.fy[p[0]] + 0.62 * (DSC.fy[p[0] + 1] - DSC.fy[p[0]]));
  return [Math.round(dscAcross((p[1] + 0.5) / DSC_COLS, y) + (rnd(n + 3) - 0.5) * 4), y, p[0], p[1]];
}
// ---------- the lights ----------
function dscFloor(c, w, tt, B, E, ac) {
  var G = DSC,
    lit = {},
    r,
    q,
    a,
    s,
    age = tt - G.fin - FIN,
    dark = 1 - 0.4 * w[0];
  stars.forEach(function (x) {
    r = DSC_SEATS[x.n % 48];
    lit[r[0] * DSC_COLS + r[1]] = x;
  });
  for (r = 0; r < 4; r++)
    for (q = 0; q < DSC_COLS; q++) {
      s = lit[r * DSC_COLS + q];
      a = 0.5 + 0.5 * Math.cos((B + (r + q) / 2) * 6.283 * 0.5); // the squares take turns, a beat each
      c.beginPath();
      dscTile(c, r, q);
      if (s && (tt - s.t0 > 0.5 || rm)) {
        a = (0.42 + 0.3 * a * E + (s.f === '~' ? 0.25 + 0.15 * Math.sin(tt * 6 * sc) : 0)) * dark;
        c.fillStyle = 'rgba(' + (s.f === '!' ? '255,62,48' : KC[s.k]) + ',' + a + ')';
      } else c.fillStyle = 'rgba(' + ac + ',' + (0.08 + 0.2 * a * (0.25 + E) + 0.05 * w[0] + 0.12 * w[4]) * dark + ')';
      c.fill();
      // the end of a turn: its colours run over the floor, from the first call to the last
      if (age > 0 && age < 4.5 && finO) {
        a = Math.hypot((q - 5.5) / 6, (r - 1.5) / 2.4) - ((age * 0.8) % 1.5);
        a = Math.max(0, 1 - Math.abs(a) * 3.2) * (1 - ramp(age, 3, 4.5));
        if (a > 0.02) {
          c.fillStyle = 'rgba(' + finCol(Math.min(0.99, (q + r * 0.5) / 13)) + ',' + 0.85 * a * finO + ')';
          c.fill();
        }
      }
    }
}
// the mirror ball, and the points of light it throws on everything
function dscBall(c, w, tt, turn, ac, glow) {
  var G = DSC,
    x = G.ball[0],
    y = G.ball[1],
    R = G.ball[2],
    j,
    q,
    a,
    r,
    v,
    n;
  c.globalCompositeOperation = 'lighter';
  glowAt(c, x, y, R * (2.6 + 1.6 * w[5]), ac, 0.18 + 0.3 * glow + 0.3 * w[5]);
  c.globalCompositeOperation = 'source-over';
  for (j = -R; j < R; j += 3) {
    r = Math.sqrt(Math.max(0, R * R - (j + 1) * (j + 1)));
    n = Math.max(6, Math.round((r * 6.283) / 3.4));
    dscBox(c, '#14111d', x - r, y + j, 2 * r, 3);
    for (q = 0; q < n; q++) {
      a = (q / n) * 6.283 + turn;
      if (Math.cos(a) < 0.12) continue;
      v = 0.2 + 0.4 * Math.max(0, Math.cos(a + 0.7) * (0.55 - j / R / 2)) + 0.75 * Math.pow(rnd(q * 7 + j + R + 3), 5);
      v += 0.5 * Math.pow(Math.max(0, Math.sin(tt * 1.7 * sc + q * 2.4 + j)), 14);
      dscBox(
        c,
        'rgb(' + mixTo(mixTo(ac, [235, 235, 255], 0.55), [18, 14, 28], 1 - Math.min(1, v * (0.55 + 0.6 * glow))) + ')',
        x + Math.sin(a) * r - 1,
        y + j,
        Math.max(1, 2.6 * Math.cos(a)),
        2,
      );
    }
  }
}
function dscSpots(c, w, turn, ac, a) {
  var G = DSC,
    u = G.u,
    x0 = G.ball[0],
    y0 = G.ball[1],
    P = [[], [], []],
    j,
    t,
    X,
    Y,
    d;
  for (j = 0; j < 110; j++) {
    t = (rnd(j + 11) * 6.283 + turn * 0.5) % 6.283;
    if (t > 3.1416) t -= 6.283;
    if (Math.abs(t) > 1.36) continue; // behind it
    d = 1 / Math.cos(t);
    X = x0 + Math.tan(t) * u * 0.3;
    Y = y0 + (rnd(j + 200) * 1.7 - 0.2) * u * 0.36 * d;
    if (X < 0 || X > G.cw || Y < 0 || Y > G.fy[4]) continue;
    P[j % 3].push([X, Y, Y > G.fy[0] ? 4 : 2, Y > G.fy[0] ? 1 : 2]);
  }
  P.forEach(function (L, q) {
    c.beginPath();
    L.forEach(function (p) {
      c.rect(Math.round(p[0]), Math.round(p[1]), p[2], p[3]);
    });
    d = stars[stars.length - 1 - q];
    c.fillStyle =
      'rgba(' + (q === 0 ? '255,250,255' : d && w[2] + w[3] > 0.5 ? KC[d.k] : ac) + ',' + a * (q ? 0.8 : 0.55) + ')';
    c.fill();
  });
}
// one beam from a lamp to a point
function dscBeam(c, x, y, X, Y, r, rgb, a) {
  var g = c.createLinearGradient(x, y, X, Y),
    d = Math.hypot(X - x, Y - y) || 1,
    nx = (Y - y) / d,
    ny = -(X - x) / d;
  g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
  g.addColorStop(0.7, 'rgba(' + rgb + ',' + a * 0.35 + ')');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - nx * 1.5, y - ny * 1.5);
  c.lineTo(x + nx * 1.5, y + ny * 1.5);
  c.lineTo(X + nx * r, Y + ny * r);
  c.lineTo(X - nx * r, Y - ny * r);
  c.fill();
}
function dscBeams(c, w, tt, E, ac) {
  var G = DSC,
    u = G.u,
    t = run('dscSw', (0.35 + 0.5 * w[1] + 1.1 * w[2] + 1.5 * w[3]) * sc),
    y = G.truss + 7,
    j,
    x,
    X,
    Y,
    s,
    col;
  for (j = 0; j < 6; j++) {
    x = G.cx + (j - 2.5) * Math.min(0.27 * u, G.cw / 6.4);
    X = x + Math.sin(t * (0.8 + 0.09 * j) + j * 1.9) * 0.42 * u;
    Y = G.fy[2];
    s = stars[stars.length - 1 - j];
    col = s && w[2] + w[3] > 0.5 ? KC[s.k] : ac;
    // they all find Clawd when it needs you, and the ball while it compacts
    X += (G.cx - X) * w[4] + (G.ball[0] - X) * w[5];
    Y += (G.desk + 4 - Y) * w[4] + (G.ball[1] - Y) * w[5];
    dscBeam(
      c,
      x,
      y,
      X,
      Y,
      u * (0.05 + 0.03 * w[4]) * (1 - 0.7 * w[5]),
      col,
      0.05 + 0.1 * w[1] + 0.3 * E + 0.12 * w[4] + 0.25 * w[5],
    );
  }
}
function dscLamps(c, ac) {
  for (var j = 0; j < 6; j++) {
    var x = DSC.cx + (j - 2.5) * Math.min(0.27 * DSC.u, DSC.cw / 6.4);
    dscBox(c, '#0c0a13', x - 3, DSC.truss + 3, 6, 5);
    dscBox(c, 'rgb(' + mixTo(ac, [255, 255, 255], 0.5) + ')', x - 1, DSC.truss + 7, 3, 1);
  }
}
// ---------- the screen ----------
function dscText(c, s, col, a) {
  var G = DSC.wall,
    n = bigText(c, s, 0);
  c.beginPath();
  bigText(c, s, s.length, G.x + Math.floor((62 - n) / 2) * G.p, G.y + 2 * G.p, G.p);
  c.fillStyle = 'rgba(' + col + ',' + a + ')';
  c.fill();
}
function dscAsk(c, a) {
  dscText(c, (t('signT')[DSC.ask] || t('signT').permission)[0], '18,2,6', a);
}
// 62 by 11 lights. What it shows is what Claude is doing
function dscShow(c, m, tt, B, ac) {
  var G = DSC.wall,
    p = G.p,
    x = G.x,
    y = G.y,
    L = {},
    d,
    j,
    q,
    s,
    n,
    h;
  function put(col, a, b, w, e) {
    (L[col] = L[col] || []).push([a, b, w || 1, e || 1]);
  }
  if (m === 0) dscText(c, 'CLAWD', ac, 0.42 + 0.16 * Math.sin(tt * 1.2 * sc));
  else if (m === 1) {
    // two slow waves
    for (j = 0; j < 62; j++) {
      d = 1 - Math.pow((j - 30.5) / 33, 2);
      q = Math.sin(j * 0.21 + B * 1.6) * 4.4 * d;
      s = Math.sin(j * 0.21 + B * 1.6 + 2.4) * 4.4 * d;
      put('0.95', j, Math.round(5 + q));
      put('0.4', j, Math.round(5 + s));
    }
  } else if (m === 2) {
    // the last calls, from the middle outwards, moving with the music, and what the latest one is
    s = stars[stars.length - 1];
    for (j = 0; j < 62; j++) {
      d = Math.abs(j - 30.5);
      if (d < 8) continue;
      q = stars[stars.length - 1 - Math.floor((d - 8) / 3)];
      n = Math.floor(d);
      h = 0.5 + 0.5 * Math.sin(n * 1.9 + B * 2.6) * Math.sin(n * 0.7 - B * 1.7);
      h = 1 + Math.round(10 * h * (0.45 + 0.55 * Math.abs(Math.sin(B * 3.14159))));
      put(q ? KC[q.k] : 'dim', j, 11 - h, 1, h);
    }
    if (s) {
      c.beginPath();
      bits(c, BITS[s.k] || BITS.o, x + 26 * p, y, 2 * p, '#');
      c.fillStyle = 'rgb(' + mixTo(KC[s.k], [255, 255, 255], 0.35) + ')';
      c.fill();
    }
  } else if (m === 3) {
    for (j = 0; j < 62; j++) {
      d = Math.abs(j - 30.5);
      q = (((d - B * 5) % 9) + 9) % 9;
      if (d > 8 && q < 5) put(finCol(d / 31), j, 5 - Math.floor(q), 1, 1 + 2 * Math.floor(q));
    }
    for (j = 0; j < 11; j++) put('255,255,255', 25 + j, j < 4 ? 4 + j : 10 - j, 1, 3);
  } else if (m === 4) {
    d = 0.86 + 0.14 * Math.sin(tt * 4.4 * sc);
    dscBox(c, 'rgb(' + mixTo([20, 4, 8], ac.split(',').map(Number), d) + ')', x, y, G.w, G.h);
    dscAsk(c, 1);
  } else
    for (j = 0; j < 62; j++) {
      d = Math.abs(j - 30.5);
      for (q = 0; q < 11; q++) {
        h = (((d + Math.abs(q - 5) * -1 + B * 9) % 10) + 10) % 10;
        if (h < 3 && d > 1) put(d < 12 ? '1' : d < 22 ? '0.7' : '0.4', j, q);
      }
    }
  Object.keys(L).forEach(function (k) {
    c.beginPath();
    L[k].forEach(function (r) {
      c.rect(x + r[0] * p, y + r[1] * p, r[2] * p, r[3] * p);
    });
    c.fillStyle =
      k === 'dim' ? 'rgba(' + ac + ',.35)' : k.indexOf(',') > 0 ? 'rgb(' + k + ')' : 'rgba(' + ac + ',' + k + ')';
    c.fill();
  });
}
function dscWall(c, tt, B, ac, go, alert) {
  var G = DSC.wall,
    e = Math.round(31 * go) * G.p;
  // the new picture opens from the middle
  if (go < 1) dscShow(c, DSC.m0, tt, B, ac);
  c.save();
  c.beginPath();
  c.rect(DSC.cx - e, G.y, 2 * e, G.h);
  c.clip();
  if (go < 1) dscBox(c, '#040308', DSC.cx - e, G.y, 2 * e, G.h);
  dscShow(c, DSC.m, tt, B, ac);
  c.restore();
  c.globalAlpha = 1 - 0.7 * alert;
  c.drawImage(DSC.net, G.x, G.y);
  c.globalAlpha = 1;
}
// ---------- the stage ----------
function dscSpeakers(c, B, E, ac, tt) {
  var G = DSC,
    u = G.u,
    b = Math.pow(1 - (((B % 1) + 1) % 1), 2) * E,
    h = G.fy[0] + 2 - G.top;
  G.sp.forEach(function (X, q) {
    [
      [0.17, 0.1],
      [0.67, 0.27],
    ].forEach(function (k) {
      var y = G.top + h * k[0],
        r = h * k[1] * (1 + 0.1 * b);
      c.beginPath();
      c.arc(X, y, r + 1.5, 0, 6.283);
      c.fillStyle = 'rgba(' + ac + ',' + (0.18 + 0.4 * b) + ')';
      c.fill();
      c.beginPath();
      c.arc(X, y, r, 0, 6.283);
      c.fillStyle = '#191524';
      c.fill();
      c.beginPath();
      c.arc(X, y, r * (0.38 + 0.1 * b), 0, 6.283);
      c.fillStyle = '#332b47';
      c.fill();
    });
    // two regulars, on top of them
    var m = dscMood(q + 300, tt),
      p = dscMoves(m, 301, tt, B); // the same steps, in the mirror
    if (q) p = Object.assign(p, { x: -(p.x || 0), al: p.ar, ar: p.al, ex: -(p.ex || 0) });
    dscKid(c, X, G.top, G.s, p, [236, 150, 112], 0.4);
  });
}
function dscZ(c, x, y, tt, a) {
  for (var j = 0; j < 3; j++) {
    var f = (tt * 0.26 * sc + j / 3) % 1;
    c.beginPath();
    pixText(c, 'Z', Math.round(x + f * 14 + 2 * Math.sin(f * 7)), Math.round(y - f * 30), f > 0.5 ? 2 : 1);
    c.fillStyle = 'rgba(235,232,255,' + Math.sin(f * 3.14) * a + ')';
    c.fill();
  }
}
// Clawd. If it isn't at the decks, it is over the crowd: [x, y, turn]
function dscClawd(c, w, tt, B, go, ac, out) {
  var G = DSC,
    s = G.S,
    m = G.m,
    x = G.cx,
    y = G.desk + 3.4 * s,
    hop = Math.abs(Math.sin(B * 3.14159)),
    P = { eye: (tt * 0.37) % 1 < 0.035 ? '-' : 'o', al: 0, ar: 0 },
    b;
  if (m === 0) {
    P.sq = 0.9 + 0.05 * Math.sin(tt * 1.6 * sc);
    P.eye = '-';
    P.al = P.ar = -1;
  } else if (m === 1) {
    // it looks for the next one, with an ear to it
    x += Math.sin(B * 3.14159) * 0.6 * s;
    P.ar = 1.2;
    P.al = 1.6;
    P.ex = -0.8;
    P.ey = -0.3;
    P.sq = 0.98 + 0.03 * hop;
  } else if (m === 2) {
    y -= hop * 0.9 * s;
    P.sq = hop < 0.25 ? 0.93 : 1.02;
    P.al = Math.sin(B * 12.566) > 0 ? 0 : -1;
    P.ar = Math.sin(B * 12.566 + 2) > 0 ? 0 : -1;
    P.ey = 0.6;
    P.ex = Math.sin(B * 1.5708) * 0.8;
    if (((Math.floor(B) % 8) + 8) % 8 > 5) {
      P.ar = 4 + hop;
      P.ey = 0;
    }
  } else if (m === 3) {
    y -= hop * 2.6 * s;
    P.sq = hop < 0.2 ? 0.88 : 1.03;
    P.al = 3.5 + 1.5 * hop;
    P.ar = 5 - 1.5 * hop;
    P.eye = '^';
  } else if (m === 4) {
    P.eye = '!';
    P.al = P.ar = 4.1;
    y += 0.6 * s;
  } else {
    P.sq = 0.72 + 0.02 * Math.sin(tt * 9 * sc);
    P.al = P.ar = -1;
    P.ey = -0.4;
    y += 0.4 * s;
  }
  if (go < 1 && !rm) y += (G.y0 - y) * (1 - go) - Math.sin(go * 3.14159) * 0.02 * G.u;
  G.y = y;
  if (out) {
    x = out[0];
    y = out[1];
    P.leg = out[2] ? 1 : 0.4;
    P.al = 4 + Math.sin(tt * 9);
    P.ar = 4 - Math.sin(tt * 9);
    P.sq = 1 - 0.08 * hop;
    c.save();
    c.translate(Math.round(x), Math.round(y - 4.5 * s));
    c.rotate(out[2] * 6.283);
    c.translate(-Math.round(x), -Math.round(y - 4.5 * s));
  }
  b = critter(c, x, y, s, P, UL > 0.5 && st !== 4 ? '#ef6f3a' : '#d97757', '#a9553a', '#ec9a7c');
  // its headphones; one ear is free while it looks for the next record
  dscBox(c, '#17131f', b.l + 0.6 * s, b.t - 1.1 * s, b.w - 1.2 * s, 1.1 * s);
  dscBox(c, '#17131f', b.l - 0.8 * s, b.t - 0.4 * s, 1.6 * s, 1.6 * s);
  dscBox(c, '#17131f', b.l + b.w - 0.8 * s, b.t - 0.4 * s, 1.6 * s, 1.6 * s);
  dscBox(c, 'rgb(' + ac + ')', b.l - 1.3 * s, b.t + 0.8 * s, 1.7 * s, 2.6 * s);
  dscBox(c, 'rgb(' + ac + ')', b.l + b.w - 0.4 * s, b.t + (0.8 - 0.9 * w[1]) * s, 1.7 * s, 2.6 * s);
  if (out) c.restore();
  else if (m === 0) dscZ(c, b.l + b.w + 3, b.t - 3, tt, w[0]);
  else if (m === 1) {
    // the sleeves go by, one every two beats
    var k = 'rebwao'.charAt(((Math.floor(B / 2) % 6) + 6) % 6),
      f = ramp((((B / 2) % 1) + 1) % 1, 0, 0.16),
      X = b.l - 5.4 * s - (1 - f) * 3 * s,
      Y = b.t + 0.2 * s;
    c.globalAlpha = w[1] * f;
    c.beginPath();
    c.arc(X + 1.9 * s, Y + 1.9 * s, 1.75 * s, 0, 6.283);
    c.fillStyle = '#0c0a12';
    c.fill();
    dscBox(c, 'rgb(' + KC[k] + ')', X - 1.2 * s, Y, 4 * s, 4 * s);
    dscBox(c, 'rgb(' + mixTo(KC[k], [20, 10, 30], 0.45) + ')', X - 1.2 * s, Y + 3.2 * s, 4 * s, 0.8 * s);
    rays(c, X + 0.8 * s, Y + 1.6 * s, 1.2 * s, 0, 'rgba(255,255,255,.85)', 1);
    c.globalAlpha = 1;
  }
}
function dscDesk(c, w, tt, B, E, ac) {
  var G = DSC,
    u = G.u,
    y = G.desk,
    h = G.fy[0] + 3 - y,
    hw = Math.round(u * 0.225),
    turn = run('dscD', (0.9 * w[1] + 3.4 * w[2] + 3.4 * w[3] + 0.4 * w[5]) * sc),
    age = tt - G.mt,
    j,
    a;
  // the needle dragged across the record, when it stops
  if (G.m === 4 && age < 0.5 && !rm) turn += Math.sin(age * 26) * 1.4 * (1 - age / 0.5);
  dscBox(c, '#0d0a15', G.cx - hw, y, 2 * hw, h);
  dscBox(c, '#221b30', G.cx - hw, y, 2 * hw, 3);
  dscBox(c, 'rgb(' + mixTo(ac, [20, 14, 30], 0.25) + ')', G.cx - hw, y + 3, 2 * hw, 1);
  // the decks
  [-1, 1].forEach(function (q) {
    var x = G.cx + q * hw * 0.62,
      r = u * 0.05;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.3, 0, 0, 6.283);
    c.fillStyle = '#05040a';
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = 'rgba(' + ac + ',.45)';
    c.stroke();
    a = turn * q + q;
    dscBox(c, 'rgba(255,255,255,.75)', x + Math.cos(a) * r * 0.66 - 1, y + Math.sin(a) * r * 0.19, 2, 1);
    dscBox(c, 'rgb(' + ac + ')', x - 2, y - 1, 4, 2);
  });
  for (j = 0; j < 5; j++)
    dscBox(c, (Math.floor(B * 2 + j * 1.7) + j) % 3 ? '#3b334d' : 'rgb(' + ac + ')', G.cx - 8 + j * 4, y, 2, 1);
  // its front: lights that jump with the music, and a mark of rays
  for (j = 0; j < 12; j++) {
    a = Math.round((0.2 + 0.8 * E * Math.abs(Math.sin(B * 3.14159 + j * 1.3)) * (0.5 + 0.5 * rnd(j))) * (h - 10));
    [-1, 1].forEach(function (q) {
      dscBox(
        c,
        'rgba(' + ac + ',' + (0.3 + 0.5 * E) + ')',
        G.cx + q * (13 + j * ((hw - 17) / 12)) - 1,
        y + h - 3 - a,
        2,
        a,
      );
    });
  }
  rays(
    c,
    G.cx,
    y + h * 0.56,
    h * 0.3,
    B * 0.1,
    'rgba(' + mixTo(ac, [255, 255, 255], 0.35) + ',' + (0.55 + 0.45 * E) + ')',
    1,
  );
}
// ---------- the crowd ----------
// who is on the floor: [call, x, y, pose, how hurried its legs are]
function dscCrowd(tt, B) {
  var L = [],
    G = DSC;
  G.at = {};
  stars.forEach(function (s) {
    var P = dscPlace(s.n),
      f = rm ? 1 : Math.min(1, (tt - s.t0) / 0.7),
      m = dscMood(s.n, tt),
      q = dscMoves(m, s.n, tt, B),
      e = f * (2 - f),
      x = P[0],
      y = P[1];
    if (f < 1) {
      // out of the decks with a leap, and down on its tile
      x = G.cx + (P[0] < G.cx ? -1 : 1) * 0.2 * G.u;
      x += (P[0] - x) * e;
      y = G.desk + 4 + (P[1] - G.desk - 4) * f - Math.sin(f * 3.14159) * 0.11 * G.u;
      q = { eye: '^', al: 3, ar: 3 };
    }
    L.push([s, x, y, q, P[1], f]);
    G.at[s.n] = [x, y - 4.5 * G.s];
  });
  // those of the turn before leave by the nearest side, and so do all of them with /clear
  var age = tt - wipeT < 2.4 ? tt - wipeT : tt - awayT,
    go = tt - wipeT < 2.4 ? gone : age < 1.6 ? old : [];
  if (!rm)
    go.forEach(function (s) {
      var P = dscPlace(s.n),
        d = P[0] < G.cx ? -1 : 1,
        a = Math.max(0, age - 0.25 * rnd(s.n + 5));
      L.push([
        s,
        P[0] + d * a * a * 0.75 * G.u,
        P[1],
        { eye: 'o', ex: d, step: a * 24, al: 1, ar: 1, y: Math.abs(Math.sin(a * 12)) },
        P[1],
        1,
      ]);
    });
  return L.sort(function (a, b) {
    return a[4] - b[4];
  });
}
function dscPeople(c, L, tt, ac) {
  var s = DSC.s;
  L.forEach(function (p) {
    var S = p[0],
      bad = S.f === '!',
      b,
      j,
      a;
    if (p[5] >= 1) dscBox(c, 'rgba(4,2,10,.45)', p[1] - 7 * s, p[4], 14 * s, 1);
    if (bad && p[5] >= 1) {
      // it fell, with its feet in the air
      c.save();
      c.translate(Math.round(p[1]), Math.round(p[4]));
      c.scale(1, -1);
      dscKid(c, 0, 9 * s, s, { eye: 'x', al: -1, ar: -1, step: rm ? undefined : tt * 3 }, [214, 84, 74]);
      c.restore();
      for (j = -2; j < 3; j++) {
        dscBox(c, 'rgb(255,80,62)', p[1] + (j - 0.5) * s, p[4] + (j - 14.5) * s, s, s);
        dscBox(c, 'rgb(255,80,62)', p[1] + (j - 0.5) * s, p[4] + (-j - 14.5) * s, s, s);
      }
      for (j = 0; j < 3; j++) {
        a = tt * 3 * sc + j * 2.094;
        dscBox(c, '#ffe58f', p[1] + Math.cos(a) * 8 * s, p[4] - 10.5 * s + Math.sin(a) * 1.6 * s, s, s);
      }
      return;
    }
    b = dscKid(c, p[1], p[2], s, p[3], KC[S.k]);
    critterHat(c, S.k, b, s, ac);
  });
}
// those nearest to you are seen from behind, against the light
function dscBacks(c, w, tt, B, E, ac, surf) {
  var G = DSC,
    r,
    x,
    y,
    n,
    s,
    q,
    m,
    up;
  for (r = 0; r < 9; r++) {
    s = G.S + (r > 1 ? 1 : 0);
    y = G.cy + (0.372 + r * 0.105) * G.u;
    if (y > G.ch) break;
    for (n = -8; n <= 8; n++) {
      x = G.cx + (n + (r % 2) * 0.5) * 15.5 * s + (rnd(n + r * 20 + 40) - 0.5) * 3 * s;
      if (x < -9 * s || x > G.cw + 9 * s) continue;
      m = dscMood(n + r * 20 + 40, tt);
      q = dscMoves(m, n + r * 20 + 40, tt, B);
      q.eye = '';
      if (m === 0) q.y = -1.2;
      if (m === 5) q.y = -2.2;
      if (m === 2 && rnd(n + r * 9) > 0.35) q.al = q.ar = 0.5 * Math.abs(Math.sin(B * 3.14159));
      q.y = (q.y || 0) * 0.45;
      q.x = (q.x || 0) * 0.5;
      up = surf && r === 0 ? Math.max(0, 1 - Math.abs(surf[0] - x) / (13 * s)) : 0;
      if (up) {
        // hands up: it is passing over them
        q.al = q.ar = 1 + 4.5 * up;
        q.x = 0;
        q.y = 0;
      }
      critter(
        c,
        x + q.x * s,
        y + (9 + rnd(n + r * 5) * 1.2 - q.y) * s,
        s,
        q,
        'rgb(' + mixTo(ac, [10, 7, 17], Math.min(0.97, 0.88 + 0.04 * r)) + ')',
        '#07050c',
        'rgb(' + mixTo(ac, [12, 8, 20], Math.min(0.95, 0.5 - 0.22 * E + 0.2 * w[0] + 0.14 * r)) + ')',
      );
    }
  }
}
function dscPaper(c, w, tt, dt, drop) {
  var G = DSC,
    L = G.paper,
    C = ['255,95,150', '255,214,90', '110,235,170', '100,190,255', '205,140,255'],
    q,
    j;
  if (drop && !rm)
    for (j = 0; j < 130; j++) {
      q = j % 2 ? 1 : -1;
      L.push([
        G.sp[j % 2] + q * 8,
        G.top,
        -q * G.u * (0.1 + 0.75 * Math.random()) + (Math.random() - 0.5) * 60,
        -G.u * (0.5 + 1.1 * Math.random()),
        C[j % 5],
        Math.random() * 6,
      ]);
    }
  else if (w[3] > 0.4 && L.length < 90 && Math.random() < dt * 22)
    L.push([Math.random() * G.cw, G.truss, 0, 12, C[(Math.random() * 5) | 0], Math.random() * 6]);
  G.paper = L.filter(function (p) {
    p[2] *= 1 - 1.6 * dt;
    p[3] += (30 - p[3]) * 1.9 * dt;
    p[0] += (p[2] + 9 * Math.sin(tt * 3 + p[5])) * dt;
    p[1] += p[3] * dt;
    if (p[1] > G.cy + 0.44 * G.u) return false;
    q = Math.sin(tt * 7 + p[5]) > 0;
    dscBox(c, 'rgba(' + p[4] + ',' + (0.3 + 0.7 * w[3]) + ')', p[0], p[1], q ? 2 : 1, q ? 1 : 2);
    return true;
  });
}
// The end of a turn: a jump from the decks, a ride over the crowd and back to work. Null when it isn't out
function dscSurf(age) {
  var G = DSC,
    u = G.u,
    w = Math.min(0.29 * u, G.cw / 2 - 0.16 * u),
    top = G.desk + 3.4 * G.S,
    low = G.cy + 0.372 * u,
    t = age - FIN,
    f,
    x;
  if (t < 0 || t > 6.1) return null;
  if (t < 0.8) {
    f = t / 0.8;
    return [G.cx - w * f, top + (low - top) * f - Math.sin(f * 3.14159) * 0.26 * u, -f];
  }
  if (t < 5.3) {
    f = (t - 0.8) / 4.5;
    x = -Math.cos(f * 3.14159 * 2) * w;
    return [G.cx + x, low - Math.abs(Math.sin(t * 5)) * 0.012 * u, 0];
  }
  f = (t - 5.3) / 0.8;
  return [G.cx - w * (1 - f), low + (top - low) * f - Math.sin(f * 3.14159) * 0.26 * u, f];
}
// ---------- all of it ----------
function dscMain(o, tt, dt) {
  var G = DSC,
    w = o.w,
    mn = o.mn,
    z = Math.max(1, Math.round((mn / 215) * res()) / res()),
    k = o.W + 'x' + o.H + ':' + mn + '@' + z,
    cw = Math.ceil(o.W / z),
    ch = Math.ceil(o.H / z),
    ac = ints(o.col),
    E = 0.22 * w[1] + w[2] + w[3], // how much of a party it is
    age = tt - o.pulse,
    m = 0,
    drop,
    fin,
    surf,
    crowd,
    turn,
    B,
    go,
    c,
    j,
    q,
    a;
  if (G.key !== k) {
    G.key = k;
    G.z = z;
    G.v = layer(cw, ch);
    G.paper = [];
    dscBuild(cw, ch, Math.round(o.cx / z), Math.round(o.cy / z), mn / z);
  }
  for (j = 1; j < 6; j++) if (w[j] > w[m]) m = j;
  if (G.m !== m) {
    G.m0 = G.m;
    G.m = m;
    G.mt = tt;
    G.y0 = G.y;
  }
  if (st === 4) G.ask = (live && lastD && lastD.alert && lastD.alert.kind) || 'permission';
  go = ramp(tt - G.mt, 0, 0.38);
  B = run('dscB', (0.25 * w[0] + 1.05 * w[1] + 2.05 * w[2] + 2.05 * w[3] + 0.5 * w[5]) * sc * (1 - ramp(w[4], 0, 0.4)));
  turn = run('dscT', (0.08 + 0.2 * w[1] + 0.5 * w[2] + 0.75 * w[3] + 0.9 * w[5]) * sc * (1 - w[4]));
  fin = finOn(tt) ? tt - finT : -1;
  drop = fin > FIN && G.fin !== finT;
  if (drop) G.fin = finT;
  surf = fin > 0 && m === 3 ? dscSurf(fin) : null;
  c = G.v.getContext('2d');
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.drawImage(G.bg, 0, 0);
  // neon tubes at both sides, with the beat running down them
  for (j = 0; j < 4; j++)
    [-1, 1].forEach(function (s) {
      var x = G.cx + s * (0.64 + j * 0.085) * G.u,
        f = 0.12 + 0.12 * w[1] + 0.5 * E * Math.pow(0.5 + 0.5 * Math.cos((B - j * 0.25) * 6.283 * 0.5), 3) + 0.4 * w[4];
      if (x < 2 || x > cw - 2) return;
      dscBox(c, 'rgba(' + ac + ',' + f * 0.22 + ')', x - 2, G.truss + 14, 6, G.fy[0] - G.truss - 22);
      dscBox(
        c,
        'rgba(' + mixTo(ac, [255, 255, 255], 0.3) + ',' + Math.min(1, f + 0.1) + ')',
        x,
        G.truss + 15,
        2,
        G.fy[0] - G.truss - 24,
      );
    });
  dscFloor(c, w, tt, B, E, ac);
  dscWall(c, tt, B, ac, go, w[4]);
  c.globalCompositeOperation = 'lighter';
  q = G.wall;
  glowAt(c, G.cx, q.y + q.h / 2, q.w * 0.62, ac, 0.05 + 0.08 * E + 0.2 * w[4]);
  dscSpots(c, w, turn, ac, (0.1 + 0.28 * w[1] + 0.5 * E + 0.3 * w[5]) * (1 - w[4]));
  c.globalCompositeOperation = 'source-over';
  dscBall(c, w, tt, turn, ac, Math.min(1, 0.3 + 0.3 * w[1] + 0.7 * E + 0.7 * w[5]) * (1 - 0.6 * w[4]));
  dscLamps(c, ac);
  dscSpeakers(c, B, E, ac, tt);
  if (!surf) dscClawd(c, w, tt, B, go, ac);
  dscDesk(c, w, tt, B, E, ac);
  crowd = dscCrowd(tt, B);
  c.globalCompositeOperation = 'lighter';
  dscBeams(c, w, tt, E, ac);
  c.globalCompositeOperation = 'source-over';
  if (m === 4 && go >= 1) dscAsk(c, 0.8); // the beams don't wash the question out
  dscPeople(c, crowd, tt, ac);
  // the spotlight is for the call that is running
  c.globalCompositeOperation = 'lighter';
  crowd.forEach(function (p) {
    if (p[0].f !== '~' || st === 4) return;
    a = 0.34 + 0.08 * Math.sin(tt * 6 * sc);
    dscBeam(
      c,
      G.cx + (p[1] - G.cx) * 0.4,
      G.truss + 7,
      p[1],
      p[4] + 5,
      10 * G.s,
      mixTo(KC[p[0].k], [255, 255, 255], 0.45),
      a,
    );
  });
  // compacting: the light of the room goes back into the ball
  if (w[5] > 0.02)
    for (j = 0; j < 60; j++) {
      q = (run('dscP', 0.5 * sc) + rnd(j)) % 1;
      a = rnd(j + 30) * 6.283 + q * 3;
      age = (1 - q) * (1 - q) * G.u * 0.75;
      dscBox(
        c,
        'rgba(' + (stars.length ? KC[stars[j % stars.length].k] : ac) + ',' + q * w[5] + ')',
        G.ball[0] + Math.cos(a) * age,
        G.ball[1] + Math.abs(Math.sin(a)) * age * 0.9,
        2,
        2,
      );
    }
  c.globalCompositeOperation = 'source-over';
  // idle, the lights are low; when it needs you, all of them are red
  if (w[0] > 0.02) dscBox(c, 'rgba(5,4,16,' + 0.2 * w[0] + ')', 0, 0, cw, ch);
  if (w[0] > 0.02) {
    c.globalCompositeOperation = 'lighter';
    dscBeam(c, G.cx + 0.13 * G.u, G.truss + 7, G.cx, G.fy[2], 0.24 * G.u, '255,196,130', 0.3 * w[0]);
    glowAt(c, G.cx, G.desk - 4, 0.3 * G.u, '255,170,110', 0.2 * w[0]);
    c.globalCompositeOperation = 'source-over';
  }
  if (w[4] > 0.02) {
    c.globalCompositeOperation = 'multiply';
    dscBox(c, 'rgb(255,' + Math.round(255 - 95 * w[4]) + ',' + Math.round(255 - 95 * w[4]) + ')', 0, 0, cw, ch);
    c.globalCompositeOperation = 'source-over';
  }
  dscBacks(c, w, tt, B, E, ac, surf);
  if (surf) dscClawd(c, w, tt, B, go, ac, surf);
  dscPaper(c, w, tt, dt, drop);
  o.sign =
    w[4] > 0.3 ? [G.wall.x * z, G.wall.y * z, (G.wall.x + G.wall.w) * z, (G.wall.y + G.wall.h) * z, 2 * z] : null;
  var g = o.ctx;
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = false;
  g.drawImage(G.v, 0, 0, cw * z, ch * z);
  g.imageSmoothingEnabled = true;
  if (UL > 0.01) {
    g.globalCompositeOperation = 'lighter';
    fire(o, tt, dt, sc, 0.7);
    g.globalCompositeOperation = 'source-over';
  }
}
// ---------- the calls and the subagents ----------
function dscSpot(s, cx, cy) {
  var p = DSC.at[s.n];
  return p ? [p[0] * DSC.z, p[1] * DSC.z, 8.5 * DSC.s * DSC.z] : [cx, cy, 0];
}
// They are drawn with the crowd, so that what passes in front of them does
function dscChip() {}
// Platforms that hang from the ceiling, at both sides; over the stage when the screen is tall and narrow
function dscSeat(j, n, cx, cy, mn, tt, p) {
  var half = main.W / mn / 2,
    side = j % 2 ? 1 : -1,
    i = j >> 1,
    rows = Math.ceil(n / 2),
    R = 0.05 * (n > 6 ? 0.8 : 1),
    swing = 0.006 * Math.sin(tt * 0.9 * sc + p.sq * 2.1),
    x,
    y;
  if (half < 0.66 && cy / mn > 0.8) {
    if (i % 2) side = -side; // the words of the page are at the top left
    x = n === 1 ? 0 : side * Math.min(0.29, half - 0.14);
    y = -0.54 - i * 0.22;
  } else {
    x = side * (Math.min(0.75, half - 0.12) - (i > 3 ? 0.17 : 0));
    y = rows < 2 ? 0.01 : rows < 3 ? -0.17 + i * 0.24 : rows < 4 ? -0.25 + i * 0.2 : -0.215 + (i % 4) * 0.15;
  }
  return [cx + (x + swing) * mn, cy + y * mn, R * mn, 1.45];
}
function dscBody(c, x, y, R, k, col, d, tt, ph) {
  var G = DSC,
    s = G.s,
    f = R / (0.05 * G.u * G.z), // its size while it comes and goes
    B = run('dscB', 0),
    n = Math.round(ph * 10) + 500,
    q = dscMoves(d.st, n, tt, d.st === 2 || d.st === 3 ? B + tt * 0.4 * sc : tt * 0.8 * sc),
    L = (d.calls || []).slice(-8),
    foot = 6 * s,
    w = 10 * s,
    b,
    j;
  c.save();
  c.translate(Math.round(x / G.z) * G.z, Math.round(y / G.z) * G.z);
  c.scale(G.z * f, G.z * f);
  // the cables, up to the truss or out of sight
  j = Math.min(y / G.z, Math.max(12 * s, y / G.z - G.truss - 7)) / f;
  dscBox(c, 'rgba(150,140,180,.35)', -w + 1, foot - j, 1, j);
  dscBox(c, 'rgba(150,140,180,.35)', w - 2, foot - j, 1, j);
  c.globalCompositeOperation = 'lighter';
  glowAt(c, 0, foot + 3, 11 * s, col, d.st === 0 ? 0.15 : 0.4);
  c.globalCompositeOperation = 'source-over';
  if (d.ses) {
    // another session: it has a ring of light around it
    c.beginPath();
    c.ellipse(0, foot - 4 * s, 13 * s, 3.4 * s, -0.2, 0, 6.283);
    strokes(c, col, 0.85, s * 0.5);
  }
  if (d.st === 4) q.y = rm ? 0 : Math.abs(Math.sin(tt * 6)) * 2;
  b = dscKid(c, 0, foot, s, q, col);
  if (d.st === 4) {
    dscBox(c, 'rgb(' + col + ')', -s, b.t - 8 * s, 2 * s, 4 * s);
    dscBox(c, 'rgb(' + col + ')', -s, b.t - 3 * s, 2 * s, 2 * s);
  }
  dscBox(c, '#1a1526', -w, foot, 2 * w, 2 * s);
  dscBox(c, 'rgb(' + col + ')', -w, foot, 2 * w, 1);
  // its calls are the lights of the platform
  for (j = 0; j < L.length; j++)
    dscBox(
      c,
      L[j].charAt(1) === '!'
        ? 'rgb(255,80,62)'
        : 'rgba(' +
            (KC[L[j].charAt(0)] || KC.o) +
            ',' +
            (L[j].charAt(1) === '~' ? 0.65 + 0.35 * Math.sin(tt * 7 * sc) : 0.9) +
            ')',
      (j - L.length / 2) * 2.4 * s + 0.4 * s,
      foot + 0.75 * s,
      1.6 * s,
      s,
    );
  c.restore();
}
// The context: a ring of small lights around the ball
function dscRing(c) {
  var G = DSC,
    n = 44,
    R = G.ball[2] + Math.max(5, G.u * 0.028),
    hot = hotCol(),
    e = CUd * n,
    q,
    j,
    a;
  c.save();
  c.scale(G.z, G.z);
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if (j < e !== (q === 1)) continue;
      a = -1.5708 + ((j + 0.5) / n) * 6.28318;
      c.rect(Math.round(G.ball[0] + Math.cos(a) * R - 1), Math.round(G.ball[1] + Math.sin(a) * R - 1), 2, 2);
    }
    c.fillStyle = q ? 'rgb(' + mixTo(hot, [255, 255, 255], 0.2) + ')' : 'rgba(' + hot + ',.24)';
    c.fill();
  }
  c.restore();
}
theme('disco', {
  es: 'Discoteca',
  en: 'Disco',
  pic: 23,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [104, 112, 200],
    [160, 104, 255],
    [255, 92, 190],
    [96, 238, 178],
    [255, 64, 52],
    [84, 196, 255],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '84,180,255', e: '255,160,62', b: '96,232,140', w: '186,122,255', a: '255,104,170', o: '255,226,120' },
  main: dscMain,
  fin: true,
  ring: dscRing,
  chip: dscChip,
  body: dscBody,
  spot: dscSpot,
  seat: dscSeat,
  core: [0, 0.05, 0.13],
  side: 0.62,
  zoom: 0.25,
  halo: 0,
  hot: 0.45,
});
