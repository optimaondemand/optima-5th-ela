  /* ── Field Notes Day game: choice ──
     One engine, five mechanics (the week JSON picks alt.mode):
       sort     two-way sort: every card goes in one of two bins (alt.opts)
       quote    who said it: each quote card names its speaker from alt.opts
       fill     fill the gap: each sentence has a ___ and its own word choices
       fix      fix the field note: tap the one wrong word in each sentence
       mystery  clue reveal: clues show one at a time; guess the answer any time
     A wrong pick gets the clue line and a bonk; a right pick shows the proof from the book.
     All cards right = field notes stamp. Buttons are .gbtn[data-i][data-a]; card i is right when data-a == cards[i].ans. */
  var GAME = (function () {
    var G = D.game, $ = KIT.$, $$ = KIT.$$, esc = KIT.esc;
    var st = KIT.get('game', { got: [], seen: {} });   /* got = cards answered right; seen = clues shown per mystery card */
    if (!st.seen) st.seen = {};
    function complete() { return st.got.length === G.cards.length; }
    function save() { KIT.set('game', st); }
    function optsFor(c) { return c.opts || G.opts; }
    function label(c, a) { var o = optsFor(c) || []; for (var k = 0; k < o.length; k++) if (String(o[k].k) === String(a)) return o[k].t; return a; }
    function body(c, i, got) {
      if (G.mode === 'fix') {
        if (got) return '<div class="gc-t">' + esc(c.fixed) + '</div>';
        return '<div class="gc-t gc-words">' + c.words.map(function (w, k) { return '<button type="button" class="gbtn gword" data-i="' + i + '" data-a="' + k + '">' + esc(w) + '</button>'; }).join(' ') + '</div>';
      }
      if (G.mode === 'fill') return '<div class="gc-t">' + esc(c.t).replace('___', got ? '<b class="gfill">' + esc(label(c, c.ans)) + '</b>' : '<span class="gblank">?</span>') + '</div>';
      if (G.mode === 'mystery') {
        var n = got ? c.clues.length : Math.max(1, st.seen[i] || 1);
        return '<ol class="gclues">' + c.clues.slice(0, n).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
          (!got && n < c.clues.length ? '<button type="button" class="gmore" data-i="' + i + '">🔎 Show the next clue</button>' : '');
      }
      if (G.mode === 'quote') return '<blockquote class="gquote">' + esc(c.t) + '</blockquote>';
      return '<div class="gc-t">' + esc(c.t) + '</div>';
    }
    function render() {
      $('#vr-cards').innerHTML = G.cards.map(function (c, i) {
        var got = st.got.indexOf(i) > -1;
        var btns = (G.mode === 'fix' || got) ? '' : '<div class="gc-btns">' + optsFor(c).map(function (o) { return '<button type="button" class="gbtn" data-i="' + i + '" data-a="' + esc(o.k) + '">' + esc(o.t) + '</button>'; }).join('') + '</div>';
        var why = got ? '<div class="gc-why">' + (G.mode === 'fix' ? '<b>' + esc(c.bad) + ' → ' + esc(c.good) + '.</b> ' : '<b>' + esc(label(c, c.ans)) + '.</b> ') + esc(c.why) + '</div>' : '';
        return '<li class="gcard' + (got ? ' got' : '') + '"><span class="gc-ch">' + esc(c.ch) + '</span>' + body(c, i, got) + btns + why + '</li>';
      }).join('');
      $('#vr-tally').textContent = st.got.length + ' of ' + G.cards.length + ' ' + (G.tally || 'done');
      $$('.gbtn', $('#vr-cards')).forEach(function (b) { b.addEventListener('click', function () {
        var i = +b.dataset.i, c = G.cards[i];
        if (String(b.dataset.a) === String(c.ans)) {
          st.got.push(i); save(); KIT.ding();
          KIT.say(complete() ? G.win : '✓ Right.', true);
          if (complete()) KIT.fanfare();
          render();
        } else { KIT.bonk(); b.classList.add('no'); KIT.say(G.miss); }
      }); });
      $$('.gmore', $('#vr-cards')).forEach(function (b) { b.addEventListener('click', function () {
        var i = +b.dataset.i; st.seen[i] = Math.max(1, st.seen[i] || 1) + 1; save(); render();
      }); });
      KIT.done(complete()); KIT.refresh();
    }
    return { render: render, complete: complete };
  })();
