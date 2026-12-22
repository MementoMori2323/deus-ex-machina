var bEls = [];
S.forEach(function (s, k) {
  var b = document.createElement('button');
  b.addEventListener('click', function () {
    setAuto(false);
    setState(k);
  });
  $('btns').appendChild(b);
  bEls.push(b);
});
// what /clear looks like, without a session
var clB = document.createElement('button');
function demoClear() {
  if (live) return;
  setAuto(false);
  sumD = null;
  wipe();
  callsN = 0;
  CU = 0;
  setState(0);
  setCrew([]);
  card('clear');
  setTimeout(function () {
    if (!live) demoCrew();
  }, 4000);
}
clB.addEventListener('click', demoClear);
$('btns').appendChild(clB);
// and what a failed call looks like
var faB = document.createElement('button');
function stumble() {
  bubble(1, 'Bash · npm test');
  var s = stars[stars.length - 1];
  s.f = '~';
  setTimeout(function () {
    if (live || stars.indexOf(s) < 0) return;
    s.f = '!';
    fail(s);
    bubble(4);
  }, 700);
}
function demoFail() {
  if (live) return;
  setAuto(false);
  if (st !== 2) setState(2);
  stumble();
}
faB.addEventListener('click', demoFail);
$('btns').appendChild(faB);
function labelStates() {
  clB.textContent = '';
  add(clB, 'kbd', '7');
  add(clB, 'span', '⌫', 'g');
  clB.appendChild(document.createTextNode('/clear'));
  add(clB, 'small', t('clearB'));
  faB.textContent = '';
  add(faB, 'kbd', '8');
  add(faB, 'span', '×', 'g');
  faB.appendChild(document.createTextNode('Stumble'));
  add(faB, 'small', t('failB'));
  bEls.forEach(function (b, k) {
    b.innerHTML = '';
    var g = document.createElement('span');
    g.className = 'g';
    g.textContent = S[k].g;
    var kb = document.createElement('kbd');
    kb.textContent = k + 1;
    b.appendChild(kb);
    b.appendChild(g);
    b.appendChild(document.createTextNode(S[k].n));
    var sm = document.createElement('small');
    sm.textContent = t('st')[k];
    b.appendChild(sm);
    b.setAttribute('aria-pressed', k === st ? 'true' : 'false');
  });
}
var annT = 0;
function swapHud(k) {
  var h = $('hud'),
    r = $('real');
  h.classList.add('sw');
  r.style.opacity = 0;
  setTimeout(function () {
    $('hg').textContent = S[k].g;
    $('hn').textContent = S[k].n;
    $('hs').textContent = stLabel(k);
    r.textContent = t('real')[k];
    h.classList.remove('sw');
    r.style.opacity = 1;
  }, 180);
  var now = Date.now();
  if (now - annT > 1500 || k === 4) {
    annT = now;
    $('ann').textContent = t('ann') + S[k].n + ', ' + t('st')[k];
  }
}
function setState(k) {
  if (!live && k === 1 && st !== 2 && st !== 4) clearStars();
  st = k;
  tAuto = 0;
  main.set(k);
  hist.push({ st: k, t0: performance.now() / 1000 });
  swapHud(k);
  glow();
  if (k === 3) {
    finale();
    if (!live) skyDemo();
    look(null, 1.0, 3);
  }
  if (k === 5) {
    look(null, 1.3, 5);
  }
  if (!live) {
    card(k === 3 ? 'done' : k === 5 ? 'compact' : '');
    sumDemo(k);
    demoSay(k);
  }
  bEls.forEach(function (b, j) {
    b.setAttribute('aria-pressed', j === k ? 'true' : 'false');
  });
}
var ab = $('auto');
function setAuto(v) {
  auto = v;
  ab.setAttribute('aria-pressed', v ? 'true' : 'false');
  ab.textContent = t(v ? 'autoOn' : 'autoOff');
}
ab.addEventListener('click', function () {
  setAuto(!auto);
  tAuto = 0;
});
function group(id, names, get, set) {
  var els = [];
  names().forEach(function (n, k) {
    var b = document.createElement('button');
    b.addEventListener('click', function () {
      set(k);
      els.forEach(function (e, j) {
        e.setAttribute('aria-pressed', j === k ? 'true' : 'false');
      });
    });
    $(id).appendChild(b);
    els.push(b);
  });
  return function () {
    var ns = names();
    els.forEach(function (b, k) {
      b.textContent = ns[k];
      b.setAttribute('aria-pressed', k === get() ? 'true' : 'false');
    });
  };
}
// each theme shows a picture of itself; in ambient mode the same pictures pass by when T is pressed
// Themes you don't want can be hidden: they leave the lists and the T key skips them
var HID = [],
  PICK = false,
  FEW = 6, // the page shows these many until you ask for all
  ALL = false;
