// ---- History: what you did in past sessions. Kept on your disk by the bridge, and only if you turn it on ----
var HI = null,
  hiDays = 7,
  hiSure = false,
  hiEnd = '';
function hiLoad() {
  if (!window.DEUS_BRIDGE || !$('past').open) return;
  fetch('history')
    .then(function (r) {
      return r.json();
    })
    .then(function (h) {
      HI = h;
      hiDraw();
    })
    .catch(function () {});
}
function hiPost(x) {
  hiSure = false;
  fetch('history', { method: 'POST', body: JSON.stringify(x) })
    .then(hiLoad)
    .catch(function () {});
}
// a turn ended while it is open: read it again
function hiLive(d) {
  var k = (d.sid || '') + ':' + d.turn + ':' + !!d.turnOn;
  if (k === hiEnd) return;
  hiEnd = k;
  if (!d.turnOn) hiLoad();
}
function span(ms) {
  var m = Math.round(ms / 60000);
  return m < 1 ? Math.round(ms / 1000) + ' s' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
}
function many(n, k) {
  return n.toLocaleString(L) + ' ' + t(k)[n === 1 ? 0 : 1];
}
function hiSum(list) {
  var o = { turns: list.length, ms: 0, n: 0, bad: 0, files: 0, k: {} };
  list.forEach(function (x) {
    o.ms += x.ms || 0;
    o.bad += x.bad || 0;
    o.files += x.files || 0;
    for (var q in x.k || {}) {
      o.k[q] = (o.k[q] || 0) + x.k[q];
      o.n += x.k[q];
    }
  });
  return o;
}
function hiDraw() {
  var el = $('pastIn');
  el.textContent = '';
  if (!HI) return;
  function make(p, tag, x, cls) {
    var e = document.createElement(tag);
    if (x) e.textContent = x;
    if (cls) e.className = cls;
    p.appendChild(e);
    return e;
  }
  function button(p, x, fn, on) {
    var b = make(p, 'button', x);
    if (on !== undefined) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.addEventListener('click', fn);
    return b;
  }
  make(el, 'p', t(HI.on ? 'hiOnP' : 'hiOffP'));
  if (HI.turns.length) {
    var g = make(el, 'div', '', 'ses');
    [7, 30, 0].forEach(function (n, q) {
      button(
        g,
        t('hiDays')[q],
        function () {
          hiDays = n;
          hiDraw();
        },
        n === hiDays,
      );
    });
    var list = HI.turns.filter(function (x) {
        return !hiDays || Date.now() - x.at < hiDays * 864e5;
      }),
      a = hiSum(list),
      by = [],
      ix = {};
    if (!list.length) make(el, 'p', t('hiNone'));
    else {
      make(el, 'p', [many(a.turns, 'hiTurn'), span(a.ms), many(a.files, 'sumF')].join(' · '), 'hi1');
      var y = make(el, 'div', '', 'tally');
      Object.keys(a.k)
        .sort(function (p, q) {
          return a.k[q] - a.k[p];
        })
        .forEach(function (k) {
          var s = make(y, 'span');
          make(s, 'i').style.background = 'rgb(' + (KC[k] || KC.o) + ')';
          s.appendChild(document.createTextNode((t('kinds')[k] || t('kinds').o) + ' ' + a.k[k]));
        });
      if (a.bad) {
        var s = make(y, 'span');
        make(s, 'i', '×', 'f');
        s.appendChild(document.createTextNode(t('failed') + ' ' + a.bad));
      }
      // one row for each session, the latest first
      list.forEach(function (x) {
        var id = x.id.split(':')[0];
        if (!ix[id]) by.push((ix[id] = []));
        ix[id].push(x);
      });
      by.sort(function (p, q) {
        return q[q.length - 1].at - p[p.length - 1].at;
      });
      var u = make(el, 'ul');
      by.slice(0, 20).forEach(function (z) {
        var o = hiSum(z),
          li = make(u, 'li'),
          end = z[z.length - 1];
        make(li, 'b', end.proj || '—');
        make(
          li,
          'small',
          [
            new Date(end.at).toLocaleString(L, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
            many(o.turns, 'hiTurn'),
            span(o.ms),
            o.n + ' ' + t(o.n === 1 ? 'call1' : 'callN'),
            o.bad ? o.bad + ' ' + t('fails') : '',
          ]
            .filter(Boolean)
            .join(' · '),
        );
      });
      if (by.length > 20) make(el, 'p', t('sumMore').replace('%', by.length - 20));
    }
  }
  var c = make(el, 'div', '', 'grid two');
  button(c, t(HI.on ? 'hiStop' : 'hiStart'), function () {
    hiPost({ on: !HI.on });
  });
  if (HI.turns.length)
    button(c, t(hiSure ? 'hiSure' : 'hiDel'), function () {
      if (hiSure) return hiPost({ clear: true });
      hiSure = true;
      hiDraw();
    });
  if (HI.on || HI.turns.length) make(el, 'code', HI.file);
}
$('past').hidden = !window.DEUS_BRIDGE;
$('past').addEventListener('toggle', function () {
  hiSure = false;
  hiLoad();
});
