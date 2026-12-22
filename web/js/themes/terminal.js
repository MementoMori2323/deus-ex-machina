// Terminal: a grid of characters, redrawn 20 times a second like the real thing. Claude is the spinning torus
var TM = { acc: 1, key: '', ask: 'permission' },
  RAMP = ' .,-~:;=!*#$@',
  CODE =
    'const user=await db.find({id}) if(!ok)return null; for(const t of tests)run(t); git diff --stat export default {} ',
  // big letters: seven rows of five dots, each row a digit in base 32 (the I is three dots wide)
  BIG = {
    A: 'ehhvhhh',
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
function tmBig(c, s, n, x, y, z) {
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
// Thinking: two trees of folders, one on each side. A row for every line of the screen
function tmTree(ny) {
  var W = ['auth/', 'session', 'if', 'else', '??', 'cache/', 'null', 'user', '!ok', 'tests/', '404', 'token', '...'];
  return [0, 1].map(function (s) {
    var L = [],
      d = 0,
      j,
      n;
    for (j = 0; j < ny; j++) {
      n = j ? Math.max(0, Math.min(3, d + [1, 1, 0, -1, -2][Math.floor(rnd(j * 3 + s * 77) * 5)])) : 0;
      if (n > d + 1) n = d + 1;
      d = n;
      L.push(
        '│  │  │  '.slice(0, d * 3) +
          (rnd(j + s * 31) > 0.7 ? '└─ ' : '├─ ') +
          W[Math.floor(rnd(j * 5 + s * 13) * W.length)],
      );
    }
    return L;
  });
}
// Needs you: a sign in reverse video, that can be read from the other side of the room
function tmSign(o, e, tt) {
  var c = o.ctx,
    s = t('signT')[TM.ask] || t('signT').permission,
    n = tmBig(c, s[0], 0),
    z = Math.min(o.mn * 0.0195, (o.W * 0.86) / Math.max(1, cam.z) / (n + 6)),
    fs = Math.max(12, z * 2),
    w = (n + 6) * z * ramp(e, 0, 0.45),
    h = 11 * z + fs * 1.4,
    x = o.cx - w / 2,
    y = o.cy - h / 2;
  o.sign = [x, y, x + w, y + h, 1.5 * z];
  c.fillStyle = '#030503';
  c.fillRect(x - 1.5 * z, y - 1.5 * z, w + 3 * z, h + 3 * z);
  c.fillStyle = 'rgb(' + ints(o.col) + ')';
  c.fillRect(x, y, w, h);
  c.fillStyle = '#030503';
  c.beginPath();
  // typed letter by letter
  tmBig(c, s[0], Math.ceil(s[0].length * ramp(e, 0.4, 0.95)), o.cx - (n * z) / 2, y + 2.5 * z, z);
  c.fill();
  if (e < 0.9) return;
  c.font = '700 ' + fs.toFixed(1) + 'px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';
  n = c.measureText(s[1]).width;
  c.fillText(s[1], o.cx - n / 2 - fs * 0.4, y + 10.4 * z + fs * 0.6);
  if (rm || (tt * 1.6) % 1 < 0.6) c.fillRect(o.cx + n / 2, y + 10.4 * z + fs * 0.05, fs * 0.6, fs * 1.1);
}
function terminal(o, tt, dt) {
  TM.acc += dt;
  if (TM.acc < 0.048 && !o.fresh && o.W + 'x' + o.H + ':' + o.mn + '@' + o.cv.width === TM.key) return;
  TM.acc = 0;
  o.fresh = false;
  var c = o.ctx,
    w = o.w,
    W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    rg = o.rg,
    mv = sc,
    k = W + 'x' + H + ':' + mn + '@' + o.cv.width,
    fs = Math.max(11, mn * 0.0235),
    al = 0.6 + 0.4 * IN,
    j,
    q,
    i,
    x,
    y,
    d,
    v,
    ch,
    age = tt - o.pulse;
  c.globalCompositeOperation = 'source-over';
  c.font = '600 ' + fs.toFixed(1) + 'px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  if (TM.key !== k) {
    TM.key = k;
    TM.cw = c.measureText('MMMMMMMMMM').width / 10;
    TM.ch = fs * 1.24;
    TM.nx = Math.ceil(W / TM.cw);
    TM.ny = Math.ceil(H / TM.ch);
    TM.z = new Float32Array(TM.nx * TM.ny);
    TM.l = new Uint8Array(TM.nx * TM.ny);
    TM.tree = tmTree(TM.ny);
  }
  var nx = TM.nx,
    ny = TM.ny,
    cw = TM.cw,
    hh = TM.ch,
    z = TM.z,
    L = TM.l;
  z.fill(0);
  L.fill(0);
  // donut
  var A = run('donut', (0.3 + 0.7 * w[1] + 1.3 * w[2] + 2 * w[5]) * (1 - w[4]) * mv), // it holds its breath to ask
    B = run('donutB', 0.33 * (1 - w[4]) * mv),
    cA = Math.cos(A),
    sA = Math.sin(A),
    cB = Math.cos(B),
    sB = Math.sin(B),
    K = mn * 0.36 * (1 + 0.1 * w[3] - 0.25 * w[5] - 0.4 * w[0]),
    u,
    p,
    cu,
    su,
    cp,
    sp,
    h,
    D,
    t0;
  for (u = 0; u < 6.283; u += 0.13) {
    cu = Math.cos(u);
    su = Math.sin(u);
    for (p = 0; p < 6.283; p += 0.045) {
      cp = Math.cos(p);
      sp = Math.sin(p);
      h = cu + 2;
      D = 1 / (sp * h * sA + su * cA + 5);
      t0 = sp * h * cA - su * sA;
      x = Math.round((cx + K * D * (cp * h * cB - t0 * sB)) / cw);
      y = Math.round((cy + K * D * (cp * h * sB + t0 * cB)) / hh);
      if (x < 0 || y < 0 || x >= nx || y >= ny) continue;
      i = x + y * nx;
      if (D > z[i]) {
        z[i] = D;
        v = 8 * ((su * sA - sp * cu * cA) * cB - sp * cu * sA - su * cA - cp * cu * sB);
        L[i] = 1 + Math.max(0, Math.min(11, Math.round(v + 1)));
      }
    }
  }
  c.fillStyle = '#030503';
  c.fillRect(0, 0, W, H);
  var r0 = mn * 0.2,
    wave = age * mn * 0.5,
    blink = Math.sin(tt * 7 * sc) > 0 ? 1 : 0,
    room = Math.floor((cx - mn * 0.5) / cw) - 1, // columns free on each side
    from = Math.ceil((H * 0.3) / hh),
    long = ny - from - 3,
    grow = [((tt * 0.16 * mv) % 1) * 1.5, ((tt * 0.16 * mv + 0.45) % 1) * 1.5],
    T,
    head,
    s0,
    s1,
    s2,
    fr = Math.floor(tt * (14 + 20 * M) * mv);
  for (j = 0; j < ny; j++) {
    s0 = s1 = s2 = '';
    y = (j + 0.5) * hh - cy;
    var lane = j % 3 === 1 && w[2] > 0.05 + 0.6 * rnd(j + 9),
      off = Math.floor(rnd(j) * CODE.length),
      spd = 0.5 + rnd(j + 30);
    // each tree grows downwards, and then goes from the top
    T = ['', ''];
    head = [9, 9];
    if (w[1] > 0.05 + 0.6 * rnd(j + 40) && room > 11 && j >= from && j < from + long)
      for (q = 0; q < 2; q++) {
        head[q] = Math.floor(grow[q] * long) - (j - from);
        if (head[q] >= 0 && head[q] < long * 0.8) T[q] = TM.tree[q][j - from].slice(0, room);
      }
    for (q = 0; q < nx; q++) {
      i = q + j * nx;
      if (L[i]) {
        ch = RAMP.charAt(L[i]);
        if (L[i] > 5) {
          s2 += ch;
          s1 += ' ';
        } else {
          s1 += ch;
          s2 += ' ';
        }
        s0 += ' ';
        continue;
      }
      s2 += ' ';
      x = (q + 0.5) * cw - cx;
      d = Math.sqrt(x * x + y * y);
      v = 0;
      ch = ' ';
      if (d < r0 * 0.7) {
        s0 += ' ';
        s1 += ' ';
        continue;
      }
      if (age < 1.4 && Math.abs(d - wave) < hh * 0.8) {
        s1 += '*';
        s0 += ' ';
        continue;
      }
      u = q < nx / 2 ? 0 : 1;
      ch = T[u].charAt(u ? q - nx + Math.min(room, 24) : q - Math.max(1, room - 20)) || ' ';
      if (ch !== ' ') {
        if (head[u] < 7) ((s1 += ch), (s0 += ' '));
        else ((s0 += ch), (s1 += ' '));
        continue;
      }
      if (lane) {
        var at = (q - Math.floor(fr * spd) + off) % CODE.length;
        if (at < 0) at += CODE.length;
        var gap = (((q - Math.floor(fr * spd)) % 61) + 61) % 61;
        if (gap < 30) {
          ch = CODE.charAt(at);
          if (gap > 21) ((s1 += ch), (s0 += ' '));
          else ((s0 += ch), (s1 += ' '));
          continue;
        }
      }
      if (w[1] > 0.1 && d < mn * 0.42)
        v = Math.max(
          v,
          w[1] * (0.5 + 0.5 * Math.sin((d / mn) * 46 - tt * 3.4 * mv + Math.atan2(y, x) * 2)) * (1 - d / mn / 0.5),
        );
      if (w[5] > 0.1 && d < mn * 0.52)
        v = Math.max(v, w[5] * (0.5 + 0.5 * Math.sin((d / mn) * 34 + tt * 6 * mv + Math.atan2(y, x) * 3)));
      if (w[3] > 0.1 && d < mn * 0.46)
        v = Math.max(v, w[3] * (rnd(i + Math.floor(tt * 1.5 + rnd(i) * 5) * 7) > 0.93 ? 0.9 : 0));
      if (
        w[4] > 0.2 &&
        j % 2 === 0 &&
        ((Math.abs(Math.abs(x) - mn * 0.45) < cw * 1.2 && Math.abs(y) < mn * 0.36) ||
          (Math.abs(Math.abs(y) - mn * 0.36) < hh * 1 && Math.abs(x) < mn * 0.45))
      ) {
        // a frame that beats, but never goes out
        if (blink) ((s1 += '!'), (s0 += ' '));
        else ((s0 += '!'), (s1 += ' '));
        continue;
      }
      if (v > 0.3) {
        ch = w[3] > 0.5 ? '+' : RAMP.charAt(Math.min(9, Math.floor(v * 10)));
        if (v > 0.78) {
          s1 += ch;
          s0 += ' ';
        } else {
          s0 += ch;
          s1 += ' ';
        }
        continue;
      }
      s0 += rnd(i) > 0.985 ? '.' : ' ';
      s1 += ' ';
    }
    y += cy;
    if (s0.trim()) {
      c.fillStyle = rg(0.34 * al);
      c.fillText(s0, 0, y);
    }
    if (s1.trim()) {
      c.fillStyle = rg(0.72 * al);
      c.fillText(s1, 0, y);
    }
    if (s2.trim()) {
      c.fillStyle = rg(1 - 0.35 * w[0] - 0.5 * w[4]);
      c.fillText(s2, 0, y);
    }
  }
  if (w[0] > 0.3) {
    // at rest: the prompt, waiting
    x = cw * 1.5;
    y = Math.min(cy + mn * 0.2, H - x * 11);
    c.fillStyle = rg(0.85 * ramp(w[0], 0.3, 0.9));
    c.beginPath();
    tmBig(c, '>', 1, cx - x * 5.5, y, x);
    if (rm || (tt * 0.8) % 1 < 0.55) c.rect(cx + x * 1.5, y, x * 4, x * 7);
    c.fill();
  }
  if (st === 4) TM.ask = (live && lastD && lastD.alert && lastD.alert.kind) || 'permission';
  o.sign = null;
  if (w[4] > 0.05) tmSign(o, w[4], tt);
  if (UL > 0.01) {
    c.globalCompositeOperation = 'lighter';
    fire(o, tt, 0.05, mv, al);
    c.globalCompositeOperation = 'source-over';
  }
}
function win(c, x, y, R, k, col, d, tt, ph) {
  var a = R * 1.45,
    b = R * 1.05,
    j,
    n = d.st === 1 ? 2 : 3;
  c.fillStyle = '#040804';
  c.fillRect(x - a, y - b, 2 * a, 2 * b);
  c.lineWidth = 1.5 * k;
  c.strokeStyle = 'rgba(' + col + ',1)';
  c.strokeRect(x - a, y - b, 2 * a, 2 * b);
  c.fillStyle = 'rgba(' + col + ',.9)';
  c.fillRect(x - a, y - b, 2 * a, b * 0.36);
  for (j = 0; j < n; j++) {
    var f = d.st === 2 ? 0.3 + 0.7 * ((tt * 1.3 * sc + rnd(j + ph)) % 1) : 0.4 + 0.4 * rnd(j + ph);
    c.fillStyle = 'rgba(' + col + ',.65)';
    c.fillRect(x - a * 0.8, y - b * 0.38 + j * b * 0.44, a * 1.5 * f, b * 0.16);
  }
  if (Math.sin(tt * 6 + ph) > 0) {
    c.fillStyle = 'rgba(' + col + ',1)';
    c.fillRect(x + a * 0.55, y + b * 0.5, a * 0.22, b * 0.3);
  }
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.4, R * 0.7, -0.4, 0, 6.283);
    c.stroke();
  }
}
function charChip(c, x, y, h, rgb, dim, s) {
  c.font = '700 ' + (h * 2.9).toFixed(1) + 'px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.fillRect(x - h * 1.25, y - h * 1.6, h * 2.5, h * 3.2);
  c.fillStyle = '#030503';
  c.fillText({ r: 'r', e: 'e', b: '$', w: '@', a: '&', o: '*' }[s.k], x, y + h * 0.1);
}
// The finale: a rain of code in the colours of the turn, from the centre outwards
function tmFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    s = Math.max(11, mn * 0.026),
    n = Math.ceil(main.W / 2 / (s * 1.25)),
    out = 1 - ramp(b, 4, 5.8),
    H = main.H,
    j,
    q;
  if (b < 0 || !out) return;
  if (SAVE) s *= 1.5;
  c.font = '600 ' + s.toFixed(0) + 'px ui-monospace,Menlo,Consolas,monospace';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (j = -n; j <= n; j++) {
    var d = Math.abs(j) / n,
      v = 0.6 + 0.5 * rnd(j + 60),
      t = b - d * 1.1 - 0.35 * rnd(j + 7),
      y = t * v,
      col = finCol(d);
    if (t < 0) continue;
    y = ((y % 1.7) * H) / s;
    for (q = 0; q < 13; q++) {
      var r = Math.floor(y) - q,
        a = q ? 0.9 * (1 - q / 13) : 1;
      if (r < 0 || r * s > H) continue;
      c.fillStyle = 'rgba(' + (q ? col : '240,255,240') + ',' + a * out + ')';
      c.fillText(
        '01<>{}[]/=+*#$;:ABCDEF'.charAt((rnd(j * 31 + r * 7 + Math.floor(tt * 3 + r)) * 22) | 0),
        cx + j * s * 1.25,
        r * s,
      );
    }
  }
}
theme('terminal', {
  es: 'Terminal',
  en: 'Terminal',
  pic: 4,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [70, 150, 90],
    [90, 215, 230],
    [80, 250, 120],
    [205, 255, 215],
    [255, 190, 50],
    [212, 135, 255],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '100,190,255', e: '255,175,85', b: '90,245,130', w: '205,150,255', a: '255,135,190', o: '205,215,205' },
  main: terminal,
  fin: tmFin,
  ring: [0.8, 0.2, 8, 0],
  chip: charChip,
  body: win,
  core: [0, 0, 0.23],
  halo: 0.12,
  hot: 0.85,
});
