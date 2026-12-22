// Claude's own words, as in the chat: the latest over the scene, the whole turn below it
var feed = [],
  feedKey = '',
  capId = '',
  capText = '',
  capOld = '',
  capTurn = null,
  cmOn = false,
  cmSet = false;
try {
  cmSet = localStorage.getItem('ca-cm') !== null;
  cmOn = localStorage.getItem('ca-cm') === '1';
} catch (e) {}
// opened as a file there is no session to read: the examples show unless they were turned off
if (!cmSet && !window.DEUS_BRIDGE) cmOn = true;
var demoN = 0;
function demoSay(k) {
  var x = t('demoSay')[k];
  if (x) feed = [{ id: 's' + demoN++, x: x }];
  else if (!k && !sumD) feed = []; // the last words stay with the summary
  feedDraw();
}
function rich(el, x) {
  x.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/).forEach(function (p) {
    if (!p) return;
    var k = p.charAt(0) === '`' && p.length > 2 ? 'code' : p.slice(0, 2) === '**' && p.length > 4 ? 'strong' : '';
    if (!k) {
      el.appendChild(document.createTextNode(p));
      return;
    }
    var n = document.createElement(k);
    n.textContent = k === 'code' ? p.slice(1, -1) : p.slice(2, -2);
    el.appendChild(n);
  });
}
function didLine(it) {
  var c = {},
    one = {},
    out = [];
  it.tools.forEach(function (x) {
    c[x[0]] = (c[x[0]] || 0) + 1;
    one[x[0]] = x[1];
  });
  if (it.n > it.tools.length) c.o = (c.o || 0) + it.n - it.tools.length;
  Object.keys(c).forEach(function (k) {
    var d = t('did')[k];
    if (!d) return;
    var o = String(one[k] || '')
      .split(' · ')
      .slice(1)
      .join(' · ');
    out.push(
      c[k] > 1 || (d[0].indexOf('%') >= 0 && !o)
        ? d[1].replace('%', c[k])
        : d[0].replace('%', function () {
            return o;
          }),
    );
  });
  return out
    .map(function (x, i) {
      return i ? x.charAt(0).toLowerCase() + x.slice(1) : x;
    })
    .join(', ');
}
function feedDraw() {
  $('cmq').hidden = cmSet || !live || !window.DEUS_BRIDGE;
  var el = $('feed'),
    cap = $('cm'),
    on = cmOn && feed.length > 0,
    last = null,
    q;
  el.setAttribute('aria-label', t('noted'));
  for (q = feed.length - 1; q >= 0 && !last; q--) if (feed[q].x) last = feed[q];
  if (!on) {
    el.hidden = cap.hidden = true;
    feedKey = capId = '';
    sumDraw();
    return;
  }
  var key =
    L +
    feed
      .map(function (i) {
        return i.id + (i.n || '');
      })
      .join();
  if (!live) el.hidden = true;
  else if (key !== feedKey) {
    feedKey = key;
    var stick = el.hidden || el.scrollHeight - el.scrollTop - el.clientHeight < 40,
      open = {};
    el.querySelectorAll('details[open]').forEach(function (d) {
      open[d.dataset.id] = 1;
    });
    el.textContent = '';
    el.hidden = false;
    feed.forEach(function (it) {
      if (it.x) {
        var p = document.createElement('p');
        rich(p, it.x);
        el.appendChild(p);
        return;
      }
      var d = document.createElement('details'),
        s = document.createElement('summary');
      d.dataset.id = it.id;
      d.open = !!open[it.id];
      s.textContent = didLine(it);
      d.appendChild(s);
      it.tools.forEach(function (x) {
        var r = document.createElement('div');
        r.textContent = x[1];
        d.appendChild(r);
      });
      el.appendChild(d);
    });
    if (stick) el.scrollTop = el.scrollHeight;
  }
  if (!last || last.id === capOld) {
    cap.hidden = true;
    capId = '';
  } else if (last.id !== capId) {
    capId = last.id;
    cap.hidden = true;
    cap.textContent = '';
    capText = last.x.split(/\n\s*\n/)[0];
    rich(cap, capText);
    void cap.offsetWidth;
    cap.hidden = false;
  }
  sumDraw();
}
// a new turn hides the previous turn's last words until Claude speaks again
function feedTurn(d) {
  if (d.turn === capTurn) return;
  if (capTurn !== null && capId) capOld = capId;
  capTurn = d.turn;
  feedDraw();
}
function labelCm() {
  t('cmQ').forEach(function (x, i) {
    $(['cmqt', 'cmy', 'cmn'][i]).textContent = x;
  });
  var b = $('cmb');
  b.textContent = t(cmOn ? 'cmOn' : 'cmOff');
  b.setAttribute('aria-pressed', cmOn ? 'true' : 'false');
}
function setCm(v) {
  cmOn = v;
  cmSet = true;
  try {
    localStorage.setItem('ca-cm', cmOn ? '1' : '0');
  } catch (e) {}
  labelCm();
  if (cmOn && !live) demoSay(st);
  if (!cmOn) {
    feed = [];
    capId = '';
    if (RP) RP.feed = [];
  }
  feedDraw();
  connect();
}
$('cmb').addEventListener('click', function () {
  setCm(!cmOn);
});
// a tap on the scene leaves the full screen; one on the question doesn't
$('cmq').addEventListener('click', function (e) {
  e.stopPropagation();
});
$('cmy').addEventListener('click', function () {
  setCm(true);
});
$('cmn').addEventListener('click', function () {
  setCm(false);
});
