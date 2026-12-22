// ---------- finales ----------
// How each theme ends a turn: a few seconds, made from what the turn did.
var FIN = 0.75, // when what gathered bursts
  finT = -99,
  finO = 0, // fades it out if something else begins
  finK = [],
  GAL = [];
for (i = 0; i < 900; i++) {
  var gp = Math.pow(Math.random(), 0.85);
  // how far out, angle, size, twinkle, height
  GAL.push([
    gp,
    (i % 2) * 3.1416 + gp * 4.4 + (Math.random() + Math.random() + Math.random() - 1.5) * (1.5 - gp * 0.7),
    0.35 + Math.pow(Math.random(), 4) * 1.7,
    Math.random() * 6.283,
    (Math.random() - 0.5) * 0.07,
  ]);
}
// a soft spot of light, drawn once per colour
var PUFF = {};
function puff(col) {
  if (PUFF[col]) return PUFF[col];
  var v = document.createElement('canvas'),
    x = v.getContext('2d'),
    h = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.width = v.height = 64;
  h.addColorStop(0, 'rgba(' + col + ',1)');
  h.addColorStop(0.35, 'rgba(' + col + ',0.45)');
  h.addColorStop(0.7, 'rgba(' + col + ',0.1)');
  h.addColorStop(1, 'rgba(' + col + ',0)');
  x.fillStyle = h;
  x.fillRect(0, 0, 64, 64);
  return (PUFF[col] = v);
}
function finale() {
  if (rm) return;
  finT = performance.now() / 1000;
  // the colours of this turn's calls, in order: the first at the core, the last at the rim
  finK = stars.map(function (s) {
    return s.k;
  });
  finO = 1;
  main.fin = SKIN ? -99 : finT;
  if (!SKIN || WORLD[SKIN].fin) {
    // the wave leaves when it bursts, not before
    main.wv.pop();
    main.pulse = main.was[0];
    main.pa = main.was[1];
    main.due = finT + FIN;
  }
}
// Tools for the finales of the themes: the colour of the turn at a point between the first call and the last,
// n of them in order, a spot of light, and every call flying in
function finOn(tt) {
  return tt - finT < 8 && finO > 0;
}
function finCol(u) {
  var n = finK.length;
  return n ? KC[finK[Math.max(0, Math.min(n - 1, Math.floor(u * n)))]] : ints(S[3].rgb);
}
function finList(n) {
  var L = [];
  for (var j = 0; j < n; j++) L.push(finCol((j + 0.5) / n));
  return L;
}
function puffAt(c, x, y, r, col, a, ry) {
  c.globalAlpha = Math.max(0, Math.min(1, a)) * finO;
  c.drawImage(puff(col), x - r, y - (ry || r), r * 2, (ry || r) * 2);
  c.globalAlpha = finO;
}
function gather(c, cx, cy, mn, age) {
  if (age > FIN + 0.2) return;
  var k = Math.max(1, mn / 480);
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  stars.forEach(function (s, i) {
    var f = (age - (i / stars.length) * 0.22) / (FIN - 0.22),
      g,
      q,
      z,
      w,
      dx = s.x - cx,
      dy = s.y - cy,
      a;
    if (!s.x || f <= 0 || f >= 1.25) return;
    a = 1 - ramp(f, 0.95, 1.25);
    f = Math.min(1, f * f);
    g = Math.max(0, f - 0.26);
    c.beginPath();
    for (q = 0; q < 6; q++) {
      z = g + ((f - g) * q) / 5;
      w = z * 1.1;
      c[q ? 'lineTo' : 'moveTo'](
        cx + (dx * Math.cos(w) - dy * Math.sin(w)) * (1 - z),
        cy + (dx * Math.sin(w) + dy * Math.cos(w)) * (1 - z),
      );
    }
    strokes(c, KC[s.k], 0.22 * a, 7 * k);
    strokes(c, KC[s.k], 0.9 * a, 2.2 * k);
  });
  puffAt(c, cx, cy, mn * 0.13, ints(main.col), 0.6 * ramp(age, 0.2, FIN) * (1 - ramp(age, FIN, FIN + 0.2)));
}
function finDraw(c, cx, cy, mn, tt) {
  var age = tt - finT;
  if (st !== 3) finO = Math.max(0, finO - fdt / 0.6);
  if (age > 8 || !finO) return;
  c.save();
  c.globalAlpha = finO;
  if (!SKIN) nova(c, cx, cy, mn, age, tt);
  else if (typeof WORLD[SKIN].fin === 'function') WORLD[SKIN].fin(c, cx, cy, mn, age, tt);
  c.restore();
}
// Cosmos: every call sends its light to the core, it bursts and leaves a galaxy in their colours
function nova(c, cx, cy, mn, age, tt) {
  var k = Math.max(1, mn / 480),
    q,
    f,
    g,
    x,
    y,
    a;
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  if (age < FIN + 0.1) {
    stars.forEach(function (s, i) {
      if (!s.x) return;
      f = (age - (i / stars.length) * 0.22) / (FIN - 0.22);
      if (f <= 0 || f >= 1) return;
      f = f * f;
      g = Math.max(0, f - 0.28);
      // a curved way in, like something falling into orbit
      function at(z) {
        var b = z * 0.9,
          dx = (s.x - cx) * (1 - z),
          dy = (s.y - cy) * (1 - z);
        return [cx + dx * Math.cos(b) - dy * Math.sin(b), cy + dx * Math.sin(b) + dy * Math.cos(b)];
      }
      var A = at(g),
        M = at((g + f) / 2),
        B = at(f);
      c.lineWidth = 2.4 * k;
      c.strokeStyle = 'rgba(' + KC[s.k] + ',0.75)';
      c.beginPath();
      c.moveTo(A[0], A[1]);
      c.quadraticCurveTo(M[0], M[1], B[0], B[1]);
      c.stroke();
    });
    f = Math.min(1, age / FIN);
    disc(cx, cy, mn * (0.1 + 0.05 * f), 0.5 * f * f);
    return;
  }
  var b = age - FIN;
  function disc(x, y, r, a) {
    var h = c.createRadialGradient(x, y, 0, x, y, r);
    h.addColorStop(0, 'rgba(255,255,255,' + a + ')');
    h.addColorStop(0.25, main.rg(a * 0.8));
    h.addColorStop(1, main.rg(0));
    c.fillStyle = h;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  if (b < 0.7) disc(cx, cy, mn * (0.16 + b * 0.55), 0.6 * Math.pow(1 - b / 0.7, 2));
  if (b > 5.8) return;
  c.translate(cx, cy);
  c.rotate(-0.32);
  for (q = 0; q < 2; q++) {
    f = (b - q * 0.14) / 1.5;
    if (f <= 0 || f >= 1) continue;
    g = 1 - Math.pow(1 - f, 2.6);
    c.lineWidth = (q ? 1.4 : 3.2) * k * (1 - f * 0.6);
    c.strokeStyle = main.rg((q ? 0.4 : 0.75) * (1 - f));
    c.beginPath();
    c.ellipse(0, 0, mn * 0.85 * g, mn * 0.36 * g, 0, 0, 6.283);
    c.stroke();
  }
  // the galaxy opens, turns faster inside than outside, and fades into the calm of the theme
  var open = 1 - Math.pow(1 - Math.min(1, b / 1.5), 3),
    fade = Math.min(1, b / 0.25) * ramp(5.8 - b, 0, 2.6),
    n = SAVE ? 350 : GAL.length,
    ks = finK.length ? finK : [''],
    spin = b * 0.55 + 1.6 * (1 - open),
    by = {};
  for (q = 0; q < n; q++) {
    // neighbours blend a little, so the bands have no edges
    a = ks[Math.max(0, Math.min(ks.length - 1, Math.floor((GAL[q][0] + GAL[q][4] * 3) * ks.length)))];
    (by[a] = by[a] || []).push(GAL[q]);
  }
  Object.keys(by).forEach(function (z) {
    var col = z ? KC[z] : S[3].rgb.join();
    if (!SAVE) {
      c.globalAlpha = finO * fade * 0.11;
      by[z].forEach(function (p, i) {
        if (i % 8) return;
        var w = p[1] - spin * (1.5 - p[0]),
          r = p[0] * mn * 0.47 * open,
          s = mn * (0.07 + 0.05 * p[0]) * open;
        c.drawImage(puff(col), Math.cos(w) * r - s, Math.sin(w) * r * 0.42 - s * 0.7, s * 2, s * 1.4);
      });
      c.globalAlpha = finO;
    }
    // stars, and their white hearts
    [0, 1].forEach(function (lit) {
      c.fillStyle = 'rgba(' + (lit ? '255,255,255' : col) + ',' + fade * (lit ? 0.45 : 0.7) + ')';
      c.beginPath();
      by[z].forEach(function (p) {
        var r = p[0] * mn * 0.47 * open,
          w = p[1] - spin * (1.5 - p[0]),
          s = p[2] * k * (0.8 + 0.35 * Math.sin(tt * 3 + p[3])) * (lit ? 0.45 : 1.1);
        x = Math.cos(w) * r;
        y = Math.sin(w) * r * 0.42 + p[4] * mn * (1 - p[0]) * open;
        c.moveTo(x + s, y);
        c.arc(x, y, s, 0, 6.283);
      });
      c.fill();
    });
  });
  // light along the plane of the disc
  c.scale(1, 0.42);
  a = 0.3 * fade;
  g = c.createRadialGradient(0, 0, 0, 0, 0, mn * 0.4 * open + 1);
  g.addColorStop(0, main.rg(a));
  g.addColorStop(0.4, main.rg(a * 0.35));
  g.addColorStop(1, main.rg(0));
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, mn * 0.4 * open + 1, 0, 6.283);
  c.fill();
}
