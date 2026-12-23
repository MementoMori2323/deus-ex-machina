// ---------- the session's constellation ----------
// Every finished turn leaves a star beside the scene, coloured by what it did most and sized by how much it did.
// Seven make a figure, and four figures fit. /clear takes them all.
var FIGS = [
    // seven points in a unit box, each with the one it hangs from; then the lines that close the figure
    {
      p: [
        [0, 0.2, 0],
        [0.22, 0.1, 0],
        [0.4, 0.26, 1],
        [0.58, 0.4, 2],
        [0.62, 0.82, 3],
        [0.95, 0.9, 4],
        [1, 0.48, 5],
      ],
      x: [[6, 3]],
    },
    {
      p: [
        [0, 0.35, 0],
        [0.18, 0.85, 0],
        [0.36, 0.4, 1],
        [0.53, 0.95, 2],
        [0.7, 0.3, 3],
        [0.86, 0.72, 4],
        [1, 0.1, 5],
      ],
      x: [],
    },
    {
      p: [
        [0.5, 0, 0],
        [0.22, 0.3, 0],
        [0.48, 0.58, 1],
        [0.8, 0.26, 2],
        [0.62, 0.76, 2],
        [0.42, 0.86, 4],
        [0.56, 1, 5],
      ],
      x: [[3, 0]],
    },
    {
      p: [
        [0, 0.75, 0],
        [0.12, 0.35, 0],
        [0.32, 0.1, 1],
        [0.55, 0.02, 2],
        [0.78, 0.14, 3],
        [0.94, 0.42, 4],
        [1, 0.8, 5],
      ],
      x: [],
    },
    {
      p: [
        [0.05, 0.05, 0],
        [0.45, 0.4, 0],
        [1, 0, 1],
        [0.55, 0.62, 1],
        [0.2, 0.95, 3],
        [0.62, 0.86, 3],
        [0.98, 0.98, 5],
      ],
      x: [],
    },
    {
      p: [
        [0.1, 0.1, 0],
        [0.62, 0, 0],
        [0.8, 0.42, 1],
        [0.24, 0.5, 2],
        [0.5, 0.75, 2],
        [0.72, 0.9, 4],
        [1, 1, 5],
      ],
      x: [[3, 0]],
    },
  ],
  sky = [],
  skyId = null,
  skyOff = [], // those on their way out
  skyOffT = -99,
  skyFly = false,
  FLY = 1.5;
