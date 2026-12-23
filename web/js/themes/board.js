// Departures: a split-flap board. The state in big flaps, a row for each subagent and each of the last calls, all the
// calls of the turn as small flaps of their colour below, and the context as a line of light under them
var BRD = {
    key: '',
    v: null, // the picture: the hall, the board and its flaps where they are
    c: null,
    d: 1,
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    m: 1,
    cells: [],
    big: [],
    rows: [],
    line: [],
    seen: [], // the subagent in each row
    pics: {},
    n: 0,
    at: -9, // when what it says was last looked at
    kind: 'o',
    kindT: -9,
    font: false,
  },
  BRN = 7, // rows
  BRB = 11, // big flaps
  BRW = 0.0284, // a small flap
  BRY = { big: -0.236, bigH: 0.162, head: -0.041, row: -0.023, step: 0.0455, rowH: 0.0405, line: 0.302, lineH: 0.02 },
  BRC = '236,231,218', // the letters
  BRF = '27,30,39'; // the flaps

// ---------- a flap ----------
// What a flap shows is its letter, the colour of the letter and its own
function brdKey(ch, fg, bg) {
  return (ch || ' ') + '\t' + (ch && ch !== ' ' ? fg || BRC : '') + '\t' + (bg || BRF);
}
var BR0 = brdKey();
function brdPic(k, L) {
  var id = L.z + k,
    p,
    v,
    c,
    g,
    w = L.w,
    h = L.h,
    r = Math.min(w, h) * 0.09,
    q = h >> 1;
  if (BRD.pics[id]) return BRD.pics[id];
  if (BRD.n++ > 1600) {
    BRD.pics = {};
    BRD.n = 0;
  }
  p = k.split('\t');
  v = layer(w, h);
  c = v.getContext('2d');
  g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgb(' + mixTo(p[2], [255, 255, 255], 0.09) + ')');
  g.addColorStop(0.49, 'rgb(' + p[2] + ')');
  g.addColorStop(0.51, 'rgb(' + mixTo(p[2], [0, 0, 0], 0.2) + ')');
  g.addColorStop(1, 'rgb(' + mixTo(p[2], [0, 0, 0], 0.32) + ')');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(r, 0);
  c.arcTo(w, 0, w, h, r);
  c.arcTo(w, h, 0, h, r);
  c.arcTo(0, h, 0, 0, r);
  c.arcTo(0, 0, w, 0, r);
  c.fill();
  if (p[0] !== ' ') {
    c.fillStyle = 'rgb(' + p[1] + ')';
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font =
      L.z === 'B'
        ? '600 ' + h * 0.8 + 'px "Space Grotesk",system-ui,sans-serif'
        : '600 ' + h * 0.8 + 'px "JetBrains Mono",ui-monospace,Menlo,Consolas,monospace';
    g = c.measureText(p[0]).width;
    c.save();
    c.translate(w / 2, h * (L.z === 'B' ? 0.775 : 0.77));
    if (g > w * 0.86) c.scale((w * 0.86) / g, 1);
    c.fillText(p[0], 0, 0);
    c.restore();
  }
  // the cut in the middle, and the hinges
  c.fillStyle = 'rgba(4,5,8,.92)';
  c.fillRect(0, q, w, Math.max(1, Math.round(h * 0.014)));
  if (L.z === 'B') {
    c.fillRect(0, q - h * 0.045, w * 0.028, h * 0.09);
    c.fillRect(w - w * 0.028, q - h * 0.045, w * 0.028, h * 0.09);
  }
  return (BRD.pics[id] = v);
}
// Tells a flap what to show: after d seconds, and going through as many others as turns says
function brdSay(q, k, d, turns) {
  if (q.t === k) return;
  q.t = k;
  q.n = turns;
  q.d = q.on ? 0 : d;
}
var BRA = 'ABCDEFGHIJKLMNOPRSTUVXYZ0123456789';
function brdTurn(dt) {
  var c = BRD.c,
    i,
    q,
    A,
    B,
    h,
    k;
  for (i = 0; i < BRD.cells.length; i++) {
    q = BRD.cells[i];
    if (!q.on) {
      if (q.v === q.t) continue;
      if ((q.d -= dt) > 0) continue;
      q.on = true;
      q.u = 0;
      q.to = rm || q.n <= 1 ? q.t : brdAny(q);
    }
    q.u = rm ? 1 : q.u + dt / q.L.s;
    if (q.u >= 1) {
      q.v = q.to;
      q.n -= Math.max(1, Math.floor(q.u)); // with few frames a second it skips letters, and isn't late
      q.u = rm ? 0 : q.u % 1;
      if (q.v === q.t) {
        q.on = false;
        c.drawImage(brdPic(q.v, q.L), q.x, q.y);
        continue;
      }
      q.to = rm || q.n <= 1 ? q.t : brdAny(q);
    }
    // the flap that falls: first the old one, from above, then the back of it, with the new one
    A = brdPic(q.v, q.L);
    B = brdPic(q.to, q.L);
    h = q.L.h >> 1;
    c.drawImage(B, 0, 0, q.L.w, h, q.x, q.y, q.L.w, h);
    c.drawImage(A, 0, h, q.L.w, q.L.h - h, q.x, q.y + h, q.L.w, q.L.h - h);
    if (q.u < 0.5) {
      k = Math.cos(q.u * 3.1416);
      c.drawImage(A, 0, 0, q.L.w, h, q.x, q.y + h * (1 - k), q.L.w, Math.max(1, h * k));
      c.fillStyle = 'rgba(0,0,0,' + 0.45 * (1 - k) + ')';
      c.fillRect(q.x, q.y + h * (1 - k), q.L.w, h * k);
    } else {
      k = -Math.cos(q.u * 3.1416);
      c.drawImage(B, 0, h, q.L.w, q.L.h - h, q.x, q.y + h, q.L.w, Math.max(1, (q.L.h - h) * k));
      c.fillStyle = 'rgba(255,255,255,' + 0.14 * (1 - k) + ')';
      c.fillRect(q.x, q.y + h, q.L.w, (q.L.h - h) * k);
    }
  }
}
// on its way it goes through other letters
function brdAny(q) {
  var p = q.t.split('\t');
  return brdKey(BRA.charAt((Math.random() * BRA.length) | 0), p[1] || BRC, p[2]);
}

