function kindOf(x) {
  x = x || '';
  return /^(Read|Grep|Glob)/.test(x)
    ? 'r'
    : /^(Edit|Write)/.test(x)
      ? 'e'
      : /^Bash/.test(x)
        ? 'b'
        : /^Web/.test(x)
          ? 'w'
          : /^(Task|Agent)/.test(x)
            ? 'a'
            : 'o';
}
// A call failed. Claude goes on by itself, so it is a jolt and not an alert: the scene turns red for a moment,
// something breaks where the call is, and the line under the scene says which one it was
var broke = null, // that call
  brokeT = -99,
  BROKE = 2.6; // how long its name stays, in seconds
function fail(s) {
  broke = s;
  brokeT = main.bad = performance.now() / 1000;
  cam.k = 1;
  $('ann').textContent = failSay();
}
function failSay() {
  return broke ? t('toolF') + (broke.l ? ': ' + broke.l : '.') : '';
}
function failDraw(c, cx, cy, mn, tt) {
  var f = (tt - brokeT) / 1.1,
    k = Math.max(1, mn / 480),
    s = broke,
    a,
    b,
    r,
    q;
  if (!s || !s.x || f < 0 || f >= 1) return;
  a = Math.pow(1 - f, 1.5);
  r = mn * 0.075 * (rm ? 1 : 1 - Math.pow(1 - f, 3));
  c.lineCap = 'round';
  c.beginPath();
  c.arc(s.x, s.y, r, 0, 6.283);
  strokes(c, BAD, a, 2.4 * k);
  // splinters around it and, on the circle, the crack from the call towards Claude
  c.beginPath();
  for (q = 0; q < 7; q++) {
    b = q * 0.8976 + rnd(s.n + q) * 0.6;
    c.moveTo(s.x + Math.cos(b) * r * 0.75, s.y + Math.sin(b) * r * 0.75);
    c.lineTo(
      s.x + Math.cos(b) * r * (1.25 + 0.5 * rnd(s.n * 3 + q)),
      s.y + Math.sin(b) * r * (1.25 + 0.5 * rnd(s.n * 3 + q)),
    );
  }
  for (q = 0; q < 8 && !its('spot'); q++) {
    b = 0.06 + (q / 7) * 0.62;
    r = (q % 2 ? 1 : -1) * (q && q < 7 ? 1 : 0) * mn * (0.006 + 0.012 * rnd(s.n + q * 5));
    c[q ? 'lineTo' : 'moveTo'](
      s.x + (cx - s.x) * b - ((cy - s.y) / mn) * r * 2.6,
      s.y + (cy - s.y) * b + ((cx - s.x) / mn) * r * 2.6,
    );
  }
  strokes(c, BAD, a * 0.9, 1.8 * k);
}
// /clear: everything the turn left flies off the scene, and the context ring empties
var gone = [],
  wipeT = -99;
function wipe() {
  wipeT = performance.now() / 1000;
  gone = stars.filter(function (s) {
    return s.x;
  });
  stars = [];
  hov = broke = null;
  skyDrop(true);
  main.wipe = wipeT;
  main.hit(wipeT, 0.7);
  if (!rm) warp = 0.9;
}
function wipeDraw(c, cx, cy, mn, tt) {
  var age = tt - wipeT,
    k = Math.max(1, mn / 480),
    q,
    f;
  if (age > 2.4) {
    gone = [];
    return;
  }
  if (its('spot')) return; // it takes them away itself
  if (!rm)
    for (q = 0; q < 3; q++) {
      f = (age - q * 0.16) / 1.7;
      if (f <= 0 || f >= 1) continue;
      c.lineWidth = (q ? 1.5 : 3) * k;
      c.strokeStyle = main.rg((q ? 0.35 : 0.7) * (1 - f));
      c.beginPath();
      c.arc(cx, cy, mn * (0.06 + 0.95 * (1 - Math.pow(1 - f, 2.2))), 0, 6.283);
      c.stroke();
    }
  gone.forEach(function (s, i) {
    var f = Math.min(1, Math.max(0, (age - i * 0.018) / 1.3)),
      m = rm ? 1 : 1 + f * f * 2.4,
      a = 1 - f,
      dx = s.x - cx,
      dy = s.y - cy,
      x = cx + dx * m,
      y = cy + dy * m,
      l = f * 0.28;
    if (a <= 0) return;
    if (!rm && f > 0.05) {
      c.lineWidth = 2 * k;
      c.strokeStyle = 'rgba(' + KC[s.k] + ',' + a * 0.6 + ')';
      c.beginPath();
      c.moveTo(x - dx * m * l, y - dy * m * l);
      c.lineTo(x, y);
      c.stroke();
    }
    if (SKIN) WORLD[SKIN].chip(c, x, y, 3.9 * k, KC[s.k], a, s);
    else {
      c.fillStyle = 'rgba(' + KC[s.k] + ',' + a + ')';
      c.beginPath();
      c.arc(x, y, 3.4 * k, 0, 6.283);
      c.fill();
    }
  });
}
// The stars of the turn before sink into the core while the new one begins
var away = [],
  awayT = -99,
  old = [];
