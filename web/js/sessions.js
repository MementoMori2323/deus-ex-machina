// ---- Several sessions: follow the latest one, or stay on the one you choose ----
var OPEN = [],
  pinOn = false,
  sesKey = '',
  asked = null;
function pinTo(id) {
  askBridge('pin', { method: 'POST', body: JSON.stringify({ id: id }) }).catch(function () {});
}
// P: stay on this one, or go back to following the latest
function pinKey() {
  if (!live || RP) return;
  var on = OPEN.filter(function (o) {
    return o.on;
  })[0];
  if (pinOn) pinTo(null);
  else if (on) pinTo(on.id);
}
function sesLive(d) {
  OPEN = Array.isArray(d.open) ? d.open : [];
  pinOn = !!d.pin;
  labelBadge();
  sesDraw();
  // another session is waiting for you: the scene doesn't show it, so its alert has to
  var first = asked === null;
  asked = asked || {};
  OPEN.forEach(function (o) {
    var k = o.id + o.ask;
    if (!o.ask || asked[k]) return;
    asked[k] = 1;
    if (!first && !o.on && canPush()) push(t('nT').permission + (o.name ? ' · ' + o.name : ''), o.what || '');
  });
}
function sesDraw() {
  var el = $('ses'),
    show = live && (OPEN.length > 1 || pinOn),
    twice = {},
    key = show ? L + pinOn + JSON.stringify(OPEN) : '';
  el.hidden = !show;
  if (key === sesKey) return;
  sesKey = key;
  var had = el.contains(document.activeElement) && document.activeElement.dataset.id;
  el.textContent = '';
  if (!show) return;
  el.setAttribute('aria-label', t('sesT'));
  OPEN.forEach(function (o) {
    twice[o.name] = (twice[o.name] || 0) + 1;
  });
  function one(id, text, state, on) {
    var b = document.createElement('button'),
      i = document.createElement('i');
    if (state >= 0) {
      i.style.background = 'rgb(' + S[state].rgb + ')';
      b.appendChild(i);
      b.title = t('st')[state];
    }
    b.appendChild(document.createTextNode(text));
    b.dataset.id = id;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.addEventListener('click', function () {
      pinTo(id || null);
    });
    el.appendChild(b);
    if (had === id) b.focus();
  }
  one('', t('sesLast'), -1, !pinOn);
  OPEN.forEach(function (o) {
    // two in the same folder: the start of the id tells them apart
    var nm = (o.name || t('crewT').ses) + (twice[o.name] > 1 ? ' · ' + o.id.slice(0, 4) : '');
    one(o.id, nm, o.st, pinOn && o.on);
  });
}
