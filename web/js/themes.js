// ---- Themes: same facts, another world. Each one brings its own colours and its own drawing ----
// Cosmos is built in (scene.js). Every other theme is one file in themes/ that calls theme().
var SKINS = ['cosmos'],
  SKIN = 0,
  PAL = [
    {
      s: S.map(function (x) {
        return x.rgb;
      }),
      k: null,
    },
  ],
  WORLD = [null],
  NAMES = [{ es: 'Cosmos', en: 'Cosmos', pic: 0 }];
// main draws the scene; ring the context gauge (or [dash, gap, width, round] for a plain one); chip a tool call;
// body a subagent; spot and seat, for a theme that doesn't use the circles, where each call and each subagent go; course, the way they sail round; pixels, for one made of big pixels; light, for a theme on paper, its colour; halo and hot say how much the subagent glows and how much Ultracode warms the colours
function theme(id, o) {
  SKINS.push(id);
  PAL.push({ s: o.states, k: o.calls });
  WORLD.push(o);
  NAMES.push(o);
}
// What the theme on screen brings, if it brings it
function its(what) {
  return SKIN ? WORLD[SKIN][what] : null;
}
function setSkin(k) {
  k = ((k % SKINS.length) + SKINS.length) % SKINS.length;
  if (!PAL[0].k) PAL[0].k = Object.assign({}, KC);
  SKIN = k;
  S.forEach(function (x, q) {
    x.rgb = PAL[k].s[q];
  });
  Object.assign(KC, PAL[k].k);
  SKINS.forEach(function (n, q) {
    stage.classList.toggle(n, q === k);
  });
  stage.classList.toggle('light', !!paper());
  main.sign = null;
  try {
    localStorage.setItem('ca-skin', SKINS[k]);
  } catch (e) {}
  main.ctx.globalCompositeOperation = 'source-over';
  main.ctx.fillStyle = paper() || '#07080d';
  main.ctx.fillRect(0, 0, main.W, main.H);
  main.fresh = true;
  main.pulse = performance.now() / 1000;
  main.pa = 0.7;
  tallyKey = '';
  main.enter = true;
  fitAll(true);
  glow();
  tab();
  lSkin();
}