try {
  HID = JSON.parse(localStorage.getItem('ca-hid')) || [];
} catch (e) {}
function hidden(k) {
  return HID.indexOf(SKINS[k]) >= 0;
}
function nextSkin() {
  for (var q = 1; q <= SKINS.length; q++)
    if (!hidden((SKIN + q) % SKINS.length)) {
      setSkin(SKIN + q);
      return;
    }
}
function toggleHid(k) {
  var left = SKINS.filter(function (n, q) {
    return q !== k && !hidden(q);
  });
  if (hidden(k)) HID.splice(HID.indexOf(SKINS[k]), 1);
  else if (left.length) HID.push(SKINS[k]);
  try {
    localStorage.setItem('ca-hid', JSON.stringify(HID));
  } catch (e) {}
  if (hidden(SKIN)) nextSkin();
  else lSkin();
}
function pics(box, main) {
  var els = SKINS.map(function (n, k) {
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<i></i><span></span>';
    var pic = NAMES[k].pic; // its place in thumbnails.css; a theme without one gets a plain tile
    if (pic === undefined) b.firstChild.style.backgroundImage = 'none';
    else b.firstChild.style.backgroundPosition = (100 * pic) / 19 + '% 0';
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (main && PICK) {
        toggleHid(k);
        return;
      }
      setSkin(k);
      if (isAmb()) strip();
    });
    box.appendChild(b);
    return b;
  });
  return function () {
    var pick = main && PICK,
      room = main && !PICK && !ALL ? FEW - 1 : SKINS.length; // one place is for the theme in use
    els.forEach(function (b, k) {
      b.lastChild.textContent = NAMES[k][L];
      b.hidden = (hidden(k) && !pick) || (k !== SKIN && --room < 0);
      b.classList.toggle('off', hidden(k));
      b.setAttribute('aria-pressed', (pick ? !hidden(k) : k === SKIN) ? 'true' : 'false');
    });
  };
}
var pA = pics($('skin'), true),
  pB = pics($('strip')),
  stripT = 0;
function lSkin() {
  pA();
  pB();
  $('skp').textContent = t(PICK ? 'pickOk' : 'pick');
  $('skp').setAttribute('aria-pressed', PICK ? 'true' : 'false');
  var n = SKINS.filter(function (x, k) {
    return !hidden(k);
  }).length;
  $('skm').hidden = PICK || n <= FEW;
  $('skm').textContent = ALL ? t('skFew') : t('skAll').replace('%', n);
  $('skm').setAttribute('aria-expanded', ALL ? 'true' : 'false');
}
$('skm').addEventListener('click', function () {
  ALL = !ALL;
  lSkin();
});
$('skp').addEventListener('click', function () {
  PICK = !PICK;
  lSkin();
});
function strip() {
  $('strip').classList.add('on');
  clearTimeout(stripT);
  stripT = setTimeout(function () {
    $('strip').classList.remove('on');
  }, 2600);
}
var cu = $('cu');
var CK = null,
  MD = '';
