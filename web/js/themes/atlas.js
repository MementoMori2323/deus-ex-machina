// Atlas: an explorer's map on old paper. Claude is the compass rose, and every call draws a stretch of an island
// that is different each turn
var ATL = { sd: 5.3, key: '', bg: null, fold: null, nd: -1.57, nv: 0, qx: 0, qy: 0, ql: 1, step: 0, held: 0 },
  ATN = 24, // stretches of coast in one lap of the island
  ATS = 8, // points in each
  ATI = '58,38,18', // the ink
  ATP = '243,233,207', // clean paper
  ATF = '"Palatino Linotype",Palatino,"Book Antiqua","Noto Serif",Georgia,serif';

// ---------- the sheet ----------
function atlSheet(o) {
  var W = o.W,
    H = o.H,
    mn = o.mn,
    v = back(W, H),
    c = v.getContext('2d'),
    g = c.createRadialGradient(o.cx, o.cy, mn * 0.1, o.cx, o.cy, Math.hypot(W, H) * 0.55),
    j,
    q,
    a,
    x,
    y,
    r;
  g.addColorStop(0, '#f2e8cd');
  g.addColorStop(0.55, '#e8dbbb');
  g.addColorStop(1, '#cfb684');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // age: blotches, fibres and the ring of a cup
  for (j = 0; j < 46; j++) {
    x = rnd(j + 1) * W;
    y = rnd(j + 71) * H;
    r = mn * (0.05 + 0.24 * rnd(j + 141));
    glowAt(c, x, y, r, j % 3 ? '150,104,44' : '255,248,226', 0.035 + 0.05 * rnd(j + 211));
  }
  c.lineWidth = 0.8;
  for (q = 0; q < 2; q++) {
    c.strokeStyle = q ? 'rgba(255,250,232,.35)' : 'rgba(110,74,30,.13)';
    c.beginPath();
    for (j = 0; j < 260; j++) {
      x = rnd(j + 300 + q * 500) * W;
      y = rnd(j + 600 + q * 500) * H;
      a = rnd(j + 900) * 6.283;
      r = 3 + 9 * rnd(j + 1200);
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
        x + Math.cos(a + 0.7) * r * 1.8,
        y + Math.sin(a + 0.7) * r * 1.8,
      );
    }
    c.stroke();
  }
  for (j = 0; j < 3; j++) {
    c.beginPath();
    c.arc(o.cx - W * 0.36, o.cy + H * 0.3, mn * (0.088 + 0.003 * j), 0.4 + j, 5.6 + j * 0.5);
    strokes(c, '120,78,28', 0.1 - 0.02 * j, mn * (0.006 - 0.0015 * j));
  }
  // the web of rhumb lines of a sea chart
  c.lineCap = 'butt';
  for (q = 0; q < 3; q++) {
    c.beginPath();
    for (j = 0; j < 16; j++) {
      a = j * 0.3927;
      x = o.cx + Math.cos(a) * mn * 0.86;
      y = o.cy + Math.sin(a) * mn * 0.86;
      for (r = 3; r < 8; r++) {
        if ((j + r) % 3 !== q) continue;
        c.moveTo(x, y);
        c.lineTo(o.cx + Math.cos(a + r * 0.3927) * mn * 0.86, o.cy + Math.sin(a + r * 0.3927) * mn * 0.86);
      }
      if (j % 3 === q) {
        c.moveTo(o.cx, o.cy);
        c.lineTo(o.cx + Math.cos(a) * (W + H), o.cy + Math.sin(a) * (W + H));
      }
    }
    strokes(c, ['92,60,24', '150,52,28', '46,96,74'][q], 0.13, 0.9);
  }
  // other shores, where the sheet ends
  atlShore(c, -1, W, H, mn, 0.7, 0.3);
  atlShore(c, 1, W, H, mn, 0.16, 0.34);
  return v;
}
// A coast that comes in from one side of the sheet. at: how far down, tall: how much of the side it takes
function atlShore(c, side, W, H, mn, at, tall) {
  var P = [],
    n = 26,
    j,
    q,
    f,
    x,
    y,
    far = Math.min(mn * 0.24, Math.max(0, W / 2 - mn * 0.52) * 0.62),
    e = side > 0 ? W : 0;
  if (far < mn * 0.04) return;
  for (j = 0; j <= n; j++) {
    f = j / n;
    P.push([
      e -
        side *
          far *
          (Math.pow(Math.sin(f * 3.1416), 0.7) * (0.62 + 0.3 * Math.sin(f * 9 + at * 20)) +
            0.09 * (rnd(j + at * 90) - 0.5)),
      H * (at + tall * (f - 0.5) * 1.9),
    ]);
  }
  P[0][0] = P[n][0] = e + side * 9;
  for (q = 4; q >= 0; q--) {
    c.beginPath();
    P.forEach(function (p, i) {
      c[i ? 'lineTo' : 'moveTo'](p[0] - side * q * mn * 0.0095, p[1] + (i / n - 0.5) * q * mn * 0.016);
    });
    if (!q) {
      c.fillStyle = 'rgba(176,132,62,.2)';
      c.fill();
    }
    strokes(c, ATI, q ? 0.24 - 0.045 * q : 0.62, q ? 0.8 : 1.5);
  }
  for (j = 0; j < 5; j++) {
    f = 0.24 + 0.13 * j;
    x = e - side * far * (0.2 + 0.32 * rnd(j + at * 50));
    y = H * (at + tall * (f - 0.5) * 1.9);
    atlSign(c, 'brb'.charAt(j % 3), x, y, mn * 0.026, '150,120,70', 0.55, 0);
  }
}

