var fx = document.createElement('canvas'),
  fxc = fx.getContext('2d'),
  hcv = $('hist'),
  hx = hcv.getContext('2d'),
  hw = 0;
fx.setAttribute('aria-hidden', 'true');
fx.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:1';
var camEl = $('cam');
camEl.appendChild(fx);
camEl.appendChild(agEl);
// The words over the scene grow with it, so they read the same from the sofa on any monitor. They are drawn for 1280x720
// and never get smaller than that
var TX = 1;
function wordSize(w, h) {
  return Math.max(1, Math.min(w / 1280, h / 720));
}
// Sharpness adapts to the machine: full resolution when it keeps up, fewer pixels when it doesn't
function sized() {
  fitAll();
}
function fitAll(anew) {
  setRes();
  hw = hcv.width = hcv.parentNode.clientWidth;
  hcv.height = 12;
  TX = wordSize(stage.clientWidth, stage.clientHeight);
  stage.style.setProperty('--u', TX.toFixed(3) + 'px');
  if (!main.fit(anew === true)) return;
  main.fresh = true;
  var r = { width: stage.clientWidth, height: stage.clientHeight },
    d = res();
  fx.width = r.width * d;
  fx.height = r.height * d;
  fx.style.width = r.width + 'px';
  fx.style.height = r.height + 'px';
  fxc.setTransform(d, 0, 0, d, 0, 0);
}
function histDraw(tt) {
  if (!hw) return;
  hx.clearRect(0, 0, hw, 12);
  var win = 45,
    n = hist.length,
    k,
    e,
    t1,
    x0,
    x1;
  for (k = 0; k < n; k++) {
    e = hist[k];
    t1 = k < n - 1 ? hist[k + 1].t0 : tt;
    x0 = Math.max(0, hw * (1 - (tt - e.t0) / win));
    x1 = hw * (1 - (tt - t1) / win);
    if (x1 <= 0) continue;
    hx.fillStyle = 'rgb(' + S[e.st].rgb.join(',') + ')';
    hx.fillRect(x0, 0, x1 - x0, 12);
    if (k > 0) {
      hx.fillStyle = '#07080d';
      hx.fillRect(x0, 0, 1, 12);
    }
  }
  while (hist.length > 2 && tt - hist[1].t0 > win) hist.shift();
}
