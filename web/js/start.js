labelRep();
function dropLive() {
  if (!live) return;
  liveD = null;
  if (RP) {
    stopReplay();
    if (!live) return;
  }
  setUltra(false);
  setLive(false);
  labelRep();
  sumD = null;
  sumDraw();
  setAuto(true);
  urgent = wasU = false;
  card();
  cu.disabled = false;
  clearStars();
  turnMs = 0;
  turnOn = false;
  CU = 0.35;
  proj = '';
  feed = [];
  capTurn = null;
  feedDraw();
  crew = [];
  subT = {};
  na = 3;
  $('agn').value = 3;
  $('ago').textContent = 3;
  demoCrew();
  showCU(Math.round(CU * 100));
}
setInterval(function () {
  if (live && Date.now() - lastTs > (src === 'sse' ? 60000 : 600000)) dropLive();
}, 5000);
var es = null;
// the bridge reads Claude's comments only when this asks for them
function connect() {
  if (!window.DEUS_BRIDGE || !window.EventSource) return;
  src = 'sse';
  if (es) es.close();
  es = new EventSource('events' + (cmOn ? '?comments=1' : ''));
  es.onmessage = function (m) {
    try {
      fromClaude(JSON.parse(m.data));
    } catch (e) {}
  };
  es.addEventListener('feed', function (m) {
    try {
      var f = JSON.parse(m.data) || [];
      if (RP) RP.feed = f;
      else {
        feed = f;
        feedDraw();
      }
    } catch (e) {}
  });
  es.onerror = function () {
    if (live && es.readyState !== 1) {
      say(t('lost'));
      lastTs = 0;
      dropLive();
    }
  };
}
connect();
getDraw();
if (window.claude && window.claude.use) {
  window.claude
    .use('db')
    .then(function (db) {
      if (!db) return;
      db.doc('live/status').onSnapshot(
        function (sn) {
          if (sn.exists) applyLive(sn.data());
        },
        function () {},
      );
    })
    .catch(function () {});
}
(function () {
  var k = -1;
  try {
    k = SKINS.indexOf(localStorage.getItem('ca-skin'));
  } catch (e) {}
  SKINS.forEach(function (n, q) {
    if (location.hash.indexOf(n) > 0) k = q;
  });
  setSkin(Math.max(0, k));
})();
try {
  if (sessionStorage.getItem('ca-amb')) setAmb(true);
  sessionStorage.removeItem('ca-amb');
} catch (e) {}
requestAnimationFrame(loop);
