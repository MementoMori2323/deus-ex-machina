// ---- Ultra mode: fire layer (flame floor + embers), main scene only ----
var EMB = [],
  EMAX = 420,
  ESP = 0,
  FF = [0.35, 0.75, 0.85, 0.6, 1, 0.45],
  ER = [22, 60, 95, 40, 130, 70];
function heat(h) {
  return h > 0.75 ? [255, 235, 190] : h > 0.45 ? [255, 170, 60] : h > 0.2 ? [255, 95, 30] : [170, 35, 20];
}
function emit(o, k) {
  var W = o.W,
    H = o.H,
    cx = o.cx,
    cy = o.cy,
    mn = o.mn,
    a,
    r,
    p = { life: 0, max: 0.9 + Math.random() * 1.6, b: 1 };
  if (k === 0) {
    p.x = Math.random() * W;
    p.y = H + 4;
    p.vx = (Math.random() - 0.5) * 20;
    p.vy = -(30 + Math.random() * 50);
  } else if (k === 1) {
    a = Math.random() * 6.283;
    r = mn * (0.16 + Math.random() * 0.27);
    p.x = cx + Math.cos(a) * r;
    p.y = cy + Math.sin(a) * r;
    p.vx = -Math.sin(a) * 60;
    p.vy = Math.cos(a) * 60 - 40;
  } else if (k === 2) {
    p.x = Math.random() * W * 0.9;
    p.y = cy + (Math.random() - 0.5) * H * 0.7;
    p.vx = 160 + Math.random() * 220;
    p.vy = -(10 + Math.random() * 50);
    p.max *= 0.8;
  } else if (k === 3) {
    p.x = Math.random() * W;
    p.y = H + 4;
    p.vx = (Math.random() - 0.5) * 16;
    p.vy = -(25 + Math.random() * 35);
  } else if (k === 4) {
    a = Math.random() * 6.283;
    r = mn * (0.08 + Math.random() * 0.38);
    p.x = cx + Math.cos(a) * r;
    p.y = cy + Math.sin(a) * r;
    p.vx = (Math.random() - 0.5) * 90;
    p.vy = -(80 + Math.random() * 120);
    p.max *= 0.7;
  } else {
    a = Math.random() * 6.283;
    r = mn * (0.5 + Math.random() * 0.15);
    p.x = cx + Math.cos(a) * r;
    p.y = cy + Math.sin(a) * r;
    var sp = 140 + Math.random() * 120;
    p.vx = -Math.cos(a) * sp;
    p.vy = -Math.sin(a) * sp;
    p.b = 0;
    p.max = r / sp;
  }
  p.s = 0.8 + Math.random() * 1.6;
  if (EMB.length < EMAX) EMB.push(p);
}
function floor(c, W, H, tt) {
  var k = main.st,
    mv = sc,
    F = FF[k] * UL * (k === 4 ? 0.85 + 0.15 * Math.sin(tt * 13) : 1),
    j,
    x,
    y,
    n,
    g,
    hg,
    cl;
  if (F < 0.02) return;
  c.globalCompositeOperation = glowOp();
  g = c.createLinearGradient(0, H * 0.55, 0, H);
  g.addColorStop(0, 'rgba(255,80,20,0)');
  g.addColorStop(1, 'rgba(255,80,20,' + 0.28 * F + ')');
  c.fillStyle = g;
  c.fillRect(0, H * 0.55, W, H * 0.45);
  for (j = 0; j < 3 && !its('burns'); j++) {
    hg = H * (0.24 - 0.06 * j) * F * (0.65 + 0.35 * IN) * (k === 2 ? 1.15 : 1);
    cl = [
      [210, 35, 15],
      [255, 115, 25],
      [255, 215, 120],
    ][j];
    g = c.createLinearGradient(0, H - hg, 0, H);
    g.addColorStop(0, 'rgba(' + cl + ',0)');
    g.addColorStop(0.45, 'rgba(' + cl + ',' + (0.32 - 0.05 * j) + ')');
    g.addColorStop(1, 'rgba(' + cl + ',' + (0.75 - 0.12 * j) + ')');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, H);
    for (x = 0; x <= W + 8; x += 8) {
      n =
        0.5 +
        0.25 * Math.sin(x * 0.021 + tt * 2.3 * mv + j * 1.7) +
        0.15 * Math.sin(x * 0.057 - tt * 4.1 * mv + j * 3) +
        0.1 * Math.sin(x * 0.13 + tt * 7.3 * mv + j);
      n = Math.pow(Math.max(0, n), 2.2);
      y = H - hg * (0.18 + 0.82 * n);
      c.lineTo(x, y);
    }
    c.lineTo(W, H);
    c.closePath();
    c.fill();
  }
  c.globalCompositeOperation = 'source-over';
}
function burst(o) {
  for (var q = 0; q < 180 && EMB.length < EMAX; q++) {
    var a = Math.random() * 6.283,
      sp = 90 + Math.random() * 340;
    EMB.push({
      x: o.cx,
      y: o.cy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0,
      max: 0.8 + Math.random() * 1.4,
      b: 0.6,
      s: 1 + Math.random() * 1.8,
    });
  }
}
function fire(o, tt, dt, mv, al) {
  var c = o.ctx,
    k = o.st,
    q,
    p,
    h,
    col,
    u = o.u;
  // embers
  ESP += ER[k] * UL * (0.5 + 0.5 * IN) * dt * (o.sm ? 0.4 : QL);
  while (ESP >= 1) {
    ESP--;
    emit(o, k);
  }
  for (q = EMB.length - 1; q >= 0; q--) {
    p = EMB[q];
    p.life += dt;
    if (p.life > p.max) {
      EMB.splice(q, 1);
      continue;
    }
    p.vx += Math.sin(tt * 3 + p.y * 0.02) * 40 * dt;
    p.vy -= 22 * p.b * dt;
    p.vx *= 0.992;
    p.vy *= 0.992;
    var ox = p.x,
      oy = p.y;
    p.x += p.vx * dt * mv;
    p.y += p.vy * dt * mv;
    h = 1 - p.life / p.max;
    col = heat(paper() ? h * 0.6 : h); // white-hot does not show on paper
    c.strokeStyle = 'rgba(' + col + ',' + Math.min(1, h * 1.4) * 0.95 * al * UL + ')';
    c.lineWidth = (0.6 + 1.8 * h) * p.s * u;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(ox - p.vx * 0.018, oy - p.vy * 0.018);
    c.lineTo(p.x, p.y);
    c.stroke();
  }
}