function kt(n) {
  return n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 2 : 0) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'k' : '' + n;
}
function showCU(v) {
  var known = !live || CK;
  $('cuo').textContent = known ? v : '—';
  $('hc').textContent =
    t('ctxP') +
    ' ' +
    (known ? v + '%' : '—') +
    (live && CK ? ' · ' + kt(CK[0]) + (CK[1] ? ' / ' + kt(CK[1]) : '') : '') +
    (live && MD ? ' · ' + MD : '') +
    (live && proj ? ' · ' + proj : '') +
    (live && NAG > 0 ? ' · ' + NAG + ' ' + t(NAG === 1 ? 'agent1' : 'agentsN') : '');
}
cu.addEventListener('input', function () {
  CU = cu.value / 100;
  showCU(cu.value);
});
function syncU() {
  var v = Math.round(CU * 100);
  if (+cu.value !== v) {
    cu.value = v;
    showCU(v);
  }
}
$('agn').addEventListener('input', function () {
  na = +this.value;
  $('ago').textContent = na;
  demoCrew();
});
function glow() {
  stage.style.setProperty('--sc', (ultra ? (st === 4 ? [255, 70, 30] : FIRE) : S[st].rgb).join(','));
  stage.classList.toggle('ultra', ultra);
}
function setUltra(v) {
  if (ultra === v) return;
  ultra = v;
  glow();
  if (v) {
    main.hit(performance.now() / 1000, 0.6);
  }
}
function isAmb() {
  return document.body.classList.contains('amb');
}
function setAmb(v) {
  if (!v && RP) stopReplay();
  // on the full screen they go over the scene; the question about comments would be out of sight otherwise
  if (v) stage.append($('sum'), $('team'), $('cmq'));
  else $('tally').after($('sum'), $('team'), $('cmq'));
  document.body.classList.toggle('amb', v);
  var de = document.documentElement,
    p;
  try {
    if (v) {
      p = de.requestFullscreen && de.requestFullscreen();
    } else if (document.fullscreenElement) {
      p = document.exitFullscreen();
    }
    if (p && p.catch) p.catch(function () {});
  } catch (e) {}
  setTimeout(fitAll, 80);
  sumDraw();
}
$('amb').addEventListener('click', function () {
  setAmb(true);
});
stage.addEventListener('click', function (e) {
  var s = hitStar(e);
  if (s) {
    hov = s;
    if (s.d && s.d.ses && live && !RP) pinTo(s.d.id);
    return;
  }
  if (isAmb()) setAmb(false);
});
stage.addEventListener('pointermove', function (e) {
  if (e.pointerType === 'touch') return;
  hov = hitStar(e);
  stage.style.cursor = hov ? 'pointer' : '';
});
stage.addEventListener('pointerdown', function (e) {
  if (e.pointerType === 'touch') hov = hitStar(e);
});
stage.addEventListener('pointerleave', function (e) {
  if (e.pointerType !== 'touch') hov = null;
});
document.addEventListener('fullscreenchange', function () {
  if (!document.fullscreenElement && isAmb()) setAmb(false);
});
document.addEventListener('keydown', function (e) {
  var tag = (e.target.tagName || '').toLowerCase();
  if (e.key === 'Escape' && isAmb()) {
    setAmb(false);
    return;
  }
  if (tag === 'input' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key >= '1' && e.key <= '6') {
    setAuto(false);
    setState(+e.key - 1);
  } else if (e.key === '7') demoClear();
  else if (e.key === '8') demoFail();
  else if (e.key === ' ' && tag !== 'button' && tag !== 'summary') {
    e.preventDefault();
    setAuto(!auto);
  } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && stars.length) {
    e.preventDefault();
    var ix = stars.indexOf(hov),
      dn = e.key === 'ArrowRight' ? 1 : -1;
    ix = ix < 0 ? (dn > 0 ? 0 : stars.length - 1) : (ix + dn + stars.length) % stars.length;
    hov = stars[ix];
    $('ann').textContent = (hov.l || '') + ', ' + starMeta(hov);
  } else if ((e.key === 'r' || e.key === 'R') && !$('rep').hidden) {
    RP ? stopReplay() : replay(false);
  } else if (e.key === 'p' || e.key === 'P') {
    pinKey();
  } else if (e.key === 'a' || e.key === 'A') {
    setAmb(!isAmb());
  } else if ((e.key === 't' || e.key === 'T') && !e.ctrlKey && !e.metaKey) {
    nextSkin();
    if (isAmb()) strip();
  } else if (e.key === 'c' || e.key === 'C') {
    if (!e.ctrlKey && !e.metaKey) setCine(!CINE);
  } else if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey) setSave(!SAVE);
});
var badge = $('badge');
function labelBadge() {
  $('bt').textContent =
    t(RP ? (RP.demo ? 'rpE' : 'rpB') : live ? 'live' : 'sim') + (live && !RP && pinOn ? ' · ' + t('sesPin') : '');
  badge.classList.toggle('on', live && !RP);
}
function setLive(v) {
  live = v;
  if (!v) {
    OPEN = [];
    pinOn = false;
  }
  labelBadge();
  sesDraw();
  getDraw();
}
function applyLang() {
  document.documentElement.lang = L;
  document.querySelectorAll('[data-t]').forEach(function (el) {
    el.textContent = t(el.getAttribute('data-t'));
  });
  $('l-es').setAttribute('aria-pressed', L === 'es' ? 'true' : 'false');
  $('l-en').setAttribute('aria-pressed', L === 'en' ? 'true' : 'false');
  var mp = $('map');
  mp.innerHTML = '';
  for (var k = 0; k < 6; k++) {
    var a = document.createElement('span');
    a.textContent = HOOK[k];
    var b = document.createElement('span');
    b.textContent = S[k].g + ' ' + S[k].n + ' · ' + t('ev')[k];
    mp.appendChild(a);
    mp.appendChild(b);
  }
  labelStates();
  lSkin();
  setAuto(auto);
  labelBadge();
  showCU(Math.round(CU * 100));
  demoCrew();
  if (typeof labelN === 'function' && nb_) {
    labelN();
    labelCm();
    labelCine();
    labelSave();
    if (live) feedDraw();
    else demoSay(st);
    sumDraw();
    labelRep();
    outDraw();
    sesDraw();
    getDraw();
  }
  $('hs').textContent = stLabel(st);
  $('real').textContent = t('real')[st];
}
function setLang(l) {
  L = l;
  try {
    localStorage.setItem('ca-lang', l);
  } catch (e) {}
  applyLang();
}
$('l-es').addEventListener('click', function () {
  setLang('es');
});
$('l-en').addEventListener('click', function () {
  setLang('en');
});
applyLang();
setState(0);
var words = [
    'Clauding…',
    'Pondering…',
    'Cogitating…',
    'Noodling…',
    'Simmering…',
    'Percolating…',
    'Spelunking…',
    'Musing…',
    'Conjuring…',
    'Tinkering…',
  ],
  bt = 0,
  nb = 0;
var tools = ['Read', 'Edit', 'Bash', 'Grep', 'Write', 'WebSearch'];
function pick(a) {
  return a[Math.floor(Math.random() * a.length)];
}
function bubble(kd, txt) {
  if (kd === 1 && !live) {
    txt = txt || pick(tools);
    addStar(callsN++, kindOf(txt), false, txt, 200 + Math.pow(Math.random(), 3) * 20000);
  }
  if (nb >= 6 || document.hidden) return;
  var e = document.createElement('div');
  e.className = 'bub' + ['', ' t', ' a', '', ' f'][kd];
  e.textContent = txt
    ? kd === 2 || kd === 4
      ? txt
      : '› ' + txt
    : kd === 1
      ? '› ' + pick(tools)
      : kd === 2
        ? pick(t('alerts'))
        : kd === 3
          ? pick(t('packs'))
          : kd === 4
            ? t('failT')
            : pick(words);
  e.style.left = 8 + Math.random() * 62 + '%';
  e.style.borderColor = main.rg(0.5);
  e.style.background = main.rg(0.12);
  stage.appendChild(e);
  nb++;
  setTimeout(function () {
    e.remove();
    nb--;
  }, 4200);
}
var last = performance.now() / 1000;
