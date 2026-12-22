// Ocean: Claude is a jellyfish; work arrives as currents and shoals, subagents are lantern fish
var OC = { key: '' };
function ocBuild(W, H, cx, cy, mn) {
  var k = W + 'x' + H + ':' + mn,
    j,
    g;
  if (OC.key === k) return;
  OC.key = k;
  OC.p = [];
  OC.f = [];
  OC.k = [];
  for (j = 0; j < 96; j++)
    OC.p.push({ x: Math.random() * W, y: Math.random() * H, z: j % 3, q: Math.random() * 6.283 });
  for (j = 0; j < 34; j++)
    OC.f.push({
      x: Math.random(),
      y: (rnd(j) - 0.5) * 0.5 + (j % 2 ? 0.16 : -0.16),
      q: rnd(j + 50) * 6.283,
      s: 0.7 + 0.5 * rnd(j + 90),
    });
  for (j = 0; j < 22; j++)
    OC.k.push({
      x: (rnd(j + 3) * 0.36 + (j % 2 ? 0.64 : 0)) * W,
      h: H * (0.1 + 0.2 * rnd(j + 13)),
      q: rnd(j + 23) * 6.283,
    });
}
function ocean(o, tt, dt) {
  var c = o.ctx,
    w = o.w,
    W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    rg = o.rg,
    mv = sc,
    g,
    j,
    q,
    a,
    r,
    x,
    y,
    f,
    age = tt - o.pulse,
    al = 0.55 + 0.45 * IN,
    p,
    s;
  ocBuild(W, H, cx, cy, mn);
  // water, light shafts and the halo are all blur: painted tiny, a few times a second, and scaled up
  if (!OC.bg) {
    OC.bg = document.createElement('canvas');
    OC.bg.width = 192;
    OC.bg.height = 120;
    OC.at = -1;
  }
  if (tt - OC.at > 0.07 * smo || tt < OC.at) {
    OC.at = tt;
    var b2 = OC.bg.getContext('2d'),
      X = 192 / W,
      Y = 120 / H;
    b2.setTransform(1, 0, 0, 1, 0, 0);
    b2.globalCompositeOperation = 'source-over';
    g = b2.createLinearGradient(0, 0, 0, 120);
    g.addColorStop(0, '#04141f');
    g.addColorStop(0.55, '#030b14');
    g.addColorStop(1, '#010408');
    b2.fillStyle = g;
    b2.fillRect(0, 0, 192, 120);
    b2.setTransform(X, 0, 0, Y, 0, 0);
    b2.globalCompositeOperation = 'lighter';
    g = b2.createLinearGradient(0, 0, 0, H * 0.8);
    g.addColorStop(0, 'rgba(90,170,200,.085)');
    g.addColorStop(1, 'rgba(90,170,200,0)');
    b2.fillStyle = g;
    for (j = 0; j < 5; j++) {
      x = W * (0.08 + 0.21 * j) + Math.sin(tt * 0.13 * sc + j * 1.9) * W * 0.05;
      f = W * (0.03 + 0.02 * Math.sin(tt * 0.2 * sc + j));
      b2.beginPath();
      b2.moveTo(x - f * 0.4, 0);
      b2.lineTo(x + f * 0.4, 0);
      b2.lineTo(x + f * 2.6 + W * 0.05, H * 0.8);
      b2.lineTo(x - f * 1.6 + W * 0.05, H * 0.8);
      b2.fill();
    }
    r = mn * 0.5;
    g = b2.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, rg((0.12 + 0.08 * (w[1] + w[3] + w[4])) * al));
    g.addColorStop(1, rg(0));
    b2.fillStyle = g;
    b2.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  }
  c.globalCompositeOperation = 'source-over';
  c.imageSmoothingQuality = 'low';
  c.drawImage(OC.bg, 0, 0, W, H);
  c.globalCompositeOperation = 'lighter';
  // currents
  if (w[2] > 0.03) {
    c.lineCap = 'round';
    for (j = 0; j < 6; j++) {
      y = cy + (j - 2.5) * H * 0.13;
      c.beginPath();
      for (x = -20; x <= W + 20; x += 26) {
        f =
          y +
          Math.sin(x * 0.006 + tt * 0.9 * mv + j) * H * 0.035 +
          Math.sin(x * 0.013 - tt * 0.6 * mv + j * 2) * H * 0.014;
        c[x > -20 ? 'lineTo' : 'moveTo'](x, f);
      }
      c.lineWidth = 1.2;
      c.strokeStyle = rg(0.13 * w[2]);
      c.stroke();
      c.setLineDash([mn * 0.12, mn * 0.5]);
      c.lineDashOffset = -tt * mn * (0.35 + 0.08 * (j % 3)) * mv - j * 90;
      c.lineWidth = 2.4;
      c.strokeStyle = rg(0.55 * w[2]);
      c.stroke();
      c.setLineDash([]);
    }
    c.beginPath();
    OC.f.forEach(function (F) {
      F.x += dt * 0.16 * F.s * mv;
      if (F.x > 1.05) F.x = -0.05;
      x = F.x * W;
      y = cy + F.y * H + Math.sin(x * 0.007 + tt * mv + F.q) * H * 0.03;
      s = mn * 0.012 * F.s;
      q = Math.sin(tt * 11 * mv + F.q) * s * 0.5;
      c.moveTo(x + s * 1.5, y);
      c.quadraticCurveTo(x, y - s * 0.8, x - s * 1.2, y);
      c.lineTo(x - s * 2.1, y - s * 0.6 + q);
      c.lineTo(x - s * 2.1, y + s * 0.6 + q);
      c.lineTo(x - s * 1.2, y);
      c.quadraticCurveTo(x, y + s * 0.8, x + s * 1.5, y);
    });
    c.fillStyle = rg(0.75 * w[2]);
    c.fill();
  }
  // plankton and bubbles
  for (q = 0; q < 3; q++) {
    c.beginPath();
    for (j = q; j < OC.p.length; j += 3) {
      p = OC.p[j];
      var dx = p.x - cx,
        dy = p.y - cy,
        d = Math.sqrt(dx * dx + dy * dy) || 1,
        vx = Math.sin(tt * 0.4 + p.q) * 7,
        vy = -(6 + 7 * q) * (1 + 3.2 * w[3]);
      vx += w[2] * mn * 0.2 * (0.5 + 0.3 * q);
      vx += w[1] * ((-dy / d) * 34);
      vy += w[1] * ((dx / d) * 34);
      vx += w[5] * ((-dy / d) * 130 - dx * 0.9);
      vy += w[5] * ((dx / d) * 130 - dy * 0.9);
      p.x += vx * dt * mv;
      p.y += vy * dt * mv;
      if (w[5] > 0.3 && d < mn * 0.06) {
        a = Math.random() * 6.283;
        p.x = cx + Math.cos(a) * mn * 0.55;
        p.y = cy + Math.sin(a) * mn * 0.5;
      }
      if (p.y < -6) {
        p.y = H + 5;
        p.x = Math.random() * W;
      } else if (p.y > H + 6) p.y = -5;
      if (p.x > W + 6) p.x = -5;
      else if (p.x < -6) p.x = W + 5;
      r = [0.9, 1.4, 2.1][q];
      c.moveTo(p.x + r, p.y);
      c.arc(p.x, p.y, r, 0, 6.283);
    }
    c.fillStyle = rg([0.3, 0.45, 0.6][q] * al);
    c.fill();
  }
  // sonar: thoughts ripple out, a permission request pings
  f = w[1] * 0.4 + w[4] * 0.95 + w[3] * 0.25;
  if (f > 0.03)
    for (j = 0; j < 4; j++) {
      a = (run('sonar', (0.16 + 0.3 * w[4]) * mv) + j / 4) % 1;
      c.lineWidth = 1.2 + 2 * w[4];
      c.strokeStyle = rg(f * (1 - a) * Math.min(1, a * 6) * 0.7 * al);
      c.beginPath();
      c.ellipse(cx, cy, mn * (0.1 + 0.4 * a), mn * (0.1 + 0.4 * a) * (1 - 0.3 * w[1]), 0, 0, 6.283);
      c.stroke();
    }
  // whirlpool
  if (w[5] > 0.03) {
    for (j = 0; j < 5; j++) {
      c.beginPath();
      for (q = 0; q < 26; q++) {
        f = q / 25;
        a = j * 1.2566 + f * 4.6 - tt * 1.5 * mv;
        r = mn * (0.05 + 0.44 * f);
        c[q ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8);
      }
      c.lineWidth = 1.8;
      c.strokeStyle = rg(0.42 * w[5]);
      c.stroke();
    }
  }
  if (age < 2) {
    c.lineWidth = 2.5;
    c.strokeStyle = rg((1 - age / 2) * o.pa * 0.8);
    c.beginPath();
    c.arc(cx, cy, age * mn * 0.33 + 2, 0, 6.283);
    c.stroke();
  }
  if (finOn(tt)) whale(c, cx, cy, mn, tt - finT, tt);
  // the jellyfish
  var beat = Math.sin(run('beat', (1 + 0.9 * w[1] + 1.5 * w[2] + 3.4 * w[4]) * sc)),
    R = mn * (0.105 + 0.014 * w[3] - 0.02 * w[5]),
    bw = R * (1 + 0.11 * beat),
    bh = R * (1.02 - 0.12 * beat),
    by = cy - R * 0.15 + Math.sin(tt * 0.6 * sc) * mn * 0.008,
    b = al * (0.5 + 0.5 * (1 - w[0])) * (1 - w[4] * 0.35 * (beat > 0 ? 1 : 0));
  c.lineCap = 'round';
  for (q = 0; q < 2; q++) {
    c.beginPath();
    for (j = 0; j < 9; j++) {
      if ((j % 3 === 1) !== (q === 1)) continue;
      x = cx + ((j - 4) / 4) * bw * 0.78;
      f = R * (q ? 1.5 : 2.3) * (0.8 + 0.4 * rnd(j));
      c.moveTo(x, by + R * 0.12);
      for (s = 1; s <= 7; s++) {
        a = s / 7;
        c.lineTo(
          x * (1 - a * 0.12) +
            cx * a * 0.12 +
            Math.sin(tt * 2 * mv - a * 4.5 + j * 1.3) * R * 0.2 * a -
            w[2] * R * 0.9 * a * a,
          by + R * 0.12 + f * a * (1 - 0.08 * beat),
        );
      }
    }
    c.lineWidth = q ? 4 : 1.5;
    c.strokeStyle = rg((q ? 0.22 : 0.55) * b);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(cx - bw, by + R * 0.14);
  c.bezierCurveTo(cx - bw * 1.02, by - bh * 1.25, cx + bw * 1.02, by - bh * 1.25, cx + bw, by + R * 0.14);
  for (j = 0; j < 6; j++) {
    x = cx + bw - ((j + 1) * bw) / 3;
    c.quadraticCurveTo(x + bw / 6, by + R * (0.32 + 0.06 * beat), x, by + R * 0.14);
  }
  g = c.createRadialGradient(cx, by - bh * 0.35, 0, cx, by - bh * 0.2, R * 1.15);
  g.addColorStop(0, rg(0.85 * b));
  g.addColorStop(0.45, rg(0.34 * b));
  g.addColorStop(1, rg(0.16 * b));
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = rg(0.9 * b);
  c.stroke();
  c.lineWidth = 1;
  c.strokeStyle = rg(0.4 * b);
  c.beginPath();
  for (j = -1; j < 2; j++) {
    c.moveTo(cx + j * bw * 0.12, by - bh * 0.75);
    c.quadraticCurveTo(cx + j * bw * 0.55, by - bh * 0.4, cx + j * bw * 0.55, by + R * 0.1);
  }
  c.stroke();
  // kelp in front
  c.globalCompositeOperation = 'source-over';
  c.beginPath();
  OC.k.forEach(function (k) {
    c.moveTo(k.x, H + 4);
    for (s = 1; s <= 5; s++) {
      a = s / 5;
      c.lineTo(k.x + Math.sin(tt * 0.7 * mv + k.q + a * 2.4) * 16 * a + w[2] * 26 * a * a, H - k.h * a);
    }
  });
  c.lineWidth = 7;
  c.strokeStyle = 'rgba(2,14,18,.95)';
  c.stroke();
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(60,150,150,.16)';
  c.stroke();
  if (UL > 0.01) {
    c.globalCompositeOperation = 'lighter';
    fire(o, tt, dt, mv, al);
    c.globalCompositeOperation = 'source-over';
  }
}
function fish(c, x, y, R, k, col, d, tt, ph, a) {
  var f = Math.cos(a + 1.5708) < 0 ? -1 : 1,
    q = R * 1.25,
    wag = Math.sin(tt * (d.st === 2 ? 9 : 4) * sc + ph) * q * 0.28,
    m = d.st === 4 && Math.sin(tt * 8) > 0 ? 0.4 : 1;
  c.beginPath();
  c.moveTo(x + f * q, y);
  c.quadraticCurveTo(x + f * q * 0.3, y - q * 0.85, x - f * q * 0.75, y - q * 0.05);
  c.lineTo(x - f * q * 1.55, y - q * 0.5 + wag);
  c.lineTo(x - f * q * 1.3, y + wag * 0.6);
  c.lineTo(x - f * q * 1.55, y + q * 0.5 + wag);
  c.lineTo(x - f * q * 0.75, y + q * 0.05);
  c.quadraticCurveTo(x + f * q * 0.3, y + q * 0.75, x + f * q, y);
  c.fillStyle = 'rgba(' + col + ',' + 0.55 * m + ')';
  c.fill();
  c.lineWidth = 1.3 * k;
  c.strokeStyle = 'rgba(' + col + ',1)';
  c.stroke();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(x + f * q * 0.5, y - q * 0.1, 1.7 * k, 0, 6.283);
  c.fill();
  c.lineWidth = k;
  c.beginPath();
  c.moveTo(x + f * q * 0.55, y - q * 0.42);
  c.quadraticCurveTo(x + f * q * 1.1, y - q * 1.15, x + f * q * 1.45, y - q * 0.55);
  c.stroke();
  c.fillStyle = 'rgba(' + col + ',1)';
  c.beginPath();
  c.arc(x + f * q * 1.45, y - q * 0.5, (2.4 + 0.6 * Math.sin(tt * 5 + ph)) * k, 0, 6.283);
  c.fill();
  if (d.ses) {
    c.beginPath();
    c.ellipse(x, y, R * 2.2, R * 0.6, -0.4, 0, 6.283);
    c.stroke();
  }
}
function bubbleChip(c, x, y, h, rgb, dim, s) {
  c.fillStyle = 'rgba(' + rgb + ',' + 0.28 * dim + ')';
  c.beginPath();
  c.arc(x, y, h * 1.55, 0, 6.283);
  c.fill();
  c.lineWidth = h * 0.28;
  c.strokeStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,' + 0.8 * dim + ')';
  c.beginPath();
  c.arc(x - h * 0.5, y - h * 0.55, h * 0.3, 0, 6.283);
  c.fill();
}
// The finale: a whale swims by behind it, carrying the lights of the turn on its side
function whale(c, cx, cy, mn, age, tt) {
  var b = age - FIN + 0.3,
    f = b / 6.4,
    W = main.W,
    L = mn * 0.5,
    j,
    d = Math.sin(tt * 1.5) * 0.09;
  if (f <= 0 || f >= 1) return;
  c.save();
  c.globalAlpha = finO * ramp(f, 0, 0.1) * (1 - ramp(f, 0.86, 1));
  c.translate(
    cx - W * 0.5 - L * 1.1 + (W + L * 2.2) * (0.1 + 0.85 * f),
    cy - mn * 0.12 + Math.sin(f * 3.1) * mn * -0.08,
  );
  c.rotate(-0.1 * Math.cos(f * 3.1));
  c.scale(L, L);
  c.globalCompositeOperation = 'source-over';
  function body() {
    c.beginPath();
    c.moveTo(1, 0.03);
    c.bezierCurveTo(0.93, -0.2, 0.3, -0.33, -0.35, -0.12);
    c.quadraticCurveTo(-0.62, -0.05 + d * 0.4, -0.84, -0.03 + d);
    c.quadraticCurveTo(-1, -0.2 + d * 1.6, -1.16, -0.22 + d * 2);
    c.quadraticCurveTo(-1.08, -0.04 + d * 1.6, -1.0, 0 + d * 1.4);
    c.quadraticCurveTo(-1.08, 0.08 + d * 1.6, -1.12, 0.2 + d * 2);
    c.quadraticCurveTo(-0.96, 0.14 + d * 1.5, -0.84, 0.03 + d);
    c.quadraticCurveTo(-0.5, 0.1 + d * 0.3, -0.2, 0.17);
    c.bezierCurveTo(0.3, 0.34, 0.9, 0.3, 1, 0.03);
    c.closePath();
  }
  var g = c.createLinearGradient(0, -0.3, 0, 0.3),
    col = ints(main.col);
  g.addColorStop(0, 'rgb(' + mixTo(col, [10, 40, 62], 0.72) + ')');
  g.addColorStop(0.55, 'rgb(' + mixTo(col, [4, 20, 34], 0.86) + ')');
  g.addColorStop(1, 'rgb(' + mixTo(col, [20, 60, 80], 0.6) + ')');
  body();
  c.fillStyle = g;
  c.fill();
  strokes(c, mixTo(col, [255, 255, 255], 0.25), 0.4, 0.008);
  c.beginPath();
  for (j = 0; j < 6; j++) {
    c.moveTo(0.93 - j * 0.02, 0.09 + j * 0.022);
    c.quadraticCurveTo(0.5, 0.14 + j * 0.032, 0.12 - j * 0.04, 0.09 + j * 0.026);
  }
  strokes(c, col, 0.28, 0.006);
  c.beginPath();
  c.moveTo(0.42, 0.17);
  c.quadraticCurveTo(0.3, 0.42 + d, 0.02, 0.46 + d * 2);
  c.quadraticCurveTo(0.1, 0.28 + d, 0.2, 0.16);
  c.fillStyle = 'rgb(' + mixTo(col, [6, 26, 42], 0.78) + ')';
  c.fill();
  strokes(c, col, 0.35, 0.006);
  c.beginPath();
  c.arc(0.74, 0.035, 0.017, 0, 6.283);
  c.fillStyle = 'rgb(' + mixTo(col, [255, 255, 255], 0.7) + ')';
  c.fill();
  // first call by the head, last by the tail
  c.globalCompositeOperation = 'lighter';
  var A = c.globalAlpha;
  finList(34).forEach(function (k, i) {
    var x = 0.62 - (i / 33) * 1.3,
      y = -0.14 + 0.05 * Math.sin(i * 2.4) + 0.12 * Math.pow(Math.max(0, -x), 1.3) + (x < -0.4 ? d * 0.4 : 0),
      p = 0.55 + 0.45 * Math.sin(tt * 2.4 - i * 0.5),
      r = 0.012 + 0.012 * rnd(i);
    c.globalAlpha = A * p;
    c.drawImage(puff(k), x - r * 4, y - r * 4, r * 8, r * 8);
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.beginPath();
    c.arc(x, y, r * 0.55, 0, 6.283);
    c.fill();
  });
  c.restore();
  c.globalAlpha = 1;
}
function ocFin(c, cx, cy, mn, age, tt) {
  gather(c, cx, cy, mn, age);
  var b = age - FIN,
    L = finList(46);
  if (b < 0) return;
  c.globalCompositeOperation = 'lighter';
  L.forEach(function (col, i) {
    var f = (b - rnd(i) * 1.6) / (2.6 + rnd(i + 9)),
      a = rnd(i + 3) * 6.283,
      r = mn * (0.004 + 0.011 * rnd(i + 5)),
      s = mn * 0.3 * (1 - Math.pow(1 - Math.max(0, f), 3)),
      x = cx + Math.cos(a) * s + Math.sin(tt * 2 + i) * mn * 0.01,
      y = cy + Math.sin(a) * s * 0.6 - f * f * mn * 0.45;
    if (f <= 0 || f >= 1) return;
    a = ramp(f, 0, 0.12) * (1 - ramp(f, 0.6, 1));
    c.beginPath();
    c.arc(x, y, r, 0, 6.283);
    c.fillStyle = 'rgba(' + col + ',' + 0.18 * a + ')';
    c.fill();
    strokes(c, col, 0.85 * a, 1.3);
    c.beginPath();
    c.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, 6.283);
    c.fillStyle = 'rgba(255,255,255,' + 0.8 * a + ')';
    c.fill();
  });
}
theme('ocean', {
  es: 'Océano',
  en: 'Ocean',
  pic: 2,
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [75, 140, 190],
    [140, 125, 255],
    [45, 215, 205],
    [120, 245, 180],
    [255, 180, 75],
    [90, 165, 255],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '110,190,255', e: '255,170,110', b: '110,240,180', w: '195,160,255', a: '255,140,185', o: '200,220,230' },
  main: ocean,
  fin: ocFin,
  ring: [0.01, 0.99, 5, 1],
  chip: bubbleChip,
  body: fish,
  halo: 0.3,
  hot: 0.85,
});