// ---------- the hall ----------
function brdBuild(o) {
  var W = o.W,
    H = o.H,
    m = o.mn,
    d = res(),
    v = back(W, H),
    c = v.getContext('2d'),
    N = Math.floor(Math.min(1.42, (W / m) * 0.93) / BRW),
    w = N * BRW,
    x = o.cx - (w / 2) * m,
    y = o.cy + BRY.big * m,
    p = 0.02 * m,
    j,
    g,
    r;
  function set(z, X, Y, cw, ch, gap, speed) {
    var a = Math.round(X * d),
      b = Math.round(Y * d);
    return {
      L: {
        z: z,
        w: Math.max(2, Math.round((X + cw - gap) * d) - a),
        h: Math.max(4, Math.round(ch * d)),
        s: speed,
      },
      x: a,
      y: b,
    };
  }
  function row(z, n, X, Y, cw, ch, gap, speed) {
    var R = [],
      q,
      i,
      L;
    for (i = 0; i < n; i++) {
      q = set(z, X + i * cw, Y, cw, ch, gap, speed);
      L = L || q.L; // all of a size, so that they share their pictures
      R.push({ L: L, x: q.x, y: q.y, v: BR0, t: BR0, to: BR0, n: 0, d: 0, u: 0, on: false });
    }
    BRD.cells = BRD.cells.concat(R);
    return R;
  }
  BRD.v = v;
  BRD.c = c;
  BRD.d = d;
  BRD.m = m;
  BRD.pics = {};
  BRD.n = 0;
  BRD.cols = N;
  BRD.x = x - p;
  BRD.y = y - p;
  BRD.w = w * m + 2 * p;
  BRD.h = (BRY.line + BRY.lineH - BRY.big) * m + 2.1 * p;
  BRD.cells = [];
  BRD.at = -9;
  // the wall, with panels, and the floor
  g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#07080c');
  g.addColorStop(0.55, '#141720');
  g.addColorStop(1, '#0b0d13');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  r = m * 0.24;
  for (j = -Math.ceil(W / r / 2) - 1; j < W / r / 2 + 1; j++) {
    g = o.cx + (j + 0.5) * r;
    c.fillStyle = 'rgba(0,0,0,.34)';
    c.fillRect(g, 0, m * 0.0022, H);
    c.fillStyle = 'rgba(255,255,255,.028)';
    c.fillRect(g + m * 0.0022, 0, m * 0.0016, H);
  }
  r = BRD.y + BRD.h + m * 0.03;
  g = c.createLinearGradient(0, r, 0, H);
  g.addColorStop(0, '#0a0c12');
  g.addColorStop(1, '#040508');
  c.fillStyle = g;
  c.fillRect(0, r, W, H - r);
  BRD.floor = r;
  // what holds it
  c.fillStyle = '#1b1f2a';
  [-0.36, 0.36].forEach(function (u) {
    c.fillRect(o.cx + u * w * m - m * 0.005, 0, m * 0.01, BRD.y);
  });
  // the case
  c.fillStyle = 'rgba(0,0,0,.45)';
  c.fillRect(BRD.x - m * 0.004, BRD.y + m * 0.01, BRD.w + m * 0.016, BRD.h + m * 0.006);
  g = c.createLinearGradient(0, BRD.y, 0, BRD.y + BRD.h);
  g.addColorStop(0, '#2a2f3d');
  g.addColorStop(0.04, '#171a23');
  g.addColorStop(1, '#101218');
  c.fillStyle = g;
  c.fillRect(BRD.x, BRD.y, BRD.w, BRD.h);
  c.fillStyle = '#08090d';
  c.fillRect(BRD.x + p * 0.55, BRD.y + p * 0.55, BRD.w - p * 1.1, BRD.h - p * 1.1);
  // its flaps
  r = (w * m) / BRB;
  BRD.big = row('B', BRB, x, y, r, BRY.bigH * m, r * 0.045, 0.085);
  BRD.rows = [];
  for (j = 0; j < BRN; j++)
    BRD.rows.push(
      row('S', N, x, o.cy + (BRY.row + j * BRY.step) * m, BRW * m, BRY.rowH * m, Math.max(1, BRW * m * 0.075), 0.062),
    );
  r = (w * m) / SLOTS;
  BRD.line = row('L', SLOTS, x, o.cy + BRY.line * m, r, BRY.lineH * m, r * 0.12, 0.07);
  BRD.lineW = r;
  BRD.seen = [];
  // what is printed on it
  c.font = '500 ' + (m * 0.0148).toFixed(1) + 'px "Inter",system-ui,sans-serif';
  c.fillStyle = 'rgba(198,204,220,.62)';
  c.textBaseline = 'alphabetic';
  g = t('board').head;
  [0, 2, 8, N - 11].forEach(function (u, i) {
    if (g[i]) c.fillText(g[i], x + u * BRW * m + m * 0.002, o.cy + (BRY.head + 0.0095) * m);
  });
  BRD.cells.forEach(function (q) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(brdPic(q.v, q.L), q.x, q.y);
    c.restore();
  });
  c.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- what it says ----------
