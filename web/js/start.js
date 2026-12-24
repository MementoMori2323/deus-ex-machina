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
var es = null; // stops the stream that is open
// the bridge reads Claude's comments only when this asks for them
function connect() {
  if (!window.DEUS_BRIDGE) return;
  if (!KEY) return setLocked(true);
  src = 'sse';
  if (es) es();
  es = listen(
    'events' + (cmOn ? '?comments=1' : ''),
    function (type, data) {
      setLocked(false);
      try {
        var d = JSON.parse(data);
        if (type === 'message') fromClaude(d);
        else if (type === 'feed') {
          if (RP) RP.feed = d || [];
          else {
            feed = d || [];
            feedDraw();
          }
        }
      } catch (e) {}
    },
    function () {
      if (!live) return;
      say(t('lost'));
      lastTs = 0;
      dropLive();
    },
    function () {
      setLocked(true); // the key it has is not the one of this bridge
    },
  );
}
unlock(function () {
  connect();
  stateView();
});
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
