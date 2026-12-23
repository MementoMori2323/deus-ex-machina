var $ = function (id) {
  return document.getElementById(id);
};
var stage = $('stage'),
  main = Scene($('c'), 150, false);
// ---- Planets: every subagent orbits Claude, with its own tool calls as moons ----
var agEl = $('agents'),
  planets = [],
  orb = 0;
function actText(a) {
  var x = a && t('doing')[a.v];
  if (!x) return '';
  return a.o || x.indexOf('%') < 0
    ? x.replace('%', function () {
        return a.o;
      })
    : x.replace(/:? ?%/, '') + '…';
}
var planetN = 0;
function setCrew(list) {
  var now = performance.now(),
    seen = {};
  list.forEach(function (d) {
    var p = null;
    planets.forEach(function (x) {
      if (!x.out && (x.d.id === d.id || (d.tid && x.d.tid === d.tid))) p = x;
    });
    if (!p) {
      p = {
        sq: planetN++,
        born: now / 1000,
        out: 0,
        x: 0,
        y: 0,
        off: null,
        col: S[d.st].rgb.slice(),
        el: document.createElement('div'),
      };
      p.el.className = 'pl';
      p.el.appendChild(document.createElement('b'));
      p.el.appendChild(document.createElement('small'));
      agEl.appendChild(p.el);
      planets.push(p);
      if (live) look(p, 1.12, 3);
    }
    p.d = d;
    p.at = now;
    seen[d.id] = 1;
    var nm = d.name || t('crewT')[d.ses ? 'ses' : 'sub'],
      sub = (d.st === 2 && actText(d.act)) || (d.st === 3 ? t('doneS') : t('st')[d.st]);
    if (p.el.firstChild.textContent !== nm) p.el.firstChild.textContent = nm;
    if (p.el.lastChild.textContent !== sub) p.el.lastChild.textContent = sub;
  });
  agEl.classList.toggle('many', list.length > 4);
  planets.forEach(function (p) {
    p.el.classList.toggle('calm', p.d.st !== 2 && p.d.st !== 4);
    if (!p.out && !seen[p.d.id]) {
      p.out = now / 1000;
      p.el.style.opacity = 0;
    }
  });
}
function crewDraw(c, cx, cy, mn, tt, dt) {
  var act = planets.filter(function (p) {
      return !p.out;
    }),
    n = act.length,
    k = Math.max(0.85, mn / 520),
    q,
    j,
    p,
    d,
    a,
    r,
    e,
    z,
    R,
    x,
    y,
    g,
    f,
    col;
  if (!planets.length) return;
  orb += dt * 0.07 * sc * (rm ? 0 : 1);
  var way = its('course') && its('course')(cx, cy, mn), // a theme can send them round something flat
    two = n > 4 && !way,
    D3 = CINE && !way,
    lift = isAmb() && !way ? mn * 0.045 : 0,
    rad = way
      ? [way[0], way[0]]
      : D3
        ? [Math.min(cx * 0.74, mn * 0.56), Math.min(cx * 0.46, mn * 0.33)]
        : [mn * 0.25, mn * 0.15],
    sq = way ? way[1] / way[0] : D3 ? Math.min(0.6, (mn * 0.2) / rad[0]) : 1,
    tl = D3 ? -0.12 : 0,
    ct = Math.cos(tl),
    sn = Math.sin(tl);
  function at(r, a) {
    var X = Math.cos(a) * r,
      Y = Math.sin(a) * r * sq;
    return [cx + X * ct - Y * sn, cy - lift + X * sn + Y * ct];
  }
  var seat = its('seat'), // a theme can seat them somewhere else than in orbit
    home = claudeAt(cx, cy, mn);
  c.lineWidth = 1;
  c.strokeStyle = pale(paper() ? 0.2 : 0.1);
  for (j = 0; j < (two ? 2 : 1) && !seat; j++) {
    c.beginPath();
    c.ellipse(cx, cy - lift, rad[j], rad[j] * sq, tl, 0, 6.283);
    c.stroke();
  }
  if (D3 && !seat)
    planets.sort(function (a, b) {
      return (a.dz || 0) < (b.dz || 0) ? 1 : -1;
    }); // far ones first (the loop runs backwards)
  act = planets
    .filter(function (p) {
      return !p.out;
    })
    .sort(function (a, b) {
      return a.born - b.born || a.sq - b.sq;
    });
  for (q = planets.length - 1; q >= 0; q--) {
    p = planets[q];
    d = p.d;
    j = act.indexOf(p);
    if (j >= 0) {
      a = two ? (j % 2 ? Math.PI / 4 : 0) + (j * 6.283) / n : (j * 6.283) / n;
      p.off = p.off === null ? a : p.off + (a - p.off) * Math.min(1, dt * 2.5);
      p.r = p.r ? p.r + (rad[two && j % 2 ? 1 : 0] - p.r) * Math.min(1, dt * 2.5) : rad[two && j % 2 ? 1 : 0];
    }
    e = rm ? 1 : 1 - Math.pow(1 - Math.max(0, Math.min(1, (tt - p.born) / 0.9)), 3);
    if (p.out) {
      f = Math.max(0, Math.min(1, (tt - p.out) / (rm ? 0.01 : 0.8)));
      if (f >= 1 || !p.r) {
        p.el.remove();
        planets.splice(q, 1);
        if (hov === p) hov = null;
        continue;
      }
      e = 1 - f * f;
    } // done: its result goes back to Claude
    a = p.off + orb - 2.2;
    r = p.r * e;
    g = at(r, a);
    p.dz = Math.sin(a);
    if (seat) {
      // it comes out of Claude to its place, and goes back when it is done
      if (j >= 0 || !p.to) p.to = seat(Math.max(0, j), Math.max(1, n), cx, cy, mn, tt, p);
      p.at3 = p.at3 || p.to.slice();
      for (f = 0; f < 3; f++) p.at3[f] += (p.to[f] - p.at3[f]) * (rm ? 1 : Math.min(1, dt * 3));
      g = [home[0] + (p.at3[0] - home[0]) * e, home[1] + (p.at3[1] - home[1]) * e];
      p.dz = 0;
    }
    x = p.x = g[0];
    y = p.y = g[1];
    var ds = D3 ? 1 + 0.34 * p.dz : 1;
    for (j = 0; j < 3; j++) p.col[j] += (S[d.st].rgb[j] - p.col[j]) * Math.min(1, dt * 4);
    col = (p.col[0] | 0) + ',' + (p.col[1] | 0) + ',' + (p.col[2] | 0);
    R = k * (8 + Math.min(6, Math.log(1 + d.n) * 2.2)) * (0.5 + 0.5 * e) * ds * (D3 || way ? 1.15 : 1);
    if (seat) R = p.at3[2] * (0.5 + 0.5 * e);
    c.lineCap = 'round';
    for (j = 0; j < 14 && !p.out && !seat; j++) {
      c.lineWidth = 2 * k * (1 - j / 14);
      c.strokeStyle = 'rgba(' + col + ',' + 0.32 * (1 - j / 14) + ')';
      g = at(r, a - (j + 1) * 0.045 - R / r);
      f = at(r, a - j * 0.045 - R / r);
      c.beginPath();
      c.moveTo(g[0], g[1]);
      c.lineTo(f[0], f[1]);
      c.stroke();
    }
    if (e < 1 && !seat) {
      c.lineWidth = 1.5 * k;
      c.strokeStyle = 'rgba(' + col + ',' + 0.7 * (1 - e) + ')';
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(x, y);
      c.stroke();
    }
    z = R * (2.3 + (d.st === 2 || d.st === 4 ? 0.35 * Math.sin(tt * (d.st === 4 ? 8 : 4) * sc) : 0));
    g = c.createRadialGradient(x, y, R * 0.6, x, y, z);
    g.addColorStop(0, 'rgba(' + col + ',' + (SKIN ? WORLD[SKIN].halo : 0.5) + ')');
    g.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = g;
    c.fillRect(x - z, y - z, 2 * z, 2 * z);
    if (SKIN) WORLD[SKIN].body(c, x, y, R, k, col, d, tt, p.sq * 2.1, a);
    else {
      g = c.createRadialGradient(x - Math.cos(a) * R * 0.45, y - Math.sin(a) * R * 0.45, R * 0.1, x, y, R); // lit from the core
      g.addColorStop(
        0,
        'rgb(' +
          p.col.map(function (v) {
            return (v + (255 - v) * 0.6) | 0;
          }) +
          ')',
      );
      g.addColorStop(0.55, 'rgb(' + col + ')');
      g.addColorStop(
        1,
        'rgb(' +
          p.col.map(function (v) {
            return (v * 0.28) | 0;
          }) +
          ')',
      );
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, R, 0, 6.283);
      c.fill();
      if (d.ses) {
        c.lineWidth = 1.6 * k;
        c.strokeStyle = 'rgba(' + col + ',.8)';
        c.beginPath();
        c.ellipse(x, y, R * 1.9, R * 0.55, -0.4, 0, 6.283);
        c.stroke();
      }
    }
    if (hov === p) {
      c.lineWidth = 1.5;
      c.strokeStyle = pale(0.85);
      c.beginPath();
      c.arc(x, y, R + 10 * k, 0, 6.283);
      c.stroke();
    }
    var cs = d.calls || [];
    for (j = 0; j < cs.length && !seat; j++) {
      var on = cs[j].charAt(1) === '~',
        m = (d.n - cs.length + j) * 2.399 + tt * 0.35 * sc,
        mr = R + (7 + ((d.n - cs.length + j) % 2) * 4) * k,
        mx = x + Math.cos(m) * mr * e,
        my = y + Math.sin(m) * mr * e;
      c.fillStyle =
        cs[j].charAt(1) === '!'
          ? 'rgb(255,92,70)'
          : 'rgba(' + (KC[cs[j].charAt(0)] || KC.o) + ',' + (on ? 1 : 0.85) + ')';
      c.beginPath();
      c.arc(mx, my, (on ? 2.6 + 0.8 * Math.sin(tt * 8) : 1.9) * k, 0, 6.283);
      c.fill();
    }
    p.R = R * ((seat && p.to[3]) || 1); // how far its drawing reaches
    p.ls = D3 && !seat ? 0.92 + 0.1 * p.dz : 1;
    p.lo = D3 && !seat ? 0.82 + 0.18 * p.dz : 1;
  }
  labels(act, cx, cy, mn, k, tt, dt);
}
// demo crew
var ag = [
  { id: 'd0', st: 1, t: 0, dur: 4, calls: [], n: 0 },
  { id: 'd1', st: 2, t: 0, dur: 3.5, calls: [], n: 0 },
  { id: 'd2', st: 3, t: 0, dur: 3, calls: [], n: 0 },
];
function demoCrew() {
  if (live) return;
  setCrew(
    ag.slice(0, na - 1).map(function (A, q) {
      A.name = t('demoC')[q];
      A.act = [
        { v: 'read', o: 'lib/auth.ts' },
        { v: 'test', o: '' },
        { v: 'web', o: 'jwt expiry' },
      ][q];
      return A;
    }),
  );
}
