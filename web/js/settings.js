// saver: 30 frames a second, to spare the battery or leave the graphics card to something else
var SAVE = false;
try {
  SAVE = localStorage.getItem('ca-save') === '1';
} catch (e) {}
function labelSave() {
  var b = $('sab');
  b.textContent = t(SAVE ? 'saOn' : 'saOff');
  b.setAttribute('aria-pressed', SAVE ? 'true' : 'false');
}
function setSave(v) {
  SAVE = v;
  try {
    localStorage.setItem('ca-save', v ? '1' : '0');
  } catch (e) {}
  lvN = lvT = 0;
  lvSkip = 1;
  labelSave();
}
$('sab').addEventListener('click', function () {
  setSave(!SAVE);
});
function setCine(v) {
  CINE = v;
  try {
    localStorage.setItem('ca-cine', v ? '1' : '0');
  } catch (e) {}
  stage.classList.toggle('cine', v);
  fitAll();
  if (!v) card();
  labelCine();
  labelSave();
}
function labelCine() {
  var b = $('cib');
  b.textContent = t(CINE ? 'ciOn' : 'ciOff');
  b.setAttribute('aria-pressed', CINE ? 'true' : 'false');
}
$('cib').addEventListener('click', function () {
  setCine(!CINE);
});
(function () {
  var n = document.createElement('canvas'),
    c,
    q;
  n.width = n.height = 160;
  c = n.getContext('2d');
  for (q = 0; q < 260; q++) {
    c.fillStyle = q % 2 ? 'rgba(255,240,210,.035)' : 'rgba(0,0,0,.12)';
    c.fillRect(Math.random() * 160, Math.random() * 160, 1 + Math.random() * 9, 1);
  }
  PAPER = n;
  stage.style.setProperty('--paper', 'url(' + n.toDataURL() + ')');
  stage.classList.toggle('cine', CINE);
})();
var moved = 0;
['pointermove', 'pointerdown', 'keydown'].forEach(function (e) {
  document.addEventListener(
    e,
    function () {
      moved = performance.now() / 1000;
    },
    { passive: true },
  );
});
