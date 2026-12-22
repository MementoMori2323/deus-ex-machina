// Arcade: everything on a coarse pixel grid. Claude is the ship, and each tool call is something to shoot down
var AR = { key: '', b: [], e: [], x: [], n: 0, score: 0, a: 0, cool: 0, sp: 0 };
function boom(x, y, col, n) {
  for (var j = 0; j < n; j++) {
    var a = Math.random() * 6.283,
      v = 10 + Math.random() * 38;
    AR.x.push([x, y, Math.cos(a) * v, Math.sin(a) * v, 0.4 + Math.random() * 0.5, col]);
  }
}
function arcade(o, tt, dt) {
  var w = o.w,
    W = o.W,
    H = o.H,
    mn = o.mn,
    rg = o.rg,
    z = Math.max(2, Math.round(mn / 175)),
    k = W + 'x' + H + ':' + mn,
    mv = sc,
    j,
    q,
    a,
    r,
    x,
    y,
    f,
    A,
    cw = Math.ceil(W / z),
    ch = Math.ceil(H / z),
    cx = o.cx / z,
    cy = o.cy / z,
    u = mn / z,
    age = tt - o.pulse,
    ac = o.col
      .map(function (v) {
        return v | 0;
      })
      .join(','),
    c;
  if (AR.key !== k) {
    AR.key = k;
    AR.v = layer(cw, ch);
    AR.s = [];
    for (j = 0; j < 90; j++) AR.s.push([Math.random() * cw, Math.random() * ch, 1 + (j % 3)]);
    AR.e = [];
    AR.b = [];
    AR.x = [];
  }
  c = AR.v.getContext('2d');
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#05050c';
  c.fillRect(0, 0, cw, ch);
  // stars and a horizon of blocks
  for (q = 1; q < 4; q++) {
    c.beginPath();
    AR.s.forEach(function (s) {
      if (s[2] !== q) return;
      s[1] += q * (3 + 22 * w[2] + 6 * w[1]) * dt * mv;
      if (w[5] > 0.1) {
        s[0] += (cx - s[0]) * w[5] * dt * 1.5;
        s[1] += (cy - s[1]) * w[5] * dt * 1.5;
        if (Math.abs(s[0] - cx) + Math.abs(s[1] - cy) < 8) {
          s[0] = Math.random() * cw;
          s[1] = Math.random() < 0.5 ? 0 : ch;
        }
      }
      if (s[1] > ch) {
        s[1] = 0;
        s[0] = Math.random() * cw;
      }
      c.rect(s[0] | 0, s[1] | 0, 1, q > 2 && w[2] > 0.4 ? 3 : 1);
    });
    c.fillStyle = 'rgba(200,215,255,' + [0, 0.25, 0.5, 0.9][q] + ')';
    c.fill();
  }
  // thinking: rings of blocks counting round the ship
  if (w[1] > 0.05)
    for (q = 0; q < 3; q++) {
      r = u * (0.12 + 0.075 * q);
      c.beginPath();
      for (j = 0; j < 16 + q * 6; j++) {
        a = (j / (16 + q * 6)) * 6.283 + (q % 2 ? -1 : 1) * Math.floor(tt * 9 * mv) * 0.05;
        c.rect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 2, 2);
      }
      c.fillStyle = 'rgba(' + ac + ',' + (0.3 + 0.6 * ((Math.floor(tt * 5 * mv) + q) % 3 === 0 ? 1 : 0.2)) * w[1] + ')';
      c.fill();
    }
  // compacting: the room folds in
  if (w[5] > 0.05)
    for (q = 0; q < 8; q++) {
      f = 1 - ((tt * 0.45 * mv + q / 8) % 1);
      r = Math.round(u * 0.6 * f * f);
      c.strokeStyle = 'rgba(' + ac + ',' + w[5] * (1 - f * 0.6) + ')';
      c.lineWidth = 2;
      c.strokeRect(Math.round(cx - r * 1.35), Math.round(cy - r), Math.round(r * 2.7), r * 2);
    }
  // new tool calls send an invader in their colour
  stars.forEach(function (s) {
    if (s.t0 > AR.t0 && tt - s.t0 < 1) {
      a = Math.random() * 6.283;
      AR.e.push([cx + Math.cos(a) * cw * 0.55, cy + Math.sin(a) * ch * 0.55, KC[s.k], s.n % 2, 1]);
    }
  });
  AR.t0 = tt;
  stars.forEach(function (s) {
    AR.t0 = Math.max(AR.t0, Math.min(tt, s.t0));
  });
  AR.sp += dt * mv * w[2] * 1.5;
  if (AR.sp > 1 && AR.e.length < 14) {
    AR.sp = 0;
    a = Math.random() * 6.283;
    AR.e.push([
      cx + Math.cos(a) * cw * 0.55,
      cy + Math.sin(a) * ch * 0.55,
      KC['rebwao'.charAt((Math.random() * 6) | 0)],
      Math.random() < 0.5 ? 1 : 0,
      0,
    ]);
  }
  var near = null,
    nd = 1e9;
  AR.e = AR.e.filter(function (e) {
    x = cx - e[0];
    y = cy - e[1];
    r = Math.sqrt(x * x + y * y) || 1;
    q = (e[4] ? 17 : 12) * mv * (1 - 0.95 * w[4]) * (1 + 3 * w[5]);
    e[0] += (x / r + (-y / r) * 0.5 * Math.sin(tt * 2 + e[1] * 0.05)) * q * dt;
    e[1] += (y / r + (x / r) * 0.5 * Math.sin(tt * 2 + e[0] * 0.05)) * q * dt;
    if (r < nd) {
      nd = r;
      near = e;
    }
    if (r < u * 0.075 || w[3] > 0.7) {
      boom(e[0], e[1], e[2], 12);
      AR.score += 100;
      return false;
    }
    return true;
  });
  if (near && nd < u * 0.62) {
    a = Math.atan2(near[1] - cy, near[0] - cx) + 1.5708;
  } else a = w[2] > 0.4 ? AR.a + dt * 2 : Math.sin(tt * 0.6 * sc) * 0.35 * (1 - w[4]);
  f = ((((a - AR.a + 9.4248) % 6.28318) + 6.28318) % 6.28318) - 3.14159;
  AR.a += f * Math.min(1, dt * 9);
  AR.cool -= dt * mv;
  if (near && nd < u * 0.5 && AR.cool < 0 && Math.abs(f) < 0.35 && w[4] < 0.4) {
    AR.cool = 0.17;
    AR.b.push([cx + Math.sin(AR.a) * 7, cy - Math.cos(AR.a) * 7, Math.sin(AR.a) * 150, -Math.cos(AR.a) * 150]);
  }
  c.beginPath();
  AR.b = AR.b.filter(function (b) {
    b[0] += b[2] * dt * mv;
    b[1] += b[3] * dt * mv;
    for (var i = 0; i < AR.e.length; i++)
      if (Math.abs(AR.e[i][0] - b[0]) + Math.abs(AR.e[i][1] - b[1]) < 8) {
        boom(AR.e[i][0], AR.e[i][1], AR.e[i][2], 16);
        AR.score += AR.e[i][4] ? 500 : 100;
        AR.e.splice(i, 1);
        return false;
      }
    c.rect(Math.round(b[0]) - 1, Math.round(b[1]) - 1, 2, 2);
    return b[0] > 0 && b[0] < cw && b[1] > 0 && b[1] < ch;
  });
  c.fillStyle = '#fffbe0';
  c.fill();
  AR.e.forEach(function (e) {
    c.beginPath();
    bits(c, BITS[(Math.floor(tt * 3) + e[3]) % 2 ? 'inv' : 'inv2'], Math.round(e[0]) - 5, Math.round(e[1]) - 4, 1, '#');
    c.fillStyle = 'rgb(' + e[2] + ')';
    c.fill();
  });
  // at rest: the parade
  if (w[0] > 0.05) {
    q = Math.round(Math.sin(Math.floor(tt * 2) / 6) * u * 0.1);
    for (j = 0; j < 7; j++) {
      c.beginPath();
      bits(
        c,
        BITS[(Math.floor(tt * 2) + j) % 2 ? 'inv' : 'inv2'],
        Math.round(cx + (j - 3) * 16 - 5 + q),
        Math.round(cy - u * 0.21),
        1,
        '#',
      );
      c.fillStyle = 'rgba(' + KC['rebwaor'.charAt(j)] + ',' + 0.55 * w[0] + ')';
      c.fill();
    }
  }
  if (w[3] > 0.4 && Math.random() < dt * 3.2)
    boom(
      cx + (Math.random() - 0.5) * cw * 0.8,
      cy + (Math.random() - 0.5) * ch * 0.6,
      ['255,90,120', '255,215,80', '110,240,140', '110,190,255', '230,130,255'][(Math.random() * 5) | 0],
      34,
    );
  AR.x = AR.x.filter(function (p) {
    p[4] -= dt;
    p[0] += p[2] * dt;
    p[1] += p[3] * dt;
    p[3] += 14 * dt;
    if (p[4] <= 0) return false;
    c.fillStyle = 'rgba(' + p[5] + ',' + Math.min(1, p[4] * 3) + ')';
    c.fillRect(Math.round(p[0]), Math.round(p[1]), p[4] > 0.4 ? 2 : 1, p[4] > 0.4 ? 2 : 1);
    return true;
  });
  if (AR.x.length > 420) AR.x.splice(0, AR.x.length - 420);
  // the ship, turned in sixteen steps
  r = Math.round(AR.a / 0.3927) * 0.3927;
  x = Math.round(cx);
  y = Math.round(cy + Math.sin(tt * 1.6 * sc) * 1.6 * (1 - w[4]));
  q = u > 150 ? 2 : 1;
  var co = Math.cos(r),
    si = Math.sin(r),
    R = 10 * q,
    X,
    Y,
    sx,
    sy,
    ch1,
    P = [[], [], []],
    fl = (2 + 3 * w[2] + 2 * w[1]) * (0.7 + 0.5 * Math.random());
  if (w[4] < 0.5 || Math.sin(tt * 9 * sc) > -0.5) {
    for (Y = -R; Y <= R; Y++)
      for (X = -R; X <= R; X++) {
        sx = Math.floor((X * co + Y * si) / q + 5.5);
        sy = Math.floor((-X * si + Y * co) / q + 5);
        if (sx < 0 || sx > 10 || sy < 0) continue;
        if (sy < 10) {
          ch1 = BITS.ship[sy].charAt(sx);
          if (ch1 !== '.') P[ch1 === 'o' ? 1 : 0].push(X, Y);
        } else if (sy < 10 + fl && (sx === 4 || sx === 6)) P[2].push(X, Y);
      }
    P.forEach(function (L, i) {
      c.beginPath();
      for (var n = 0; n < L.length; n += 2) c.rect(x + L[n], y + L[n + 1], 1, 1);
      c.fillStyle =
        i === 0
          ? 'rgb(' + mixTo(ac, [255, 255, 255], 0.4) + ')'
          : i === 1
            ? 'rgb(' + ac + ')'
            : Math.floor(tt * 12) % 2
              ? '#ffb347'
              : '#ff5a3c';
      c.fill();
    });
  }
  f = w[4] * (Math.floor(tt * 4) % 2 ? 1 : 0.35) + w[3] * 0.5;
  if (f > 0.05) {
    c.beginPath();
    for (j = 0; j < 40; j++) {
      a = j * 0.15708;
      c.rect(Math.round(cx + Math.cos(a) * u * 0.11), Math.round(cy + Math.sin(a) * u * 0.11), 2, 2);
    }
    c.fillStyle = 'rgba(' + ac + ',' + f + ')';
    c.fill();
  }
  if (age < 1.1) {
    r = Math.round(age * u * 0.55);
    c.strokeStyle = 'rgba(' + ac + ',' + (1.1 - age) * o.pa + ')';
    c.lineWidth = 2;
    c.strokeRect(cx - r, cy - r, 2 * r, 2 * r);
  }
  // cabinet lettering
  function label(s, X, Y, k, col) {
    c.beginPath();
    pixText(c, s, Math.round(X - ((s.length * 4 - 1) * k) / 2), Math.round(Y), k);
    c.fillStyle = col;
    c.fill();
  }
  if (w[4] > 0.4 && Math.floor(tt * 1.7) % 2) label('INSERT COIN', cx, cy - u * 0.25, 2, 'rgb(' + ac + ')');
  if (w[3] > 0.5) label('STAGE CLEAR', cx, cy - u * 0.25, 2, 'rgb(' + ac + ')');
  if (w[4] < 0.3 && w[5] < 0.3)
    label('SCORE ' + ('00000' + (AR.score % 1e6)).slice(-6), cx - cw * 0.5 + 46, ch * 0.82, 1, 'rgba(255,255,255,.55)');
  if (w[4] < 0.3 && w[5] < 0.3) label('1UP', cx + cw * 0.5 - 26, ch * 0.82, 1, 'rgba(255,255,255,.55)');
  var m = o.ctx;
  m.globalCompositeOperation = 'source-over';
  m.imageSmoothingEnabled = false;
  m.drawImage(AR.v, 0, 0, cw * z, ch * z);
  m.imageSmoothingEnabled = true;
  if (UL > 0.01) {
    m.globalCompositeOperation = 'lighter';
    fire(o, tt, dt, mv, 0.7);
    m.globalCompositeOperation = 'source-over';
  }
}
function ally(c, x, y, R, k, col, d, tt, ph) {
  var z = Math.max(1, Math.round(R * 0.26)),
    B = BITS.ship,
    X = Math.round(x - 5.5 * z),
    Y = Math.round(y - 5 * z);
  c.fillStyle = '#05050c';
  c.fillRect(X + 3 * z, Y + 2 * z, 5 * z, 6 * z);
  c.beginPath();
  bits(c, B, X, Y, z, '#');
  c.fillStyle = 'rgb(' + col + ')';
  if (d.st !== 4 || Math.sin(tt * 9 + ph) > -0.3) c.fill();
  c.beginPath();
  bits(c, B, X, Y, z, 'o');
  c.fillStyle = '#fff';
  c.fill();
  c.fillStyle = Math.floor(tt * 12 + ph) % 2 ? '#ffb347' : '#ff5a3c';
  c.fillRect(X + 5 * z, Y + 10 * z, z, (d.st === 2 ? 4 : 2) * z);
  if (d.ses) {
    c.lineWidth = z;
    c.strokeStyle = 'rgb(' + col + ')';
    c.strokeRect(X - 2 * z, Y - 2 * z, 15 * z, 15 * z);
  }
}
function pixChip(c, x, y, h, rgb, dim, s) {
  var z = Math.max(1, Math.round(h * 0.62)),
    X = Math.round(x - 3.5 * z),
    Y = Math.round(y - 3.5 * z);
  c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.fillRect(X, Y - z, 7 * z, 9 * z);
  c.fillRect(X - z, Y, 9 * z, 7 * z);
  c.beginPath();
  bits(c, BITS[s.k] || BITS.o, X + z, Y + z, z, '#');
  c.fillStyle = 'rgba(5,5,12,' + dim + ')';
  c.fill();
}
function pixRing(c, cx, cy, R) {
  var q,
    j,
    a,
    n = 64,
    z = Math.max(4, Math.round(R / 48)),
    hot = CUd > 0.75 ? 'rgb(255,190,60)' : main.rg(0.95);
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < n; j++) {
      if (j < CUd * n !== (q === 1)) continue;
      a = -1.5708 + ((j + 0.5) / n) * 6.28318;
      c.rect(
        Math.round((cx + Math.cos(a) * R) / z) * z - z,
        Math.round((cy + Math.sin(a) * R) / z) * z - z,
        q ? 2 * z : z,
        q ? 2 * z : z,
      );
    }
    c.fillStyle = q ? hot : 'rgba(160,170,220,.32)';
    c.fill();
  }
}
// The finale: a last wave surrounds the ship and goes down one by one, 100 points each
function arFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    z = Math.max(2, Math.round(mn / 175)),
    L = finList(16),
    j;
  if (b < 0 || b > 5) return;
  function px(v) {
    return Math.round(v / z) * z;
  }
  L.forEach(function (col, i) {
    // from both sides down, leaving the lettering free
    var s = i % 2 ? 1 : -1,
      h = Math.floor(i / 2),
      a = 1.5708 + s * (0.2 + h * 0.29) + Math.round(Math.sin(tt * 2) * 2) * 0.02,
      r = mn * (0.3 + (h % 2) * 0.055) + mn * 0.5 * (1 - ramp(b, h * 0.05, 0.6 + h * 0.05)),
      x = px(cx + Math.cos(a) * r * 1.15),
      y = px(cy + Math.sin(a) * r),
      hit = 1 + i * 0.13,
      f = (b - hit) / 0.8,
      k = z * 0.8;
    if (f <= 0) {
      c.beginPath();
      bits(c, h % 2 ? BITS.inv : BITS.inv2, x - 5.5 * k, y - 4 * k, k, '#');
      c.fillStyle = 'rgba(' + col + ',' + ramp(b, 0, 0.3) + ')';
      c.fill();
      f = (hit - b) / 0.13;
      if (f < 1) {
        c.beginPath();
        c.moveTo(cx + (x - cx) * (1 - f), cy + (y - cy) * (1 - f));
        c.lineTo(cx + (x - cx) * Math.max(0.1, 0.8 - f), cy + (y - cy) * Math.max(0.1, 0.8 - f));
        c.lineCap = 'butt';
        strokes(c, '255,255,255', 0.95, z);
      }
      return;
    }
    if (f >= 1) return;
    c.beginPath();
    for (j = 0; j < 14; j++) {
      a = j * 0.4488;
      r = mn * (0.02 + 0.055 * (1 - Math.pow(1 - f, 3))) * (j % 2 ? 1 : 0.6);
      c.rect(px(x + Math.cos(a) * r), px(y + Math.sin(a) * r), z, z);
    }
    c.fillStyle = 'rgba(' + col + ',' + (1 - f) + ')';
    c.fill();
    c.beginPath();
    pixText(c, '100', px(x) - 5 * z * 0.7, px(y - f * mn * 0.05), z * 0.7);
    c.fillStyle = 'rgba(255,255,255,' + (1 - f * f) + ')';
    c.fill();
  });
}
theme('arcade', {
  es: 'Arcade',
  en: 'Arcade',
  pic: 8,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [112, 124, 206],
    [84, 204, 255],
    [255, 220, 74],
    [100, 240, 130],
    [255, 72, 96],
    [214, 104, 255],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '80,170,255', e: '255,150,50', b: '90,235,110', w: '195,110,255', a: '255,105,170', o: '235,235,245' },
  main: arcade,
  fin: arFin,
  ring: pixRing,
  chip: pixChip,
  body: ally,
  halo: 0,
  hot: 0.75,
});
