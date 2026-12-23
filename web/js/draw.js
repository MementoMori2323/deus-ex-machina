function rnd(n) {
  var x = Math.sin(n * 127.1 + 31.7) * 43758.5453;
  return x - Math.floor(x);
}
// A light theme gives the colour of its paper. Then what the page draws over the scene is ink instead of light
function paper() {
  return (WORLD[SKIN] && WORLD[SKIN].light) || '';
}
function pale(a) {
  return 'rgba(' + (paper() ? '58,38,18,' : '255,255,255,') + a + ')';
}
function glowOp() {
  return paper() ? 'source-over' : 'lighter';
}
function hex(c, x, y, r, rot, sy, tilt) {
  var q,
    a,
    X,
    Y,
    ct = Math.cos(tilt || 0),
    sn = Math.sin(tilt || 0);
  sy = sy === undefined ? 1 : sy;
  for (q = 0; q < 6; q++) {
    a = rot + q * 1.0472;
    X = Math.cos(a) * r;
    Y = Math.sin(a) * r * sy;
    c[q ? 'lineTo' : 'moveTo'](x + X * ct - Y * sn, y + X * sn + Y * ct);
  }
  c.closePath();
}
function path(c, P) {
  c.beginPath();
  P.forEach(function (p, z) {
    c[z ? 'lineTo' : 'moveTo'](p[0], p[1]);
  });
}
// The context gauge, in the material of each world
function gauge(c, cx, cy, R) {
  var g = WORLD[SKIN].ring,
    s = (6.28318 * R) / 80,
    j,
    hot = 'rgba(255,190,60,.9)',
    e = -1.5708 + 6.2831 * CUd;
  if (typeof g === 'function') {
    g(c, cx, cy, R);
    return;
  }
  if (!g) {
    // brushed
    c.lineCap = 'round';
    for (j = 0; j < 5; j++) {
      c.lineWidth = [2.2, 1, 1.6, 0.8, 1.2][j];
      c.strokeStyle = main.rg(0.12);
      if (j < 2) {
        c.beginPath();
        c.arc(cx, cy, R + (j - 2) * 2.1, 0, 6.283);
        c.stroke();
      }
      if (CUd > 0.01) {
        c.strokeStyle = CUd > 0.75 ? 'rgba(255,190,60,' + (0.8 - 0.1 * j) + ')' : main.rg(0.8 - 0.1 * j);
        c.beginPath();
        c.arc(cx, cy, R + (j - 2) * 2.1, -1.5708 + 0.02 * rnd(j), Math.max(-1.56, e - 0.05 * rnd(j + 4)));
        c.stroke();
      }
    }
    return;
  }
  c.lineCap = g[3] ? 'round' : 'butt';
  c.setLineDash([s * g[0], s * g[1]]);
  c.lineWidth = g[2];
  c.strokeStyle = main.rg(0.17);
  c.beginPath();
  c.arc(cx, cy, R, -1.5708, 4.7124);
  c.stroke();
  if (CUd > 0.004) {
    c.strokeStyle = CUd > 0.75 ? hot : main.rg(0.8);
    c.beginPath();
    c.arc(cx, cy, R, -1.5708, e);
    c.stroke();
  }
  c.setLineDash([]);
  if (SKINS[SKIN] === 'cyberpunk') {
    c.lineWidth = 1;
    c.strokeStyle = main.rg(0.2);
    c.beginPath();
    c.arc(cx, cy, R + 7, 0, 6.283);
    c.stroke();
  }
}
function strokes(c, rgb, a, w) {
  c.lineWidth = w;
  c.strokeStyle = 'rgba(' + rgb + ',' + a + ')';
  c.stroke();
}
function layer(w, h) {
  var v = document.createElement('canvas');
  v.width = w;
  v.height = h;
  return v;
}
function back(w, h) {
  var d = res(),
    v = layer(Math.ceil(w * d), Math.ceil(h * d));
  v.getContext('2d').scale(d, d);
  return v;
} // a backdrop as sharp as the scene
function mixTo(rgb, to, k) {
  var a = rgb.split ? rgb.split(',').map(Number) : rgb;
  return [0, 1, 2]
    .map(function (i) {
      return (a[i] + (to[i] - a[i]) * k) | 0;
    })
    .join(',');
}
// how far a turn has gone, eased: some worlds grow with it
var GROW = 0;
function grown(dt) {
  var n = Math.min(1, stars.length / 26);
  GROW += (n - GROW) * Math.min(1, dt * 1.6);
  return GROW;
}
var BITS = {
  ship: [
    '.....#.....',
    '....###....',
    '....#o#....',
    '....#o#....',
    '...##o##...',
    '..#######..',
    '.####o####.',
    '##.#####.##',
    '#..##.##..#',
    '...#...#...',
  ],
  inv: [
    '..#.....#..',
    '...#...#...',
    '..#######..',
    '.##o###o##.',
    '###########',
    '#.#######.#',
    '#.#.....#.#',
    '...##.##...',
  ],
  inv2: [
    '....###....',
    '..#######..',
    '.#########.',
    '.##oo#oo##.',
    '.#########.',
    '...#.#.#...',
    '..#.#.#.#..',
    '.#.......#.',
  ],
  r: ['.###.', '#...#', '#.#.#', '#...#', '.###.'],
  e: ['...##', '..##.', '.##..', '##...', '#....'],
  b: ['#....', '.#...', '..#..', '.#...', '#.###'],
  w: ['.###.', '#.#.#', '#####', '#.#.#', '.###.'],
  a: ['#...#', '##.##', '.###.', '.###.', '#...#'],
  o: ['..#..', '.###.', '#####', '.###.', '..#..'],
};
var F35 = {
  A: '757',
  B: '',
  0: '75557',
  1: '22222',
  2: '71747',
  3: '71717',
  4: '55711',
  5: '74717',
  6: '74757',
  7: '71111',
  8: '75757',
  9: '75717',
  C: '74447',
  D: '65556',
  E: '74647',
  G: '74557',
  H: '55755',
  I: '72227',
  K: '55655',
  L: '44447',
  N: '75555',
  O: '75557',
  P: '75744',
  R: '75655',
  S: '74717',
  T: '72222',
  U: '55557',
  ' ': '00000',
};
F35.A = '75755';
F35.Z = '71247';
function pixText(c, s, x, y, z) {
  for (var i = 0; i < s.length; i++) {
    var g = F35[s.charAt(i)] || '00000';
    for (var r = 0; r < 5; r++)
      for (var b = 0; b < 3; b++) if (+g.charAt(r) & (4 >> b)) c.rect(x + (i * 4 + b) * z, y + r * z, z, z);
  }
}
function bits(c, B, x, y, z, ch) {
  B.forEach(function (l, r) {
    for (var q = 0; q < l.length; q++) if (l.charAt(q) === ch) c.rect(x + q * z, y + r * z, z, z);
  });
}
// ---- shared by the worlds below ----
// big letters: seven rows of five dots, each row a digit in base 32 (the I is three dots wide)
var BIG = {
  A: 'ehhvhhh',
  C: 'ehggghe',
  D: 'uhhhhhu',
  E: 'vgguggv',
  I: '7222227',
  L: 'ggggggv',
  M: 'hrllhhh',
  N: 'hppljjh',
  O: 'ehhhhhe',
  P: 'uhhuggg',
  R: 'uhhukih',
  S: 'fgge11u',
  T: 'v444444',
  W: 'hhhllrh',
  '?': 'eh12404',
  '¿': '4048ghe',
  '>': 'g84248g',
};
// Adds the first n letters of s to the path, in dots of z, and says how many dots the whole of it takes
function bigText(c, s, n, x, y, z) {
  var at = 0,
    i,
    r,
    b,
    k;
  for (i = 0; i < s.length; i++) {
    k = s.charAt(i) === 'I' ? 3 : 5;
    for (r = 0; r < 7 && i < n; r++)
      for (b = 0; b < k; b++)
        if (parseInt(BIG[s.charAt(i)].charAt(r), 32) & (1 << (k - 1 - b))) c.rect(x + (at + b) * z, y + r * z, z, z);
    at += k + 1;
  }
  return at - 1;
}
function news(T, f) {
  var m = T.t0;
  stars.forEach(function (s) {
    if (s.t0 > T.t0) {
      if (performance.now() / 1000 - s.t0 < 1)
        f(-1.5708 + (((s.n % 48) + 0.5) * 6.283) / 48, s.f === '!' ? '255,80,70' : KC[s.k], s);
      m = Math.max(m, s.t0);
    }
  });
  T.t0 = m;
}
function ints(a) {
  return a
    .map(function (v) {
      return v | 0;
    })
    .join(',');
}
function hotCol() {
  return CUd > 0.75 ? '255,190,60' : ints(main.col);
}
function glowAt(c, x, y, r, col, a) {
  var g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(' + col + ',' + a + ')');
  g.addColorStop(1, 'rgba(' + col + ',0)');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function shock(c, o, age, r0) {
  if (age < 1.7) {
    c.beginPath();
    c.arc(o.cx, o.cy, o.mn * (r0 + age * 0.32), 0, 6.283);
    strokes(c, ints(o.col), (1 - age / 1.7) * o.pa, 2);
  }
}
function sesRing(c, x, y, R, k, col, d) {
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.5, R * 0.6, -0.4, 0, 6.283);
    strokes(c, col, 0.8, 1.3 * k);
  }
}
function blot(c, x, y, r, sd) {
  // a soft, uneven drop
  var q,
    a,
    f,
    P = [],
    n = 10,
    m,
    m0;
  for (q = 0; q < n; q++) {
    a = (q / n) * 6.283;
    f = r * (0.9 + 0.2 * rnd(sd * 7.7 + q));
    P.push([x + Math.cos(a) * f, y + Math.sin(a) * f]);
  }
  c.beginPath();
  m0 = [(P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2];
  c.moveTo(m0[0], m0[1]);
  for (q = 0; q < n; q++) {
    m = [(P[q][0] + P[(q + 1) % n][0]) / 2, (P[q][1] + P[(q + 1) % n][1]) / 2];
    c.quadraticCurveTo(P[q][0], P[q][1], m[0], m[1]);
  }
  c.closePath();
}
// A smooth line through some points: where it is at f, from 0 to 1
function along(P, f) {
  var n = P.length - 1,
    i = Math.min(n - 1, Math.floor(f * n)),
    t = f * n - i,
    p = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n, i + 2)]];
  return [0, 1].map(function (k) {
    return (
      0.5 *
      (2 * p[1][k] +
        (p[2][k] - p[0][k]) * t +
        (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t +
        (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t)
    );
  });
}
