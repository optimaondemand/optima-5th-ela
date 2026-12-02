  /* ── Field Notes Day game: order ──
     Story timeline: the events show up mixed. Students tap them in the order they happen in the book.
     Each right tap moves the event onto the numbered timeline; a wrong tap gets the clue line and a bonk.
     Whole timeline built = field notes stamp. Buttons are .gbtn[data-a] where data-a is the event's true place (0 first). */
  var GAME = (function () {
    var G = D.game, $ = KIT.$, $$ = KIT.$$, esc = KIT.esc;
    var st = KIT.get('game', { placed: [] });
    function complete() { return st.placed.length === G.events.length; }
    function save() { KIT.set('game', st); }
    function render() {
      $('#vr-line').innerHTML = st.placed.map(function (k, n) { var e = G.events[k]; return '<li><span class="ol-n">' + (n + 1) + '</span><div><span class="gc-ch">' + esc(e.ch) + '</span>' + esc(e.t) + (e.why ? '<div class="gc-why">' + esc(e.why) + '</div>' : '') + '</div></li>'; }).join('') ||
        '<li class="ol-empty">Tap the event that happens first.</li>';
      $('#vr-pool').innerHTML = G.mix.filter(function (k) { return st.placed.indexOf(k) < 0; }).map(function (k) {
        var e = G.events[k]; return '<button type="button" class="gbtn opick" data-a="' + k + '"><span class="gc-ch">' + esc(e.ch) + '</span>' + esc(e.t) + '</button>'; }).join('');
      $('#vr-tally').textContent = st.placed.length + ' of ' + G.events.length + ' ' + (G.tally || 'in order');
      $$('.opick', $('#vr-pool')).forEach(function (b) { b.addEventListener('click', function () {
        var k = +b.dataset.a;
        if (k === st.placed.length) {
          st.placed.push(k); save(); KIT.ding();
          KIT.say(complete() ? G.win : '✓ Yes. What happens next?', true);
          if (complete()) KIT.fanfare();
          render();
        } else { KIT.bonk(); b.classList.add('no'); KIT.say(G.miss); }
      }); });
      $('#vr-poolh').style.display = complete() ? 'none' : '';
      KIT.done(complete()); KIT.refresh();
    }
    return { render: render, complete: complete };
  })();