function awayDraw(c, cx, cy, mn, tt) {
  if (!away.length) return;
  var k = Math.max(1, mn / 480),
    f = 0;
  away.forEach(function (s, i) {
    var q = Math.min(1, Math.max(0, (tt - awayT - i * 0.012) / 0.8)),
      m = rm ? 1 : 1 - 0.45 * q * q * q,
      a = 1 - ramp(q, 0.15, 1),
      x = cx + (s.x - cx) * m,
      y = cy + (s.y - cy) * m;
    f = q;
    if (a <= 0 || its('spot')) return;
    if (SKIN) return WORLD[SKIN].chip(c, x, y, 3.9 * k, KC[s.k], a, s);
    c.fillStyle = 'rgba(' + KC[s.k] + ',' + a + ')';
    c.beginPath();
    c.arc(x, y, 3.4 * k, 0, 6.283);
    c.fill();
  });
  if (f >= 1) away = [];
}
function clearStars() {
  if (stars.length) {
    away = stars.filter(function (s) {
      return s.x;
    });
    awayT = performance.now() / 1000;
    old = stars;
  }
  stars = [];
  callsN = 0;
  hov = broke = null;
}
// The calls of the turn, for the parts of a scene they build; those of the last turn fade instead of vanishing
function calls(tt, fn) {
  var f = 1 - (tt - awayT) / 0.9;
  if (f <= 0) old = [];
  old.forEach(function (s, i) {
    fn(s, Math.min(1, f), i);
  });
  stars.forEach(function (s, i) {
    fn(s, 1, i);
  });
}
var hov = null,
  uiT = 0,
  fdt = 0,
  crew = [],
  subT = {};
