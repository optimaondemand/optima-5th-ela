  /* ── Field Notes Day game: choice ──
     One engine, five mechanics (the week JSON picks alt.mode):
       sort     two-way sort, then pick the reason it belongs there (c.reasons, c.reason)
       quote    who said it: each quote card names its speaker from alt.opts
       fill     fill the gap: each sentence has a ___ and its own word choices
       fix      fix the field note: tap the one wrong word in each sentence
       mystery  clue reveal: clues show one at a time; guess the answer any time
     No guessing through (Bethany, 2 Dec 2026): a card answered right on the first try is done.
     A card that took a wrong pick comes back in a final round, and stays in it until it is right
     on the first try. Every card done = the game is complete (the stamp also needs the notes and the reflection).
     Buttons: .gbtn[data-i][data-a] (answer), .gbtn.greason[data-i][data-r] (sort reason). */
  var GAME = (function () {
    var G = D.game, $ = KIT.$, $$ = KIT.$$, esc = KIT.esc, N = G.cards.length;
    var st = KIT.get('game', null);
    if (!st || !st.v2) st = { v2: 1, done: [], retry: [], later: [], miss: {}, bin: {}, seen: {}, round: 1 };
    if (!st.later) st.later = [];
    function complete() { return st.done.length === N; }
    function save() { KIT.set('game', st); }
    function has(a, i) { return a.indexOf(i) > -1; }
    function finalRound() { return st.done.length + st.retry.length === N && st.retry.length > 0; }
    function open(i) { return !has(st.done, i) && (finalRound() ? has(st.retry, i) && !has(st.later, i) : !has(st.retry, i)); }
    function optsFor(c) { return c.opts || G.opts; }
    function mix(list, i) {   /* a new button order each round, so the final round is not a memory of positions */
      var a = list.slice(), r = (i + 1) * 7 + st.round * 13;
      for (var k = a.length - 1; k > 0; k--) { r = (r * 9301 + 49297) % 233280; var j = Math.floor(r / 233280 * (k + 1)); var t = a[k]; a[k] = a[j]; a[j] = t; }
      return a;
    }
    function label(list, a) { for (var k = 0; k < (list || []).length; k++) if (String(list[k].k) === String(a)) return list[k].t; return a; }
    function body(c, i, shut) {
      if (G.mode === 'fix') {
        if (has(st.done, i)) return '<div class="gc-t">' + esc(c.fixed) + '</div>';
        return '<div class="gc-t gc-words">' + c.words.map(function (w, k) { return shut ? esc(w) : '<button type="button" class="gbtn gword" data-i="' + i + '" data-a="' + k + '">' + esc(w) + '</button>'; }).join(' ') + '</div>';
      }
      if (G.mode === 'fill') return '<div class="gc-t">' + esc(c.t).replace('___', has(st.done, i) ? '<b class="gfill">' + esc(label(optsFor(c), c.ans)) + '</b>' : '<span class="gblank">?</span>') + '</div>';
      if (G.mode === 'mystery') {
        var n = has(st.done, i) ? c.clues.length : Math.max(1, st.seen[i] || 1);
        return '<ol class="gclues">' + c.clues.slice(0, n).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
          (!shut && n < c.clues.length ? '<button type="button" class="gmore" data-i="' + i + '">🔎 Show the next clue</button>' : '');
      }
      if (G.mode === 'quote') return '<blockquote class="gquote">' + esc(c.t) + '</blockquote>';
      return '<div class="gc-t">' + esc(c.t) + '</div>';
    }
    function buttons(c, i) {
      if (G.mode === 'fix') return '';
      if (G.mode === 'sort' && st.bin[i]) {
        return '<div class="gc-step"><b>' + esc(label(optsFor(c), c.ans)) + '.</b> Now pick the reason:</div><div class="gc-btns gc-reasons">' +
          mix(c.reasons, i).map(function (o) { return '<button type="button" class="gbtn greason" data-i="' + i + '" data-r="' + esc(o.k) + '">' + esc(o.t) + '</button>'; }).join('') + '</div>';
      }
      return '<div class="gc-btns">' + mix(optsFor(c), i).map(function (o) { return '<button type="button" class="gbtn" data-i="' + i + '" data-a="' + esc(o.k) + '">' + esc(o.t) + '</button>'; }).join('') + '</div>';
    }
    function right(i) {
      var c = G.cards[i];
      var wasFinal = finalRound();
      if (st.miss[i]) { if (!has(st.retry, i)) st.retry.push(i); if (wasFinal) st.later.push(i); }
      else { st.done.push(i); var k = st.retry.indexOf(i); if (k > -1) st.retry.splice(k, 1); }
      st.miss[i] = false; st.bin[i] = false; KIT.ding();
      var left = st.retry.filter(function (x) { return !has(st.later, x); });
      if (complete()) { KIT.say(G.win, true); KIT.fanfare(); }
      else if (st.done.length + st.retry.length === N && (!wasFinal || !left.length)) {
        st.round++; st.later = []; KIT.say('🔁 Final round: the cards you missed are back. Get each one right on the first try.', true);
      } else KIT.say(st.miss[i] === false && has(st.retry, i) ? '✓ Right, but it took more than one try, so this card comes back for another round.' : '✓ Right on the first try.', true);
      save(); render();
    }
    function wrong(b, i) { st.miss[i] = true; save(); KIT.bonk(); b.classList.add('no'); KIT.say(G.miss); }
    function render() {
      var fr = finalRound();
      $('#vr-cards').innerHTML = G.cards.map(function (c, i) {
        var done = has(st.done, i), waiting = !done && !open(i);
        var why = done ? '<div class="gc-why">' + (G.mode === 'fix' ? '<b>' + esc(c.bad) + ' → ' + esc(c.good) + '.</b> ' : '<b>' + esc(label(optsFor(c), c.ans)) + '.</b> ') +
          (c.reasons ? esc(label(c.reasons, c.reason)) + ' ' : '') + esc(c.why) + '</div>' : '';
        var wait = waiting ? '<div class="gc-wait">🔁 This one comes back in the final round.</div>' : '';
        return '<li class="gcard' + (done ? ' got' : '') + (waiting ? ' wait' : '') + (fr && open(i) ? ' again' : '') + '"><span class="gc-ch">' + esc(c.ch) + (fr && open(i) ? ' · final round' : '') + '</span>' +
          body(c, i, !open(i)) + (open(i) ? buttons(c, i) : '') + why + wait + '</li>';
      }).join('');
      $('#vr-tally').textContent = st.done.length + ' of ' + N + ' ' + (G.tally || 'done') + (st.retry.length ? ' · ' + st.retry.length + ' to try again' : '');
      $$('.gbtn', $('#vr-cards')).forEach(function (b) { b.addEventListener('click', function () {
        var i = +b.dataset.i, c = G.cards[i];
        if (b.classList.contains('greason')) { if (String(b.dataset.r) === String(c.reason)) right(i); else wrong(b, i); return; }
        if (String(b.dataset.a) === String(c.ans)) {
          if (G.mode === 'sort' && c.reasons) { st.bin[i] = true; save(); KIT.ding(); KIT.say('✓ Right group. Now pick the reason.', true); render(); }
          else right(i);
        } else wrong(b, i);
      }); });
      $$('.gmore', $('#vr-cards')).forEach(function (b) { b.addEventListener('click', function () {
        var i = +b.dataset.i; st.seen[i] = Math.max(1, st.seen[i] || 1) + 1; save(); render();
      }); });
      KIT.done(complete()); KIT.refresh();
    }
    return { render: render, complete: complete };
  })();