function brdMs(ms, whole) {
  if (ms < 9950 && !whole) return (ms / 1000).toFixed(1) + 's';
  if (ms < 59500) return Math.round(ms / 1000) + 's';
  if (ms < 3570000) return Math.floor(ms / 60000) + ':' + ('0' + Math.floor((ms % 60000) / 1000)).slice(-2);
  return Math.floor(ms / 3600000) + 'h' + ('0' + Math.floor((ms % 3600000) / 60000)).slice(-2);
}
function brdCut(x, n) {
  x = String(x).replace(/\s+/g, ' ').trim().toLocaleUpperCase();
  return x.length > n ? x.slice(0, n - 1) + '…' : x;
}
function brdWord(tt) {
  var B = t('board'),
    n = new Date(),
    a,
    j,
    k = 'o';
  if (st === 0) return ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2);
  if (st === 4) {
    a = (live && lastD && lastD.alert && lastD.alert.kind) || 'permission';
    return (t('signT')[a] || t('signT').permission)[0];
  }
  if (st !== 2) return B.st[st];
  // what it is doing, but without changing all the time
  if (stars.length) k = stars[stars.length - 1].k;
  for (j = stars.length - 1; j >= 0; j--)
    if (stars[j].f === '~') {
      k = stars[j].k;
      break;
    }
  if (k !== BRD.kind && tt - BRD.kindT > 1.8) {
    BRD.kind = k;
    BRD.kindT = tt;
  }
  return B.k[BRD.kind];
}
// Its name and what it is doing; if they don't fit, one and then the other
function brdWho(p, tt) {
  var d = p.d,
    a = d.name || t('crewT')[d.ses ? 'ses' : 'sub'],
    b = d.st === 2 && d.act ? actText(d.act) : '';
  if (!b) return a;
  if (a.length + b.length + 3 <= BRD.cols - 20) return a + ' · ' + b;
  return (tt + p.sq * 1.3) % 8 < 5 ? a : b;
}
// The rows: [time, what, how it is, the colour of that, the colour of the first flap] or, in the middle, [text, colour]
function brdRows(tt) {
  var B = t('board'),
    A = planets
      .filter(function (p) {
        return !p.out;
      })
      .sort(function (a, b) {
        return (b.d.st === 4) - (a.d.st === 4) || a.sq - b.sq;
      }),
    L = [],
    a,
    n,
    cap,
    i,
    s;
  BRD.seen = [];
  if (st === 5) return L;
  if (st === 4) {
    a = live && lastD && lastD.alert;
    L.push([(t('signT')[(a && a.kind) || 'permission'] || t('signT').permission)[1], '255,255,255', '150,30,26']);
    // what it asks about, unless its row is right below
    s = stars[stars.length - 1];
    if (a && a.what && !(s && s.f === '~' && s.l === a.what)) L.push([a.what, '255,206,196']);
  } else if (tt - wipeT < 5) {
    L.push([t('clearB'), '255,255,255']);
  } else if (st === 0) {
    L.push([
      new Date().toLocaleDateString(document.documentElement.lang || undefined, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
      '170,178,198',
    ]);
  } else if (st === 3 && callsN) {
    L.push([
      callsN + ' ' + t(callsN === 1 ? 'call1' : 'callN') + (turnMs ? ' · ' + secs(turnMs) : ''),
      S[3].rgb.join(),
    ]);
  }
  n = BRN - L.length;
  cap = Math.max(1, n - Math.min(3, stars.length));
  if (A.length > cap) {
    // more than fit: by pages, as in the airports; who needs you is always there
    i = A.filter(function (p) {
      return p.d.st === 4;
    }).slice(0, cap);
    s = A.filter(function (p) {
      return i.indexOf(p) < 0;
    });
    a = cap - i.length;
    if (a > 0) {
      n = Math.floor(tt / 5) % Math.ceil(s.length / a);
      i = i.concat(s.slice(n * a, n * a + a));
    }
    A = i;
  }
  A.forEach(function (p) {
    var d = p.d,
      red = d.st === 4;
    BRD.seen[L.length] = p;
    L.push([
      d.ms ? brdMs(d.ms + (d.st === 3 ? 0 : performance.now() - p.at), true) : '',
      brdWho(p, tt),
      B.crew[d.st],
      red ? '255,255,255' : S[d.st].rgb.join(),
      '',
      red ? '176,34,28' : '',
    ]);
  });
  for (i = stars.length - 1; i >= 0 && L.length < BRN; i--) {
    s = stars[i];
    L.push([
      brdMs(starMs(s), s.f === '~'),
      s.l || t('kinds')[s.k],
      s.f === '~' ? B.run : s.f === '!' ? B.bad : B.ok,
      s.f === '~' ? KC.e : s.f === '!' ? '255,255,255' : KC.b,
      KC[s.k],
      s.f === '!' ? '176,34,28' : '',
    ]);
  }
  return L;
}
function brdDim(rgb, k) {
  return mixTo(rgb, [18, 21, 29], k);
}
// A tick in the middle of the colours of the turn
function brdTick(r, u) {
  function to(ax, ay, bx, by) {
    var x = u * BRW,
      y = r * BRY.step,
      dx = bx - ax,
      dy = by - ay,
      f = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - ax - f * dx, y - ay - f * dy);
  }
  return Math.min(to(-0.135, 0.15, -0.04, 0.262), to(-0.04, 0.262, 0.16, 0.012)) < 0.031;
}
function brdTell(o, tt) {
  var N = BRD.cols,
    word = brdWord(tt),
    red = st === 4,
    fg = red ? '255,255,255' : mixTo(S[st].rgb, [255, 255, 255], st === 0 ? 0.1 : 0.32),
    rows = brdRows(tt),
    age = tt - finT,
    // the cards of the summary cover the rows: while they are up, the colours of the turn stay behind them
    cards = (st === 3 || st === 0) && stars.length && document.body.classList.contains('summed'),
    j,
    i,
    q,
    k,
    off;
  if (cards || (finOn(tt) && age < FIN + 4)) BRD.seen = []; // no lamps on the mosaic
  word = word.slice(0, BRB);
  off = Math.floor((BRB - word.length) / 2);
  BRD.big.forEach(function (q, i) {
    brdSay(q, brdKey(word.charAt(i - off), fg, red ? '176,30,25' : ''), i * 0.035, 3 + ((i * 7) % 4));
  });
  for (j = 0; j < BRN; j++) {
    var R = rows[j],
      T = [],
      full = R && R.length < 4,
      x;
    if (R) {
      if (full) {
        x = brdCut(R[0], N - 2);
        off = Math.floor((N - x.length) / 2);
        for (i = 0; i < N; i++) T[i] = brdKey(x.charAt(i - off), R[1], R[2]);
      } else {
        if (R[4]) T[0] = brdKey('', '', brdDim(R[4], 0.12));
        x = (R[0] + '').slice(0, 5);
        for (i = 0; i < x.length; i++) T[7 - x.length + i] = brdKey(x.charAt(i), '160,168,188');
        x = brdCut(R[1], N - 20);
        for (i = 0; i < x.length; i++) T[8 + i] = brdKey(x.charAt(i));
        x = brdCut(R[2], 11);
        for (i = 0; i < 11; i++) if (x.charAt(i) || R[5]) T[N - 11 + i] = brdKey(x.charAt(i), R[3], R[5]);
      }
    }
    for (i = 0; i < N; i++) {
      q = BRD.rows[j][i];
      k = T[i] || BR0;
      off = 2 + ((i * 5 + j * 3) % 3);
      if (st === 1 && !R && !rm) {
        // thinking, a tide goes over the empty rows
        x =
          Math.sin(i * 0.24 + j * 0.62 - tt * 1.5 * sc) +
          Math.sin(i * 0.11 - j * 0.8 + tt * 0.8 * sc) +
          0.6 * Math.sin(i * 0.43 + j * 1.7 + tt * 1.1 * sc);
        if (x > 0.7) k = brdKey('', '', brdDim(S[1].rgb, x > 1.7 ? 0.25 : x > 1.2 ? 0.5 : 0.74));
        off = 1;
      } else if (st === 5) {
        // compacting, everything closes towards the middle
        x = Math.abs(i - (N - 1) / 2) / (N / 2);
        x = x / Math.max(0.04, 1.06 - (rm ? 0.5 : (tt * 0.42 * sc + j * 0.035) % 1));
        if (x < 1) k = brdKey('', '', brdDim(S[5].rgb, 0.88 - 0.66 * x * x));
        off = 1;
      }
      x = FIN + (i / N) * 0.7 + j * 0.04;
      if ((finOn(tt) && age > x && age < x + 3.4) || (cards && j && (age > x || age < 0))) {
        x = brdTick(j, i - (N - 1) / 2) && !(sumD && sumD.by && sumD.by !== 'done');
        x = x ? '244,240,228' : KC[stars.length ? stars[Math.floor(((i + 0.5) / N) * stars.length)].k : 'o'];
        k = brdKey('', '', brdDim(x, (st === 0 ? 0.68 : 0.4) - (x === '244,240,228' ? 0.36 : 0)));
        off = 1;
      }
      brdSay(q, k, st === 1 || st === 5 ? 0 : i * 0.007 + j * 0.03, off);
    }
  }
  BRD.line.forEach(function (q, i) {
    var s = stars[i],
      on = s && s.f === '~' && !rm && Math.sin(tt * 7 * sc) < 0;
    brdSay(
      q,
      !s
        ? BR0
        : s.f === '!'
          ? brdKey('×', '255,255,255', '196,40,32')
          : brdKey('', '', brdDim(KC[s.k], on ? 0.66 : st === 0 ? 0.45 : 0.08)),
      0,
      s && s.f === '~' ? 1 : 2,
    );
  });
}

