labelCm();
labelCine();
labelSave();
var lastD = null; // what is showing, live or in a replay
function applyLive(d) {
  if (!d) return;
  var ts = Number(d.ts) || 0;
  if (!ts || Date.now() - ts > 600000) return;
  // the plugin was updated while this page was open: load the new one, on the full screen if it was there
  if (d.v && window.DEUS_BRIDGE && d.v !== window.DEUS_BRIDGE && !RP) {
    try {
      sessionStorage.setItem('ca-amb', isAmb() ? '1' : '');
    } catch (e) {}
    location.reload();
    return;
  }
  lastTs = ts;
  lastD = d;
  if (!live) {
    setLive(true);
    setAuto(false);
    clearStars();
    turnId = null;
  }
  if (!RP) {
    liveD = d;
    labelRep();
  }
  // no reading yet (new session, just compacted): empty ring and a dash, never the demo value
  CU = typeof d.ctx === 'number' ? Math.max(0, Math.min(1, d.ctx)) : 0;
  CK = d.ctxTokens > 0 ? [d.ctxTokens, d.ctxWindow || 0] : null;
  MD = typeof d.model === 'string' ? d.model : '';
  cu.value = Math.round(CU * 100);
  cu.disabled = true;
  var cw = Array.isArray(d.crew)
    ? d.crew
    : (Array.isArray(d.agents) ? d.agents : []).map(function (x, q) {
        return { id: 'a' + q, st: +x, calls: [], n: 0, ms: 0 };
      });
  crew = cw
    .filter(function (x) {
      return x && x.st >= 0 && x.st < 6;
    })
    .slice(0, 8);
  setCrew(crew);
  subT = d.subTally || {};
  na = Math.min(4, crew.length + 1);
  $('agn').value = na;
  $('ago').textContent = na;
  proj = typeof d.proj === 'string' ? d.proj : '';
  if (typeof d.ultra === 'boolean') setUltra(d.ultra);
  if (d.clear) wipe();
  var bad = broke;
  starsLive(d);
  bad = broke !== bad && broke; // a call failed just now
  skyLive(d);
  NAG = d.agentsTotal || 0;
  showCU(Math.round(CU * 100));
  var ch = typeof d.st === 'number' && d.st >= 0 && d.st < 6 && d.st !== st;
  if (ch) setState(d.st);
  if (typeof d.tool === 'string' && d.tool && !/^(Agent|Task)\b/.test(d.tool)) bubble(1, d.tool.slice(0, 40));
  if (typeof d.note === 'string' && d.note) bubble(bad ? 4 : 2, d.note.slice(0, 32));
  say(typeof d.say === 'string' && d.say ? d.say.slice(0, 90) : liveSay(d).slice(0, 110));
  sumLive(d);
  urgent = urgentD(d);
  tab();
  if (!RP) {
    notify(d);
    sesLive(d);
  }
  feedTurn(d);
  if (ch || urgent !== wasU) {
    card(
      st === 3 ? 'done' : st === 5 ? 'compact' : urgent ? d.alert.kind : '',
      st === 3 ? doneInfo(d).slice(3) : urgent ? d.alert.what : '',
      urgent,
    );
    if (st === 4 && !wasU) cam.k = 1;
    wasU = urgent;
  }
  if (d.clear) card('clear');
}