// ---------- the island ----------
// Every turn has its own: the shape belongs to the list of its calls
function atlIsle(L) {
  if (L.isle) return L.isle;
  var s = (ATL.sd = (ATL.sd * 1.7 + 11.3) % 97),
    R = [],
    n = ATN * ATS,
    j,
    a;
  for (j = 0; j < n; j++) {
    a = (j / n) * 6.28318;
    R.push(
      0.245 +
        0.024 * Math.sin(2 * a + s) +
        0.018 * Math.sin(3 * a + s * 2.3) +
        0.013 * Math.sin(7 * a + s * 3.1) +
        0.007 * Math.sin(13 * a + s * 5.7) +
        0.011 * (rnd(j + s * 13) - 0.5),
    );
  }
  return (L.isle = R);
}
function atlEdge(R, i, out) {
  var n = R.length,
    a = -1.5708 + (i / n) * 6.28318,
    k = Math.floor(i),
    f = i - k,
    r = R[k % n] * (1 - f) + R[(k + 1) % n] * f + (out || 0);
  return [Math.cos(a) * r, Math.sin(a) * r];
}
// where the drawing of call n goes
function atlSpot(n) {
  var j = n % ATN,
    a = -1.5708 + ((j + 0.5) / ATN) * 6.28318,
    r = j % 2 ? 0.156 : 0.201;
  return [Math.cos(a) * r, Math.sin(a) * r];
}
// The stretches that are finished stay on a sheet of their own: only what moves is drawn again on every frame
function atlLand(c, o, L, f, tt, rich) {
  var mn = o.mn,
    d = o.cv.width / o.W,
    z = Math.ceil(mn * 0.7 * d),
    slot = [],
    done = [],
    live = [],
    key = '';
  if (!L.length || f <= 0) return;
  f = Math.min(1, f);
  L.forEach(function (s) {
    slot[s.n % ATN] = s; // the second lap draws over the first
  });
  slot.forEach(function (s) {
    if (s.f === '~' || tt - s.t0 < 2) live.push(s);
    else {
      done.push(s);
      key += s.n + s.k + s.f + ' ';
    }
  });
  if (!L.sheet || L.sheet.width !== z) {
    L.sheet = layer(z, z);
    L.seen = '';
  }
  if (key !== L.seen) {
    L.seen = key;
    var g = L.sheet.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, z, z);
    g.setTransform(d, 0, 0, d, z / 2, z / 2);
    atlCoast(g, atlIsle(L), mn, done, 1, tt);
    atlSigns(g, mn, done, 1, tt, false);
  }
  c.save();
  c.translate(o.cx, o.cy);
  if (done.length) {
    c.globalAlpha = f;
    c.drawImage(L.sheet, -z / d / 2, -z / d / 2, z / d, z / d);
    if (rich > 0.02) {
      // a second coat of colour for a finished map
      c.globalAlpha = f * rich * 0.75;
      c.drawImage(L.sheet, -z / d / 2, -z / d / 2, z / d, z / d);
    }
    c.globalAlpha = 1;
  }
  if (live.length) atlCoast(c, atlIsle(L), mn, live, f, tt);
  atlSigns(c, mn, done, f, tt, true);
  atlSigns(c, mn, live, f, tt);
  c.restore();
}
// The land and the shore of some stretches, around the origin
function atlCoast(c, R, mn, list, f, tt) {
  var k = Math.max(1, mn / 560),
    wash = {},
    q,
    i;
  function seen(s) {
    return s.n >= ATN ? 1 : ramp(tt - s.t0, 0, 0.9);
  }
  // the borders between stretches wander, the one with the unknown too
  function border(j, f, back) {
    for (i = 1; i <= 6; i++) {
      var u = back ? 1 - i / 6 : i / 6,
        p = atlEdge(R, j * ATS + f),
        b = 0.088 * Math.sin(u * 3.1416) * Math.sin(u * 7 + (j % ATN) * 2.7 + R[0] * 90) * (u < 0.97 ? 1 : 0);
      c.lineTo((p[0] - p[1] * b) * u * mn, (p[1] + p[0] * b) * u * mn);
    }
  }
  function trace(s, out, go) {
    var i0 = (s.n % ATN) * ATS,
      e = ATS * seen(s),
      p;
    for (i = 0; i < e + 1; i++) {
      p = atlEdge(R, i0 + Math.min(i, e), out);
      c[i || go ? 'lineTo' : 'moveTo'](p[0] * mn, p[1] * mn);
    }
  }
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // hand-coloured from the shore inwards, each stretch in the colour of its call
  c.globalAlpha = f;
  list.forEach(function (s) {
    var g = wash[s.k],
      j = s.n % ATN,
      e = seen(s);
    if (!g) {
      g = wash[s.k] = c.createRadialGradient(0, 0, mn * 0.1, 0, 0, mn * 0.29);
      g.addColorStop(0, 'rgba(' + KC[s.k] + ',.05)');
      g.addColorStop(0.55, 'rgba(' + KC[s.k] + ',.13)');
      g.addColorStop(1, 'rgba(' + KC[s.k] + ',.5)');
    }
    c.beginPath();
    c.moveTo(0, 0);
    border(j, 0);
    trace(s, 0, true);
    if (e < 1) border(j, ATS * e, true);
    else border(j + 1, 0, true);
    c.closePath();
    c.fillStyle = g;
    c.fill();
  });
  c.globalAlpha = 1;
  c.beginPath();
  list.forEach(function (s) {
    if (seen(s) < 1) return;
    c.moveTo(0, 0);
    border(s.n % ATN, 0);
    c.moveTo(0, 0);
    border((s.n % ATN) + 1, 0);
  });
  c.setLineDash([mn * 0.004, mn * 0.007]);
  strokes(c, ATI, 0.4 * f, 1 * k);
  c.setLineDash([]);
  // the sea against the shore, and the shore
  for (q = 3; q >= 0; q--) {
    c.beginPath();
    list.forEach(function (s) {
      trace(s, q * 0.0105);
    });
    strokes(c, ATI, [0.9, 0.42, 0.25, 0.13][q] * f, (q ? 0.9 : 1.9) * k);
  }
}
// What the calls left there. moving: only the ones that never rest (mills and flags), or only the others
function atlSigns(c, mn, list, f, tt, moving) {
  var k = Math.max(1, mn / 560);
  list.forEach(function (s) {
    if (moving !== undefined && moving !== /[wa]/.test(s.k)) return;
    var p = atlSpot(s.n),
      age = tt - s.t0 - (s.n < ATN ? 0.35 : 0),
      z = age <= 0 ? 0 : rm ? 1 : 1 + 0.5 * Math.exp(-5 * age) * Math.sin(age * 11) - Math.exp(-9 * age),
      bad = s.f === '!',
      h = mn * 0.0275 * z,
      x = p[0] * mn,
      y = p[1] * mn;
    if (z <= 0) return;
    if (s.f === '~') h *= 1 + 0.09 * Math.sin(tt * 7 * sc);
    atlSign(c, s.k, x, y, h, KC[s.k], (bad ? 0.35 : 1) * f, tt);
    if (bad) {
      c.beginPath();
      c.moveTo(x - h * 0.7, y - h * 0.9);
      c.lineTo(x + h * 0.7, y + h * 0.5);
      c.moveTo(x + h * 0.7, y - h * 0.9);
      c.lineTo(x - h * 0.7, y + h * 0.5);
      strokes(c, '190,28,16', 0.95 * f, 2.6 * k);
    }
    // a long turn finds islets too
    if (s.n >= ATN) {
      p = Math.atan2(p[1], p[0]);
      z = mn * (0.314 + 0.016 * rnd(s.n));
      c.fillStyle = 'rgba(' + KC[s.k] + ',' + 0.5 * f + ')';
      blot(
        c,
        Math.cos(p) * z,
        Math.sin(p) * z,
        mn * (0.008 + 0.007 * rnd(s.n + 3)) * Math.min(1, h / (mn * 0.02)),
        s.n,
      );
      c.fill();
      strokes(c, ATI, 0.8 * f, 1.2 * k);
    }
  });
}
// What a call leaves on the map. r: a wood, e: a town, b: mountains, w: a windmill, a: a camp with its flag, o: a tower
function atlSign(c, kind, x, y, h, rgb, a, tt) {
  var j,
    q,
    z,
    ink = Math.max(0.9, h * 0.075);
  function fill(al) {
    c.fillStyle = 'rgba(' + ATP + ',' + a + ')';
    c.fill();
    c.fillStyle = 'rgba(' + rgb + ',' + al * a + ')';
    c.fill();
    strokes(c, ATI, 0.92 * a, ink);
  }
  function house(X, Y, w, t) {
    c.beginPath();
    c.moveTo(X - w, Y);
    c.lineTo(X - w, Y - t);
    c.lineTo(X, Y - t - w * 1.15);
    c.lineTo(X + w, Y - t);
    c.lineTo(X + w, Y);
    c.closePath();
    fill(0.75);
  }
  c.lineJoin = 'round';
  c.lineCap = 'round';
  y += h * 0.55;
  if (kind === 'r') {
    [
      [-0.62, -0.1, 0.42],
      [0.62, -0.06, 0.4],
      [0, 0.12, 0.54],
    ].forEach(function (t) {
      c.beginPath();
      c.moveTo(x + t[0] * h, y + t[1] * h);
      c.lineTo(x + t[0] * h, y + (t[1] - 0.6) * h);
      strokes(c, ATI, 0.9 * a, ink * 1.7);
      c.beginPath();
      for (j = 0; j < 5; j++) {
        q = 2.9 + j * 1.2566;
        c.arc(
          x + (t[0] + Math.cos(q) * t[2] * 0.34) * h,
          y + (t[1] - 0.85 + Math.sin(q) * t[2] * 0.34) * h,
          t[2] * 0.52 * h,
          q - 1.05,
          q + 1.05,
        );
      }
      c.closePath();
      fill(0.72);
    });
  } else if (kind === 'e') {
    house(x + h * 0.62, y - h * 0.06, h * 0.33, h * 0.42);
    house(x - h * 0.66, y, h * 0.36, h * 0.38);
    house(x, y + h * 0.08, h * 0.29, h * 1.02);
    c.beginPath();
    c.moveTo(x, y - h * 1.3);
    c.lineTo(x, y - h * 1.68);
    c.moveTo(x - h * 0.13, y - h * 1.54);
    c.lineTo(x + h * 0.13, y - h * 1.54);
    strokes(c, ATI, 0.9 * a, ink);
  } else if (kind === 'b') {
    [
      [0.5, -0.12, 0.62, 1.05],
      [-0.34, 0.06, 0.82, 1.5],
    ].forEach(function (m) {
      var X = x + m[0] * h,
        Y = y + m[1] * h,
        w = m[2] * h,
        t = m[3] * h;
      c.beginPath();
      c.moveTo(X - w, Y);
      c.quadraticCurveTo(X - w * 0.42, Y - t * 0.42, X - w * 0.06, Y - t);
      c.lineTo(X + w * 0.12, Y - t * 0.86);
      c.quadraticCurveTo(X + w * 0.4, Y - t * 0.4, X + w, Y);
      fill(0.6);
      c.beginPath();
      for (j = 0; j < 4; j++) {
        q = 0.16 + j * 0.2;
        c.moveTo(X + w * (0.02 + q * 0.62), Y - t * (0.9 - q));
        c.lineTo(X + w * (q * 0.5 - 0.02), Y - t * (0.62 - q * 0.75));
      }
      strokes(c, ATI, 0.7 * a, ink * 0.8);
    });
  } else if (kind === 'w') {
    c.beginPath();
    c.moveTo(x - h * 0.4, y);
    c.lineTo(x - h * 0.24, y - h * 1.02);
    c.quadraticCurveTo(x, y - h * 1.4, x + h * 0.24, y - h * 1.02);
    c.lineTo(x + h * 0.4, y);
    c.closePath();
    fill(0.7);
    c.beginPath();
    for (j = 0; j < 4; j++) {
      q = tt * 1.1 * sc + j * 1.5708 + 0.4;
      z = q + 0.26;
      c.moveTo(x, y - h * 1.02);
      c.lineTo(x + Math.cos(q) * h * 0.95, y - h * 1.02 + Math.sin(q) * h * 0.95);
      c.lineTo(x + Math.cos(z) * h * 0.92, y - h * 1.02 + Math.sin(z) * h * 0.92);
      c.lineTo(x + Math.cos(z) * h * 0.3, y - h * 1.02 + Math.sin(z) * h * 0.3);
    }
    fill(0.12);
  } else if (kind === 'a') {
    c.beginPath();
    c.moveTo(x - h * 0.85, y);
    c.quadraticCurveTo(x - h * 0.25, y - h * 0.32, x - h * 0.12, y - h * 0.86);
    c.quadraticCurveTo(x + h * 0.05, y - h * 0.32, x + h * 0.62, y);
    c.closePath();
    fill(0.7);
    c.beginPath();
    c.moveTo(x - h * 0.24, y);
    c.lineTo(x - h * 0.12, y - h * 0.5);
    c.lineTo(x + h * 0.06, y);
    c.closePath();
    c.fillStyle = 'rgba(' + ATI + ',' + 0.8 * a + ')';
    c.fill();
    c.beginPath();
    c.moveTo(x + h * 0.62, y);
    c.lineTo(x + h * 0.62, y - h * 1.6);
    strokes(c, ATI, 0.92 * a, ink * 1.2);
    c.beginPath();
    c.moveTo(x + h * 0.62, y - h * 1.6);
    for (j = 1; j < 5; j++) c.lineTo(x + h * (0.62 - 0.2 * j), y - h * (1.52 + 0.07 * Math.sin(tt * 4 * sc + j * 1.3)));
    for (j = 4; j >= 0; j--)
      c.lineTo(x + h * (0.62 - 0.2 * j), y - h * (1.12 + 0.07 * Math.sin(tt * 4 * sc + j * 1.3)));
    c.closePath();
    fill(0.95);
  } else {
    c.beginPath();
    c.moveTo(x - h * 0.42, y);
    c.lineTo(x - h * 0.36, y - h * 0.98);
    c.lineTo(x - h * 0.5, y - h * 1.02);
    for (j = 0; j < 3; j++) {
      z = x + h * (-0.5 + j * 0.38);
      c.lineTo(z, y - h * 1.42);
      c.lineTo(z + h * 0.24, y - h * 1.42);
      if (j < 2) {
        c.lineTo(z + h * 0.24, y - h * 1.24);
        c.lineTo(z + h * 0.38, y - h * 1.24);
      }
    }
    c.lineTo(x + h * 0.5, y - h * 1.02);
    c.lineTo(x + h * 0.36, y - h * 0.98);
    c.lineTo(x + h * 0.42, y);
    c.closePath();
    fill(0.6);
    c.beginPath();
    c.moveTo(x, y - h * 0.4);
    c.lineTo(x, y - h * 0.72);
    strokes(c, ATI, 0.9 * a, ink * 1.8);
  }
}

