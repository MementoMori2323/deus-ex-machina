function loop() {
  requestAnimationFrame(loop);
  var tt = performance.now() / 1000,
    raw = tt - last,
    dt = Math.min(raw, 0.05),
    q;
  if (document.hidden) {
    last = tt;
    return;
  }
  if (st === 0 && main.w[0] > 0.99 && !hov && raw < (calm(tt) ? 0.028 : 0.0155)) return; // nobody misses frames while it rests
  if (SAVE && raw < 0.028) return;
  last = tt;
  pace(raw);
  if (RP) repTick(Math.min(raw, 0.25));
  if (auto) {
    tAuto += dt;
    if (tAuto > S[st].dur) setState(nxt(st));
    for (q = 0; q < 3; q++) {
      var A = ag[q];
      A.t += dt;
      if (A.t > A.dur) {
        A.t = 0;
        A.dur = 2.5 + Math.random() * 3.5;
        A.st = nxt(A.st);
        if (A.st === 3) {
          A.calls = [];
          A.n = 0;
        }
        if (A.calls.length) A.calls[A.calls.length - 1] = A.calls[A.calls.length - 1].charAt(0);
        if (A.st === 2) {
          A.n++;
          A.calls.push(['r', 'b', 'w'][q] + '~');
        }
        demoCrew();
      }
    }
    if (st === 1 || st === 2) CU = Math.min(1, CU + dt * 0.02);
  }
  if (st === 5 && !live) CU += (0.2 - CU) * Math.min(1, dt * 0.9);
  syncU();
  if (broke && tt - brokeT > BROKE) {
    broke = null;
    if (live) say(liveSay(lastD).slice(0, 110));
  }
  if (!live) say(broke ? failSay() : st === 2 ? actText({ v: 'edit', o: 'session.js' }) : '');
  if (sayN < sayT.length) sayN = Math.min(sayT.length, sayN + dt * 40);
  var sv = sayT.slice(0, sayN | 0);
  if (sv !== sayKey) {
    sayKey = sv;
    $('say').textContent = sv;
  }
  bt -= dt;
  if (bt < 0 && (st === 1 || st === 5 || (!live && (st === 2 || st === 4)))) {
    if (st === 2 && auto && Math.random() < 0.16) stumble();
    else bubble(st === 1 ? 0 : st === 2 ? 1 : st === 5 ? 3 : 2);
    bt = (st === 1 ? 0.9 : 0.7) + Math.random() * 0.9;
  }
  UL += ((ultra ? 1 : 0) - UL) * (1 - Math.exp(-dt * 2.2));
  main.frame(tt, dt);
  var SW = main.W,
    SH = main.H;
  fdt = dt;
  fxDraw(tt, SW, SH);
  if (REC) recFrame(tt);
}
document.addEventListener('visibilitychange', function () {
  last = performance.now() / 1000;
  if (REC)
    try {
      document.hidden ? REC.mr.pause() : REC.mr.resume();
    } catch (e) {}
});
