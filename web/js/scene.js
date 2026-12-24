// As sharp and as fast as the screen allows. A theme that can't hold 30 frames a second on this machine
// loses sharpness step by step, and only that theme
var RS = 1,
  LV = [],
  lvN = 0,
  lvT = 0,
  lvSkip = 1,
  SMO = [],
  smo = 1; // smo: how often the slow layers (clouds, gears, light) are redrawn
function setRes() {
  var a = Math.max(1, stage.clientWidth * stage.clientHeight),
    b = Math.min(2, Math.max(window.devicePixelRatio || 1, 1.5), Math.sqrt(9e6 / a));
  RS = Math.max(0.75, b * Math.pow(0.8, LV[SKIN] || 0));
  // big pixels have to fall on whole pixels of the screen, or some come out wider than others
  if (its('pixels')) {
    b = window.devicePixelRatio || 1;
    RS = b / Math.max(1, Math.ceil(b / Math.max(RS, Math.min(b, 1)) - 0.01));
  }
  smo = 1;
  lvN = lvT = 0;
  lvSkip = 1;
}
// It has rested for a minute and nobody touches the page: half the frames are enough until something happens
function calm(tt) {
  return st === 0 && !REC && tt - Math.max(moved, hist.length ? hist[hist.length - 1].t0 : 0) > 60;
}
function pace(raw) {
  if (raw > 0.5) return;
  if (REC || calm(performance.now() / 1000)) return;
  if (performance.now() / 1000 - finT < 8) return; // a few heavy seconds are no reason to look worse for good
  lvT += raw;
  lvN++;
  if (lvT < 1) return;
  var avg = lvT / lvN;
  lvT = lvN = 0;
  if (lvSkip > 0) {
    lvSkip--;
    return;
  }
  if (avg > (SAVE ? 0.045 : 0.036) && RS > 0.76) {
    LV[SKIN] = (LV[SKIN] || 0) + (avg > 0.055 ? 2 : 1);
    fitAll();
    return;
  }
  if (smo < 1 && avg > 0.0185) {
    smo = 1;
    SMO[SKIN] = true;
  } else if (avg < 0.0175 && !LV[SKIN] && !SMO[SKIN]) smo = 0.3;
}
function res() {
  return RS;
}
var CINE = true;
try {
  CINE = localStorage.getItem('ca-cine') !== '0';
} catch (e) {}
function Scene(cv, n, sm) {
  var o = {
    cv: cv,
    ctx: cv.getContext('2d'),
    st: 0,
    w: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // how much of each state is showing, then how fast that changes
    col: S[0].rgb.slice(),
    cg: S[0].rgb.concat(0, 0, 0), // the colour and how fast it changes
    tr: S[0].trail,
    P: [],
    W: 0,
    H: 0,
    cx: 0,
    cy: 0,
    mn: 0,
    pulse: -9,
    wv: [], // the last waves, so a new one never cuts the one before
    wipe: -99,
    bad: -99, // when a call last failed
    hurt: 0, // how much of it still shows, 1 to 0
    fin: -99,
    pa: 0.22,
    sm: sm,
    u: sm ? 0.55 : 1,
    s: sm ? 0.22 : 1,
    n: n,
  };
  for (var k = 0; k < n; k++)
    o.P.push({
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      ph: Math.random(),
      sp: 0.6 + Math.random() * 0.9,
      a0: Math.random() * 6.283,
      z: k % 3,
      r0: [0.14, 0.24, 0.33][k % 3] + Math.random() * 0.02,
      rt: 0.08 + (k % 5) * 0.068,
    });
  o.rg = function (a) {
    return 'rgba(' + (o.col[0] | 0) + ',' + (o.col[1] | 0) + ',' + (o.col[2] | 0) + ',' + a + ')';
  };
  // true if anything changed: the picture is kept unless a new scene starts
  o.fit = function (anew) {
    var r = { width: o.cv.clientWidth, height: o.cv.clientHeight },
      d = res(),
      first = o.W === 0,
      far = !(CINE && isAmb()),
      key = [r.width, r.height, d, far].join(),
      kept = null;
    if (!r.width || !r.height || (key === o.key && !anew)) return false;
    o.key = key;
    if (!first && !anew) {
      kept = document.createElement('canvas');
      kept.width = o.cv.width;
      kept.height = o.cv.height;
      kept.getContext('2d').drawImage(o.cv, 0, 0);
    }
    o.cv.width = r.width * d;
    o.cv.height = r.height * d;
    o.ctx.setTransform(d, 0, 0, d, 0, 0);
    o.W = r.width;
    o.H = r.height;
    o.cx = o.W / 2;
    // with no black bands the words are over the picture: it stands back and leaves them the foot
    o.mn = Math.min(o.W, o.H) * (far ? 0.86 : 1);
    o.cy = o.H / 2 - (far ? Math.max(0, Math.min(o.H * 0.045, (o.H - o.mn * 0.9) / 2)) : 0);
    if (first)
      o.P.forEach(function (p) {
        p.x = Math.random() * o.W;
        p.y = Math.random() * o.H;
        p.px = p.x;
        p.py = p.y;
      });
    o.ctx.fillStyle = paper() || '#07080d';
    o.ctx.fillRect(0, 0, o.W, o.H);
    if (kept) o.ctx.drawImage(kept, 0, 0, o.W, o.H);
    return true;
  };
  o.hit = function (at, a) {
    // a small change does not cut a big wave short
    if (a > 0.5 || o.pa <= a || at - o.pulse > 2) {
      o.pulse = at;
      o.pa = a;
    }
    if (o.wv.length > 3) o.wv.shift();
    o.wv.push([at, a]);
  };
  o.set = function (k) {
    o.st = k;
    o.due = 0;
    o.was = [o.pulse, o.pa];
    o.hit(performance.now() / 1000, k === 3 || k === 4 ? 0.7 : 0.22);
    if (!sm && ultra && k === 3) burst(o);
  };
  o.frame = function (tt, dt) {
    if (!o.W) return;
    var ctx = o.ctx,
      w = o.w,
      W = o.W,
      H = o.H,
      cx = o.cx,
      cy = o.cy,
      mn = o.mn,
      u = o.u,
      s = o.s,
      tg = S[o.st],
      tc = tint(o.st),
      j,
      a,
      r,
      x,
      y,
      mv = sc,
      al = 0.55 + 0.45 * IN;
    FRM++;
    if (o.due && tt >= o.due) {
      o.hit(o.due, 0.7);
      o.due = 0;
    }
    FDT = dt;
    for (i = 0; i < 6; i++) glide(w, i, 6, i === o.st ? 1 : 0, 3.6, dt);
    for (i = 0; i < 3; i++) {
      glide(o.cg, i, 3, tc[i], 3.6, dt);
      o.col[i] = o.cg[i];
    }
    // a failed call turns everything red for a moment, whatever the state
    a = tt - o.bad;
    o.hurt = a < 0 || a > 1.2 ? 0 : Math.min(1, a / 0.07) * Math.pow(1 - a / 1.2, 1.6) * (rm ? 0.5 : 1);
    if (o.hurt) o.col = mix(o.col, BAD, 0.85 * o.hurt);
    o.tr += (tg.trail - o.tr) * (1 - Math.exp(-dt * 1.8));
    if (SKIN) {
      WORLD[SKIN].main(o, tt, dt);
      return;
    }
    // trails fade by time, not by frame, so they look the same at any frame rate
    var ft = 1 - Math.pow(1 - o.tr, Math.min(dt, 0.05) * 60),
      ap = al;
    al *= o.tr > 0 ? ft / o.tr : 1;
    ctx.fillStyle = 'rgba(7,8,13,' + ft + ')';
    ctx.fillRect(0, 0, W, H);
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, mn * 0.45);
    g.addColorStop(0, o.rg((0.05 + 0.13 * (w[1] + w[3] * 0.8) + 0.05 * w[2]) * al));
    g.addColorStop(1, o.rg(0));
    ctx.fillStyle = g;
    r = mn * 0.45;
    ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    if (!sm && !CINE)
      for (j = 0; j < 2; j++) {
        x = cx + Math.cos(tt * 0.05 * sc + j * 3.1) * W * 0.3;
        y = cy + Math.sin(tt * 0.07 * sc + j * 2.6) * H * 0.24;
        g = ctx.createRadialGradient(x, y, 0, x, y, mn * 0.62);
        var nc = j ? mix(o.col, [60, 80, 190], 0.6) : o.col;
        g.addColorStop(0, 'rgba(' + (nc[0] | 0) + ',' + (nc[1] | 0) + ',' + (nc[2] | 0) + ',' + 0.16 * o.tr * al + ')');
        g.addColorStop(1, 'rgba(' + (nc[0] | 0) + ',' + (nc[1] | 0) + ',' + (nc[2] | 0) + ',0)');
        ctx.fillStyle = g;
        r = mn * 0.62;
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    ctx.globalCompositeOperation = 'lighter';
    if (!sm) {
      r = mn * (0.05 + 0.006 * Math.sin(run('core', (0.9 + 2.2 * w[1] + 3 * w[2] + 5 * w[4]) * mv)));
      g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      a = o.tr * al * (0.5 + 0.5 * (1 - w[0]));
      g.addColorStop(0, 'rgba(255,255,255,' + 0.9 * a + ')');
      g.addColorStop(0.35, o.rg(0.8 * a));
      g.addColorStop(1, o.rg(0));
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    }
    ctx.lineWidth = 1.5 * u;
    if (w[1] > 0.02 || w[3] > 0.02 || w[4] > 0.02)
      for (j = 0; j < 5; j++) {
        r =
          mn * (0.08 + 0.068 * j) +
          Math.sin(tt * 1.1 * mv - j * 0.9) * mn * 0.025 * M +
          Math.sin(tt * 6 * mv - j) * mn * 0.012 * w[4];
        a =
          (w[1] * (0.4 - 0.05 * j) +
            w[3] * 0.12 * (j === 1 ? 1 : 0) +
            w[4] * (0.5 - 0.07 * j) * (0.6 + 0.4 * Math.sin(tt * 6 * mv))) *
          al;
        if (a < 0.01) continue;
        ctx.strokeStyle = o.rg(a);
        ctx.beginPath();
        if (CINE && !rm) {
          x = 1 + j * 0.13;
          ctx.ellipse(
            cx,
            cy,
            Math.max(r * 1.12, 1),
            Math.max(r * 1.12 * Math.abs(Math.cos(tt * 0.32 * x * (j % 2 ? -1 : 1) + j * 0.9)), 0.5),
            tt * 0.09 * (j % 2 ? 1 : -1) + j * 0.63,
            0,
            6.283,
          );
        } else ctx.arc(cx, cy, Math.max(r, 1), 0, 6.283);
        ctx.stroke();
      }
    if (w[5] > 0.02) {
      for (j = 0; j < 4; j++) {
        var f = (tt * 0.55 * mv + j / 4) % 1;
        ctx.strokeStyle = o.rg(w[5] * 0.5 * f * al);
        ctx.lineWidth = 1.5 * u;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1, mn * 0.46 * (1 - f)), 0, 6.283);
        ctx.stroke();
      }
      var cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, mn * (0.1 + 0.03 * Math.sin(tt * 4 * mv)));
      cg.addColorStop(0, o.rg(0.7 * w[5] * al));
      cg.addColorStop(1, o.rg(0));
      ctx.fillStyle = cg;
      r = mn * 0.14;
      ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    }
    if (w[2] > 0.02) {
      var nl = o.sm ? 3 : 5,
        fq = 0.015 / s,
        step = 10 * u;
      ctx.setLineDash([40 * u, 28 * u]);
      ctx.lineDashOffset = -tt * (120 + 90 * M) * mv * s;
      for (j = 0; j < nl; j++) {
        ctx.strokeStyle = o.rg(w[2] * 0.4 * al);
        ctx.beginPath();
        for (x = 0; x <= W; x += step) {
          y = cy + (j - (nl - 1) / 2) * H * (o.sm ? 0.22 : 0.14) + Math.sin(x * fq + tt * 2.4 * mv + j) * 18 * M * s;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    o.wv.forEach(function (v) {
      for (var j = 0; j < 2; j++) {
        var q = tt - v[0] - j * 0.3;
        if (q < 0 || q > 2.2) continue;
        ctx.lineWidth = 2.5 * u;
        ctx.strokeStyle = o.rg((1 - q / 2.2) * v[1] * al);
        ctx.beginPath();
        ctx.arc(cx, cy, q * mn * 0.5 + 2, 0, 6.283);
        ctx.stroke();
      }
    });
    ctx.lineWidth = 1.5 * u;
    var wp = rm ? 0 : Math.max(0, 1 - (tt - o.wipe) / 0.9); // /clear blows them outwards
    var fa = tt - o.fin; // a finale draws them in and lets them go
    if (!rm && fa < 1.6) wp = fa < 0.75 ? -0.5 * (fa / 0.75) : 0.75 * (1 - (fa - 0.75) / 0.85);
    var nv = Math.floor(o.n * (o.sm ? 1 : QL));
    ctx.lineCap = 'round';
    for (var z = 0; z < 3; z++) {
      var zs = [0.6, 1, 1.45][z],
        zw = [0.6, 1, 1.7][z],
        za = [0.5, 0.85, 1][z];
      ctx.beginPath();
      for (i = z; i < nv; i += 3) {
        var p = o.P[i],
          vx = 0,
          vy = 0,
          dx,
          dy,
          d,
          hx,
          hy,
          an;
        vx += w[0] * Math.sin(tt * 0.3 + p.ph * 6) * 6 * s;
        vy += w[0] * Math.cos(tt * 0.25 + p.ph * 5) * 6 * s;
        dx = p.x - cx;
        dy = p.y - cy;
        d = Math.sqrt(dx * dx + dy * dy) || 1;
        vx += w[1] * ((-dy / d) * 30 * p.sp * M * s + ((mn * p.rt - d) * 0.8 * dx) / d);
        vy += w[1] * ((dx / d) * 30 * p.sp * M * s + ((mn * p.rt - d) * 0.8 * dy) / d);
        vx += w[2] * (120 + 200 * M) * p.sp * s;
        vy += w[2] * ((cy + (p.ph - 0.5) * H * 0.8 - p.y) * 0.6 + Math.cos((p.x * 0.02) / s + tt * 3) * 35 * M * s);
        an = p.a0 + tt * 0.06 * mv;
        hx = cx + Math.cos(an) * p.r0 * mn;
        hy = cy + Math.sin(an) * p.r0 * mn;
        vx += w[3] * (hx - p.x) * 1.2;
        vy += w[3] * (hy - p.y) * 1.2;
        vx += w[4] * (Math.sin(tt * 9 + p.ph * 40) * 45 * s - (dy / d) * 50 * s + ((mn * p.rt - d) * 0.8 * dx) / d);
        vy += w[4] * (Math.cos(tt * 8 + p.ph * 30) * 45 * s + (dx / d) * 50 * s + ((mn * p.rt - d) * 0.8 * dy) / d);
        if (wp) {
          an = wp > 0 ? 950 * wp : 950 * wp * Math.min(1, d / (mn * 0.2)); // none shoots past the core
          vx += (dx / d) * an * s;
          vy += (dy / d) * an * s;
        }
        vx += w[5] * (-dx * 0.9 - (dy / d) * 60 * s);
        vy += w[5] * (-dy * 0.9 + (dx / d) * 60 * s);
        p.px = p.x;
        p.py = p.y;
        p.x += vx * dt * mv * zs;
        p.y += vy * dt * mv * zs;
        if (p.x > W + 8) {
          p.x = -8;
          p.px = p.x;
        } else if (p.x < -8) {
          p.x = W + 8;
          p.px = p.x;
        }
        if (p.y > H + 8) {
          p.y = -8;
          p.py = p.y;
        } else if (p.y < -8) {
          p.y = H + 8;
          p.py = p.y;
        }
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x + 0.01, p.y + 0.01);
      }
      a = (0.35 + 0.4 * (w[1] + w[2]) + 0.25 * w[3] + 0.15 * w[0] + 0.4 * w[4] + 0.4 * w[5]) * ap * za;
      ctx.lineWidth = (1.6 + w[2] * 0.6) * u * zw;
      ctx.strokeStyle = o.rg(a);
      ctx.stroke();
      ctx.lineWidth *= 3.2;
      ctx.strokeStyle = o.rg(a * 0.22);
      ctx.stroke();
    }
    if (!sm && UL > 0.01) fire(o, tt, dt, mv, ap);
    ctx.globalCompositeOperation = 'source-over';
  };
  return o;
}