// ---------- instruments ----------
// Words along a circle. at: the angle of the middle; under: read from below
function atlWords(c, x, y, r, at, s, size, rgb, a, under) {
  if (a < 0.01) return;
  c.save();
  c.font = 'italic 600 ' + size.toFixed(1) + 'px ' + ATF;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = 'rgba(' + rgb + ',' + a + ')';
  var gap = size * 0.34,
    w = s.split('').map(function (l) {
      return c.measureText(l).width + gap;
    }),
    sum = w.reduce(function (p, v) {
      return p + v;
    }, 0),
    u = -sum / 2,
    d = under ? -1 : 1;
  s.split('').forEach(function (l, i) {
    var b = at + (d * (u + w[i] / 2)) / r;
    u += w[i];
    c.save();
    c.translate(x + Math.cos(b) * r, y + Math.sin(b) * r);
    c.rotate(b + d * 1.5708);
    c.fillText(l, 0, 0);
    c.restore();
  });
  c.restore();
}
// Claude. rot: how the rose is turned; nd: where the needle points
function atlRose(c, x, y, r, rot, nd, col, tt) {
  var j,
    q,
    a,
    l,
    b,
    k = Math.max(1, r / 52),
    dark = mixTo(col, [40, 22, 8], 0.35);
  c.save();
  c.translate(x, y);
  c.lineJoin = 'round';
  c.fillStyle = 'rgba(92,58,18,.22)';
  c.beginPath();
  c.arc(r * 0.05, r * 0.1, r * 1.08, 0, 6.283);
  c.fill();
  c.fillStyle = 'rgb(' + ATP + ')';
  c.beginPath();
  c.arc(0, 0, r * 1.05, 0, 6.283);
  c.fill();
  strokes(c, ATI, 0.95, 2 * k);
  c.beginPath();
  c.arc(0, 0, r * 0.93, 0, 6.283);
  c.moveTo(r * 0.64, 0);
  c.arc(0, 0, r * 0.64, 0, 6.283);
  strokes(c, ATI, 0.7, 0.9 * k);
  c.rotate(rot);
  c.beginPath();
  for (j = 0; j < 64; j++) {
    a = j * 0.09817;
    c.moveTo(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93);
    l = j % 4 ? 0.99 : 1.05;
    c.lineTo(Math.cos(a) * r * l, Math.sin(a) * r * l);
  }
  strokes(c, ATI, 0.8, 0.9 * k);
  // three stars, one over another, each point half in colour and half in paper
  for (q = 0; q < 3; q++) {
    var n = [8, 4, 4][q];
    l = r * [0.86, 0.98, 1.34][q];
    b = r * [0.2, 0.2, 0.23][q];
    for (j = 0; j < n; j++) {
      a = q === 0 ? 0.3927 + j * 0.7854 : (q === 1 ? 0.7854 : 0) + j * 1.5708;
      var w = q === 0 ? 0.3 : 0.7854;
      for (var h = -1; h < 2; h += 2) {
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(a + h * w) * b, Math.sin(a + h * w) * b);
        c.lineTo(Math.cos(a) * l, Math.sin(a) * l);
        c.closePath();
        c.fillStyle = h > 0 ? 'rgb(' + (q === 2 ? col : dark) + ')' : 'rgb(' + ATP + ')';
        c.fill();
        strokes(c, ATI, 0.9, 1 * k);
      }
    }
  }
  // north
  c.beginPath();
  c.moveTo(0, -r * 1.62);
  c.quadraticCurveTo(r * 0.13, -r * 1.46, 0, -r * 1.34);
  c.quadraticCurveTo(-r * 0.13, -r * 1.46, 0, -r * 1.62);
  c.moveTo(-r * 0.15, -r * 1.5);
  c.quadraticCurveTo(-r * 0.14, -r * 1.34, 0, -r * 1.36);
  c.quadraticCurveTo(r * 0.14, -r * 1.34, r * 0.15, -r * 1.5);
  c.fillStyle = 'rgb(' + col + ')';
  c.fill();
  strokes(c, ATI, 0.95, 1 * k);
  // the needle
  c.rotate(nd - rot);
  c.fillStyle = 'rgba(60,34,10,.25)';
  atlNeedle(c, r, r * 0.05);
  c.fill();
  atlNeedle(c, r, 0);
  c.fillStyle = 'rgb(44,28,14)';
  c.fill();
  c.beginPath();
  c.moveTo(0, -r * 0.085);
  c.lineTo(r * 1.2, 0);
  c.lineTo(0, r * 0.085);
  c.closePath();
  c.fillStyle = 'rgb(' + mixTo(col, [255, 70, 30], 0.45) + ')';
  c.fill();
  strokes(c, ATI, 0.95, 1 * k);
  c.beginPath();
  c.arc(0, 0, r * 0.15, 0, 6.283);
  c.fillStyle = '#d9a441';
  c.fill();
  strokes(c, ATI, 0.95, 1.2 * k);
  c.beginPath();
  c.arc(-r * 0.04, -r * 0.05, r * 0.045, 0, 6.283);
  c.fillStyle = 'rgba(255,248,220,.9)';
  c.fill();
  c.restore();
}
function atlNeedle(c, r, y) {
  c.beginPath();
  c.moveTo(-r * 0.8, y);
  c.lineTo(0, y - r * 0.085);
  c.lineTo(r * 1.2, y);
  c.lineTo(0, y + r * 0.085);
  c.closePath();
}
// A pair of dividers walks around the coast while Claude thinks, measuring. The rest of the turn it stands on its last
// step, so that it does not come and go with every call. The hinge is always towards the compass, in sight
// on: how much it is thinking
function atlDividers(c, o, a, on, col) {
  var mn = o.mn,
    u = ATL.step,
    n = Math.floor(u),
    f = ramp(u - n, 0.1, 0.9),
    dl = 0.46,
    r = mn * 0.335,
    leg = mn * 0.176,
    k = Math.max(1, mn / 560),
    A,
    B,
    T,
    j,
    q,
    b,
    x,
    y;
  function at(z) {
    return [o.cx + Math.cos(z) * r, o.cy + Math.sin(z) * r];
  }
  // the steps already taken
  c.lineCap = 'round';
  for (j = 0; j < 11; j++) {
    b = (n - j) * dl;
    q = Math.max(0, 1 - (j + f) / 11) * (0.4 + 0.6 * on);
    c.beginPath();
    c.arc(o.cx, o.cy, r, b - dl, b);
    c.setLineDash([mn * 0.007, mn * 0.011]);
    strokes(c, col, 0.85 * a * q, 1.7 * k);
    c.setLineDash([]);
    b = at(b);
    c.beginPath();
    c.arc(b[0], b[1], mn * 0.0052, 0, 6.283);
    c.fillStyle = 'rgba(' + col + ',' + a * q + ')';
    c.fill();
  }
  A = at(n * dl); // the leg that stands
  B = at((n - 1 + 2 * f) * dl); // the one that swings
  // both are as long: they close as one passes the other
  x = (A[0] + B[0]) / 2 - o.cx;
  y = (A[1] + B[1]) / 2 - o.cy;
  q = Math.hypot(x, y) || 1;
  b = Math.hypot(A[0] - B[0], A[1] - B[1]) / 2;
  b = 1 - Math.sqrt(Math.max(0, leg * leg - b * b)) / q;
  T = [o.cx + x * b, o.cy + y * b];
  x /= q;
  y /= q;
  b = Math.sin(f * 3.1416) * 0.1; // off the paper
  B = [B[0] + (T[0] - B[0]) * b, B[1] + (T[1] - B[1]) * b];
  c.globalAlpha = a;
  // its shadow on the chart
  c.beginPath();
  [A, B].forEach(function (F) {
    c.moveTo(T[0] + mn * 0.014, T[1] + mn * 0.02);
    c.lineTo(F[0] + mn * 0.002, F[1] + mn * 0.003);
  });
  strokes(c, '70,42,12', 0.17, mn * 0.013);
  [A, B].forEach(function (F, i) {
    var dx = F[0] - T[0],
      dy = F[1] - T[1],
      l = Math.hypot(dx, dy) || 1,
      nx = (-dy / l) * mn * 0.0085,
      ny = (dx / l) * mn * 0.0085,
      mx = T[0] + dx * 0.6,
      my = T[1] + dy * 0.6;
    c.beginPath();
    c.moveTo(mx, my);
    c.lineTo(F[0], F[1]);
    strokes(c, '46,38,34', 1, mn * 0.0062);
    c.beginPath();
    c.moveTo(T[0] - nx * 0.7, T[1] - ny * 0.7);
    c.lineTo(mx - nx, my - ny);
    c.lineTo(mx + nx, my + ny);
    c.lineTo(T[0] + nx * 0.7, T[1] + ny * 0.7);
    c.closePath();
    c.fillStyle = i ? '#e2b453' : '#c08f34';
    c.fill();
    strokes(c, ATI, 0.95, 1.2 * k);
  });
  c.save();
  c.translate(T[0], T[1]);
  c.rotate(Math.atan2(y, x) - 1.5708);
  c.beginPath();
  c.rect(-mn * 0.005, -mn * 0.04, mn * 0.01, mn * 0.026);
  c.fillStyle = '#c08f34';
  c.fill();
  strokes(c, ATI, 0.95, 1.2 * k);
  c.restore();
  c.beginPath();
  c.arc(T[0], T[1], mn * 0.0175, 0, 6.283);
  c.fillStyle = '#e2b453';
  c.fill();
  strokes(c, ATI, 0.95, 1.4 * k);
  c.beginPath();
  c.arc(T[0], T[1], mn * 0.0055, 0, 6.283);
  strokes(c, ATI, 0.8, 1.1 * k);
  c.globalAlpha = 1;
}
// At work: the quill
// lean: to the left below zero, to the right above it
function atlQuill(c, x, y, L, col, a, lean) {
  var j;
  c.save();
  c.globalAlpha = a;
  c.translate(x, y);
  c.save();
  c.rotate(-1.5708 + 0.5 * lean + 0.35 * Math.max(-1, Math.min(1, lean)));
  c.fillStyle = 'rgba(70,42,12,.16)';
  c.beginPath();
  c.ellipse(L * 0.62, L * 0.08, L * 0.42, L * 0.07, 0, 0, 6.283);
  c.fill();
  c.restore();
  c.rotate(-1.5708 + 0.5 * lean);
  // the vane, curved like a sail
  c.beginPath();
  c.moveTo(L * 0.3, 0);
  c.bezierCurveTo(L * 0.42, -L * 0.17, L * 0.82, -L * 0.2, L * 1.14, -L * 0.13);
  c.bezierCurveTo(L * 1.0, L * 0.03, L * 0.66, L * 0.12, L * 0.3, 0);
  c.fillStyle = '#fbf5e4';
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = 'rgba(' + col + ',.5)';
  c.fillRect(L * 0.78, -L * 0.3, L, L);
  c.beginPath();
  for (j = 0; j < 17; j++) {
    c.moveTo(L * (0.32 + j * 0.05), -L * 0.01 - L * 0.0045 * j);
    c.lineTo(L * (0.44 + j * 0.055), -L * 0.2);
    c.moveTo(L * (0.32 + j * 0.05), -L * 0.01 - L * 0.0045 * j);
    c.lineTo(L * (0.42 + j * 0.05), L * 0.14);
  }
  strokes(c, ATI, 0.28, 0.9);
  c.restore();
  c.beginPath();
  c.moveTo(L * 0.3, 0);
  c.bezierCurveTo(L * 0.42, -L * 0.17, L * 0.82, -L * 0.2, L * 1.14, -L * 0.13);
  c.bezierCurveTo(L * 1.0, L * 0.03, L * 0.66, L * 0.12, L * 0.3, 0);
  strokes(c, ATI, 0.95, Math.max(1.1, L * 0.011));
  c.beginPath();
  c.moveTo(L * 0.05, 0);
  c.quadraticCurveTo(L * 0.6, L * 0.01, L * 1.1, -L * 0.12);
  strokes(c, ATI, 0.95, Math.max(1.4, L * 0.02));
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(L * 0.13, -L * 0.022);
  c.lineTo(L * 0.15, L * 0.02);
  c.closePath();
  c.fillStyle = 'rgb(38,24,12)';
  c.fill();
  c.restore();
}

