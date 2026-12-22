// ---------- video ----------
// The scene is a canvas but its words are page elements, so each frame is put together here:
// scene, camera, letterbox and then every visible text where the page shows it.
var MIME = [
  'video/mp4;codecs=avc1.640028',
  'video/mp4',
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
];
function mime() {
  try {
    return (
      MIME.filter(function (m) {
        return MediaRecorder.isTypeSupported(m);
      })[0] || ''
    );
  } catch (e) {
    return '';
  }
}
function canRec() {
  return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && mime());
}
function recStart() {
  var w = stage.clientWidth,
    h = stage.clientHeight,
    s = Math.min(w, h) * res() >= 900 ? 1080 : 720,
    wide = w >= h,
    cv = document.createElement('canvas');
  cv.width = wide ? Math.round((s * 16) / 9 / 2) * 2 : s;
  cv.height = wide ? s : Math.round((s * 16) / 9 / 2) * 2;
  var g = cv.getContext('2d', { alpha: false });
  try {
    var mr = new MediaRecorder(cv.captureStream(30), { mimeType: mime(), videoBitsPerSecond: s >= 1080 ? 14e6 : 8e6 }),
      parts = [];
    mr.ondataavailable = function (e) {
      if (e.data && e.data.size) parts.push(e.data);
    };
    REC = {
      cv: cv,
      g: g,
      mr: mr,
      parts: parts,
      at: 0,
      veil: null,
      name: 'deus-' + (RP.demo ? '' : (proj || '').replace(/[^\w-]+/g, '-').slice(0, 30) + '-') + SKINS[SKIN],
    };
    mr.start(1000);
  } catch (e) {
    REC = null;
    out = { bad: true };
    outDraw();
  }
}
function recStop(keep) {
  var r = REC;
  REC = null;
  r.mr.onstop = function () {
    r.mr.stream.getTracks().forEach(function (x) {
      x.stop();
    });
    if (!keep) return;
    var ty = (r.mr.mimeType || mime()).split(';')[0],
      b = new Blob(r.parts, { type: ty });
    if (out && out.url) URL.revokeObjectURL(out.url);
    out = b.size
      ? {
          url: URL.createObjectURL(b),
          file: new File([b], r.name + (ty === 'video/mp4' ? '.mp4' : '.webm'), { type: ty }),
          w: r.cv.width,
          h: r.cv.height,
        }
      : { bad: true };
    outDraw();
    $('out').scrollIntoView({ block: 'nearest' });
    $('ann').textContent = t(out.bad ? 'rpBad' : 'rpDone');
  };
  try {
    r.mr.stop();
  } catch (e) {}
}
function outDraw() {
  var el = $('out');
  el.hidden = !out;
  el.textContent = '';
  if (!out) return;
  function add(p, tag, x) {
    var e = document.createElement(tag);
    if (x) e.textContent = x;
    p.appendChild(e);
    return e;
  }
  if (out.bad) {
    add(el, 'div', t('rpBad'));
    return;
  }
  var h = add(el, 'h2', t('rpDone'));
  add(h, 'small', out.w + '×' + out.h + ' · ' + (out.file.size / 1e6).toFixed(1) + ' MB');
  var v = add(el, 'video');
  v.controls = v.loop = v.muted = v.playsInline = true;
  v.autoplay = !rm;
  v.src = out.url;
  add(el, 'em', t('rpInfo'));
  var g = add(el, 'div');
  g.className = 'grid';
  var a = add(g, 'button', t('rpSave'));
  a.addEventListener('click', function () {
    var l = document.createElement('a');
    l.href = out.url;
    l.download = out.file.name;
    l.click();
  });
  if (navigator.canShare && navigator.canShare({ files: [out.file] }))
    add(g, 'button', t('rpShare')).addEventListener('click', function () {
      navigator.share({ files: [out.file] }).catch(function () {});
    });
  add(g, 'button', t('rpX')).addEventListener('click', function () {
    URL.revokeObjectURL(out.url);
    out = null;
    outDraw();
  });
}
// the page's own vignette, scan lines and all
function veil(w, h, k) {
  var c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  var x = c.getContext('2d'),
    g,
    y,
    lines = /cyberpunk|terminal|arcade/.test(SKINS[SKIN]);
  function rad(rx, ry, cy, stops) {
    x.save();
    x.translate(w / 2, cy);
    x.scale(rx, ry);
    g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
    stops.forEach(function (s) {
      g.addColorStop(s[0], 'rgba(0,0,0,' + s[1] + ')');
    });
    x.fillStyle = g;
    x.fillRect(-w / rx, (-h * 1.5) / ry, (2 * w) / rx, (3 * h) / ry);
    x.restore();
  }
  if (CINE)
    rad(w * 0.75, h * 0.8, h * 0.48, [
      [0, 0],
      [0.45, 0],
      [0.75, 0.3],
      [1, 0.6],
    ]);
  rad(w * 0.7071, h * 0.7071, h / 2, [
    [0, 0],
    [0.52, 0],
    [1, 0.57],
  ]);
  if (SKINS[SKIN] === 'ink') {
    x.save();
    x.scale(k, k);
    x.fillStyle = x.createPattern(PAPER, 'repeat');
    x.fillRect(0, 0, w / k, h / k);
    x.restore();
  }
  if (lines) {
    x.fillStyle = 'rgba(0,0,0,.24)';
    for (y = 0; y < h; y += 3 * k) x.fillRect(0, y, w, k);
  }
  return c;
}
function recFrame(tt) {
  if (tt - REC.at < 0.03) return;
  REC.at = tt;
  var g = REC.g,
    w = REC.cv.width,
    h = REC.cv.height,
    W = stage.clientWidth,
    H = stage.clientHeight,
    k = w / W,
    b = stage.getBoundingClientRect();
  if (REC.skin !== SKIN || REC.cine !== CINE) {
    REC.skin = SKIN;
    REC.cine = CINE;
    REC.veil = veil(w, h, k);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.shadowColor = 'transparent';
  g.fillStyle = '#07080d';
  g.fillRect(0, 0, w, h);
  g.setTransform(
    k * cam.z,
    0,
    0,
    k * cam.z,
    k * ((W / 2) * (1 - cam.z) + (cam.X || 0)),
    k * ((H / 2) * (1 - cam.z) + (cam.Y || 0)),
  );
  g.drawImage($('c'), 0, 0, W, H);
  g.drawImage(fx, 0, 0, W, H);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(REC.veil, 0, 0);
  g.fillStyle = '#000';
  stage.querySelectorAll('.bar').forEach(function (e) {
    var r = e.getBoundingClientRect();
    if (r.height) g.fillRect(0, (r.top - b.top) * k, w, r.height * k + 1);
  });
  var sel = '.pl,#hud,#badge,.bub,#cm,#say,#card,#sum';
  stage.querySelectorAll(sel).forEach(function (e) {
    var o = 1,
      p = e.parentNode;
    while (p !== stage) {
      o *= +getComputedStyle(p).opacity;
      p = p.parentNode;
    }
    paint(g, e, o, b, k);
  });
  g.globalAlpha = 1;
  g.shadowColor = 'transparent';
}
var LN = new WeakMap();
function px(v) {
  return parseFloat(v) || 0;
}
function paint(g, el, o, b, k) {
  if (el.hidden || !el.getClientRects().length) return;
  var cs = getComputedStyle(el),
    r = el.getBoundingClientRect(),
    z = el.offsetWidth ? r.width / el.offsetWidth : 1,
    q,
    n;
  o *= +cs.opacity;
  if (o < 0.01 || cs.visibility === 'hidden') return;
  var x = (r.left - b.left) * k,
    y = (r.top - b.top) * k,
    bw = px(cs.borderLeftWidth) * k * z,
    bg = el.className === 'ul' ? '#ff7a2e' : cs.backgroundColor;
  if (!/, 0\)$|transparent/.test(bg) || bw) {
    var rad = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(function (c) {
      c = cs['border' + c + 'Radius'];
      return /%/.test(c) ? (r.width * k) / 2 : Math.min(px(c) * k * z, (r.width * k) / 2, (r.height * k) / 2);
    });
    // a side without a border joins the next box: draw past it and cut it off
    var up = bw && !px(cs.borderTopWidth) ? bw * 2 : 0,
      dn = bw && !px(cs.borderBottomWidth) ? bw * 2 : 0;
    g.save();
    if (up || dn) {
      g.beginPath();
      g.rect(x, y, r.width * k, r.height * k);
      g.clip();
    }
    g.globalAlpha = o;
    g.shadowColor = 'transparent';
    g.beginPath();
    if (g.roundRect)
      g.roundRect(
        x + bw / 2,
        y + bw / 2 - up,
        Math.max(0, r.width * k - bw),
        Math.max(0, r.height * k - bw + up + dn),
        rad,
      );
    else g.rect(x, y, r.width * k, r.height * k);
    g.fillStyle = bg;
    g.fill();
    if (bw) {
      g.lineWidth = bw;
      g.strokeStyle = cs.borderLeftColor;
      g.stroke();
    }
    g.restore();
  }
  if (el.dataset && el.dataset.g) {
    var bf = getComputedStyle(el, '::before');
    words1(g, el.dataset.g, bf, x, y, r.height * k, 1, o, k * z);
  }
  for (n = el.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 1) paint(g, n, o, b, k);
    else if (n.nodeType === 3 && n.data.trim()) {
      var ls = lines(n, el, cs, z);
      for (q = 0; q < ls.r.length && q < ls.s.length; q++) {
        var lr = ls.r[q];
        if (lr.top > r.bottom - 2) break;
        words1(g, ls.s[q], cs, (lr.left - b.left) * k, (lr.top - b.top) * k, lr.height * k, 0, o, k * z);
      }
    }
  }
}
// where the browser broke this text into lines; only worked out again when it changes
function lines(n, el, cs, z) {
  var rg = document.createRange(),
    key = n.data + '|' + el.clientWidth + '|' + cs.fontSize + cs.fontFamily,
    c = LN.get(n);
  rg.selectNodeContents(n);
  var rs = [];
  [].forEach.call(rg.getClientRects(), function (r) {
    if (r.width > 0.5 && (!rs.length || Math.abs(r.top - rs[rs.length - 1].top) > 2)) rs.push(r);
  });
  if (!c || c.key !== key) {
    var s = [],
      cur = '',
      top = null,
      i;
    if (rs.length < 2) s = [n.data];
    else {
      for (i = 0; i < n.data.length; i++) {
        rg.setStart(n, i);
        rg.setEnd(n, i + 1);
        var a = rg.getClientRects(),
          r = a[a.length - 1];
        if (r && r.width > 0) {
          if (top !== null && Math.abs(r.top - top) > 2) {
            s.push(cur);
            cur = '';
          }
          top = r.top;
        }
        cur += n.data[i];
      }
      s.push(cur);
    }
    s = s.map(function (x) {
      return x.replace(/\s+/g, ' ');
    });
    if (cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth) {
      var m = REC.g;
      m.font = font(cs, 1);
      var x = s[0];
      while (x && m.measureText(x + '…').width > el.clientWidth) x = x.slice(0, -1);
      s = [x + '…'];
    }
    if (s.length > 1)
      s = s.map(function (x, i) {
        return i ? x.replace(/^ /, '') : x;
      });
    c = { key: key, s: s };
    LN.set(n, c);
  }
  return { s: c.s, r: rs };
}
function font(cs, k) {
  return cs.fontStyle + ' ' + cs.fontWeight + ' ' + (px(cs.fontSize) * k).toFixed(2) + 'px ' + cs.fontFamily;
}
function words1(g, s, cs, x, y, h, top, o, k) {
  if (cs.textTransform === 'uppercase') s = s.toUpperCase();
  g.font = font(cs, k);
  g.fillStyle = cs.color;
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  g.globalAlpha = o;
  var m = g.measureText('Mg'),
    a = m.fontBoundingBoxAscent || px(cs.fontSize) * k * 0.8,
    d = m.fontBoundingBoxDescent || px(cs.fontSize) * k * 0.2,
    ls = px(cs.letterSpacing) * k,
    sh = (cs.textShadow || '').match(/rgba?\([^)]+\)( -?[\d.]+px){3}/g) || [];
  var by = top ? y + a : y + (h - a - d) / 2 + a;
  function put() {
    if ('letterSpacing' in g) {
      g.letterSpacing = ls + 'px';
      g.fillText(s, x, by);
      g.letterSpacing = '0px';
      return;
    }
    if (!ls) {
      g.fillText(s, x, by);
      return;
    }
    var X = x;
    for (var i = 0; i < s.length; i++) {
      g.fillText(s[i], X, by);
      X += g.measureText(s[i]).width + ls;
    }
  }
  sh.slice(0, 2)
    .reverse()
    .forEach(function (q) {
      var c = q.match(/^rgba?\([^)]+\)/)[0],
        v = q.slice(c.length).trim().split(' ').map(px);
      g.shadowColor = c;
      g.shadowOffsetX = v[0] * k;
      g.shadowOffsetY = v[1] * k;
      g.shadowBlur = v[2] * k;
      put();
    });
  g.shadowColor = 'transparent';
  g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0;
  if (!sh.length) put();
}
