// ---- The key of the bridge: without it, it tells this browser nothing ----
// /deus opens the page with a ticket (#open=…) that is swapped here, once, for the key this browser keeps.
var KEY = '',
  locked = false;
function askBridge(path, o) {
  o = o || {};
  o.headers = { 'x-deus-key': KEY };
  return fetch(path, o);
}
function setLocked(v) {
  if (locked === v) return;
  locked = v;
  getDraw();
}
function unlock(then) {
  try {
    KEY = localStorage.getItem('ca-key') || '';
  } catch (e) {}
  var m = /^#open=([\w.]+)$/.exec(location.hash);
  if (!window.DEUS_BRIDGE || !m) return then();
  history.replaceState(null, '', location.pathname);
  fetch('key', { method: 'POST', body: m[1] })
    .then(function (r) {
      return r.ok ? r.text() : '';
    })
    .then(function (k) {
      if (!k) return;
      KEY = k;
      try {
        localStorage.setItem('ca-key', k);
      } catch (e) {}
    })
    .catch(function () {})
    .then(then);
}
// The live stream. EventSource can only put the key in the address, where proxies and logs keep it, so this reads
// it with fetch, which sends it apart. on(type, data) for each message; it comes back by itself if the bridge does.
function listen(path, on, lost, denied) {
  var stop = new AbortController(),
    off = false;
  function again() {
    if (off) return;
    lost();
    setTimeout(go, 3000);
  }
  function go() {
    if (off) return;
    askBridge(path, { signal: stop.signal, cache: 'no-store' })
      .then(function (r) {
        if (off) return;
        if (r.status === 401 || r.status === 403) {
          off = true;
          lost();
          return denied();
        }
        if (!r.ok) return again();
        var rd = r.body.getReader(),
          dec = new TextDecoder(),
          buf = '';
        return (function next() {
          return rd.read().then(function (x) {
            if (off) return;
            if (x.done) return again();
            buf += dec.decode(x.value, { stream: true });
            var all = buf.split('\n\n');
            buf = all.pop();
            all.forEach(function (m) {
              var type = /(?:^|\n)event: ([^\n]*)/.exec(m), // not a dot: it stops at U+2028, which JSON leaves as it is
                data = /(?:^|\n)data: ([^\n]*)/.exec(m);
              if (data && !off) on(type ? type[1] : 'message', data[1]);
            });
            return next();
          });
        })();
      })
      .catch(again);
  }
  go();
  return function () {
    off = true;
    stop.abort();
  };
}
// #state: what the bridge says, as text, to check something or to report a bug
function stateView() {
  var el = $('raw');
  el.hidden = !window.DEUS_BRIDGE || location.hash !== '#state';
  if (el.hidden) return;
  el.textContent = '…';
  askBridge('state')
    .then(function (r) {
      return r.ok ? r.json() : null;
    })
    .then(function (d) {
      el.textContent = d ? JSON.stringify(d, null, 1) : t('keyT') + ' /deus';
    })
    .catch(function () {
      el.textContent = t('lost');
    });
}
window.addEventListener('hashchange', function () {
  if (location.hash.indexOf('#open=') === 0) unlock(connect);
  else stateView();
});
// another tab got the key
window.addEventListener('storage', function (e) {
  if (e.key !== 'ca-key' || !e.newValue) return;
  KEY = e.newValue;
  if (locked) connect();
});