// ---------- here be dragons ----------
// Needs you: the monster of the empty seas comes up on both sides of the island and looks at Claude
function atlBeast(c, o, up, tt, col) {
  var mn = o.mn,
    sx = Math.min(1, o.W / mn / 1.62), // closer together on a narrow page
    sway = Math.sin(tt * 1.7 * sc),
    skin = mixTo(col, [243, 233, 207], 0.3),
    k = Math.max(1, mn / 560),
    j,
    q;
  c.save();
  c.translate(o.cx, o.cy);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // out of the water: whatever is below the line stays hidden
  function sea(line, fn) {
    c.save();
    c.beginPath();
    c.rect(-o.W, -o.H, o.W * 2, o.H + line * mn);
    c.clip();
    c.translate(0, (1 - up) * mn * 0.62);
    fn();
    c.restore();
  }
  function foam(x, line, w) {
    for (j = 0; j < 3; j++) {
      c.beginPath();
      c.ellipse(
        x * mn * sx,
        line * mn,
        w * mn * (0.8 + 0.3 * j + 0.08 * Math.sin(tt * 3 * sc + j)),
        w * mn * (0.13 + 0.06 * j),
        0,
        0,
        3.1416,
      );
      strokes(c, ATI, (0.7 - 0.2 * j) * up, 1.5 * k);
    }
  }
  // a body along a line of points, with its scales, its belly and its crest
  function body(P, w0, w1, crest) {
    var N = [],
      n = P.length - 1;
    P.forEach(function (p, i) {
      var a = P[Math.max(0, i - 1)],
        b = P[Math.min(n, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        w = (w0 + ((w1 - w0) * i) / n) * mn;
      N.push([(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]);
    });
    if (crest) {
      c.beginPath();
      for (j = 1; j < n; j++) {
        c.moveTo(P[j - 1][0] + N[j - 1][0] * 0.95, P[j - 1][1] + N[j - 1][1] * 0.95);
        c.lineTo(P[j][0] + N[j][0] * 1.75, P[j][1] + N[j][1] * 1.75);
        c.lineTo(P[j + 1][0] + N[j + 1][0] * 0.95, P[j + 1][1] + N[j + 1][1] * 0.95);
      }
      c.fillStyle = 'rgb(' + mixTo(col, [60, 20, 8], 0.35) + ')';
      c.fill();
      strokes(c, ATI, 0.95, 1.4 * k);
    }
    c.beginPath();
    P.forEach(function (p, i) {
      c[i ? 'lineTo' : 'moveTo'](p[0] + N[i][0], p[1] + N[i][1]);
    });
    for (j = n; j >= 0; j--) c.lineTo(P[j][0] - N[j][0], P[j][1] - N[j][1]);
    c.closePath();
    c.fillStyle = 'rgb(' + skin + ')';
    c.fill();
    strokes(c, ATI, 1, 2.4 * k);
    // belly
    c.beginPath();
    for (j = 0; j <= n; j++) c[j ? 'lineTo' : 'moveTo'](P[j][0] - N[j][0] * 0.96, P[j][1] - N[j][1] * 0.96);
    for (j = n; j >= 0; j--) c.lineTo(P[j][0] - N[j][0] * 0.34, P[j][1] - N[j][1] * 0.34);
    c.closePath();
    c.fillStyle = 'rgba(' + ATP + ',.82)';
    c.fill();
    c.beginPath();
    for (j = 1; j < n; j++) {
      c.moveTo(P[j][0] - N[j][0] * 0.96, P[j][1] - N[j][1] * 0.96);
      c.lineTo(P[j][0] - N[j][0] * 0.34, P[j][1] - N[j][1] * 0.34);
    }
    strokes(c, ATI, 0.6, 1.1 * k);
    // scales
    c.beginPath();
    for (j = 1; j < n; j++)
      for (q = 0; q < 2; q++) {
        var m = q ? 0.62 : 0.12,
          X = P[j][0] + N[j][0] * m,
          Y = P[j][1] + N[j][1] * m,
          r = Math.hypot(N[j][0], N[j][1]) * 0.24,
          a = Math.atan2(N[j][1], N[j][0]);
        c.moveTo(X + Math.cos(a - 1.3) * r, Y + Math.sin(a - 1.3) * r);
        c.arc(X, Y, r, a - 1.3, a + 1.3);
      }
    strokes(c, ATI, 0.5, 1.1 * k);
  }
  // the loops of its back, to the left
  sea(0.21, function () {
    [
      [-0.79, 0.075, 0.13, 0.026, 0.5],
      [-0.6, 0.088, 0.24, 0.036, 0],
    ].forEach(function (h) {
      var P = [];
      for (var i = 0; i <= 14; i++) {
        var a = 3.1416 * (1 - i / 14);
        P.push([
          (h[0] + Math.cos(a) * h[1]) * mn * sx,
          (0.225 -
            Math.sin(a) * h[2] * (1 + 0.07 * Math.sin(tt * 1.7 * sc + h[4])) +
            (i === 0 || i === 14 ? 0.05 : 0)) *
            mn,
        ]);
      }
      body(P.reverse(), h[3], h[3], true);
    });
  });
  foam(-0.79, 0.215, 0.085);
  foam(-0.6, 0.215, 0.1);
  // the neck and the head, to the right
  var hx = 0.525 + 0.012 * sway,
    hy = -0.125 + 0.01 * Math.sin(tt * 2.3 * sc),
    hl = 0.235 * (0.8 + 0.2 * ramp(sx, 0.6, 1)), // on a narrow page the head is smaller, and keeps off Claude
    B;
  hx = Math.max(hx * sx, 0.155 + hl * 1.1 + 0.012 * sway);
  B = [
    [0.6 * sx, 0.44],
    [0.46 * sx, 0.24],
    [0.86 * sx, 0.14],
    [(0.8 + 0.01 * sway) * sx, -0.12],
    [0.72 * sx, -0.36],
    [hx + 0.06 * sx, -0.33],
    [hx - 0.01, hy],
  ];
  sea(0.31, function () {
    var P = [];
    for (var i = 0; i <= 26; i++) {
      var t = i / 26,
        S = B;
      while (S.length > 1)
        S = S.slice(1).map(function (p, z) {
          return [S[z][0] + (p[0] - S[z][0]) * t, S[z][1] + (p[1] - S[z][1]) * t];
        });
      P.push([S[0][0] * mn, S[0][1] * mn]);
    }
    body(P, 0.064, 0.036, true); // the crest behind, the belly towards the island
    c.translate(hx * mn, hy * mn);
    c.rotate(-0.2 + 0.05 * sway);
    atlHead(c, mn * hl, tt, col, skin, k);
  });
  foam(0.585, 0.315, 0.105);
  c.restore();
  return [o.cx + (hx - hl * 1.1) * mn, o.cy - 0.42 * mn, o.cx + 0.9 * sx * mn, o.cy + 0.31 * mn, 0]; // from the snout to the neck
}
// It faces left; h is how long it is
function atlHead(c, h, tt, col, skin, k) {
  var jaw = 0.2 + 0.09 * Math.sin(tt * 2.1 * sc),
    j;
  function to(P) {
    c.beginPath();
    P.forEach(function (p, i) {
      if (!i) c.moveTo(p[0] * h, p[1] * h);
      else if (p.length > 2) c.quadraticCurveTo(p[0] * h, p[1] * h, p[2] * h, p[3] * h);
      else c.lineTo(p[0] * h, p[1] * h);
    });
  }
  function teeth(x0, y0, x1, y1, n, d) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      var a = j / n,
        b = (j + 0.9) / n;
      c.moveTo((x0 + (x1 - x0) * a) * h, (y0 + (y1 - y0) * a) * h);
      c.lineTo((x0 + (x1 - x0) * (a + b) * 0.5) * h, (y0 + (y1 - y0) * (a + b) * 0.5 + d * (j ? 1 : 1.6)) * h);
      c.lineTo((x0 + (x1 - x0) * b) * h, (y0 + (y1 - y0) * b) * h);
    }
    c.fillStyle = '#fffaf0';
    c.fill();
    strokes(c, ATI, 0.95, 1 * k);
  }
  // a fin for an ear
  to([
    [0.0, -0.18],
    [0.12, -0.52, 0.36, -0.62],
    [0.26, -0.42, 0.44, -0.34],
    [0.28, -0.26, 0.36, -0.08],
    [0.16, -0.08, 0.02, 0.04],
  ]);
  c.fillStyle = 'rgb(' + mixTo(col, [60, 20, 8], 0.35) + ')';
  c.fill();
  c.moveTo(0.04 * h, -0.14 * h);
  c.lineTo(0.34 * h, -0.58 * h);
  c.moveTo(0.05 * h, -0.09 * h);
  c.lineTo(0.4 * h, -0.33 * h);
  strokes(c, ATI, 1, 1.8 * k);
  // inside the mouth
  c.beginPath();
  c.moveTo(0.02 * h, 0.12 * h);
  c.lineTo(-0.3 * h, 0.03 * h);
  c.lineTo(-0.94 * h, 0);
  c.quadraticCurveTo(
    -0.66 * h,
    0.13 * h,
    (-0.16 - 0.72 * Math.cos(jaw) + 0.1 * Math.sin(jaw)) * h,
    (0.08 + 0.72 * Math.sin(jaw) + 0.1 * Math.cos(jaw)) * h,
  );
  c.closePath();
  c.fillStyle = 'rgb(' + mixTo(col, [40, 8, 6], 0.72) + ')';
  c.fill();
  // the lower jaw, with the tongue
  c.save();
  c.translate(-0.16 * h, 0.08 * h);
  c.rotate(-jaw);
  c.beginPath();
  c.moveTo(-0.05 * h, 0.02 * h);
  c.quadraticCurveTo(-0.5 * h, (0.02 + 0.05 * Math.sin(tt * 5 * sc)) * h, -0.86 * h, -0.05 * h);
  c.lineTo(-1.0 * h, (-0.14 + 0.03 * Math.sin(tt * 9 * sc)) * h);
  c.moveTo(-0.86 * h, -0.05 * h);
  c.lineTo(-1.02 * h, (-0.02 + 0.03 * Math.sin(tt * 9 * sc)) * h);
  strokes(c, '150,20,20', 1, h * 0.035);
  teeth(-0.72, 0.09, -0.24, 0.07, 5, -0.075);
  to([
    [0.2, -0.06],
    [-0.3, 0.06],
    [-0.6, 0.04, -0.78, 0.07],
    [-0.8, 0.15, -0.66, 0.18],
    [-0.3, 0.25, 0.22, 0.24],
  ]);
  c.closePath();
  c.fillStyle = 'rgb(' + skin + ')';
  c.fill();
  strokes(c, ATI, 1, 2.2 * k);
  c.restore();
  // the head
  teeth(-0.94, 0.0, -0.3, 0.05, 7, 0.085);
  to([
    [0.14, 0.2],
    [-0.12, 0.13],
    [-0.3, 0.05],
    [-0.62, 0.05, -0.96, 0.01],
    [-1.08, -0.08, -0.98, -0.17],
    [-0.88, -0.23, -0.78, -0.16],
    [-0.6, -0.17, -0.5, -0.27],
    [-0.38, -0.4, -0.2, -0.33],
    [0.02, -0.34, 0.16, -0.2],
  ]);
  c.closePath();
  c.fillStyle = 'rgb(' + skin + ')';
  c.fill();
  strokes(c, ATI, 1, 2.4 * k);
  // nostril, cheek and brow
  c.beginPath();
  c.ellipse(-0.88 * h, -0.12 * h, 0.035 * h, 0.022 * h, -0.4, 0, 6.283);
  c.fillStyle = 'rgb(' + ATI + ')';
  c.fill();
  c.beginPath();
  for (j = 0; j < 4; j++) c.arc((-0.12 + j * 0.03) * h, 0.0, (0.1 + j * 0.045) * h, 1.9, 3.4);
  strokes(c, ATI, 0.45, 1.2 * k);
  c.beginPath();
  c.ellipse(-0.36 * h, -0.17 * h, 0.105 * h, 0.085 * h, 0.15, 0, 6.283);
  c.fillStyle = '#ffe9a0';
  c.fill();
  strokes(c, ATI, 1, 2 * k);
  c.beginPath();
  c.ellipse((-0.385 + 0.02 * Math.sin(tt * 0.9 * sc)) * h, -0.155 * h, 0.022 * h, 0.07 * h, 0.1, 0, 6.283);
  c.fillStyle = 'rgb(20,10,4)';
  c.fill();
  c.beginPath();
  c.moveTo(-0.54 * h, -0.2 * h);
  c.lineTo(-0.2 * h, -0.31 * h);
  strokes(c, ATI, 1, 4.5 * k);
  // whiskers
  c.beginPath();
  for (j = 0; j < 2; j++) {
    c.moveTo(-0.9 * h, (-0.03 + j * 0.02) * h);
    c.quadraticCurveTo(
      (-1.15 - 0.06 * j) * h,
      (0.14 + 0.05 * Math.sin(tt * 2.4 * sc + j)) * h,
      (-1.0 - 0.22 * j) * h,
      (0.36 - 0.1 * j) * h,
    );
  }
  strokes(c, ATI, 0.9, 1.6 * k);
}

// ---------- the scene ----------
// Where the compass points, and how it is turned
function atlNorth(o, tt, dt, last) {
  var w = o.w,
    mn = o.mn,
    mv = sc,
    p,
    q,
    a,
    j;
  // where the needle wants to be: north, all over the place, on the last call, or on the monster
  p = last ? atlSpot(last.n) : [0, -1];
  q = -1.5708 + 0.16 * Math.sin(tt * 0.8 * mv) + 0.05 * Math.sin(tt * 2.3 * mv);
  if (w[1] > 0.5) q = -1.5708 + 1.5 * Math.sin(tt * 1.1 * mv) + 0.9 * Math.sin(tt * 1.9 * mv + 1);
  if (w[2] > 0.5) q = Math.atan2(p[1], p[0]) + 0.05 * Math.sin(tt * 7 * mv);
  if (w[4] > 0.3) q = -0.48 + 0.07 * Math.sin(tt * 31 * mv);
  a = q - ATL.nd;
  a = Math.atan2(Math.sin(a), Math.cos(a)); // the short way round
  // it swings past and comes back, as a needle does
  for (j = 0; j < 2; j++) {
    ATL.nv += ((a * 46 - ATL.nv * 5.5) * dt) / 2;
    ATL.nd += (ATL.nv * dt) / 2;
    a -= (ATL.nv * dt) / 2;
  }
  if (w[5] > 0.3) ATL.nd += dt * 9 * w[5] * mv;
  ATL.rot = Math.sin(run('atlSway', 0.5 * mv)) * 0.06 * w[0] + run('atlRose', (0.22 * w[1] + 1.4 * w[5]) * mv);
  ATL.r = mn * (0.088 + 0.004 * Math.sin(tt * 1.5 * mv) + 0.008 * w[3] + 0.006 * w[4] * Math.sin(tt * 9 * mv));
}
function atlas(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    mv = sc,
    col = ints(o.col),
    k = Math.max(1, mn / 560),
    age = tt - o.pulse,
    key = [W, H, mn, cy, o.cv.width].join(),
    last = stars[stars.length - 1],
    j,
    q,
    a,
    f,
    x,
    y,
    r,
    p;
  if (key !== ATL.seen) {
    ATL.seen = key;
    ATL.bg = atlSheet(o);
    ATL.fold = null;
  }
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  atlNorth(o, tt, dt, last);
  // once folded, what is inside barely changes: it is drawn again now and then
  if (w[5] > 0.985 && ATL.fold && ++ATL.held % 8) {
    atlFold(o, ramp(w[5], 0, 0.95), tt, true);
    atlRose(c, cx, cy, ATL.r * (1 - 0.12 * w[5]), ATL.rot, ATL.nd, col, tt);
    atlBurn(o, tt, dt);
    return;
  }
  c.drawImage(ATL.bg, 0, 0, W, H);
  c.lineCap = 'round';
  // the colour of the moment, like a stain of tea
  a = 0.24 * w[1] + 0.1 * w[2] + 0.22 * w[3] + 0.3 * w[4];
  if (a > 0.01) glowAt(c, cx, cy, mn * 0.62, col, a);
  // thinking: bearings are taken all around
  if (w[1] > 0.02) {
    a = run('atlBear', 0.16 * mv);
    c.beginPath();
    for (j = 0; j < 32; j++) {
      q = a + j * 0.19635;
      r = mn * (j % 2 ? 0.37 : 0.42) * ramp(w[1], 0, 1);
      c.moveTo(cx + Math.cos(q) * mn * 0.13, cy + Math.sin(q) * mn * 0.13);
      c.lineTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r);
    }
    strokes(c, col, 0.34 * w[1], 1 * k);
  }
  // the sea, everywhere but on the island
  c.beginPath();
  for (j = 0; j < 58; j++) {
    x = rnd(j + 17) * W;
    y = rnd(j + 57) * H;
    f = Math.sin(tt * (0.7 + 1.5 * w[4]) * mv + j * 1.9);
    x += f * mn * 0.008;
    y += Math.cos(tt * 0.6 * mv + j) * mn * 0.004;
    if (Math.hypot(x - cx, y - cy) < mn * 0.33) continue;
    r = mn * (0.011 + 0.006 * rnd(j + 7));
    q = r * (0.55 + 0.25 * f + 0.4 * w[4]);
    c.moveTo(x - r * 2, y);
    c.quadraticCurveTo(x - r, y - q * 1.5, x, y);
    c.quadraticCurveTo(x + r, y - q * 1.5, x + r * 2, y);
  }
  strokes(c, ATI, 0.3, 1.1 * k);
  // at work: the wind gets up
  if (w[2] > 0.02)
    for (j = 0; j < 15; j++) {
      f = (tt * (0.16 + 0.1 * rnd(j + 3)) * mv + rnd(j + 31)) % 1;
      x = -W * 0.25 + f * W * 1.5;
      y = H * (0.06 + (0.88 * (j + 0.5)) / 15);
      r = mn * (0.12 + 0.14 * rnd(j + 5));
      q = Math.sin(j * 2.1) * mn * 0.012;
      c.beginPath();
      c.moveTo(x - r, y);
      c.bezierCurveTo(x - r * 0.6, y - q * 2 - mn * 0.012, x - r * 0.3, y + q + mn * 0.012, x, y);
      a = mn * 0.013;
      c.arc(x, y - a, a, 1.5708, -2.4, true);
      strokes(c, col, 0.55 * w[2] * Math.sin(f * 3.1416), 1.6 * k);
    }
  // the island: the last turn's sinks while the new one is drawn
  f = (1 - (tt - awayT) / 0.9) * (1 - 0.3 * w[4]);
  if (old.length) atlLand(c, o, old, f, tt, 0);
  f = 1 - 0.35 * w[4];
  // what is still to be found
  a = Math.min(1, stars.length / ATN);
  if (a < 1) {
    p = atlIsle(stars);
    c.beginPath();
    for (j = Math.floor(a * p.length); j <= p.length; j++) {
      q = atlEdge(p, j);
      c[j > Math.floor(a * p.length) ? 'lineTo' : 'moveTo'](cx + q[0] * mn, cy + q[1] * mn);
    }
    c.setLineDash([mn * 0.004, mn * 0.013]);
    strokes(c, ATI, 0.42, 1.5 * k);
    c.setLineDash([]);
  }
  atlWords(
    c,
    cx,
    cy,
    mn * 0.186,
    1.5708,
    'TERRA INCOGNITA',
    mn * 0.021,
    ATI,
    0.62 * (1 - ramp(stars.length, 5, 11)) * (1 - w[4]) * (1 - w[3]),
    true,
  );
  atlLand(c, o, stars, f, tt, w[3]);
  // the dividers are out for as long as the turn lasts; when it stops thinking they end the step and stand
  a = dt * (0.9 + 0.5 * M) * 0.62 * mv;
  q = Math.ceil(ATL.step) * 0.46 + 1.12;
  q = Math.atan2(Math.sin(q), Math.cos(q));
  // when the monster comes out they walk to the top, away from it and from the card
  if (w[4] > 0.3 && Math.abs(q) > 0.24) ATL.step -= 2.5 * a * Math.sign(q);
  else ATL.step = w[1] > 0.4 ? ATL.step + a : Math.min(Math.ceil(ATL.step), ATL.step + a);
  a = 1 - w[0] - w[3];
  if (a > 0.02) atlDividers(c, o, ramp(a, 0.02, 0.7), w[1], col);
  o.sign = null;
  if (w[4] > 0.01) {
    var up = ramp(w[4], 0, 0.95);
    o.sign = atlBeast(c, o, up, tt, col);
    // it comes out in front of the circle: that is drawn later, so it is rubbed out where the monster is
    o.sign.push(function (d) {
      atlBeast(d, o, up, tt, col);
    });
    atlWords(
      c,
      cx,
      cy,
      mn * 0.338,
      W < mn * 1.3 ? -2.25 : -2.5, // clear of the card and of the monster
      'HIC SVNT DRACONES',
      mn * (W < mn * 1.3 ? 0.028 : 0.031),
      mixTo(col, [60, 10, 0], 0.4),
      ramp(w[4], 0.4, 1),
    );
  }
  if (w[5] < 0.4) atlRose(c, cx, cy, ATL.r, ATL.rot, ATL.nd, col, tt); // folded, it is drawn on top
  // the quill follows the shore as it is drawn, and writes on while the call lasts. Between two calls it waits there
  q = w[2] + (last ? w[1] : 0);
  if (q > 0.02) {
    x = 0.33;
    y = 0.02;
    p = [x, y];
    if (last) {
      f = tt - last.t0;
      p = f < 0.9 && last.n < ATN ? atlEdge(atlIsle(stars), ((last.n % ATN) + ramp(f, 0, 0.9)) * ATS) : atlSpot(last.n);
      a = last.f === '~' || f < 1.6 ? 1 : 0;
      x = p[0] + a * 0.011 * Math.sin(tt * 13 * mv) + 0.02 * (1 - a);
      y = p[1] + a * 0.005 * Math.sin(tt * 21 * mv) - 0.03 * (1 - a);
    }
    f = q < 0.1 ? 1 : 1 - Math.exp(-dt * 10);
    ATL.qx += (x - ATL.qx) * f;
    ATL.qy += (y - ATL.qy) * f;
    // it leans outwards: off the compass when it writes below, and into view when it writes at the top
    a = (p[0] < 0 ? -1 : 1) * (1 + 1.4 * ramp(p[1], -0.04, 0.12) + 1.3 * ramp(-p[1], 0.04, 0.2));
    ATL.ql += (a - ATL.ql) * (q < 0.1 ? 1 : 1 - Math.exp(-dt * 5));
    atlQuill(
      c,
      cx + ATL.qx * mn,
      cy + ATL.qy * mn,
      mn * 0.23,
      col,
      ramp(q, 0.02, 0.6),
      ATL.ql + 0.09 * Math.sin(tt * 6 * mv) * w[2],
    );
  }
  shock(c, o, age, 0.12);
  if (w[5] > 0.01) {
    atlFold(o, ramp(w[5], 0, 0.95), tt);
    atlRose(c, cx, cy, ATL.r * (1 - 0.12 * w[5]), ATL.rot, ATL.nd, col, tt);
  }
  atlBurn(o, tt, dt);
}
// Ultracode burns the sheet from the foot of the view, with the flames of an engraving
function atlBurn(o, tt, dt) {
  var c = o.ctx,
    mn = o.mn,
    k = Math.max(1, mn / 560),
    foot = inSight()[1],
    F = 0,
    n = Math.ceil(o.W / (mn * 0.052)),
    s = o.W / n,
    j,
    q,
    x,
    h,
    b,
    z;
  if (UL < 0.01) return;
  for (j = 0; j < 6; j++) F += o.w[j] * FF[j] * UL;
  // the paper goes brown, then black
  [
    [0.042, '120,66,18', 0.35],
    [0.026, '36,16,6', 0.9],
  ].forEach(function (g, i) {
    c.beginPath();
    c.moveTo(0, o.H);
    for (x = 0; x <= o.W + 12; x += 12)
      c.lineTo(
        x,
        foot - mn * g[0] * UL * (0.5 + 0.5 * rnd(Math.floor(x / 12) + 5) + 0.14 * Math.sin(x * 0.02 + tt * 0.6)),
      );
    c.lineTo(o.W, o.H);
    c.closePath();
    c.fillStyle = 'rgba(' + g[1] + ',' + g[2] * UL + ')';
    c.fill();
    if (i) strokes(c, '255,120,30', 0.85 * UL, 2.2 * k);
  });
  // the flames, one inside another
  c.lineJoin = 'round';
  for (q = 0; q < 3; q++) {
    c.beginPath();
    for (j = -1; j <= n; j++) {
      x = (j + 0.5 + 0.5 * (rnd(j + 40) - 0.5)) * s;
      h = 0.5 + 0.3 * Math.sin(tt * 3.1 * sc + j * 2.4) + 0.2 * Math.sin(tt * 5.3 * sc + j * 4.1);
      h = mn * 0.15 * F * (0.3 + 0.7 * rnd(j + 80)) * (0.55 + 0.45 * h) * (1 - 0.3 * q);
      b = s * (0.62 - 0.17 * q);
      z = s * 0.5 * Math.sin(tt * 2.3 * sc + j * 1.7) * (1 - 0.25 * q);
      c.moveTo(x - b, foot + 2);
      c.bezierCurveTo(x - b * 1.15, foot - h * 0.42, x - b * 0.1 - z * 0.4, foot - h * 0.5, x + z, foot - h);
      c.bezierCurveTo(x + z * 0.5 + b * 0.35, foot - h * 0.62, x + b * 1.15, foot - h * 0.4, x + b, foot + 2);
    }
    c.fillStyle = 'rgba(' + ['214,70,26', '242,140,40', '255,214,112'][q] + ',' + 0.95 * UL + ')';
    c.fill();
    if (q < 2) strokes(c, ATI, (q ? 0.35 : 0.85) * UL, (q ? 0.9 : 1.4) * k);
  }
  fire(o, tt, dt, sc, 0.95);
}
// Compacting: the sheet folds like a screen, and breathes while it is shut
// kept: what it had inside is still good
function atlFold(o, e, tt, kept) {
  var c = o.ctx,
    W = o.W,
    H = o.H,
    n = 8,
    v = ATL.fold,
    f = 1 - e * (0.44 + 0.1 * Math.sin(tt * 2.1 * sc)),
    tall = 1 - 0.36 * e,
    sw = W / n,
    dw = sw * f,
    up = H * 0.05 * e,
    x0 = o.cx - (W * f) / 2,
    y0 = o.cy - (H * tall) / 2 - up / 2,
    j,
    s,
    g;
  if (!v || v.width !== o.cv.width || v.height !== o.cv.height) v = ATL.fold = layer(o.cv.width, o.cv.height);
  if (!kept) v.getContext('2d').drawImage(o.cv, 0, 0);
  // the table: a darker leather, with the light falling in the middle
  g = c.createRadialGradient(o.cx, o.cy, 0, o.cx, o.cy, Math.hypot(W, H) * 0.55);
  g.addColorStop(0, '#d3bb88');
  g.addColorStop(1, '#b39862');
  c.globalAlpha = Math.min(1, e * 6);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.globalAlpha = 1;
  function edge(x, y, below) {
    // along the top from left to right, then along the foot from right to left
    for (var i = 0; i <= n; i++) {
      var z = below ? n - i : i;
      c[i || below ? 'lineTo' : 'moveTo'](x0 + z * dw + x, y0 + (z % 2 ? up : 0) + (below ? H * tall : 0) + y);
    }
  }
  for (j = 3; j > 0; j--) {
    c.beginPath();
    edge(H * 0.007 * j, H * 0.011 * j);
    edge(H * 0.007 * j, H * 0.011 * j, true);
    c.closePath();
    c.fillStyle = 'rgba(62,36,8,' + 0.15 * e + ')';
    c.fill();
  }
  for (j = 0; j < n; j++) {
    s = j % 2 ? -1 : 1;
    c.save();
    // each panel leans the other way
    c.transform(f, (s * up) / sw, 0, tall, x0 + j * dw, y0 + (s > 0 ? 0 : up));
    c.drawImage(v, (j * v.width) / n, 0, v.width / n, v.height, 0, 0, sw + 0.6 / f, H);
    g = c.createLinearGradient(0, 0, sw, 0);
    g.addColorStop(0, 'rgba(64,38,10,' + (s > 0 ? 0.3 : 0) * e + ')');
    g.addColorStop(1, 'rgba(64,38,10,' + (s > 0 ? 0.06 : 0.2) * e + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, sw + 0.6 / f, H);
    c.restore();
  }
  c.beginPath();
  edge(0, 0);
  edge(0, 0, true);
  c.closePath();
  for (j = 1; j < n; j++) {
    c.moveTo(x0 + j * dw, y0 + (j % 2 ? up : 0));
    c.lineTo(x0 + j * dw, y0 + (j % 2 ? up : 0) + H * tall);
  }
  strokes(c, ATI, 0.4 * e, 1.2);
}

