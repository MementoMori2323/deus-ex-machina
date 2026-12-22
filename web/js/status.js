// The line under the scene. It speaks only when it knows something the rest doesn't show:
// the file, command or search under way, or what failed.
function liveSay(d) {
  var a = d.act,
    x;
  if (d.wait) return t('waitCC');
  if (st === 2 && a && a.v !== 'agent') return actText(a) || '';
  if (st === 4 && d.alert) {
    x = d.alert.kind;
    if (x !== 'tool' && CINE && isAmb()) return ''; // the title card says it, larger
    if (x === 'permission' && a && a.v === 'ask') return t('doing').ask + '.';
    return t(x === 'permission' ? 'perm' : x === 'api' ? 'apiF' : 'toolF') + (d.alert.what ? ': ' + d.alert.what : '.');
  }
  return '';
}
function subN() {
  return 'rebwao'.split('').reduce(function (x, k) {
    return x + (subT[k] || 0);
  }, 0);
}
function doneInfo(d) {
  var n = (d.callsTotal || 0) + subN(),
    s = Math.round((d.turnMs || 0) / 1000),
    bad =
      (d.calls || []).filter(function (c) {
        return String([].concat(c)[0]).charAt(1) === '!';
      }).length + (subT.f || 0);
  return (
    ' · ' +
    (n ? n + ' ' + t(n === 1 ? 'call1' : 'callN') + ' · ' : '') +
    Math.floor(s / 60) +
    ':' +
    ('0' + (s % 60)).slice(-2) +
    (bad ? ' · ' + bad + ' ' + t('fails') : '')
  );
}
// Desktop alerts: only when this page is not in front of you, never for what was already there on load
var ntf = false,
  nKey = null,
  nb_ = $('ntf'),
  LONG = 30000;
try {
  ntf = localStorage.getItem('ca-ntf') === '1';
} catch (e) {}
function canN() {
  return 'Notification' in window;
}
function labelN() {
  var no = !canN() || Notification.permission === 'denied',
    on = ntf && canN() && Notification.permission === 'granted';
  nb_.textContent = t(no ? 'nNo' : on ? 'nOn' : 'nOff');
  nb_.setAttribute('aria-pressed', on ? 'true' : 'false');
  nb_.disabled = no;
}
function push(title, body) {
  try {
    var n = new Notification(title, { body: body, tag: 'deus', renotify: true, icon: icon(st) });
    n.onclick = function () {
      window.focus();
      n.close();
    };
  } catch (e) {}
}
nb_.addEventListener('click', function () {
  if (!canN()) return;
  if (ntf && Notification.permission === 'granted') {
    ntf = false;
    save();
    return;
  }
  Promise.resolve(Notification.requestPermission()).then(function (p) {
    ntf = p === 'granted';
    save();
    if (ntf) push('Deus Ex Machina', t('nReady'));
  });
  function save() {
    try {
      localStorage.setItem('ca-ntf', ntf ? '1' : '0');
    } catch (e) {}
    labelN();
  }
});
// What the turn changed. It stays until the next one starts, so it is there when you come back.
function add(p, tag, x, c) {
  var e = document.createElement(tag);
  if (x) e.textContent = x;
  if (c) e.className = c;
  p.appendChild(e);
  return e;
}
var sumKey = '',
  teamKey = '',
  sumD = null;
