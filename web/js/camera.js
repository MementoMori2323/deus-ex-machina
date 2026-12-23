// ---- Constellation: every tool call of the turn is a star, in order, colored by kind ----
var SKY = [],
  KC = { r: '125,184,255', e: '255,179,107', b: '127,224,168', w: '201,162,255', a: '255,143,184', o: '207,211,220' },
  SLOTS = 48,
  stars = [],
  turnId = null,
  callsN = 0,
  turnMs = 0,
  turnAtP = 0,
  turnOn = false,
  tallyKey = '';
for (i = 0; i < 230; i++)
  SKY.push([Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random(), Math.random() * 6.283]);
// Stars in depth: they drift towards you, rush while tools run and fall back while compacting
var warp = 0.02;
function skyDraw(c, W, H, tt, dt) {
  var q,
    b,
    z,
    k,
    x,
    y,
    a,
    f = Math.max(W, H) * 0.5,
    tg = CINE && !rm ? [0.012, 0.03, 0.12, 0.02, 0.006, -0.3][st] * (1 + UL) : 0;
  warp += (tg - warp) * Math.min(1, dt * 1.2);
  var n = CINE ? SKY.length : 90;
  c.lineCap = 'butt';
  for (q = 0; q < n; q++) {
    b = SKY[q];
    b[2] -= warp * dt;
    if (b[2] <= 0.03) {
      b[2] += 0.97;
      b[0] = Math.random() * 2 - 1;
      b[1] = Math.random() * 2 - 1;
    } else if (b[2] > 1) b[2] -= 0.97;
    z = b[2];
    k = (f * 0.55) / z;
    x = W / 2 + b[0] * k;
    y = H / 2 + b[1] * k;
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    a = Math.min(1, (1 - z) * 1.6) * (0.45 + 0.25 * Math.sin(tt * (1 + b[3] * 0.3) * sc + b[3]));
    var sz = Math.min(2.4, 0.6 + 0.16 / z),
      l = (warp * 0.09) / z;
    if (Math.abs(warp) > 0.05 && z < 0.6) {
      c.strokeStyle = 'rgba(215,225,255,' + a * 0.8 + ')';
      c.lineWidth = sz * 0.8;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (W / 2 - x) * l, y + (H / 2 - y) * l);
      c.stroke();
    } else {
      c.fillStyle = 'rgba(222,229,255,' + a + ')';
      c.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
  }
}
// The camera: it floats, leans in when something matters and shakes when something breaks
var cv = [0, 0, 1, 0, 0, 0];
var cam = { x: 0, y: 0, z: 1, k: 0, t: -99, p: null, s: 1 };
function look(p, z, secs) {
  cam.p = p;
  cam.s = z;
  cam.t = performance.now() / 1000 + secs;
}
function camera(tt, dt, W, H) {
  var x = 0,
    y = 0,
    z = 1,
    amb = isAmb(),
    still = its('pixels'); // big pixels change size on screen with the slightest drift: there it only shakes, in whole pixels
  if (CINE && !rm && !still) {
    z = amb ? 1.05 : 1.025;
    x = Math.sin(tt * 0.11) * W * 0.01;
    y = Math.cos(tt * 0.083) * H * 0.01;
    var w = null;
    planets.forEach(function (p) {
      if (st === 4 && !p.out && p.d.st === 4) w = p;
    });
    if (hov) {
      z = cam.z;
      x = cam.x;
      y = cam.y;
    } // hold still while you point at something
    else if (w) {
      z = amb ? 1.42 : 1.18;
      x = -(w.x - W / 2) * z * 0.8;
      y = -(w.y - H / 2) * z * 0.8;
    } else if (tt < cam.t) {
      z = amb ? cam.s : 1 + (cam.s - 1) * 0.5;
      if (cam.p && !cam.p.out) {
        x = -(cam.p.x - W / 2) * z * 0.55;
        y = -(cam.p.y - H / 2) * z * 0.55;
      }
    } else if (st === 4) z = amb ? 1.2 : 1.08;
    var zoom = its('zoom'); // a theme that fills the view can ask it to lean in less, or not at all
    if (zoom !== null && zoom !== undefined && !hov) {
      z = 1 + (z - 1) * zoom;
      x *= zoom;
      y *= zoom;
    }
    var mx = (W / 2) * (z - 1),
      my = (H / 2) * (z - 1);
    x = Math.max(-mx, Math.min(mx, x));
    y = Math.max(-my, Math.min(my, y));
  }
  if (hov) cv = [0, 0, 0, 0, 0, 0];
  cv[0] = cam.x;
  cv[1] = cam.y;
  cv[2] = cam.z;
  if (still) cv = [0, 0, 1, 0, 0, 0];
  glide(cv, 0, 3, x, 2.2, dt);
  glide(cv, 1, 3, y, 2.2, dt);
  glide(cv, 2, 3, z, 2.2, dt);
  cam.x = cv[0];
  cam.y = cv[1];
  cam.z = cv[2];
  cam.k = Math.max(0, cam.k - dt * 1.6);
  var lim = Math.max(0, cam.z - 1),
    q = cam.k * cam.k * 7,
    sx = Math.sin(tt * 61) * q,
    sy = Math.cos(tt * 53) * q;
  cam.X = Math.max((-W / 2) * lim, Math.min((W / 2) * lim, cam.x + sx));
  cam.Y = Math.max((-H / 2) * lim, Math.min((H / 2) * lim, cam.y + sy));
  if (still && CINE && !rm) {
    cam.X = Math.round(sx * res()) / res();
    cam.Y = Math.round(sy * res()) / res();
  }
  var m =
    lim < 0.0005 && !cam.X && !cam.Y
      ? ''
      : 'translate(' + cam.X.toFixed(2) + 'px,' + cam.Y.toFixed(2) + 'px) scale(' + cam.z.toFixed(4) + ')';
  if (camEl.style.transform !== m) camEl.style.transform = m;
}
// What can be seen of the scene between the black bands: where it starts and where it ends, from top to bottom, and
// where it starts when the camera leans in a little
function inSight() {
  var H = main.H,
    b = CINE && isAmb() ? Math.max(34, Math.min(window.innerHeight * 0.085, 104 * TX)) : 0; // --bar, in page.css
  return [
    (b - H / 2 - (cam.Y || 0)) / cam.z + H / 2,
    (H / 2 - b - (cam.Y || 0)) / cam.z + H / 2,
    (b - H / 2) / (b ? 1.12 : 1.08) + H / 2,
  ];
}
function toView(p) {
  return [
    main.W / 2 + (p.x - main.W / 2) * cam.z + (cam.X || 0),
    main.H / 2 + (p.y - main.H / 2) * cam.z + (cam.Y || 0),
  ];
}
// Title cards, only for the moments that matter
var cardT = 0;
function card(k, sub, hold) {
  var el = $('card');
  el.className = 'card13';
  clearTimeout(cardT);
  stage.classList.remove('titled');
  if (!k || !CINE || !isAmb()) return;
  stage.classList.add('titled');
  if (!hold)
    cardT = setTimeout(function () {
      stage.classList.remove('titled');
    }, 3300);
  el.firstChild.textContent = t('cardT')[k];
  el.lastChild.textContent = sub || '';
  void el.offsetWidth;
  el.className = 'card13 ' + (hold ? 'hold' : 'on');
}
