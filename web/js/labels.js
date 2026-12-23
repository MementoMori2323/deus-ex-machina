// ---------- where the words go ----------
// A subagent's label goes round it to wherever it covers least: Claude, the other subagents, their labels, the words of
// the page and the calls. It stays where it is while that place is good enough. A bubble looks for a way up that is free.
var LBT = -9, // last time the places were chosen
  FIXT = -9,
  FIXED = [], // the words that don't move, on the screen: [left, top, right, bottom]
  WAYS = []; // where the last bubbles went up: [left, right, when]
function rectOf(el, b) {
  var r = document.createRange(),
    q;
  r.selectNodeContents(el);
  q = r.getBoundingClientRect();
  return [q.left - b.left, q.top - b.top, q.right - b.left, q.bottom - b.top];
}
function fixedWords() {
  var b = stage.getBoundingClientRect(),
    L = [];
  function put(r) {
    if (r[2] - r[0] > 2 && r[3] - r[1] > 2) L.push(r);
  }
  [].forEach.call($('hud').children, function (e) {
    put(rectOf(e, b));
  });
  ['badge', 'cm', 'sum', 'team'].forEach(function (n) {
    var e = $(n),
      r;
    if (!e || e.hidden || !e.getClientRects().length) return;
    r = e.getBoundingClientRect();
    if (n === 'cm') return put(rectOf(e, b));
    put([r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top]);
  });
  return L;
}
// How much of Claude there is, as a circle in the scene. A theme can give its own: [x, y, radius], in short sides
function claudeAt(cx, cy, mn) {
  var a = (WORLD[SKIN] && WORLD[SKIN].core) || [0, 0, 0.16];
  return [cx + a[0] * mn, cy + a[1] * mn, a[2] * mn];
}
function shared(a, b, m) {
  return (
    Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + m) *
    Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + m)
  );
}
// how deep a circle goes into a box
function dips(a, x, y, r) {
  return Math.max(0, r - Math.hypot(Math.max(a[0] - x, 0, x - a[2]), Math.max(a[1] - y, 0, y - a[3])));
}
// The box of p's label when it hangs at angle a (a quarter of a turn is straight below), kept inside the view
function labelBox(p, a, k, V) {
  var w = p.lw * p.ls,
    h = p.lh * p.ls,
    g = p.R + 11 * k,
    x = p.x + Math.cos(a) * (g + w / 2) - w / 2,
    y = p.y + Math.sin(a) * (g + h / 2) - h / 2;
  x = Math.max(V[0], Math.min(V[2] - w, x));
  y = Math.max(V[1], Math.min(V[3] - h, y));
  return [x, y, x + w, y + h];
}
function labels(act, cx, cy, mn, k, tt, dt) {
  var W = main.W,
    H = main.H,
    z = cam.z,
    X = cam.X || 0,
    Y = cam.Y || 0,
    bar = CINE && isAmb() ? stage.querySelector('.bar').offsetHeight : 0,
    C = claudeAt(cx, cy, mn),
    set = [],
    fix,
    V;
  function inX(x) {
    return (x - W / 2 - X) / z + W / 2;
  }
  function inY(y) {
    return (y - H / 2 - Y) / z + H / 2;
  }
  V = [inX(6 * TX), inY(bar + 6 * TX), inX(W - 6 * TX), inY(H - bar - 6 * TX)];
  if (tt - FIXT > 0.3) {
    FIXT = tt;
    FIXED = fixedWords();
    act.forEach(function (p) {
      p.lw = p.el.offsetWidth;
      p.lh = p.el.offsetHeight;
    });
  }
  act.forEach(function (p) {
    if (p.lw) return;
    p.lw = p.el.offsetWidth;
    p.lh = p.el.offsetHeight;
    LBT = -9;
  });
  if (tt - LBT > 0.12) {
    LBT = tt;
    if (main.sign) set.push(main.sign);
    fix = FIXED.map(function (r) {
      return [inX(r[0]), inY(r[1]), inX(r[2]), inY(r[3])];
    });
    act
      .slice()
      .sort(function (a, b) {
        return (b.d.st === 4) - (a.d.st === 4) || a.sq - b.sq; // the one that needs you chooses first
      })
      .forEach(function (p) {
        var best = 99,
          to = 0,
          j,
          v,
          u,
          bad = 0,
          B,
          size,
          s;
        for (j = 0; j < 12; j++) {
          B = labelBox(p, 1.5708 + j * 0.5236, k, V);
          size = (B[2] - B[0]) * (B[3] - B[1]);
          v = 0.05 * Math.min(j, 12 - j) - (p.lt === j ? 0.3 : 0); // below if it can, and no fidgeting
          v += (3 * dips(B, C[0], C[1], C[2])) / (B[3] - B[1]);
          act.forEach(function (o) {
            v += (2.5 * dips(B, o.x, o.y, o.R + 5 * k)) / (o.R + 5 * k);
          });
          u = 0;
          set.concat(fix).forEach(function (b) {
            u += (5 * shared(B, b, 4 * TX)) / size;
          });
          v += u;
          for (s = 0; s < stars.length; s++) if (dips(B, stars[s].x, stars[s].y, 5 * k)) v += 0.14;
          if (v < best) {
            best = v;
            bad = u;
            to = j;
          }
        }
        p.lt = to;
        // with no room at all it waits unseen: two on top of each other can't be read either
        p.mute = p.d.st !== 4 && bad > (p.mute ? 0.3 : 0.9);
        if (!p.mute) set.push(labelBox(p, 1.5708 + to * 0.5236, k, V));
      });
  }
  planets.forEach(function (p) {
    var a = 1.5708 + (p.lt || 0) * 0.5236,
      B;
    if (p.la === undefined || rm) p.la = a;
    a -= p.la;
    a = Math.atan2(Math.sin(a), Math.cos(a)); // the short way round
    p.la += a * (1 - Math.exp(-dt * 3.5));
    B = labelBox(p, p.la, k, V);
    p.box = B;
    p.el.style.transform =
      'translate(' +
      B[0].toFixed(1) +
      'px,' +
      B[1].toFixed(1) +
      'px)' +
      (p.ls === 1 ? '' : ' scale(' + p.ls.toFixed(3) + ')');
    if (!p.out) p.el.style.opacity = p.mute ? 0 : p.lo.toFixed(2);
  });
}
// A bubble's way up: how far it can rise without reaching Claude, and the side with the fewest words
function wayUp(e) {
  var W = main.W,
    H = main.H,
    z = cam.z,
    C = claudeAt(W / 2, main.cy, main.mn),
    x0 = toView({ x: C[0], y: C[1] }),
    w = e.offsetWidth,
    h = e.offsetHeight,
    foot = H - e.offsetTop - h,
    cm = $('cm'),
    now = performance.now(),
    best = 99,
    up,
    j,
    v,
    x,
    to = 0,
    B;
  // in the page Claude's words are at the foot of the picture: it starts above them
  if (!cm.hidden && !(CINE && isAmb()) && cm.offsetHeight) foot = Math.max(foot, H - cm.offsetTop + 6 * TX);
  up = Math.max(60 * TX, Math.min(200 * TX, H - foot - h - x0[1] - C[2] * z));
  FIXED = fixedWords();
  for (j = 0; j < 14; j++) {
    x = 10 * TX + Math.random() * Math.max(0, W - w - 20 * TX);
    B = [x, H - foot - h - up * 0.85, x + w, H - foot - 14 * TX];
    v = (2 * dips(B, x0[0], x0[1], C[2] * z)) / h;
    planets.forEach(function (p) {
      if (p.out || !p.box) return;
      var a = toView({ x: p.box[0], y: p.box[1] }),
        b = toView({ x: p.box[2], y: p.box[3] });
      if (!p.mute) v += shared(B, [a[0], a[1], b[0], b[1]], 10 * TX) / (w * h);
      a = toView(p);
      v += dips(B, a[0], a[1], p.R * z + 6 * TX) / h;
    });
    FIXED.forEach(function (r) {
      v += (2 * shared(B, r, 4 * TX)) / (w * h);
    });
    WAYS.forEach(function (q) {
      if (now - q[2] < 1900) v += (1 - (now - q[2]) / 2400) * (x < q[1] + 6 * TX && q[0] < x + w + 6 * TX ? 1 : 0); // still close
    });
    if (v < best) {
      best = v;
      to = x;
    }
  }
  WAYS = WAYS.slice(-3).concat([[to, to + w, now]]);
  e.style.left = to.toFixed(0) + 'px';
  e.style.bottom = foot + 'px';
  e.style.setProperty('--up', -up.toFixed(0) + 'px');
  e.style.animationDuration = (1.8 + 2.4 * (up / (200 * TX))).toFixed(2) + 's'; // a short way up takes less
}