// ---------- on the scene ----------
// The ships sail round the island and never over it. On a wide view they go out through the sides of the circle
function atlCourse(cx, cy, mn) {
  var band = Math.max(0, (cy - inSight()[2]) / mn);
  return [mn * Math.max(0.36, Math.min(0.58, cx / mn / 1.05 - 0.09)), mn * Math.max(0.31, Math.min(0.5, band - 0.05))];
}
// A subagent: a ship under sail
function atlShip(c, x, y, R, k, col, d, tt, ph, a) {
  var s = R * 1.25,
    on = d.st === 2,
    puff_ =
      0.24 + (on ? 0.1 * Math.sin(tt * 5 * sc + ph) + 0.1 : d.st === 3 ? -0.12 : 0.04 * Math.sin(tt * 1.6 * sc + ph)),
    turn = Math.max(-1, Math.min(1, -Math.sin(a) * 14)); // it comes about at both ends of its course
  if (Math.abs(turn) < 0.25) turn = turn < 0 ? -0.25 : 0.25;
  c.save();
  c.translate(x, y + Math.sin(tt * 2 * sc + ph) * s * 0.07);
  // the sea under it
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-s * 1.5, s * 0.78);
  c.quadraticCurveTo(-s * 0.75, s * 0.52, 0, s * 0.78);
  c.quadraticCurveTo(s * 0.75, s * 1.04, s * 1.5, s * 0.78);
  strokes(c, ATI, 0.55, 1.2 * k);
  c.scale(turn, 1);
  c.rotate(Math.sin(tt * (d.st === 4 ? 7 : 1.7) * sc + ph) * (d.st === 4 ? 0.13 : 0.07));
  c.lineJoin = 'round';
  // masts and flag
  c.beginPath();
  c.moveTo(-s * 0.36, s * 0.3);
  c.lineTo(-s * 0.36, -s * 1.12);
  c.moveTo(s * 0.34, s * 0.3);
  c.lineTo(s * 0.34, -s * 1.36);
  c.moveTo(s * 0.95, s * 0.1);
  c.lineTo(s * 1.38, -s * 0.2);
  strokes(c, ATI, 1, 1.5 * k);
  c.beginPath();
  c.moveTo(s * 0.34, -s * 1.36);
  c.lineTo(-s * 0.06, -s * (1.3 + 0.05 * Math.sin(tt * 6 * sc + ph)));
  c.lineTo(s * 0.34, -s * 1.14);
  c.closePath();
  c.fillStyle = 'rgb(' + (d.st === 4 ? '200,24,12' : col) + ')';
  c.fill();
  strokes(c, ATI, 0.9, 1 * k);
  // sails, full or slack
  [
    [-0.36, -1.0, 0.0, 0.4],
    [0.34, -1.08, -0.52, 0.42],
    [0.34, -0.46, 0.06, 0.5],
  ].forEach(function (m) {
    c.beginPath();
    c.moveTo((m[0] - m[3] * 0.72) * s, m[1] * s);
    c.lineTo((m[0] + m[3] * 0.72) * s, m[1] * s);
    c.quadraticCurveTo((m[0] + m[3] * 0.8 + puff_) * s, ((m[1] + m[2]) / 2) * s, (m[0] + m[3]) * s, m[2] * s);
    c.quadraticCurveTo(m[0] * s, (m[2] - puff_ * 0.5) * s, (m[0] - m[3]) * s, m[2] * s);
    c.quadraticCurveTo((m[0] - m[3] * 0.8 + puff_) * s, ((m[1] + m[2]) / 2) * s, (m[0] - m[3] * 0.72) * s, m[1] * s);
    c.fillStyle = 'rgb(' + mixTo(col, [250, 240, 214], 0.22) + ')';
    c.fill();
    strokes(c, ATI, 0.95, 1.1 * k);
  });
  // the hull
  c.beginPath();
  c.moveTo(-s * 1.08, -s * 0.08);
  c.lineTo(-s * 0.72, s * 0.14);
  c.lineTo(s * 0.72, s * 0.14);
  c.lineTo(s * 1.08, s * 0.0);
  c.quadraticCurveTo(s * 0.86, s * 0.7, s * 0.4, s * 0.74);
  c.lineTo(-s * 0.56, s * 0.74);
  c.quadraticCurveTo(-s * 0.98, s * 0.58, -s * 1.08, -s * 0.08);
  c.closePath();
  c.fillStyle = 'rgb(112,68,30)';
  c.fill();
  strokes(c, ATI, 1, 1.3 * k);
  c.beginPath();
  c.moveTo(-s * 0.92, s * 0.34);
  c.lineTo(s * 0.86, s * 0.34);
  strokes(c, ATP, 0.7, 1 * k);
  c.restore();
  sesRing(c, x, y, R, k, col, d);
}
// A call on the circle: a wax seal
function atlSeal(c, x, y, h, rgb, dim, s) {
  c.fillStyle = 'rgba(70,40,10,' + 0.25 * dim + ')';
  blot(c, x + h * 0.15, y + h * 0.3, h * 1.75, s.n);
  c.fill();
  c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
  blot(c, x, y, h * 1.7, s.n);
  c.fill();
  c.beginPath();
  c.arc(x, y, h * 1.08, 0, 6.283);
  strokes(c, mixTo(rgb, [30, 14, 4], 0.45), 0.75 * dim, Math.max(1, h * 0.24));
  c.beginPath();
  c.arc(x, y, h * 1.3, 3.4, 5.2);
  strokes(c, '255,246,224', 0.65 * dim, Math.max(1, h * 0.26));
  c.beginPath();
  c.arc(x, y, h * 0.42, 0, 6.283);
  c.fillStyle = 'rgba(255,246,224,' + 0.85 * dim + ')';
  c.fill();
}
// The context: the scale along the edge of the chart, filled in as it is used
function atlScale(c, cx, cy, R) {
  var n = 72,
    hot = CUd > 0.75 ? '196,74,10' : ints(main.col),
    t = Math.max(5, main.mn * 0.0105),
    b = 6.28318 / n,
    q,
    j,
    a;
  c.lineCap = 'butt';
  for (q = -1; q < 2; q++) {
    c.beginPath();
    c.arc(cx, cy, R + q * t, 0, 6.283);
    strokes(c, ATI, q ? 0.62 : 0.3, q ? 1.3 : 0.8);
  }
  for (q = 0; q < 2; q++) {
    // two rows of blocks, one against the other
    c.beginPath();
    for (j = q; j < CUd * n; j += 2) {
      a = -1.5708 + j * b;
      b = Math.min(6.28318 / n, (CUd * n - j) * (6.28318 / n));
      c.moveTo(cx + Math.cos(a) * (R + (q ? 0 : t)), cy + Math.sin(a) * (R + (q ? 0 : t)));
      c.arc(cx, cy, R + (q ? 0 : t), a, a + b);
      c.arc(cx, cy, R + (q ? -t : 0), a + b, a, true);
      c.closePath();
      b = 6.28318 / n;
    }
    c.fillStyle = 'rgb(' + hot + ')';
    c.fill();
  }
  c.beginPath();
  for (j = 0; j < 24; j++) {
    a = j * 0.2618;
    q = j % 6 ? 1.7 : 2.4;
    c.moveTo(cx + Math.cos(a) * (R + t), cy + Math.sin(a) * (R + t));
    c.lineTo(cx + Math.cos(a) * (R + t * q), cy + Math.sin(a) * (R + t * q));
  }
  strokes(c, ATI, 0.62, 1.2);
}
// The finale: the whole route is traced from call to call, back to the heart of the island, and there the sun of the
// old maps comes out, with a ray for each call
function atlFin(c, cx, cy, mn, age, tt) {
  var out = 1 - ramp(age, 5.8, 7.4),
    k = Math.max(1, mn / 560),
    P = [],
    L = finList(Math.max(12, Math.min(28, finK.length))),
    b = age - 2.75,
    n,
    f,
    j,
    q,
    a,
    r;
  if (!out) return;
  c.globalCompositeOperation = 'source-over';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  stars.slice(-ATN).forEach(function (s) {
    P.push(atlSpot(s.n));
  });
  if (P.length < 3) P = [atlSpot(3), atlSpot(9), atlSpot(16)].concat(P);
  // the last leg curls in
  q = P[P.length - 1];
  a = Math.atan2(q[1], q[0]);
  for (j = 1; j < 5; j++) {
    r = 0.15 * (1 - j / 4);
    P.push([Math.cos(a + j * 0.62) * r, Math.sin(a + j * 0.62) * r]);
  }
  // the route
  f = ramp(age, 0.2, 2.75);
  n = 14 * (P.length - 1);
  a = 1 - ramp(b, 0, 0.7);
  if (a) {
    c.beginPath();
    for (j = 0; j <= n * f; j++) {
      q = along(P, Math.min(0.9999, j / n));
      c[j ? 'lineTo' : 'moveTo'](cx + q[0] * mn, cy + q[1] * mn);
    }
    strokes(c, ATP, 0.85 * a, 7 * k);
    c.setLineDash([mn * 0.016, mn * 0.012]);
    strokes(c, '150,46,22', a, 3.2 * k);
    c.setLineDash([]);
    if (b < 0) {
      c.beginPath();
      c.arc(cx + q[0] * mn, cy + q[1] * mn, mn * 0.0115 * (1 + 0.2 * Math.sin(tt * 14)), 0, 6.283);
      c.fillStyle = 'rgb(150,46,22)';
      c.fill();
      strokes(c, ATP, 1, 2 * k);
    }
  }
  if (b <= 0) return;
  // the rays, straight and wavy by turns
  L.forEach(function (rgb, i) {
    f = ramp(b, 0.15 + 0.3 * rnd(i + 1), 0.85 + 0.35 * rnd(i + 1));
    if (!f) return;
    a = -1.5708 + (i / L.length) * 6.28318 + tt * 0.05 * sc;
    r = mn * (i % 2 ? 0.33 : 0.4) * f;
    q = 2.9 / L.length;
    function ray(z, d) {
      return [cx + Math.cos(a + z) * d, cy + Math.sin(a + z) * d];
    }
    var A = ray(-q, mn * 0.1),
      B = ray(q, mn * 0.1),
      T = ray(0, r),
      U = ray(-q * 1.1, r * 0.58),
      V = ray(q * 0.1, r * 0.7);
    c.beginPath();
    c.moveTo(A[0], A[1]);
    if (i % 2) c.quadraticCurveTo(U[0], U[1], T[0], T[1]);
    else c.lineTo(T[0], T[1]);
    if (i % 2) c.quadraticCurveTo(V[0], V[1], B[0], B[1]);
    else c.lineTo(B[0], B[1]);
    c.closePath();
    c.fillStyle = 'rgba(' + mixTo(rgb, [255, 214, 120], 0.12) + ',' + 0.86 * out + ')';
    c.fill();
    strokes(c, ATI, 0.8 * out, 1.2 * k);
  });
  // the compass turns over like a coin, and it is the sun
  f = ramp(b, 0, 0.5) * out;
  r = mn * 0.112;
  c.save();
  c.translate(cx, cy);
  c.globalAlpha = finO * ramp(f, 0, 0.3);
  c.scale(Math.max(0.02, Math.sin(f * 1.5708)), 1);
  q = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  q.addColorStop(0, '#ffe9a6');
  q.addColorStop(0.6, '#f0bd4e');
  q.addColorStop(1, '#cd8b26');
  c.fillStyle = q;
  c.beginPath();
  c.arc(0, 0, r, 0, 6.283);
  c.fill();
  strokes(c, ATI, 1, 2.2 * k);
  c.beginPath();
  c.arc(0, 0, r * 0.88, 0, 6.283);
  strokes(c, ATI, 0.45, 1 * k);
  // cheeks, brows, nose and a smile; one wink
  [-1, 1].forEach(function (s) {
    c.beginPath();
    c.arc(s * r * 0.5, r * 0.2, r * 0.17, 0, 6.283);
    c.fillStyle = 'rgba(214,92,40,.45)';
    c.fill();
    c.beginPath();
    c.arc(s * r * 0.34, -r * 0.08, r * 0.22, 3.6, 5.8);
    c.moveTo(s * r * 0.34 - r * 0.15, -r * 0.1);
    a = s > 0 && b > 1.3 && b < 1.75 ? 0 : 1;
    c.quadraticCurveTo(s * r * 0.34, -r * (0.1 + 0.12 * a), s * r * 0.34 + r * 0.15, -r * 0.1);
    if (a) c.quadraticCurveTo(s * r * 0.34, r * 0.02, s * r * 0.34 - r * 0.15, -r * 0.1);
    strokes(c, ATI, 0.95, 1.7 * k);
    if (!a) return;
    c.beginPath();
    c.arc(s * r * 0.34, -r * 0.1, r * 0.052, 0, 6.283);
    c.fillStyle = 'rgb(' + ATI + ')';
    c.fill();
  });
  c.beginPath();
  c.moveTo(-r * 0.05, -r * 0.16);
  c.quadraticCurveTo(-r * 0.02, r * 0.1, -r * 0.1, r * 0.18);
  c.quadraticCurveTo(0, r * 0.27, r * 0.1, r * 0.18);
  c.moveTo(-r * 0.36, r * 0.36);
  c.quadraticCurveTo(0, r * 0.7, r * 0.36, r * 0.36);
  c.moveTo(-r * 0.42, r * 0.33);
  c.lineTo(-r * 0.31, r * 0.4);
  c.moveTo(r * 0.42, r * 0.33);
  c.lineTo(r * 0.31, r * 0.4);
  strokes(c, ATI, 0.95, 1.8 * k);
  c.restore();
}
theme('atlas', {
  es: 'Atlas',
  en: 'Atlas',
  pic: 19,
  light: '#e8dbbb',
  burns: true,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [104, 80, 48],
    [74, 52, 190],
    [196, 74, 20],
    [16, 122, 78],
    [204, 26, 12],
    [8, 98, 158],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '46,112,176', e: '204,104,24', b: '58,132,72', w: '130,78,172', a: '196,56,100', o: '128,110,84' },
  main: atlas,
  fin: atlFin,
  ring: atlScale,
  chip: atlSeal,
  body: atlShip,
  course: atlCourse,
  halo: 0,
  hot: 0.5,
});