function starMs(s) {
  return s.ms + (s.f === '~' ? performance.now() - s.at : 0);
}
function secs(ms) {
  return ms < 1000
    ? (ms / 1000).toFixed(1) + ' s'
    : ms < 60000
      ? Math.round(ms / 1000) + ' s'
      : Math.floor(ms / 60000) + ' min ' + Math.round((ms % 60000) / 1000) + ' s';
}
function starMeta(s) {
  return (
    t('kinds')[s.k] +
    ' · ' +
    secs(starMs(s)) +
    (s.f === '!' ? ' · ' + t('failedS') : s.f === '~' ? ' · ' + t('running') : '')
  );
}
function hitStar(e) {
  var r = stage.getBoundingClientRect(),
    x = e.clientX - r.left,
    y = e.clientY - r.top,
    b = null,
    bd = (e.pointerType === 'touch' ? 26 : 18) * TX;
  stars.concat(planets).forEach(function (s) {
    var v = toView(s),
      d = Math.hypot(v[0] - x, v[1] - y);
    if (d < bd) {
      bd = d;
      b = s;
    }
  });
  return b;
}
function tipDraw(W, H) {
  var el = $('tip');
  if (!hov || (stars.indexOf(hov) < 0 && planets.indexOf(hov) < 0)) {
    hov = null;
    if (!el.hidden) el.hidden = true;
    return;
  }
  var D = hov.d,
    a = D ? D.name || t('crewT')[D.ses ? 'ses' : 'sub'] : hov.l || t('kinds')[hov.k],
    b = D
      ? [
          t('crewT')[D.ses ? 'ses' : 'sub'] + (D.type ? ' ' + D.type : ''),
          (D.st === 2 && actText(D.act)) || t('st')[D.st],
          D.n ? D.n + ' ' + t(D.n === 1 ? 'call1' : 'callN') : '',
          D.ms ? secs(D.ms + (D.st === 3 ? 0 : performance.now() - hov.at)) : '',
          D.ses && !RP ? t('sesTip') : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : starMeta(hov);
  if (el.dataset.k !== a + b) {
    el.dataset.k = a + b;
    el.textContent = a;
    var sm = document.createElement('small');
    sm.textContent = b;
    el.appendChild(sm);
  }
  el.hidden = false;
  var v = toView(hov),
    w = el.offsetWidth,
    h = el.offsetHeight,
    x = Math.max(8, Math.min(W - w - 8, v[0] - w / 2)),
    y = v[1] - h - 16 * TX;
  if (y < 8) y = v[1] + 18 * TX;
  el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
}
function addStar(n, code, quiet, label, ms) {
  stars.push({
    n: n,
    l: label || '',
    ms: ms || 0,
    at: performance.now(),
    k: KC[code.charAt(0)] ? code.charAt(0) : 'o',
    f: code.charAt(1),
    t0: performance.now() / 1000 - (quiet ? 9 : 0),
  });
  if (stars.length > SLOTS) stars.shift();
}
function starsLive(d) {
  if (!Array.isArray(d.calls)) return;
  var first = turnId === null,
    id = (d.sid || '') + ':' + d.turn, // two sessions can be on the same turn
    base = (d.callsTotal || 0) - d.calls.length,
    q,
    n,
    s;
  if (id !== turnId || (d.callsTotal || 0) < callsN) {
    clearStars();
    turnId = id;
  }
  for (q = 0; q < d.calls.length; q++) {
    n = base + q;
    s = null;
    for (var z = stars.length - 1; z >= 0; z--)
      if (stars[z].n === n) {
        s = stars[z];
        break;
      }
    var c = [].concat(d.calls[q]),
      code = String(c[0]);
    if (s) {
      if (s.f !== '!' && code.charAt(1) === '!') fail(s);
      s.f = code.charAt(1);
      s.ms = +c[2] || 0;
      s.at = performance.now();
    } else addStar(n, code, first, String(c[1] || ''), +c[2] || 0);
  }
  callsN = d.callsTotal || 0;
  turnMs = +d.turnMs || 0;
  turnAtP = performance.now();
  turnOn = !!d.turnOn;
}
function starsDraw(c, cx, cy, mn, tt) {
  var Rs = mn * 0.385,
    rot = rm ? 0 : tt * 0.012,
    q,
    s,
    a,
    e,
    x,
    y,
    px,
    py,
    age,
    z,
    k = Math.max(1, mn / 480),
    dim = 1 - 0.5 * main.w[0],
    spot = its('spot');
  c.lineCap = 'round';
  for (q = 0; q < stars.length; q++) {
    s = stars[q];
    age = tt - s.t0;
    e = rm ? 1 : 1 - Math.pow(1 - Math.min(1, age / 0.7), 3);
    a = -1.5708 + (((s.n % SLOTS) + 0.5) * 6.283) / SLOTS + rot;
    z = Rs + (((s.n * 7) % 5) - 2) * mn * 0.0055;
    x = s.x = cx + Math.cos(a) * z * e;
    y = s.y = cy + Math.sin(a) * z * e;
    var g = k * (1 + Math.min(1.3, Math.log10(1 + starMs(s) / 1000) * 0.9));
    if (spot) {
      px = spot(s, cx, cy, mn, tt);
      s.x = px[0];
      s.y = px[1];
      if (s === hov) {
        c.beginPath();
        c.arc(s.x, s.y, px[2], 0, 6.283);
        strokes(c, '255,255,255', 0.85, 1.5);
      }
      WORLD[SKIN].chip(c, s.x, s.y, px[2], KC[s.k], dim, s);
      continue;
    }
    if (s === hov) {
      c.lineWidth = 1.5;
      c.strokeStyle = pale(0.85);
      c.beginPath();
      c.arc(x, y, 11 * g, 0, 6.283);
      c.stroke();
    }
    if (q && stars[q - 1].n === s.n - 1 && e > 0.98) {
      c.lineWidth = 1;
      c.strokeStyle = 'rgba(' + KC[s.k] + ',' + 0.28 * dim + ')';
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(x, y);
      c.stroke();
    }
    if (e < 1) {
      c.lineWidth = 2 * k;
      c.strokeStyle = 'rgba(' + KC[s.k] + ',' + (1 - e) * 0.8 + ')';
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * z * Math.max(0, e - 0.3), cy + Math.sin(a) * z * Math.max(0, e - 0.3));
      c.lineTo(x, y);
      c.stroke();
    }
    if (s.f === '!') {
      c.lineWidth = 2.2 * k;
      c.strokeStyle = 'rgba(' + (paper() ? '178,32,16,' : '255,92,70,') + dim + ')';
      z = 4.2 * g;
      c.beginPath();
      c.moveTo(x - z, y - z);
      c.lineTo(x + z, y + z);
      c.moveTo(x + z, y - z);
      c.lineTo(x - z, y + z);
      c.stroke();
    } else {
      z = s.f === '~' ? 1 + 0.35 * Math.sin(tt * 6 * sc) : 1;
      if (SKIN) WORLD[SKIN].chip(c, x, y, 3.9 * Math.min(g, k * 1.5) * z, KC[s.k], dim, s);
      else {
        c.fillStyle = 'rgba(' + KC[s.k] + ',' + 0.2 * dim + ')';
        c.beginPath();
        c.arc(x, y, (s.f === '~' ? 9 : 7.5) * Math.min(g, k * 1.3) * z, 0, 6.283);
        c.fill();
        c.fillStyle = 'rgba(' + KC[s.k] + ',' + dim + ')';
        c.beginPath();
        c.arc(x, y, 3.4 * g, 0, 6.283);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,' + 0.85 * dim + ')';
        c.beginPath();
        c.arc(x, y, 1.3 * g, 0, 6.283);
        c.fill();
      }
    }
    px = x;
    py = y;
  }
}
function tally() {
  var cnt = {},
    bad = 0,
    q,
    ms = RP ? RP.ms : turnMs + (turnOn ? performance.now() - turnAtP : 0),
    sec = Math.floor(ms / 1000),
    h = '';
  stars.forEach(function (s) {
    cnt[s.k] = (cnt[s.k] || 0) + 1;
    if (s.f === '!') bad++;
  });
  if (live) {
    'rebwao'.split('').forEach(function (k) {
      if (subT[k]) cnt[k] = (cnt[k] || 0) + subT[k];
    });
    bad += subT.f || 0;
  }
  var tot = callsN + (live ? subN() : 0);
  h = [
    tot ? tot + ' ' + t(tot === 1 ? 'call1' : 'callN') : '',
    live && ms ? Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2) : '',
  ]
    .filter(Boolean)
    .join(' · ');
  var key = L + h + JSON.stringify(cnt) + bad;
  if (key === tallyKey) return;
  tallyKey = key;
  $('hk').textContent = h;
  var el = $('tally');
  el.textContent = '';
  if (!stars.length) {
    el.textContent = t('noCalls');
    return;
  }
  'rebwao'.split('').forEach(function (k) {
    if (!cnt[k]) return;
    var sp = document.createElement('span'),
      d = document.createElement('i');
    d.style.background = 'rgb(' + KC[k] + ')';
    sp.appendChild(d);
    sp.appendChild(document.createTextNode(t('kinds')[k] + ' ' + cnt[k]));
    el.appendChild(sp);
  });
  if (bad) {
    var sp = document.createElement('span'),
      x = document.createElement('i');
    x.className = 'f';
    x.textContent = '×';
    sp.appendChild(x);
    sp.appendChild(document.createTextNode(t('failed') + ' ' + bad));
    el.appendChild(sp);
  }
}
function fxDraw(tt, W, H) {
  if (!W) return;
  var c = fxc,
    rg = main.rg,
    cx = W / 2,
    cy = main.cy,
    mn = main.mn,
    R = mn * 0.43,
    q,
    a,
    b;
  c.clearRect(0, 0, W, H);
  if (!SKIN) skyDraw(c, W, H, tt, fdt);
  constellation(c, W, H, cx, cy, mn, tt);
  floor(c, W, H, tt);
  CUd += (CU - CUd) * (1 - Math.exp(-fdt * 7.5));
  c.save();
  var sg = main.sign;
  if (sg && !sg[5]) {
    // a theme's sign ([left, top, right, bottom, margin]) is in front of the ring and the calls
    c.beginPath();
    c.rect(0, 0, W, H);
    c.rect(sg[0] - sg[4], sg[1] - sg[4], sg[2] - sg[0] + 2 * sg[4], sg[3] - sg[1] + 2 * sg[4]);
    c.clip('evenodd');
  }
  if (SKIN) gauge(c, cx, cy, R);
  else {
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.strokeStyle = rg(0.12);
    c.beginPath();
    c.arc(cx, cy, R, 0, 6.283);
    c.stroke();
    if (CUd > 0.004) {
      c.strokeStyle = CUd > 0.75 ? 'rgba(255,190,60,.85)' : rg(0.6);
      c.beginPath();
      c.arc(cx, cy, R, -1.5708, -1.5708 + 6.283 * CUd);
      c.stroke();
    }
  }
  if (tt - wipeT < 2.6) wipeDraw(c, cx, cy, mn, tt);
  finDraw(c, cx, cy, mn, tt);
  awayDraw(c, cx, cy, mn, tt);
  starsDraw(c, cx, cy, mn, tt);
  c.restore();
  if (sg && sg[5]) {
    // it is no box: the theme draws it again here, to rub out what it has in front
    c.save();
    c.globalCompositeOperation = 'destination-out';
    sg[5](c);
    c.restore();
  }
  failDraw(c, cx, cy, mn, tt);
  c.lineCap = 'round';
  crewDraw(c, cx, cy, mn, tt, fdt);
  camera(tt, fdt, W, H);
  if (tt - uiT > 0.06) {
    uiT = tt;
    stage.classList.toggle('still', tt - moved > 5 && tt - main.pulse > 5);
    histDraw(tt);
    tally();
  }
  tipDraw(W, H);
}
sized();
window.addEventListener('resize', sized);