function sumDraw() {
  var d = sumD,
    el = $('sum'),
    show = !!d && (isAmb() ? st === 0 || st === 3 : live),
    info = show ? (d.raw ? doneInfo(d.raw).slice(3) : d.info) : '',
    words = show && isAmb() && capId ? capText : '', // on the page they are in the list below
    key = show ? L + info + JSON.stringify(d.s) + d.by + words : '';
  document.body.classList.toggle('summed', show);
  teamDraw(show && isAmb() && d.team && d.team.length ? d.team : null);
  if (key === sumKey) return;
  sumKey = key;
  el.textContent = '';
  el.hidden = !show;
  if (!show) return;
  function row(g, c, x, note) {
    var p = add(el, 'p', '', c);
    p.dataset.g = g;
    var s = add(p, 'span', x);
    if (note) add(s, 'em', ' · ' + note);
    return s;
  }
  function pm(a, r) {
    return [a ? '+' + a : '', r ? '−' + r : ''].filter(Boolean).join(' ');
  }
  var s = d.s,
    h = add(el, 'h2', t('sumT')[d.by] || t('sumT').done);
  add(h, 'small', info);
  if (words) rich(row('›', 'words', ''), words);
  if (s.tests)
    row(
      s.tests.st === 'ok' ? '✓' : s.tests.st === 'fail' ? '×' : '?',
      s.tests.st === 'ok' && !s.tests.stale ? 'ok' : s.tests.st === 'fail' ? 'bad' : '',
      t('sumTs')[s.tests.st],
      s.tests.stale ? t('sumOld') : '',
    );
  if (s.nFiles) {
    row('±', '', s.nFiles + ' ' + t('sumF')[s.nFiles === 1 ? 0 : 1], pm(s.add, s.del));
    var u = add(el, 'ul', '', 'fl');
    s.files.forEach(function (f) {
      var li = add(u, 'li');
      add(li, 'span', f[0]);
      add(li, 'span', (f[3] ? t('sumNew') + ' ' : '') + pm(f[1], f[2]));
    });
    if (s.nFiles > s.files.length) add(add(u, 'li'), 'span', t('sumMore').replace('%', s.nFiles - s.files.length));
  }
  if (s.nFails) {
    row('×', 'bad', s.nFails + ' ' + t('sumE')[s.nFails === 1 ? 0 : 1]);
    var v = add(el, 'ul');
    s.fails.forEach(function (x) {
      add(add(v, 'li'), 'span', x);
    });
  }
}
// What each subagent did, across from the summary
function teamDraw(list) {
  var el = $('team'),
    key = list ? L + cmOn + JSON.stringify(list) : '',
    max = 4;
  if (key === teamKey) return;
  teamKey = key;
  el.textContent = '';
  el.hidden = !list;
  if (!list) return;
  add(add(el, 'h2', t('teamT')), 'small', String(list.length));
  list.slice(0, max).forEach(function (x) {
    var p = add(el, 'p', '', 'ok'),
      s = add(p, 'span'),
      ms = x.ms / 1000;
    p.dataset.g = '✓';
    add(s, 'strong', x.name || t('crewT').sub);
    add(
      s,
      'small',
      (x.n ? x.n + ' ' + t(x.n === 1 ? 'call1' : 'callN') + ' · ' : '') +
        Math.floor(ms / 60) +
        ':' +
        ('0' + Math.floor(ms % 60)).slice(-2) +
        (x.bad ? ' · ' + x.bad + ' ' + t('fails') : ''),
    );
    if (cmOn && x.say) rich(add(s, 'em'), x.say);
  });
  if (list.length > max) add(el, 'small', t('sumMore').replace('%', list.length - max), 'more');
}
function sumLive(d) {
  sumD = d.sum ? { team: d.team, s: d.sum, by: d.endBy, raw: d } : null;
  sumDraw();
}
function demoTeam(n) {
  return t('demoC')
    .slice(0, n)
    .map(function (x, i) {
      return { name: x, n: [3, 2, 2][i], bad: 0, ms: [9000, 14000, 11000][i], say: t('demoT')[i] };
    });
}
function sumDemo(k) {
  if (k === 3) {
    ag.forEach(function (A) {
      A.st = 3;
      A.t = 0;
      A.dur = 7;
    });
    demoCrew();
    sumD = {
      by: 'done',
      info: '0:42',
      team: demoTeam(na - 1),
      s: {
        files: [
          ['session.js', 12, 4, 0],
          ['session.test.js', 18, 0, 1],
        ],
        nFiles: 2,
        add: 30,
        del: 4,
        tests: { st: 'ok', stale: false },
        fails: [],
        nFails: 0,
      },
    };
  } else if (k) sumD = null;
  sumDraw();
}
// alerts are on, and you are looking elsewhere
function canPush() {
  return ntf && canN() && Notification.permission === 'granted' && (document.hidden || !document.hasFocus());
}
function notify(d) {
  var kind =
      d.st === 4 && d.alert && d.alert.kind !== 'tool' ? d.alert.kind : d.st === 3 && d.turnMs >= LONG ? 'done' : '',
    key = (d.sid || '') + ':' + (d.turn || 0) + ':' + kind + (kind && kind !== 'done' ? d.alert.at : ''),
    first = nKey === null;
  if (key === nKey) return;
  nKey = key;
  if (!kind || first || !canPush()) return;
  push(t('nT')[kind] + (d.proj ? ' · ' + d.proj : ''), kind === 'done' ? doneInfo(d).slice(3) : d.alert.what);
}
function icon(k) {
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#07080d"/><circle cx="16" cy="16" r="11" fill="none" stroke="rgb(' +
        S[k].rgb +
        ')" stroke-width="4"/><circle cx="16" cy="16" r="' +
        (k === 4 ? 6 : k === 0 ? 0 : 4) +
        '" fill="rgb(' +
        S[k].rgb +
        ')"/></svg>',
    )
  );
}
var ic = document.createElement('link'),
  tabKey = '',
  urgent = false,
  wasU = false;
ic.rel = 'icon';
document.head.appendChild(ic);
function tab() {
  if (RP) {
    tabKey = '';
    document.title = t('rpB') + ' — Deus Ex Machina';
    return;
  }
  var k = L + st + live + proj + urgent;
  if (k === tabKey) return;
  tabKey = k;
  ic.href = icon(st);
  document.title = live
    ? (urgent ? '(!) ' : '') + t('st')[st] + (proj ? ' · ' + proj : '') + ' — Deus Ex Machina'
    : 'Deus Ex Machina';
}
setInterval(tab, 1000);
labelN();
