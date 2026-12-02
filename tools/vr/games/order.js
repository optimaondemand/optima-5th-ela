  /* ── Field Notes Day game: order ──
     Story timeline: the events show up mixed. Students tap them in the order they happen in the book.
     Each right tap moves the event onto the numbered timeline; a wrong tap gets the clue line and a bonk.
     No guessing through (Bethany, 2 Dec 2026): a timeline built with any wrong tap must be built once more
     with no wrong taps. A clean run = the game is complete (the stamp also needs the notes and the reflection).
     Buttons are .gbtn[data-a] where data-a is the event's true place (0 first); #vr-again starts the clean run. */
  var GAME = (function () {
    var G = D.game, $ = KIT.$, $$ = KIT.$$, esc = KIT.esc;
    var st = KIT.get('game', null);
    if (!st || !st.v2) st = { v2: 1, placed: [], slips: 0, runs: 0, clean: false };
    function complete() { return !!st.clean; }
    function full() { return st.placed.length === G.events.length; }
    function save() { KIT.set('game', st); }
    function render() {
      $('#vr-line').innerHTML = st.placed.map(function (k, n) { var e = G.events[k]; return '<li><span class="ol-n">' + (n + 1) + '</span><div>' + (e.ch ? '<span class="gc-ch">' + esc(e.ch) + '</span>' : '') + esc(e.t) + (e.why ? '<div class="gc-why">' + esc(e.why) + '</div>' : '') + '</div></li>'; }).join('') ||
        '<li class="ol-empty">Tap the event that happens first.</li>';
      var mix = st.runs % 2 ? G.mix.slice().reverse() : G.mix;
      $('#vr-pool').innerHTML = mix.filter(function (k) { return st.placed.indexOf(k) < 0; }).map(function (k) {
        var e = G.events[k]; return '<button type="button" class="gbtn opick" data-a="' + k + '">' + (e.ch ? '<span class="gc-ch">' + esc(e.ch) + '</span>' : '') + esc(e.t) + '</button>'; }).join('');
      var again = full() && !st.clean;
      $('#vr-redo').style.display = again ? '' : 'none';
      $('#vr-poolh').style.display = full() ? 'none' : '';
      $('#vr-tally').textContent = st.placed.length + ' of ' + G.events.length + ' ' + (G.tally || 'in order') +
        (st.slips ? ' · ' + st.slips + ' wrong tap' + (st.slips > 1 ? 's' : '') + ' this run' : '') + (st.clean ? ' · clean run ✓' : '');
      $$('.opick', $('#vr-pool')).forEach(function (b) { b.addEventListener('click', function () {
        var k = +b.dataset.a;
        if (k === st.placed.length) {
          st.placed.push(k); KIT.ding();
          if (full()) {
            if (!st.slips) { st.clean = true; KIT.say(G.win, true); KIT.fanfare(); }
            else KIT.say('Timeline built, but with ' + st.slips + ' wrong tap' + (st.slips > 1 ? 's' : '') + '. Build it once more with no wrong taps to finish the game.');
          } else KIT.say('✓ Yes. What happens next?', true);
          save(); render();
        } else { st.slips++; save(); KIT.bonk(); b.classList.add('no'); KIT.say(G.miss); render(); }
      }); });
      KIT.done(complete()); KIT.refresh();
    }
    $('#vr-again').addEventListener('click', function () { st.placed = []; st.slips = 0; st.runs++; save(); KIT.say('Clean run: tap every event in order with no wrong taps.', true); render(); });
    return { render: render, complete: complete };
  })();