// ---------- the scene ----------
function brdMain(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    m = o.mn,
    col = ints(o.col),
    key = [o.W, o.H, res(), m, o.cy, L, BRD.font].join(),
    age = tt - o.pulse,
    a,
    x,
    y,
    g,
    h;
  if (!BRD.font && document.fonts && document.fonts.load) {
    // drawn again when its letters arrive
    BRD.font = 'no';
    Promise.all(
      ['600 20px "Space Grotesk"', '600 20px "JetBrains Mono"', '500 20px "Inter"'].map(function (f) {
        return document.fonts.load(f);
      }),
    ).then(function () {
      BRD.font = 'yes';
    });
  }
  if (BRD.key !== key) {
    BRD.key = key;
    brdBuild(o);
  }
  if (tt - BRD.at > 0.07 || tt < BRD.at) {
    BRD.at = tt;
    brdTell(o, tt);
  }
  brdTurn(Math.min(0.2, dt));
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.drawImage(BRD.v, 0, 0, o.W, o.H);
  // the board in the polished floor
  h = Math.min(o.H - BRD.floor, BRD.h * 0.42);
  if (h > 4) {
    c.save();
    c.globalAlpha = 0.3;
    c.translate(0, BRD.floor * 2 - m * 0.024);
    c.scale(1, -1);
    c.drawImage(
      BRD.v,
      BRD.x * BRD.d,
      (BRD.y + BRD.h - h) * BRD.d,
      BRD.w * BRD.d,
      h * BRD.d,
      BRD.x,
      BRD.floor - m * 0.024 - h,
      BRD.w,
      h,
    );
    c.restore();
    g = c.createLinearGradient(0, BRD.floor, 0, BRD.floor + h);
    g.addColorStop(0, 'rgba(6,7,11,.25)');
    g.addColorStop(1, 'rgba(5,6,9,1)');
    c.fillStyle = g;
    c.fillRect(BRD.x - 2, BRD.floor, BRD.w + 4, h + 2);
  }
  // its light on the wall and on the floor
  c.globalCompositeOperation = 'lighter';
  a =
    0.22 * w[0] + 0.42 * w[1] + 0.42 * w[2] + 0.46 * w[3] + w[4] * (0.7 + 0.2 * Math.sin(tt * 4.4 * sc)) + 0.42 * w[5];
  if (age < 1.2) a += 0.35 * o.pa * (1 - age / 1.2);
  c.save();
  c.beginPath();
  c.rect(0, 0, o.W, o.H);
  c.rect(BRD.x, BRD.y, BRD.w, BRD.h);
  c.clip('evenodd');
  c.globalAlpha = Math.min(1, a);
  c.drawImage(puff(col), BRD.x - m * 0.4, BRD.y - m * 0.34, BRD.w + m * 0.8, BRD.h + m * 0.62);
  c.restore();
  // a line of light on top of the case
  c.fillStyle = 'rgba(' + mixTo(col, [255, 255, 255], 0.35) + ',' + Math.min(1, 0.35 + a) + ')';
  c.fillRect(BRD.x, BRD.y - m * 0.0018, BRD.w, m * 0.0032);
  if (w[4] > 0.02)
    [0, 1].forEach(function (i) {
      // two lamps, one and then the other
      var on = w[4] * (rm ? 0.7 : ramp(Math.sin(tt * 5 * sc + i * 3.1416), -0.2, 0.5));
      x = BRD.x + (i ? BRD.w - m * 0.035 : m * 0.035);
      y = BRD.y - m * 0.012;
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = 'rgba(' + mixTo([70, 16, 14], [255, 96, 70], on) + ',' + w[4] + ')';
      c.beginPath();
      c.arc(x, y, m * 0.014, 3.1416, 0);
      c.fill();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = on;
      c.drawImage(puff('255,70,50'), x - m * 0.13, y - m * 0.13, m * 0.26, m * 0.26);
      c.globalAlpha = 1;
    });
  // a sheen goes over the glass when the state changes
  if (age < 1.3 && !rm) {
    x = BRD.x + BRD.w * (age / 1.3) * 1.3 - BRD.w * 0.15;
    c.save();
    c.beginPath();
    c.rect(BRD.x, BRD.y, BRD.w, BRD.h);
    c.clip();
    c.globalAlpha = 0.16 * o.pa * (1 - age / 1.3);
    c.drawImage(puff(col), x - m * 0.22, BRD.y - BRD.h * 0.3, m * 0.44, BRD.h * 1.6);
    c.restore();
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
}

// ---------- the calls, the subagents and the context ----------
function brdSpot(s) {
  var q = BRD.line[Math.max(0, stars.indexOf(s))];
  if (!q) return [0, 0, 0];
  return [(q.x + q.L.w / 2) / BRD.d, (q.y + q.L.h / 2) / BRD.d, BRD.lineW * 0.75];
}
// They are flaps of the board already
function brdChip() {}
function brdSeat(j, n, cx, cy, mn, tt, p) {
  var r = BRD.seen.indexOf(p),
    q = BRD.rows[Math.max(0, r)][0];
  // one that is on another page has no lamp, and a lamp doesn't travel from row to row
  p.at3 = null;
  return [(q.x + q.L.w / 2) / BRD.d, (q.y + q.L.h / 2) / BRD.d, r < 0 ? 0.001 : BRW * 0.36 * mn];
}
function brdBody(c, x, y, R, k, col, d, tt) {
  var on = d.st === 4 ? blink(5) : d.st === 1 ? 0.6 + 0.4 * Math.sin(tt * 3 * sc) : d.st === 0 ? 0.35 : 1;
  if (R < 0.5) return;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.6 * on;
  c.drawImage(puff(col), x - R * 2.6, y - R * 2.6, R * 5.2, R * 5.2);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = 'rgb(' + mixTo(col, [20, 22, 30], 0.7 * (1 - on)) + ')';
  c.beginPath();
  if (d.ses) c.rect(x - R * 0.8, y - R * 0.8, R * 1.6, R * 1.6);
  else c.arc(x, y, R * 0.9, 0, 6.283);
  c.fill();
}
// The context: a line of light under the calls
function brdRing(c) {
  var m = BRD.m,
    x = BRD.line[0].x / BRD.d,
    w = BRD.cols * BRW * m,
    y = BRD.y + BRD.h - m * 0.0075,
    h = m * 0.0045,
    hot = CUd > 0.75,
    j;
  c.fillStyle = 'rgba(150,160,190,.2)';
  c.fillRect(x, y, w, h);
  c.fillStyle = hot ? 'rgb(255,190,60)' : 'rgb(' + mixTo(ints(main.col), [255, 255, 255], 0.25) + ')';
  c.fillRect(x, y, w * CUd, h);
  c.fillStyle = '#08090d';
  for (j = 1; j < 20; j++) c.fillRect(x + (w * j) / 20 - m * 0.001, y, m * 0.002, h);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.7;
  c.drawImage(puff(hot ? '255,190,60' : ints(main.col)), x + w * CUd - m * 0.03, y - m * 0.02, m * 0.06, m * 0.044);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
}
theme('board', {
  es: 'Panel de salidas',
  en: 'Departures',
  states: [
    [176, 186, 206],
    [112, 164, 255],
    [255, 192, 64],
    [96, 220, 142],
    [255, 70, 54],
    [92, 212, 226],
  ],
  calls: {
    r: '96,162,255',
    e: '255,184,60',
    b: '88,208,132',
    w: '178,140,255',
    a: '255,116,166',
    o: '196,202,216',
  },
  main: brdMain,
  chip: brdChip,
  body: brdBody,
  spot: brdSpot,
  seat: brdSeat,
  ring: brdRing,
  core: [0, 0.03, 0.34],
  side: 0.73,
  zoom: 0,
  fin: true, // the board itself does it
  halo: 0,
  hot: 0.4,
  pic: 21,
});
