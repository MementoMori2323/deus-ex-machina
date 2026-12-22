// ---------- replay ----------
// Plays the last turn again in about twenty seconds, in the current theme. The bridge keeps its
// steps; without a bridge there is an example. Real messages wait, unless Claude needs you.
var PAPER,
  RP = null,
  REC = null,
  liveD = null,
  out = null;
function labelRep() {
  var has = live && !(RP && RP.demo) ? !!(liveD && liveD.tape) : !window.DEUS_BRIDGE,
    R = $('rep');
  R.hidden = !has;
  $('rpP').textContent = t('rpP');
  $('rpV').textContent = t('rpV');
  $('rpV').hidden = !canRec();
  R.classList.toggle('two', canRec());
}
function urgentD(d) {
  return d.st === 4 && !!d.alert && d.alert.kind !== 'tool';
}
function fromClaude(d) {
  if (!RP) {
    applyLive(d);
    return;
  }
  liveD = d;
  lastTs = Date.now();
  notify(d);
  if (urgentD(d)) {
    stopReplay();
    $('ann').textContent = t('rpCut');
  }
}
// Long waits shrink more than short ones; a permission or a compaction always stays long enough to be seen
function timeline(fr) {
  var n = fr.length,
    end = fr[n - 1].at,
    T = Math.max(7, Math.min(20, end / 1000)),
    w = [],
    sum = 0,
    i,
    x = 0,
    extra = 8;
  for (i = 0; i < n - 1; i++) {
    w[i] = Math.sqrt(Math.max(60, fr[i + 1].at - fr[i].at));
    sum += w[i];
  }
  for (i = 0; i < n; i++) {
    fr[i].t = x;
    if (i < n - 1) {
      var d = (w[i] * T) / sum,
        min = urgentD(fr[i].d) ? 1.8 : fr[i].d.st === 5 ? 1.6 : 0;
      if (d < min && extra > 0) {
        extra -= min - d;
        d = min;
      }
      x += d;
    }
  }
  return x;
}
function replay(save) {
  if (RP) return;
  var was = isAmb();
  if (save) document.body.classList.add('rec');
  if (!was) setAmb(true);
  function go(fr) {
    if (!isAmb() || !fr || !fr.length) {
      document.body.classList.remove('rec');
      return;
    }
    var len = timeline(fr);
    RP = {
      fr: fr,
      i: 0,
      t: -1.2,
      save: save,
      len: len,
      ms: 0,
      rate: fr[fr.length - 1].at / 1000 / len,
      demo: !live,
      feed: feed,
      was: was,
    };
    card();
    clearStars();
    turnId = null;
    turnOn = false;
    feed = [];
    capId = capOld = '';
    capTurn = fr[0].d.turn;
    feedDraw();
    sumD = null;
    sumDraw();
    planets.forEach(function (p) {
      p.out = 1;
      p.el.remove();
    });
    applyLive(
      Object.assign({}, fr[0].d, {
        ts: Date.now(),
        crew: [],
        calls: [],
        callsTotal: 0,
        st: 0,
        alert: null,
        sum: null,
        team: null,
        subTally: {},
      }),
    );
    turnId = null;
    labelBadge();
    tab();
  }
  if (live)
    fetch('replay' + (cmOn ? '?comments=1' : ''))
      .then(function (r) {
        return r.json();
      })
      .then(
        function (j) {
          go(j.frames);
        },
        function () {
          go(null);
        },
      );
  else
    setTimeout(function () {
      go(demoTape());
    }, 120);
}
function repTick(dt) {
  var R = RP,
    f = R.fr;
  R.t += dt;
  if (R.save && R.t > -0.7) {
    R.save = false;
    recStart();
  }
  while (RP && R.i < f.length && f[R.i].t <= R.t) {
    var x = f[R.i++];
    if (x.say && (!feed.length || feed[0].id !== x.say.id)) {
      feed = [x.say];
      feedDraw();
    }
    applyLive(Object.assign({}, x.d, { ts: Date.now() }));
  }
  var a = f[Math.max(0, R.i - 1)],
    b = f[R.i];
  R.ms = b ? a.at + (b.at - a.at) * Math.max(0, Math.min(1, (R.t - a.t) / Math.max(0.01, b.t - a.t))) : a.at;
  if (R.t > R.len + 7) endReplay();
}
function endReplay() {
  if (REC) recStop(true);
  stopReplay();
}
function stopReplay() {
  var R = RP;
  if (!R) return;
  RP = null;
  if (REC) recStop(false);
  document.body.classList.remove('rec');
  card();
  urgent = wasU = false;
  clearStars();
  turnId = null;
  sumD = null;
  feed = R.feed;
  capId = capOld = '';
  capTurn = null;
  if (R.demo || !liveD) {
    dropLive();
    setState(0);
  } else {
    applyLive(Object.assign({}, liveD, { ts: Date.now() }));
    feedDraw();
  }
  labelBadge();
  tab();
  labelRep();
  if (!R.was && isAmb()) setAmb(false);
  else setTimeout(fitAll, 80);
}
$('rpP').addEventListener('click', function () {
  replay(false);
});
$('rpV').addEventListener('click', function () {
  replay(true);
});
// An invented turn, so the page can show a replay with nothing connected
function demoTape() {
  var es = L === 'es',
    fr = [],
    calls = [],
    crew = [],
    tl = {},
    at = 0,
    n = 0,
    ctx = 0.24,
    say = null,
    sid = 0,
    alert = null,
    act = null;
  function f(st, ms, x) {
    at += ms;
    var o = {
      turn: 1,
      st: st,
      turnMs: at,
      turnOn: true,
      calls: calls.map(function (c) {
        return c.slice();
      }),
      callsTotal: n,
      crew: crew.map(function (c) {
        return Object.assign({}, c, { calls: c.calls.slice() });
      }),
      subTally: Object.assign({}, tl),
      agentsTotal: crew.length,
      ctx: ctx,
      ctxTokens: Math.round(ctx * 400) * 1000,
      ctxWindow: 400000,
      model: '',
      proj: es ? 'mi-proyecto' : 'my-project',
      alert: alert,
      act: act,
      ultra: false,
    };
    fr.push({ at: at, d: Object.assign(o, x), say: say });
  }
  function tell(e, g) {
    say = { id: 'd' + sid++, x: es ? e : g };
  }
  function call(k, label, v, o, ms, bad) {
    act = { v: v, o: o };
    calls.push([k + '~', label, 0]);
    n++;
    f(2, 350);
    calls[calls.length - 1] = [k + (bad ? '!' : ''), label, ms];
    ctx += 0.02;
    if (bad) {
      alert = { kind: 'tool', what: label, at: at };
      f(4, ms);
      alert = null;
      f(1, 1800);
    } else f(2, ms);
  }
  function sub(i, k, v, o, ms) {
    var c = crew[i];
    c.st = 2;
    c.act = { v: v, o: o };
    c.calls.push(k + '~');
    c.n++;
    tl[k] = (tl[k] || 0) + 1;
    f(2, ms);
    c.calls[c.calls.length - 1] = k;
  }
  f(1, 0);
  f(1, 2600);
  tell(
    'Voy a revisar cómo caducan las sesiones y arreglar el fallo del login.',
    'I will check how sessions expire and fix the login bug.',
  );
  call('r', 'Read · auth.ts', 'read', 'auth.ts', 900);
  call('r', 'Grep · "expiresAt"', 'search', '"expiresAt"', 700);
  call('r', 'Read · session.ts', 'read', 'session.ts', 800);
  call('e', 'Edit · session.ts', 'edit', 'session.ts', 1500);
  call('b', 'Bash · npm test', 'test', '', 5200, true);
  tell('Falla un test que esperaba el valor antiguo. Lo actualizo.', 'One test expected the old value. Updating it.');
  call('e', 'Edit · session.test.ts', 'edit', 'session.test.ts', 1300);
  call('b', 'Bash · npm test', 'test', '', 5000);
  tell(
    'Todo en verde. Lanzo tres agentes para comprobar el resto.',
    'All green. Sending three agents to check the rest.',
  );
  t('demoC').forEach(function (x, i) {
    calls.push(['a', 'Agent · ' + x, 300]);
    n++;
    act = { v: 'agent', o: x };
    crew.push({ id: 'x' + i, st: 1, name: x, calls: [], n: 0, ms: 0, act: null });
    f(2, 500);
  });
  [
    [0, 'r', 'read', 'routes.ts'],
    [1, 'b', 'test', ''],
    [2, 'w', 'web', 'jwt expiry'],
    [0, 'r', 'read', 'user.ts'],
    [2, 'w', 'fetch', 'jwt.io'],
    [1, 'e', 'edit', 'login.test.ts'],
    [0, 'r', 'read', 'api.ts'],
  ].forEach(function (s) {
    sub(s[0], s[1], s[2], s[3], 1900);
  });
  [0, 2, 1].forEach(function (i) {
    crew[i].st = 3;
    crew[i].act = null;
    f(2, 1600);
  });
  crew = [];
  tell(
    'Los tres coinciden: el arreglo es correcto. Falta la suite completa.',
    'All three agree: the fix is right. Only the full suite is left.',
  );
  f(1, 2200);
  act = { v: 'run', o: 'npm run test:e2e' };
  calls.push(['b~', 'Bash · npm run test:e2e', 0]);
  n++;
  alert = { kind: 'permission', what: 'Bash · npm run test:e2e', at: at };
  f(4, 400);
  alert = null;
  f(2, 5200);
  calls[calls.length - 1] = ['b', 'Bash · npm run test:e2e', 9000];
  f(1, 9000);
  tell(
    'Login arreglado: las sesiones caducan a su hora y pasan todos los tests.',
    'Login fixed: sessions expire on time and every test passes.',
  );
  f(1, 1500);
  f(3, 900, {
    turnOn: false,
    endBy: 'done',
    team: demoTeam(3),
    sum: {
      files: [
        ['session.ts', 12, 4, 0],
        ['session.test.ts', 6, 3, 0],
        ['login.test.ts', 18, 0, 1],
      ],
      nFiles: 3,
      add: 36,
      del: 7,
      tests: { st: 'ok', stale: false },
      fails: [],
      nFails: 0,
    },
  });
  return fr;
}
