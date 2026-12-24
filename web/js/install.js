// ---- On its own, the page is only a demo: how to see your own session. And from the bridge, how to give this browser the key ----
var REPO = 'https://github.com/MementoMori2323/deus-ex-machina';
function getDraw() {
  var el = $('get');
  el.hidden = live || (!!window.DEUS_BRIDGE && !locked);
  if (el.hidden) return;
  el.classList.toggle('first', locked);
  el.textContent = '';
  var h = document.createElement('h2'),
    a = document.createElement('a'),
    ol = document.createElement('ol');
  h.textContent = t(locked ? 'keyT' : 'getT');
  a.textContent = 'GitHub';
  a.href = REPO;
  if (!locked) h.appendChild(a);
  el.appendChild(h);
  // one by one: Claude Code takes a single command each time
  ['/plugin marketplace add MementoMori2323/deus-ex-machina', '/plugin install deus-ex-machina@deus-ex-machina', '/deus'].slice(locked ? 2 : 0).forEach(
    function (x) {
      var li = document.createElement('li'),
        c = document.createElement('code'),
        b = document.createElement('button');
      c.textContent = x;
      b.textContent = t('copy')[0];
      b.setAttribute('aria-label', t('copy')[0] + ' ' + x);
      b.addEventListener('click', function () {
        function pickIt() {
          getSelection().selectAllChildren(c);
        }
        if (!navigator.clipboard) return pickIt();
        navigator.clipboard.writeText(x).then(function () {
          b.textContent = t('copy')[1];
          setTimeout(function () {
            b.textContent = t('copy')[0];
          }, 1600);
        }, pickIt);
      });
      li.appendChild(c);
      li.appendChild(b);
      ol.appendChild(li);
    },
  );
  el.appendChild(ol);
}