// n: which star of the session it is, k: the kind of call it had most of, m: how many calls
function fig(s) {
  return Math.floor((s.n - 1) / 7);
}
function skyAdd(n, k, m, t0) {
  sky.push({ n: n, k: k, m: m, t0: t0 });
  // four figures fit: the oldest fades when a fifth begins
  var c = 0;
  while (fig(sky[c]) < fig(sky[sky.length - 1]) - 3) c++;
  if (c) {
    skyOff = sky.splice(0, c);
    skyOffT = t0;
    skyFly = false;
  }
}
function skyDrop(fly) {
  if (sky.length) {
    skyOff = sky;
    skyOffT = performance.now() / 1000;
    skyFly = fly && !rm;
  }
  sky = [];
}
function skyLive(d) {
  if (RP || !d.sid) return;
  var L = Array.isArray(d.past) ? d.past : [],
    tt = performance.now() / 1000,
    end = sky.length ? sky[sky.length - 1].n : -1,
    same = skyId === d.sid && (!sky.length || (L.length && L[L.length - 1][0] >= end));
  if (!same) {
    skyDrop(false);
    skyId = d.sid;
    // there before the page was: they light up one after another
    L.forEach(function (p, j) {
      skyAdd(p[0], p[1], p[2], tt - FLY + j * 0.05);
    });
    return;
  }
  L.forEach(function (p) {
    if (p[0] > end) skyAdd(p[0], p[1], p[2], tt + (rm ? -FLY : 1.3));
    else if (p[0] === end) {
      // Claude went on by itself: the same turn, with more in it
      sky[sky.length - 1].k = p[1];
      sky[sky.length - 1].m = p[2];
    }
  });
}
// The same without a session
function skyDemo() {
  var by = {},
    k = 'o';
  stars.forEach(function (s) {
    by[s.k] = (by[s.k] || 0) + 1;
    if (!by[k] || by[s.k] > by[k]) k = s.k;
  });
  skyId = null;
  skyAdd(sky.length ? sky[sky.length - 1].n + 1 : 1, k, stars.length, performance.now() / 1000 + (rm ? -FLY : 1.3));
}
// Where star n goes: figures alternate from side to side, or from top to bottom when the page is tall
function skyAt(n, W, H, cx, cy, mn) {
  var f = Math.floor((n - 1) / 7),
    p = FIGS[f % 6].p[(n - 1) % 7],
    r = mn * (its('side') || 0.5), // how far to each side the scene goes
    row = (f >> 1) % 2,
    x = p[0],
    y = p[1],
    w,
    h;
  if (W > H * 1.25) {
    w = Math.max(0, W / 2 - r);
    x = w * (0.12 + 0.08 * row + 0.66 * x);
    return [f % 2 ? cx - r - x : cx + r + x, H * (0.235 + 0.22 * row + 0.17 * y)];
  }
  w = W * 0.4;
  // between the title and the scene, and between the scene and the foot
  h = f % 2 ? H * 0.2 : cy + r + H * 0.02;
  return [W * (0.05 + 0.48 * row) + w * 0.85 * x, h + Math.max(0, (f % 2 ? cy - r : H * 0.89) - h) * y];
}
function skyLine(c, a, b, f) {
  // short of the stars at both ends
  var dx = b[0] - a[0],
    dy = b[1] - a[1],
    g = Math.min(0.3, 7 / Math.max(1, Math.hypot(dx, dy)));
  if (f <= g) return;
  c.moveTo(a[0] + dx * g, a[1] + dy * g);
  c.lineTo(a[0] + dx * Math.min(f, 1 - g), a[1] + dy * Math.min(f, 1 - g));
}
function skySet(c, L, W, H, cx, cy, mn, tt, out) {
  if (!L.length) return;
  var k = Math.max(1, mn / 620),
    at = {},
    px = SKIN && /^(arcade|chef|clawd|disco|terminal)$/.test(SKINS[SKIN]),
    fade = 1 - out;
  L.forEach(function (s) {
    var p = skyAt(s.n, W, H, cx, cy, mn),
      m = skyFly ? 1 + out * out * 1.6 : 1;
    if (out) p = [cx + (p[0] - cx) * m, cy + (p[1] - cy) * m];
    at[s.n] = p;
  });
  c.save();
  c.lineCap = 'round';
  c.lineWidth = 1.2 * k;
  c.strokeStyle = paper()
    ? pale(0.4 * fade)
    : 'rgba(' + mixTo(ints(main.col), [215, 222, 240], 0.55) + ',' + 0.32 * fade + ')';
  c.beginPath();
  L.forEach(function (s) {
    var i = (s.n - 1) % 7,
      F = FIGS[Math.floor((s.n - 1) / 7) % 6],
      b = s.n - i,
      f = ramp(tt - s.t0, FLY, FLY + 0.8);
    if (i && at[b + F.p[i][2]]) skyLine(c, at[b + F.p[i][2]], at[s.n], f);
    if (i === 6)
      F.x.forEach(function (e) {
        if (at[b + e[0]] && at[b + e[1]]) skyLine(c, at[b + e[0]], at[b + e[1]], ramp(tt - s.t0, FLY + 0.6, FLY + 1.4));
      });
  });
  c.stroke();
  c.globalCompositeOperation = glowOp();
  L.forEach(function (s) {
    var u = (tt - s.t0) / FLY,
      p = at[s.n],
      col = KC[s.k] || KC.o,
      r = (2 + 0.75 * Math.min(4, Math.sqrt(s.m || 0) * 0.8)) * k,
      a,
      x = p[0],
      y = p[1],
      e,
      q;
    if (u <= 0) return;
    if (u < 1) {
      // from the heart of the scene to its place
      for (q = 5; q >= 0; q--) {
        e = Math.max(0, u - q * 0.018);
        e = e * e * (3 - 2 * e);
        x = cx + (p[0] - cx) * e;
        y = cy + (p[1] - cy) * e - Math.sin(e * 3.14159) * mn * 0.07;
        c.globalAlpha = fade * ramp(u, 0, 0.15) * (0.75 - q * 0.12);
        e = r * (4 - q * 0.45);
        c.drawImage(puff(col), x - e, y - e, 2 * e, 2 * e);
      }
      a = ramp(u, 0, 0.15);
    } else a = 0.72 + 0.14 * Math.sin(tt * 0.9 + s.n * 2.4) + 0.5 * Math.max(0, 1 - (u - 1) * 1.6);
    a = Math.min(1, a) * fade;
    e = r * (3.6 + 5 * Math.max(0, 1 - Math.abs(u - 1.05) * 5));
    c.globalAlpha = a * 0.5;
    c.drawImage(puff(col), x - e, y - e, 2 * e, 2 * e);
    c.globalAlpha = a;
    c.fillStyle = 'rgb(' + mixTo(ints(col.split(',')), paper() ? [40, 24, 10] : [255, 255, 255], 0.4) + ')';
    if (px) {
      e = Math.max(2, Math.round(r));
      c.fillRect(Math.round(x) - e / 2, Math.round(y) - e / 2, e, e);
      return;
    }
    c.beginPath();
    c.arc(x, y, r * 0.62, 0, 6.283);
    c.fill();
  });
  c.restore();
}
function constellation(c, W, H, cx, cy, mn, tt) {
  var f = (tt - skyOffT) / (skyFly ? 1.7 : 0.9);
  if (f >= 1) skyOff = [];
  else if (skyOff.length) skySet(c, skyOff, W, H, cx, cy, mn, tt, Math.max(0.0001, f));
  skySet(c, sky, W, H, cx, cy, mn, tt, 0);
}
