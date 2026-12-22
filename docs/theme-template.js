// Lighthouse: a small, complete theme to start from. Copy it to web/js/themes/<id>.js; see docs/THEMES.md
// Every theme shares one scope with the rest of the page, so give your names a prefix of their own.
function lhMain(o, tt, dt) {
  var c = o.ctx,
    w = o.w, // how much of each state is showing, 0 to 1: idle, thinking, tools, done, needs you, compacting
    cx = o.cx,
    cy = o.cy,
    mn = o.mn, // the short side of the scene: measure everything with it
    turn = run('lh', (0.15 + 0.5 * w[1] + 1.4 * w[2] + 3 * w[4]) * sc), // an angle that never jumps when its speed changes
    R = mn * (0.09 - 0.05 * w[5]) * (1 + 0.05 * Math.sin(tt * 1.6 * sc)),
    age = tt - o.pulse, // seconds since the last change of state
    j,
    g;
  // paint the whole background first: nothing clears the canvas for you
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#0a0d14';
  c.fillRect(0, 0, o.W, o.H);
  // two beams of light
  c.globalCompositeOperation = 'lighter';
  for (j = 0; j < 2; j++) {
    c.save();
    c.translate(cx, cy);
    c.rotate(turn + j * Math.PI);
    g = c.createLinearGradient(0, 0, mn * 0.6, 0);
    g.addColorStop(0, o.rg(0.35 * (1 - 0.7 * w[0])));
    g.addColorStop(1, o.rg(0));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(mn * 0.6, -mn * 0.1);
    c.lineTo(mn * 0.6, mn * 0.1);
    c.fill();
    c.restore();
  }
  // Claude: the lamp
  puffLh(c, cx, cy, R * 2.6, o.rg(0.7), o.rg(0));
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(cx, cy, R * 0.45, 0, 6.283);
  c.fill();
  // a wave on every change of state
  if (age < 1.6) {
    c.lineWidth = 2;
    c.strokeStyle = o.rg(o.pa * (1 - age / 1.6));
    c.beginPath();
    c.arc(cx, cy, R + age * mn * 0.3, 0, 6.283);
    c.stroke();
  }
  c.globalCompositeOperation = 'source-over';
}
function puffLh(c, x, y, r, a, b) {
  var g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
// A tool call, on the circle. h: half its size · rgb: its colour as 'r,g,b' · dim: how visible, 0 to 1
function lhChip(c, x, y, h, rgb, dim) {
  c.fillStyle = 'rgba(' + rgb + ',' + dim + ')';
  c.beginPath();
  c.moveTo(x, y - h * 1.3);
  c.lineTo(x + h, y);
  c.lineTo(x, y + h * 1.3);
  c.lineTo(x - h, y);
  c.fill();
}
// A subagent, in orbit. R: its size · k: the thickness of a line · col: its colour as 'r,g,b' · d: its data
function lhBody(c, x, y, R, k, col, d, tt, ph) {
  c.fillStyle = 'rgb(' + col + ')';
  c.beginPath();
  c.arc(x, y, R * (1 + 0.06 * Math.sin(tt * 3 * sc + ph)), 0, 6.283);
  c.fill();
  // d.ses: it is not a subagent but another open session
  if (d.ses) {
    c.lineWidth = 1.5 * k;
    c.strokeStyle = 'rgba(' + col + ',.8)';
    c.beginPath();
    c.ellipse(x, y, R * 1.9, R * 0.55, -0.4, 0, 6.283);
    c.stroke();
  }
}
// The finale, when a turn ends. age: seconds since it did; it lasts up to 8
function lhFin(c, cx, cy, mn, age) {
  var L = finList(9), // the colours of the turn's calls, in order
    f = ramp(age, FIN, FIN + 1.6), // 0 to 1, starting and stopping gently
    out = 1 - ramp(age, 4.5, 7);
  gather(c, cx, cy, mn, age); // every call flies in to the centre, until FIN
  L.forEach(function (col, j) {
    var a = (j / L.length) * 6.283 - 1.5708;
    puffAt(c, cx + Math.cos(a) * mn * 0.26 * f, cy + Math.sin(a) * mn * 0.26 * f, mn * 0.09, col, 0.9 * f * out);
  });
}
theme('lighthouse', {
  es: 'Faro',
  en: 'Lighthouse',
  // idle, thinking, tools, done, needs you, compacting
  states: [
    [120, 150, 190],
    [150, 140, 240],
    [250, 170, 90],
    [120, 215, 170],
    [255, 185, 60],
    [120, 200, 240],
  ],
  // read, edit, shell, web, agent, other
  calls: { r: '130,175,250', e: '250,170,90', b: '130,220,160', w: '190,150,250', a: '240,140,170', o: '200,200,205' },
  main: lhMain,
  fin: lhFin,
  ring: [0.6, 0.4, 3, true], // the context ring: dash, gap, width, rounded. Or null, or a function (c, cx, cy, R)
  chip: lhChip,
  body: lhBody,
  halo: 0.4, // how much a subagent glows
  hot: 0.6, // how much Ultracode warms the colours
});
