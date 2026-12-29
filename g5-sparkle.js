/* g5-sparkle.js — OAO Grade 5 ELA sparkle layer: The Commonplace Book.
 *
 * Holds NO lesson content. Everything a lesson shows comes from its own
 * <script type="application/json" id="oao-data"> block (written by
 * tools/g5sparkle/inject.py from data/g5ela-<week>-<day>.json). A missing key
 * turns off only its own feature. Every module runs inside guard(), so one
 * failure never blanks the page; failures are listed in window.OAO_SPARKLE_FAILED.
 *
 * Storage (all wrapped in try/catch):
 *   oao.g5ela.book            the year-long Commonplace Book, one entry per lesson
 *   oao.g5ela.profile         { name }
 *   oao.g5ela.<key>.<thing>   per-lesson state (hook, checks, game)
 *   oao.g5ela.stones.wk<NN>   the week's river crossing
 *
 * Built Nov 2026 for the g5-ela-sparkle-lesson skill. Never put lesson text here.
 */
(function () {
  'use strict';
  if (window.__g5Sparkle) return;
  window.__g5Sparkle = true;
  window.OAO_SPARKLE_FAILED = window.OAO_SPARKLE_FAILED || [];

  function readJSON(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    try { return JSON.parse(el.textContent || '{}'); } catch (e) { return null; }
  }
  var L = readJSON('oao-lesson');
  var D = readJSON('oao-data') || {};
  if (!L) return;
  var KEY = 'g5ela-' + L.week + '-' + L.day;
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── tiny helpers ─────────────────────────────────────────── */
  function store(k, v) {
    try {
      if (v === undefined) { var s = localStorage.getItem('oao.g5ela.' + k); return s ? JSON.parse(s) : null; }
      localStorage.setItem('oao.g5ela.' + k, JSON.stringify(v)); return true;
    } catch (e) { return v === undefined ? null : false; }
  }
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var a in attrs) {
      if (a === 'html') el.innerHTML = attrs[a];
      else if (a === 'text') el.textContent = attrs[a];
      else if (a.slice(0, 2) === 'on') el.addEventListener(a.slice(2), attrs[a]);
      else el.setAttribute(a, attrs[a]);
    }
    (kids || []).forEach(function (k) { if (k) el.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); });
    return el;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function words(s) { return (String(s || '').trim().match(/[A-Za-z0-9'’-]+/g) || []).length; }
  function sentences(s) { return (String(s || '').match(/[^.!?]+[.!?]+/g) || []).filter(function (x) { return words(x) >= 3; }).length; }
  function guard(name, fn) {
    try { fn(); } catch (e) { window.OAO_SPARKLE_FAILED.push(name + ': ' + (e && e.message)); if (window.console) console.error('[g5-sparkle] ' + name, e); }
  }
  function panel(tab) { return document.getElementById('tab-' + tab); }
  function nextWrap(tab) { var p = panel(tab); return p ? p.querySelector(':scope > .tab-next-wrap') : null; }
  function activityByTitle(sub, scope) {
    var titles = (scope || document).querySelectorAll('.activity-title');
    for (var i = 0; i < titles.length; i++) if (titles[i].textContent.indexOf(sub) >= 0) return titles[i].closest('.activity');
    return null;
  }
  function afterNode(ref, node) { ref.parentNode.insertBefore(node, ref.nextSibling); }
  function top(tab) {
    // first place inside a tab where layer cards go: after the tracker card on Reading, else the start
    var p = panel(tab); if (!p) return null;
    var tr = p.querySelector(':scope > .tracker-card');
    return { panel: p, after: tr };
  }
  function putTop(tab, node) {
    var t = top(tab); if (!t) return;
    if (t.after) afterNode(t.after, node);
    else t.panel.insertBefore(node, t.panel.firstChild);
  }
  function fileExists(url, cb) {
    var a = new Audio(); var done = false;
    a.preload = 'metadata';
    a.addEventListener('loadedmetadata', function () { if (!done) { done = true; cb(true, a); } });
    a.addEventListener('error', function () { if (!done) { done = true; cb(false); } });
    a.src = url;
  }

  /* one audio at a time; stop the page's own read-aloud first */
  var nowPlaying = null;
  function play(url, btn) {
    g5wHush();
    document.querySelectorAll('.g5-film video').forEach(function (o) { try { o.pause(); } catch (e) {} });
    if (nowPlaying) { nowPlaying.pause(); if (nowPlaying._btn) nowPlaying._btn.classList.remove('g5-playing'); if (nowPlaying._btn === btn) { nowPlaying = null; return; } }
    var a = new Audio(url); a._btn = btn; nowPlaying = a;
    btn && btn.classList.add('g5-playing');
    a.addEventListener('ended', function () { btn && btn.classList.remove('g5-playing'); nowPlaying = null; });
    a.play().catch(function () { btn && btn.classList.remove('g5-playing'); });
  }
  function clip(path) { return (window.__G5_CLIPS && window.__G5_CLIPS[path]) || path; }  // preview builds inline clips
  function audioUrl(slot) { return clip('assets/audio/guide/g5ela-' + L.week + '-' + L.day + '-' + slot + '.mp3'); }
  function videoUrl(slot) { return clip('assets/video/guide/g5ela-' + L.week + '-' + L.day + '-' + slot + '.mp4'); }
  /* a film beside a Listen clip: H.264 High, yuv420p, AAC, +faststart (see tools/g5video). Poster = same name .jpg,
     captions = same name .vtt (off until CC is pressed). */
  function filmControl(src, label) {
    if (!src || /^data:audio/.test(src)) return null;
    var fig = document.createElement('figure'); fig.className = 'g5-film'; fig.hidden = true;
    var v = document.createElement('video');
    v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'metadata';
    v.setAttribute('aria-label', label);
    var se = document.createElement('source'); se.src = src; se.type = 'video/mp4'; v.appendChild(se);
    fig.appendChild(v);
    var okFns = [], badFns = [], settled = false;
    function bad() { if (settled) return; settled = true; fig.remove(); badFns.forEach(function (f) { f(); }); }
    v.addEventListener('loadedmetadata', function () {
      if (settled) return; settled = true; fig.hidden = false;
      if (/\.mp4(\?|$)/.test(src)) v.poster = src.replace(/\.mp4(\?|$)/, '.jpg$1');
      okFns.forEach(function (f) { f(); });
      var vtt = src.replace(/\.mp4(\?|$)/, '.vtt$1');
      if (vtt !== src && window.fetch) fetch(vtt, { method: 'HEAD', cache: 'no-cache' }).then(function (r) {
        if (!r.ok) return;
        var t = document.createElement('track'); t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.src = vtt;
        v.appendChild(t); if (t.track) t.track.mode = 'disabled';
      }).catch(function () {});
    });
    v.addEventListener('error', bad); se.addEventListener('error', bad);
    v.addEventListener('play', function () {
      g5wHush();
      if (nowPlaying) { try { nowPlaying.pause(); if (nowPlaying._btn) nowPlaying._btn.classList.remove('g5-playing'); } catch (e) {} nowPlaying = null; }
      document.querySelectorAll('.g5-film video').forEach(function (o) { if (o !== v) o.pause(); });
    });
    return { fig: fig, ready: function (f) { okFns.push(f); }, fail: function (f) { badFns.push(f); } };
  }
  function howUrl(slug) { return clip('assets/audio/guide/how/g5ela-how-' + slug + '.mp3'); }

  /* ── 1. the paper: header strip, fonts, ribbon ────────────── */
  function buildTheme() {
    // The page's own banner (navy header, Optima logo, progress bar) is never restyled.
    document.documentElement.classList.add('g5-on');
    if (!document.getElementById('g5-fonts')) {
      document.head.appendChild(h('link', { id: 'g5-fonts', rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap' }));
    }
  }

  /* ── 2. the ribbon bookmark: this week's pages ────────────── */
  function bookAll() { return store('book') || {}; }
  function pageDone(p) { return !!(p && p.own && words(p.own) >= 4 && sentences(p.why) >= 2 && words(p.sentence) >= 8); }
  function buildRibbon() {
    if (typeof L.day !== 'number' || !D.book) return;   // the ribbon belongs to the Commonplace Book
    var r = h('button', { 'class': 'g5-ribbon', type: 'button', 'aria-label': 'Open my Commonplace Book' });
    r.addEventListener('click', openBook);
    document.body.appendChild(r);
    paintRibbon();
  }
  function paintRibbon() {
    var r = document.querySelector('.g5-ribbon'); if (!r) return;
    var all = bookAll(), dots = '';
    for (var d = 1; d <= 4; d++) {
      var done = pageDone(all['g5ela-' + L.week + '-' + d]);
      dots += '<span class="g5-rdot' + (done ? ' on' : '') + (d === L.day ? ' here' : '') + '" title="Day ' + d + (done ? ': page written' : '') + '"></span>';
    }
    r.innerHTML = '<span class="g5-rib-ico" aria-hidden="true">📖</span><span class="g5-rib-t">My book</span><span class="g5-rib-dots">' + dots + '</span>';
  }

  /* ── 3. Listen cards: Mr. Johnson, the G5 ELA guide (portrait assets/companions/mason-v2.jpg) ── */
  function buildListen() {
    if (!D.listen) return;
    ['page', 'warmup', 'words', 'reading', 'assignment'].forEach(function (tab) {
      var c = D.listen[tab]; if (!c || !c.text) return;
      var slot = c.clip || ('listen-' + tab);
      var play_ = h('button', { 'class': 'g5-listen-play', type: 'button', hidden: 'hidden', 'aria-label': 'Play' }, ['▶ Listen']);
      var words_ = h('details', { 'class': 'g5-listen-words' }, [h('summary', { text: 'Read the words instead' }), h('p', { text: c.text })]);
      var main_ = h('div', { 'class': 'g5-listen-main' }, [h('div', { 'class': 'g5-listen-t', text: 'Mr. Johnson' }), play_, words_]);
      var card = h('div', { 'class': 'g5-listen', 'data-tab': tab }, [
        h('img', { 'class': 'g5-listen-av', src: 'assets/companions/mason-v2.jpg', alt: '' }), main_
      ]);
      play_.addEventListener('click', function () { play(audioUrl(slot), play_); });
      var filmOn = false, audioOk = false;
      fileExists(audioUrl(slot), function (ok) { audioOk = ok; if (ok) { if (!filmOn) play_.hidden = false; words_.querySelector('summary').textContent = 'Read the words'; } else if (!filmOn) { words_.open = true; } });
      /* Mr. Johnson's film: the same name under assets/video/ (…/g5ela-21-1-listen-words.mp4 beside the .mp3).
         It carries the voice, so it replaces the Listen button. Hidden until it loads; if it fails, the audio stays. */
      var film = filmControl(videoUrl(slot), 'Mr. Johnson: ' + tab);
      if (film) {
        main_.insertBefore(film.fig, words_);
        film.ready(function () { filmOn = true; play_.hidden = true; words_.open = false; words_.querySelector('summary').textContent = 'Read the words'; card.classList.add('g5-has-film'); });
        film.fail(function () { filmOn = false; card.classList.remove('g5-has-film'); if (audioOk) play_.hidden = false; });
      }
      if (tab === 'page') {   // one-page lessons (fluency): above the passage
        var fp = document.querySelector('.fluency-passage') || document.querySelector('.steps');
        if (fp) fp.parentNode.insertBefore(card, fp);
        return;
      }
      putTop(tab, card);
    });
  }

  /* ── 4. the hook (Warm-Up, day 1 usually) ─────────────────── */
  function buildHook() {
    var H = D.hook; if (!H) return;
    var saved = store(KEY + '.hook');
    var card = h('div', { 'class': 'g5-card g5-hook' });
    card.innerHTML = '<div class="g5-card-k">Before you begin</div><p class="g5-hook-q">' + esc(H.q) + '</p>';
    var opts = h('div', { 'class': 'g5-choices', role: 'group', 'aria-label': H.q });
    var out = h('div', { 'class': 'g5-hook-out', 'aria-live': 'polite' });
    function reveal(i) {
      opts.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      out.innerHTML = (H.options[i].reply ? '<p>' + esc(H.options[i].reply) + '</p>' : '') +
        '<blockquote class="g5-quote">“' + esc(H.reveal.line) + '”<cite>' + esc(H.reveal.cite) + '</cite></blockquote>' +
        (H.reveal.then ? '<p>' + esc(H.reveal.then) + '</p>' : '');
      store(KEY + '.hook', i);
    }
    H.options.forEach(function (o, i) { opts.appendChild(h('button', { type: 'button', 'class': 'g5-choice', 'aria-pressed': 'false', onclick: function () { reveal(i); } }, [o.t])); });
    card.appendChild(opts); card.appendChild(out);
    if (typeof saved === 'number' && H.options[saved]) reveal(saved);
    var t = top('warmup'); if (!t) return;
    var li = t.panel.querySelector(':scope > .g5-listen');
    if (li) afterNode(li, card); else t.panel.insertBefore(card, t.panel.firstChild);
  }

  /* ── 5. quick checks: meet the trip point, see it fail ────── */
  function buildChecks() {
    (D.checks || []).forEach(function (C, n) {
      var p = panel(C.tab); if (!p) return;
      var skey = KEY + '.check' + n, saved = store(skey);
      var card = h('div', { 'class': 'g5-card g5-check' });
      card.innerHTML = '<div class="g5-card-k">' + esc(C.kicker || 'Quick check') + '</div><p class="g5-check-q">' + esc(C.q) + '</p>';
      var opts = h('div', { 'class': 'g5-choices', role: 'group', 'aria-label': C.q });
      var out = h('div', { 'class': 'g5-check-out', 'aria-live': 'polite' });
      function pick(i) {
        var o = C.options[i];
        opts.querySelectorAll('button').forEach(function (b, j) {
          b.classList.toggle('g5-right', j === i && !!o.ok);
          b.classList.toggle('g5-notyet', j === i && !o.ok);
          b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
        });
        out.innerHTML = '<p><b>' + (o.ok ? 'Yes.' : 'Not quite.') + '</b> ' + esc(o.why) + '</p>';
        store(skey, i);
      }
      C.options.forEach(function (o, i) { opts.appendChild(h('button', { type: 'button', 'class': 'g5-choice', 'aria-pressed': 'false', onclick: function () { pick(i); } }, [o.t])); });
      card.appendChild(opts); card.appendChild(out);
      if (typeof saved === 'number' && C.options[saved]) pick(saved);
      var ref = C.after ? activityByTitle(C.after, p) : null;
      if (ref) afterNode(ref, card);
      else { var nw = nextWrap(C.tab); if (nw) p.insertBefore(card, nw); else p.appendChild(card); }
    });
  }

  /* ── 6. "What to do" lines on every activity ──────────────── */
  function howLine(H) {
    var box = h('div', { 'class': 'g5-do' });
    var head = h('div', { 'class': 'g5-do-h' }, [h('b', { text: 'What to do' })]);
    if (H.say) {
      var b = h('button', { type: 'button', 'class': 'g5-do-say', hidden: 'hidden', 'aria-label': 'Hear the directions' }, ['🔊']);
      b.addEventListener('click', function () { play(howUrl(H.say), b); });
      fileExists(howUrl(H.say), function (ok) { if (ok) b.hidden = false; });
      head.appendChild(b);
    }
    box.appendChild(head);
    var ol = h('ol', { 'class': 'g5-do-steps' });
    (H['do'] || []).forEach(function (s) { ol.appendChild(h('li', { text: s })); });
    box.appendChild(ol);
    if (H.why || H.use) {
      var d = h('details', { 'class': 'g5-why' }, [h('summary', { text: 'Why are we doing this?' })]);
      if (H.why) d.appendChild(h('p', { text: H.why }));
      if (H.use) d.appendChild(h('p', { 'class': 'g5-use', text: H.use }));
      box.appendChild(d);
    }
    return box;
  }
  /* Pilot review (Nov 2026): "too much to read". On the Warm-Up and Word Study
     tabs, the lead-in paragraph under What to do mostly repeats it. Fold it into
     a closed "More help" so it is there for a student who wants it. */
  function foldIntro(act, box) {
    var tab = act.closest('.tab-panel');
    if (!tab || !/^tab-(warmup|words)$/.test(tab.id)) return;
    var nx = box.nextElementSibling;
    if (!nx || nx.tagName !== 'P' || nx.querySelector('input,textarea,button,select')) return;
    var more = h('details', { 'class': 'g5-why g5-more' }, [h('summary', { text: 'More help' })]);
    more.appendChild(nx);
    box.appendChild(more);
  }
  function buildHow() {
    (D.how || []).forEach(function (H) {
      var act = H.match ? activityByTitle(H.match) : null;
      if (!act) { if (H.match) window.OAO_SPARKLE_FAILED.push('how: no activity titled "' + H.match + '"'); return; }
      var body = act.querySelector(':scope > .activity-body') || act;
      if (body.querySelector(':scope > .g5-do')) return;
      var box = howLine(H);
      body.insertBefore(box, body.firstChild);
      foldIntro(act, box);
    });
  }

  /* ── 7. glossary: dotted words, tap to see the meaning ────── */
  function buildGlossary() {
    (D.glossary || []).forEach(function (G) {
      var scope = G['in'] ? activityByTitle(G['in']) : document.body;
      if (!scope) return;
      var re = new RegExp('\\b(' + G.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\b', 'i');
      /* first look in the page text students see; only if the word is not there,
         look in the folds under What to do ("Why are we doing this?", "More help").
         The What to do steps themselves stay clean. */
      function find(folds) {
        var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
          acceptNode: function (n) {
            var p = n.parentNode;
            if (!p || p.closest('button, textarea, input, script, style, .g5-gloss, .activity-title, summary')) return NodeFilter.FILTER_REJECT;
            if (p.closest('.g5-do') && !(folds && p.closest('.g5-why'))) return NodeFilter.FILTER_REJECT;
            return re.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
          }
        });
        return w.nextNode();
      }
      var node = find(false) || find(true); if (!node) return;
      var m = re.exec(node.nodeValue);
      var after = node.splitText(m.index); after.nodeValue = after.nodeValue.slice(m[0].length);
      /* hover (or focus, or tap on a tablet) shows the meaning in a box that floats
         over the page; nothing around the word moves */
      var btn = h('span', { 'class': 'g5-gloss', tabindex: '0', 'aria-label': m[0] + ': ' + G.meaning }, [m[0]]);
      var tip = h('span', { 'class': 'g5-gloss-tip', role: 'tooltip', 'aria-hidden': 'true', hidden: 'hidden' },
        [h('b', { text: G.word }), h('span', { text: G.meaning })]);
      document.body.appendChild(tip);
      function place() {
        tip.hidden = false; tip.classList.remove('below');
        var r = btn.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, vw = document.documentElement.clientWidth;
        var x = Math.max(8, Math.min(vw - tw - 8, r.left + r.width / 2 - tw / 2)), y = r.top - th - 10;
        if (y < 8) { y = r.bottom + 10; tip.classList.add('below'); }
        tip.style.left = x + 'px'; tip.style.top = y + 'px';
        tip.style.setProperty('--g5-arrow', Math.max(12, Math.min(tw - 12, r.left + r.width / 2 - x)) + 'px');
      }
      function hide() { tip.hidden = true; btn.classList.remove('open'); }
      btn.addEventListener('mouseenter', place);
      btn.addEventListener('mouseleave', function () { if (!btn.classList.contains('open')) hide(); });
      btn.addEventListener('focus', place);
      btn.addEventListener('blur', hide);
      btn.addEventListener('click', function (e) { e.stopPropagation(); if (btn.classList.toggle('open')) place(); else hide(); });
      btn.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
      document.addEventListener('click', function (e) { if (!btn.contains(e.target)) hide(); });
      window.addEventListener('scroll', function () { if (!tip.hidden) hide(); }, { passive: true });
      node.parentNode.insertBefore(btn, after);
    });
  }

  /* ── 8. hint ladders on fill-ins (keyed by the answer) ────── */
  function buildHints() {
    if (!D.hints) return;
    document.querySelectorAll('input.fillin-input[data-answer]').forEach(function (inp) {
      var rungs = D.hints[(inp.getAttribute('data-answer') || '').toLowerCase()];
      if (!rungs || inp.nextElementSibling && inp.nextElementSibling.classList.contains('g5-hint-b')) return;
      var i = 0;
      var b = h('button', { type: 'button', 'class': 'g5-hint-b', 'aria-label': 'Get a hint' }, ['💡']);
      var tip = h('span', { 'class': 'g5-hint', 'aria-live': 'polite', hidden: 'hidden' });
      b.addEventListener('click', function () {
        tip.hidden = false; tip.textContent = rungs[Math.min(i, rungs.length - 1)];
        i++; if (i >= rungs.length) b.setAttribute('aria-label', 'Last hint shown');
      });
      afterNode(inp, b); afterNode(b, tip);
    });
  }

  /* ── 9. miss lines on the page's sort ─────────────────────── */
  function buildMiss() {
    if (!D.miss || typeof window.dropSortChip !== 'function') return;
    var orig = window.dropSortChip;
    var line = null;
    window.dropSortChip = function (col, name) {
      var chip = window.sortSelected;
      var word = chip ? chip.textContent.trim() : '';
      var right = chip ? chip.getAttribute('data-group') === name : true;
      var r = orig.apply(this, arguments);
      try {
        var sort = document.getElementById('spellSort') || (col && col.closest('.activity-body'));
        if (!line && sort) { line = h('p', { 'class': 'g5-miss', 'aria-live': 'polite' }); sort.parentNode.insertBefore(line, sort.nextSibling); }
        if (line) {
          if (!right && word && D.miss[word.toLowerCase()]) { line.textContent = D.miss[word.toLowerCase()]; line.hidden = false; }
          else if (right) line.hidden = true;
        }
      } catch (e) {}
      return r;
    };
  }

  /* ── 10. art plate ─────────────────────────────────────────── */
  function buildArt() {
    var A = D.art; if (!A || !A.file) return;
    var fig = h('figure', { 'class': 'g5-plate' });
    var img = h('img', { src: A.file, alt: A.alt || A.title, loading: 'lazy' });
    img.addEventListener('error', function () { fig.remove(); });
    fig.appendChild(h('div', { 'class': 'g5-plate-frame' }, [img]));
    var cap = h('figcaption');
    cap.innerHTML = '<div class="g5-plate-t">' + esc(A.title) + '</div>' +
      (A.look ? '<div class="g5-notice"><div class="g5-notice-h">👀 Look closely.</div><p class="g5-notice-q">What do you <b>notice</b>? What do you <b>wonder</b>?</p></div>' +
        '<details class="g5-look"><summary>' + esc(A.lookBtn || 'Tap to learn about this picture') + '</summary><p>' + esc(A.look) + '</p></details>' : '') +
      '<div class="g5-credit">' + esc([A.creator, A.date, A.license].filter(Boolean).join(' · ')) +
      (A.url ? ' · <a href="' + esc(A.url) + '" target="_blank" rel="noopener">source</a>' : '') + '</div>';
    fig.appendChild(cap);
    /* the plate is the lesson's frontispiece: right under the book quote, as in G3 and G4 */
    /* first thing on the Warm-Up tab, so it shows on Warm-Up only (Bethany, Nov 12 2026) */
    var wu = panel('warmup');
    if (wu) { fig.classList.add('g5-plate-top'); wu.insertBefore(fig, wu.firstChild); return; }
    var tab = A.tab || 'reading', p = panel(tab), li = p && p.querySelector(':scope > .g5-listen');
    if (li) afterNode(li, fig); else putTop(tab, fig);
  }

  /* ── 11. extra folded cards (e.g. Choctaw words in the book) ─ */
  function buildCards() {
    (D.cards || []).forEach(function (C) {
      var p = panel(C.tab || 'reading'); if (!p) return;
      var d = h('details', { 'class': 'g5-card g5-extra' });
      d.appendChild(h('summary', { html: esc(C.title) + ' <span class="g5-opt">optional · about ' + (C.min || 2) + ' min</span>' }));
      if (C.intro) d.appendChild(h('p', { text: C.intro }));
      var dl = h('dl', { 'class': 'g5-terms' });
      (C.items || []).forEach(function (it) {
        dl.appendChild(h('dt', { text: it.term }));
        var dd = h('dd');
        dd.innerHTML = esc(it.meaning) + (it.line ? '<span class="g5-terms-line">“' + esc(it.line) + '” <cite>' + esc(it.cite || '') + '</cite></span>' : '');
        dl.appendChild(dd);
      });
      d.appendChild(dl);
      if (C.note) d.appendChild(h('p', { 'class': 'g5-note', text: C.note }));
      var ref = C.after ? activityByTitle(C.after, p) : null;
      if (ref) afterNode(ref, d);
      else { var nw = nextWrap(C.tab || 'reading'); if (nw) p.insertBefore(d, nw); else p.appendChild(d); }
    });
  }

  /* ── 12. the week's word game: Stones in the River ────────── */
  function buildStones() {
    var G = D.game; if (!G || G.type !== 'stones' || !G.stones || !G.stones.length) return;
    var wkKey = 'stones.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [] };
    var stones = G.stones, idx = 0;
    while (idx < stones.length && mine.done.indexOf(idx) >= 0) idx++;

    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">🪨</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Stones in the River') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);

    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));

    var scene = h('div', { 'class': 'g5-river', role: 'img', 'aria-label': 'A river with stepping stones. Each word you finish lights a stone.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var wordBox = h('div', { 'class': 'g5-stone-word' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, wordBox, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function drawRiver() {
      var n = stones.length, w = 900, hgt = 170, svg = '';
      svg += '<svg viewBox="0 0 ' + w + ' ' + hgt + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><linearGradient id="g5w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E7F86"/><stop offset="1" stop-color="#2F4E57"/></linearGradient>' +
        '<radialGradient id="g5s" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#C9C2B4"/><stop offset=".7" stop-color="#8C8576"/><stop offset="1" stop-color="#5E5848"/></radialGradient>' +
        '<radialGradient id="g5g" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#F6DE9A"/><stop offset=".7" stop-color="#C8A850"/><stop offset="1" stop-color="#8A6E25"/></radialGradient></defs>' +
        '<rect x="0" y="0" width="' + w + '" height="' + hgt + '" fill="url(#g5w)"/>' +
        '<path d="M0,0 L70,0 C60,40 85,90 62,' + hgt + ' L0,' + hgt + 'Z" fill="#6F6B3E"/><path d="M0,0 L55,0 C46,50 70,100 48,' + hgt + ' L0,' + hgt + 'Z" fill="#545A2E"/>' +
        '<path d="M' + w + ',0 L' + (w - 70) + ',0 C' + (w - 60) + ',40 ' + (w - 85) + ',90 ' + (w - 62) + ',' + hgt + ' L' + w + ',' + hgt + 'Z" fill="#6F6B3E"/><path d="M' + w + ',0 L' + (w - 55) + ',0 C' + (w - 46) + ',50 ' + (w - 70) + ',100 ' + (w - 48) + ',' + hgt + ' L' + w + ',' + hgt + 'Z" fill="#545A2E"/>';
      for (var r = 0; r < 7; r++) {
        var y = 18 + r * 22;
        svg += '<path class="g5-ripple" d="M90,' + y + ' C200,' + (y - 6) + ' 320,' + (y + 6) + ' 450,' + y + ' S700,' + (y - 6) + ' 810,' + y + '" stroke="rgba(255,255,255,.18)" stroke-width="2" fill="none"/>';
      }
      for (var i = 0; i < n; i++) {
        var x = 110 + i * ((w - 220) / Math.max(1, n - 1)), yy = 92 + (i % 2 ? -22 : 18);
        var lit = mine.done.indexOf(i) >= 0, cur = i === idx;
        svg += '<ellipse cx="' + x + '" cy="' + (yy + 10) + '" rx="40" ry="10" fill="rgba(0,0,0,.25)"/>' +
          '<ellipse class="g5-st' + (lit ? ' lit' : '') + (cur ? ' cur' : '') + '" cx="' + x + '" cy="' + yy + '" rx="38" ry="20" fill="url(#' + (lit ? 'g5g' : 'g5s') + ')" stroke="' + (cur ? '#FFF6D8' : 'rgba(0,0,0,.25)') + '" stroke-width="' + (cur ? 3 : 1) + '"/>';
      }
      svg += '</svg>';
      scene.innerHTML = svg;
      var total = 0, allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      tally.textContent = 'Today: ' + mine.done.length + ' of ' + n + ' stones. This week: ' + allDone + ' stones crossed.';
    }

    function save() { st[L.day] = mine; store(wkKey, st); }

    function show() {
      drawRiver();
      fb.textContent = ''; ctrl.innerHTML = ''; wordBox.innerHTML = '';
      if (idx >= stones.length) {
        stepBox.innerHTML = '<b>You crossed the river.</b> ' + esc(G.doneLine || 'Every stone is lit.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Cross again']);
        again.addEventListener('click', function () { mine.done = []; idx = 0; save(); show(); });
        ctrl.appendChild(again);
        return;
      }
      var S = stones[idx];
      if (S.kind === 'root') rootStone(S); else syllableStone(S);
    }

    function lightStone() {
      if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
      save();
      if (!REDUCED) chime();
      var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < stones.length ? 'Next stone →' : 'Finish →']);
      next.addEventListener('click', function () { idx++; while (idx < stones.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
      ctrl.innerHTML = ''; ctrl.appendChild(next);
      drawRiver();
    }

    function syllableStone(S) {
      var w = S.w, split = null;
      stepBox.innerHTML = '<span class="g5-stepn">Stone ' + (idx + 1) + ' of ' + stones.length + ' · Step 1 of 2</span> Say <b>' + esc(w) + '</b> slowly. Tap the gap where the first beat ends.';
      for (var i = 0; i < w.length; i++) {
        wordBox.appendChild(h('span', { 'class': 'g5-l', text: w[i] }));
        if (i < w.length - 1) {
          (function (cut) {
            var g = h('button', { type: 'button', 'class': 'g5-gap', 'aria-label': 'Split after ' + w.slice(0, cut) });
            g.addEventListener('click', function () {
              if (split !== null) return;
              if (cut === S.split) {
                split = cut;
                g.classList.add('g5-cut');
                wordBox.querySelectorAll('.g5-gap').forEach(function (x) { x.disabled = true; });
                fb.textContent = w.slice(0, cut) + ' · ' + w.slice(cut);
                stepTwo(S);
              } else {
                fb.textContent = S.gapHint || ('Not there. Say it slowly: ' + w.slice(0, S.split) + '... ' + w.slice(S.split) + '. Where did your voice stop?');
                g.classList.add('g5-shake'); setTimeout(function () { g.classList.remove('g5-shake'); }, 450);
              }
            });
            wordBox.appendChild(g);
          })(i + 1);
        }
      }
    }
    function stepTwo(S) {
      var first = S.w.slice(0, S.split);
      stepBox.innerHTML = '<span class="g5-stepn">Stone ' + (idx + 1) + ' of ' + stones.length + ' · Step 2 of 2</span> The first beat is <b>' + esc(first) + '</b>. What does it end on?';
      [['open', 'Open: ends on a vowel'], ['closed', 'Closed: ends on a consonant']].forEach(function (o) {
        var b = h('button', { type: 'button', 'class': 'g5-btn g5-btn-choice' }, [o[1]]);
        b.addEventListener('click', function () {
          if (o[0] === S.kind) {
            fb.textContent = S.why || ('Yes. ' + first + ' is ' + S.kind + '.');
            lightStone();
          } else {
            fb.textContent = S.miss || ('Look at the last letter of ' + first + '. Is it a vowel or a consonant? Then listen to the vowel sound.');
          }
        });
        ctrl.appendChild(b);
      });
    }

    function rootStone(S) {
      var w = S.w, sel = [];
      stepBox.innerHTML = '<span class="g5-stepn">Stone ' + (idx + 1) + ' of ' + stones.length + ' · Root stone</span> Tap the letters of the root hiding in <b>' + esc(w) + '</b>, then tap Check.';
      var letters = [];
      for (var i = 0; i < w.length; i++) {
        (function (k) {
          var b = h('button', { type: 'button', 'class': 'g5-lt', 'aria-pressed': 'false', 'aria-label': 'letter ' + w[k] }, [w[k]]);
          b.addEventListener('click', function () {
            var on = b.getAttribute('aria-pressed') !== 'true';
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          letters.push(b); wordBox.appendChild(b);
        })(i);
      }
      var chk = h('button', { type: 'button', 'class': 'g5-btn' }, ['Check']);
      chk.addEventListener('click', function () {
        var picked = letters.map(function (b, i) { return b.getAttribute('aria-pressed') === 'true' ? i : -1; }).filter(function (i) { return i >= 0; });
        var ranges = [[S.at, S.root.length]].concat(S.alt || []);   // e.g. memory: mem or memor
        var ok = ranges.some(function (r) {
          return picked.length === r[1] && picked[0] === r[0] && picked.every(function (v, j) { return v === r[0] + j; });
        });
        if (ok) {
          letters.forEach(function (b) { b.disabled = true; });
          picked.forEach(function (i) { letters[i].classList.add('g5-rootlit'); });
          fb.textContent = S.why || ('Yes: ' + S.root + ' means ' + S.means + '.');
          lightStone();
        } else {
          fb.textContent = S.miss || ('Look for ' + S.family + '. Tap only those letters.');
        }
      });
      var clr = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['Clear']);
      clr.addEventListener('click', function () { letters.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); fb.textContent = ''; });
      ctrl.appendChild(chk); ctrl.appendChild(clr);
    }

    var ctx;
    function chime() {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        [523.25, 659.25].forEach(function (f, i) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.09);
          g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.09 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.09 + 0.5);
          o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + i * 0.09); o.stop(ctx.currentTime + i * 0.09 + 0.55);
        });
      } catch (e) {}
    }

    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 12b. the week's word game: Footprints Forward (week 19) ──
     DATA.game = {type:'footprints', title, sub, after, look, how, doneLine,
                  steps:[{base, end:'ive'|'al'|'ic', word, why}]}.
     Each footprint holds a base word; pick the ending that builds the describing word.
     Storage oao.g5ela.steps.wk<NN> {day:{done:[i]}}. */
  function buildFootprints() {
    var G = D.game; if (!G || G.type !== 'footprints' || !G.steps || !G.steps.length) return;
    var wkKey = 'steps.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [] };
    var steps = G.steps, idx = 0;
    while (idx < steps.length && mine.done.indexOf(idx) >= 0) idx++;

    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">👣</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Footprints Forward') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-river g5-snow', role: 'img', 'aria-label': 'A snowy road. Each word you build lights a footprint.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var wordBox = h('div', { 'class': 'g5-stone-word g5-fp-word' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, wordBox, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function foot(x, y, left, cls, fill, stroke) {   // a bare footprint: sole, then four toes
      var s = left ? -1 : 1, toes = '';
      [[-7, -27, 4.2], [0, -30, 4.6], [6, -28, 4], [10, -23, 3.3]].forEach(function (t) {
        toes += '<circle cx="' + (t[0] * s) + '" cy="' + t[1] + '" r="' + t[2] + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"/>';
      });
      return '<g class="' + cls + '" transform="translate(' + x + ',' + y + ') rotate(' + (s * 10) + ')">' +
        '<path d="M' + (-2 * s) + ',-22 C' + (10 * s) + ',-22 ' + (13 * s) + ',-8 ' + (10 * s) + ',4 C' + (8 * s) + ',14 ' + (8 * s) + ',22 ' + (1 * s) + ',24 C' + (-7 * s) + ',25 ' + (-9 * s) + ',16 ' + (-8 * s) + ',6 C' + (-7 * s) + ',-4 ' + (-12 * s) + ',-20 ' + (-2 * s) + ',-22Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' + toes + '</g>';
    }
    function draw() {
      var n = steps.length, w = 900, hgt = 170, svg = '';
      svg += '<svg viewBox="0 0 ' + w + ' ' + hgt + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><linearGradient id="g5sn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D3DC"/><stop offset="1" stop-color="#EEF2F5"/></linearGradient></defs>' +
        '<rect x="0" y="0" width="' + w + '" height="' + hgt + '" fill="url(#g5sn)"/>';
      for (var t = 0; t < 9; t++) {   // bare winter trees along the far edge
        var tx = 40 + t * 105, th = 46 + (t % 3) * 10;
        svg += '<path d="M' + tx + ',' + (th + 8) + ' L' + tx + ',8 M' + tx + ',24 L' + (tx - 14) + ',12 M' + tx + ',30 L' + (tx + 13) + ',16 M' + tx + ',40 L' + (tx - 10) + ',30" stroke="#6B6A62" stroke-width="3" fill="none" stroke-linecap="round"/>';
      }
      svg += '<path d="M0,128 C220,104 420,140 640,116 S860,112 900,120" stroke="rgba(120,135,150,.35)" stroke-width="34" fill="none"/>';
      for (var i = 0; i < n; i++) {
        var x = 90 + i * ((w - 180) / Math.max(1, n - 1)), y = 122 + (i % 2 ? -10 : 8);
        var lit = mine.done.indexOf(i) >= 0, cur = i === idx;
        svg += foot(x, y, i % 2 === 0, 'g5-fp' + (lit ? ' lit' : '') + (cur ? ' cur' : ''),
                    lit ? '#C8A850' : 'rgba(255,255,255,.65)', cur ? '#1A2D5A' : 'rgba(80,95,110,.55)');
      }
      svg += '</svg>';
      scene.innerHTML = svg;
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      tally.textContent = 'Today: ' + mine.done.length + ' of ' + n + ' footprints. This week: ' + allDone + (allDone === 1 ? ' step' : ' steps') + ' forward.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function show() {
      draw(); fb.textContent = ''; ctrl.innerHTML = ''; wordBox.innerHTML = '';
      if (idx >= steps.length) {
        stepBox.innerHTML = '<b>Every footprint is lit.</b> ' + esc(G.doneLine || 'Come back tomorrow for more.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Walk it again']);
        again.addEventListener('click', function () { mine.done = []; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = steps[idx], tries = 0;
      stepBox.innerHTML = '<span class="g5-stepn">Footprint ' + (idx + 1) + ' of ' + steps.length + '</span> Which ending turns <b>' + esc(S.base) + '</b> into a describing word?';
      wordBox.textContent = S.base + ' + ?';
      ['ive', 'al', 'ic'].forEach(function (e) {
        var b = h('button', { type: 'button', 'class': 'g5-btn g5-btn-choice' }, ['-' + e]);
        b.addEventListener('click', function () {
          if (e === S.end) {
            wordBox.textContent = S.word;
            fb.textContent = S.why || ('Yes: ' + S.base + ' + -' + e + ' = ' + S.word + '.');
            ctrl.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
            if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
            save(); if (!REDUCED) chime(); draw();
            var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < steps.length ? 'Next footprint →' : 'Finish →']);
            next.addEventListener('click', function () { idx++; while (idx < steps.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
            ctrl.appendChild(next);
          } else {
            tries++;
            b.disabled = true;
            fb.textContent = tries > 1 && S.miss ? S.miss : 'Say it: ' + S.base + e + '. Does that sound like a real word? Try another ending.';
          }
        });
        ctrl.appendChild(b);
      });
    }
    var ctx;
    function chime() {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        [392.0, 523.25].forEach(function (f, i) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.09);
          g.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + i * 0.09 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.09 + 0.45);
          o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + i * 0.09); o.stop(ctx.currentTime + i * 0.09 + 0.5);
        });
      } catch (e) {}
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 12c. the week's word game: Council Fire (week 20) ──────
     DATA.game = {type:'fire', title, sub, after, look, how, doneLine,
                  logs:[{a:'cour·age', sa:0, b:'cou·ra·geous', sb:1, why}]}  (sa/sb = index of the stressed beat)
     Tap the stressed beat in each word of a related pair; the log goes on the fire.
     Storage oao.g5ela.fire.wk<NN> {day:{done:[i]}}. */
  function buildFire() {
    var G = D.game; if (!G || G.type !== 'fire' || !G.logs || !G.logs.length) return;
    var wkKey = 'fire.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [] };
    var logs = G.logs, idx = 0;
    while (idx < logs.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">🔥</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Council Fire') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-river g5-fire', role: 'img', 'aria-label': 'A campfire at night. Each pair of words you finish adds a log.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var wordBox = h('div', { 'class': 'g5-fire-words' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, wordBox, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function draw() {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var n = mine.done.length, w = 900, hgt = 170, cx = 450, svg = '';
      svg += '<svg viewBox="0 0 ' + w + ' ' + hgt + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><radialGradient id="g5glow" cx=".5" cy=".75" r=".6"><stop offset="0" stop-color="rgba(255,170,60,' + (0.15 + 0.08 * n) + ')"/><stop offset="1" stop-color="rgba(255,170,60,0)"/></radialGradient>' +
        '<linearGradient id="g5night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16213A"/><stop offset="1" stop-color="#2B2A33"/></linearGradient></defs>' +
        '<rect width="' + w + '" height="' + hgt + '" fill="url(#g5night)"/><rect width="' + w + '" height="' + hgt + '" fill="url(#g5glow)"/>';
      for (var s = 0; s < 26; s++) svg += '<circle cx="' + ((s * 137) % w) + '" cy="' + (8 + (s * 53) % 60) + '" r="1.2" fill="rgba(255,255,255,.55)"/>';
      for (var t = 0; t < 8; t++) {   // pines on the far edge
        var tx = 40 + t * 120 + (t > 3 ? 60 : 0), th = 70 + (t % 3) * 14;
        if (Math.abs(tx - cx) < 120) continue;
        svg += '<path d="M' + tx + ',' + (150 - th) + ' L' + (tx - 22) + ',150 L' + (tx + 22) + ',150 Z" fill="#101826"/>';
      }
      svg += '<ellipse cx="' + cx + '" cy="152" rx="160" ry="10" fill="rgba(0,0,0,.35)"/>';
      for (var i = 0; i < logs.length; i++) {   // one log per pair; lit logs are on the fire
        var on = mine.done.indexOf(i) >= 0, ang = (i % 2 ? -1 : 1) * (8 + i * 4);
        var lx = on ? cx : 120 + i * 30, ly = on ? 146 - Math.floor(mine.done.indexOf(i) / 2) * 9 : 160;
        svg += '<g transform="translate(' + lx + ',' + ly + ') rotate(' + (on ? ang : 0) + ')"><rect x="-46" y="-6" width="92" height="12" rx="6" fill="' + (on ? '#6B4426' : '#4A3423') + '" stroke="#2C1D12"/><circle cx="46" cy="0" r="6" fill="#A87A4E"/></g>';
      }
      if (n) {   // flames grow with the logs
        var fh = 28 + n * 12;
        svg += '<path class="g5-flame" d="M' + (cx - 30) + ',140 C' + (cx - 34) + ',' + (140 - fh * .5) + ' ' + (cx - 6) + ',' + (140 - fh * .7) + ' ' + cx + ',' + (140 - fh) + ' C' + (cx + 8) + ',' + (140 - fh * .65) + ' ' + (cx + 36) + ',' + (140 - fh * .5) + ' ' + (cx + 30) + ',140 Z" fill="#F29A2E"/>' +
               '<path d="M' + (cx - 15) + ',140 C' + (cx - 16) + ',' + (140 - fh * .35) + ' ' + (cx - 2) + ',' + (140 - fh * .5) + ' ' + cx + ',' + (140 - fh * .7) + ' C' + (cx + 4) + ',' + (140 - fh * .45) + ' ' + (cx + 18) + ',' + (140 - fh * .35) + ' ' + (cx + 15) + ',140 Z" fill="#FFD36B"/>';
      }
      svg += '</svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + n + ' of ' + logs.length + ' logs. This week: ' + allDone + (allDone === 1 ? ' log' : ' logs') + ' on the fire.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function beats(word, right, label, onDone) {
      var row = h('div', { 'class': 'g5-fire-row' }), parts = word.split('·'), done = false;
      row.appendChild(h('span', { 'class': 'g5-fire-label', text: label }));
      parts.forEach(function (p, k) {
        var b = h('button', { type: 'button', 'class': 'g5-beat', 'aria-label': 'Stress on ' + p }, [p]);
        b.addEventListener('click', function () {
          if (done) return;
          if (k === right) {
            done = true; b.classList.add('g5-beat-on');
            row.querySelectorAll('.g5-beat').forEach(function (x) { x.disabled = true; });
            onDone();
          } else {
            fb.textContent = 'Say it out loud and lean hard on ' + p.toUpperCase() + '. Does that sound like English? Try another beat.';
            b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450);
          }
        });
        row.appendChild(b);
      });
      wordBox.appendChild(row);
    }
    function show() {
      draw(); fb.textContent = ''; ctrl.innerHTML = ''; wordBox.innerHTML = '';
      if (idx >= logs.length) {
        stepBox.innerHTML = '<b>Every log is on the fire.</b> ' + esc(G.doneLine || 'Come back tomorrow for more.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Build it again']);
        again.addEventListener('click', function () { mine.done = []; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = logs[idx], got = 0;
      stepBox.innerHTML = '<span class="g5-stepn">Log ' + (idx + 1) + ' of ' + logs.length + '</span> Say each word. Tap the beat you say the strongest.';
      function both() {
        got++;
        if (got < 2) { fb.textContent = 'Good. Now the second word.'; return; }
        fb.textContent = S.why || 'Yes. The stress moved.';
        if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
        save(); if (!REDUCED) chime(); draw();
        var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < logs.length ? 'Next log →' : 'Finish →']);
        next.addEventListener('click', function () { idx++; while (idx < logs.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
        ctrl.appendChild(next);
      }
      beats(S.a, S.sa, '1', both);
      beats(S.b, S.sb, '2', both);
    }
    var ctx;
    function chime() {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        [329.63, 440].forEach(function (f, i) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.1);
          g.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + i * 0.1 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.1 + 0.5);
          o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + i * 0.1); o.stop(ctx.currentTime + i * 0.1 + 0.55);
        });
      } catch (e) {}
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 12d. the week's word game: The Spyglass (week 21) ──────
     DATA.game = {type:'spy', title, sub, after, look, how, doneLine,
                  words:[{w:'visitor', root:'vis', part:'vis', opts:['…','…','…'], ok:1, why}]}
     root is 'vis' (vis/vid = see) or 'spect' (look); part = the letters to light up in the word.
     Step 1: tap the root the word carries. Step 2: tap its meaning. Each word found adds a star.
     Storage oao.g5ela.spy.wk<NN> {day:{done:[i]}}. */
  function buildSpyglass() {
    var G = D.game; if (!G || G.type !== 'spy' || !G.words || !G.words.length) return;
    var wkKey = 'spy.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [] };
    var W = G.words, idx = 0;
    while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">🔭</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'The Spyglass') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-river g5-spy', role: 'img', 'aria-label': 'A brass spyglass pointed at the night sky. Each word you find adds a star.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var pick = h('div', { 'class': 'g5-spy-pick' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, pick, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function lensWord(S, lit) {
      var w = S.w, at = lit ? w.indexOf(S.part) : -1;
      if (at < 0) return esc(w);
      return esc(w.slice(0, at)) + '<tspan class="g5-spy-lit">' + esc(S.part) + '</tspan>' + esc(w.slice(at + S.part.length));
    }
    function draw(S, lit) {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var n = mine.done.length, w = 900, hgt = 190, cx = 560, cy = 95, r = 78, svg = '';
      svg += '<svg viewBox="0 0 ' + w + ' ' + hgt + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><linearGradient id="g5sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121B33"/><stop offset="1" stop-color="#28324F"/></linearGradient>' +
        '<linearGradient id="g5brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2C27A"/><stop offset=".5" stop-color="#B38A3E"/><stop offset="1" stop-color="#7D5E26"/></linearGradient>' +
        '<clipPath id="g5lens"><circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 8) + '"/></clipPath></defs>' +
        '<rect width="' + w + '" height="' + hgt + '" fill="url(#g5sky)"/>';
      for (var s = 0; s < 22; s++) svg += '<circle cx="' + ((s * 151) % w) + '" cy="' + (10 + (s * 47) % 120) + '" r="1" fill="rgba(255,255,255,.35)"/>';
      svg += '<path d="M0,170 C140,150 260,160 380,168 L380,190 L0,190 Z" fill="#0D1426"/>';
      // the spyglass: three brass tubes from the lower left up to the lens
      svg += '<g transform="rotate(-12 ' + cx + ' ' + cy + ')">' +
        '<rect x="' + (cx - r - 300) + '" y="' + (cy - 16) + '" width="120" height="32" rx="5" fill="url(#g5brass)" stroke="#5C4419"/>' +
        '<rect x="' + (cx - r - 185) + '" y="' + (cy - 24) + '" width="110" height="48" rx="5" fill="url(#g5brass)" stroke="#5C4419"/>' +
        '<rect x="' + (cx - r - 80) + '" y="' + (cy - 34) + '" width="90" height="68" rx="6" fill="url(#g5brass)" stroke="#5C4419"/></g>';
      svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#g5brass)" stroke="#5C4419" stroke-width="2"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 8) + '" fill="#F6F1E3"/>';
      svg += '<g clip-path="url(#g5lens)">';
      for (var i = 0; i < W.length; i++) {   // a star in the lens for each word found today
        if (mine.done.indexOf(i) < 0) continue;
        var sx = cx - 50 + (i * 37) % 100, sy = cy - 50 + (i * 23) % 26;
        svg += '<path d="M' + sx + ',' + (sy - 6) + ' L' + (sx + 2) + ',' + (sy - 2) + ' L' + (sx + 6) + ',' + sy + ' L' + (sx + 2) + ',' + (sy + 2) + ' L' + sx + ',' + (sy + 6) + ' L' + (sx - 2) + ',' + (sy + 2) + ' L' + (sx - 6) + ',' + sy + ' L' + (sx - 2) + ',' + (sy - 2) + ' Z" fill="#D9A93E"/>';
      }
      if (S) svg += '<text x="' + cx + '" y="' + (cy + 12) + '" text-anchor="middle" class="g5-spy-word">' + lensWord(S, lit) + '</text>';
      else svg += '<text x="' + cx + '" y="' + (cy + 8) + '" text-anchor="middle" class="g5-spy-done">' + n + ' ★</text>';
      svg += '</g></svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + n + ' of ' + W.length + (W.length === 1 ? ' word' : ' words') + '. This week: ' + allDone + (allDone === 1 ? ' star' : ' stars') + ' in the spyglass.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; pick.innerHTML = '';
      if (idx >= W.length) {
        draw(null);
        stepBox.innerHTML = '<b>Every word is in focus.</b> ' + esc(G.doneLine || 'Come back tomorrow for more.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Look again']);
        again.addEventListener('click', function () { mine.done = []; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = W[idx];
      draw(S, false);
      stepBox.innerHTML = '<span class="g5-stepn">Word ' + (idx + 1) + ' of ' + W.length + '</span> Which root is inside this word?';
      [['vis', 'vis / vid · see'], ['spect', 'spect · look']].forEach(function (R) {
        var b = h('button', { type: 'button', 'class': 'g5-beat g5-spy-root' }, [R[1]]);
        b.addEventListener('click', function () {
          if (R[0] !== S.root) { fb.textContent = 'Look closely at the letters. Find ' + (S.root === 'vis' ? 'v-i-s or v-i-d' : 's-p-e-c-t') + ' hiding in the word.'; shake(b); return; }
          b.classList.add('g5-beat-on'); draw(S, true); meanings(S);
        });
        pick.appendChild(b);
      });
    }
    function meanings(S) {
      pick.innerHTML = ''; fb.textContent = '';
      stepBox.innerHTML = '<span class="g5-stepn">Word ' + (idx + 1) + ' of ' + W.length + '</span> The root is lit. Now tap what <b>' + esc(S.w) + '</b> means.';
      S.opts.forEach(function (o, k) {
        var b = h('button', { type: 'button', 'class': 'g5-spy-opt' }, [o]);
        b.addEventListener('click', function () {
          if (k !== S.ok) { fb.textContent = 'Not quite. The root means ' + (S.root === 'vis' ? 'see' : 'look') + '. Which meaning has seeing or looking in it?'; shake(b); return; }
          b.classList.add('g5-spy-on'); pick.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          fb.textContent = S.why || 'Yes.';
          if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
          save(); draw(S, true);
          var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < W.length ? 'Next word →' : 'Finish →']);
          next.addEventListener('click', function () { idx++; while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = pick.querySelector('button') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
          ctrl.appendChild(next);
        });
        pick.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 12e. the week's word game: Light the Lanterns (week 22) ──
     DATA.game = {type:'lantern', title, sub, after, look, how, doneLine,
                  words:[{w:'photocopy', parts:['photo','copy'], decoys:['graph'], means:'…', clue:'photo = light', why}]}
     Tap the word parts in order to build the word that matches the meaning; a finished word lights
     its lantern. A tile that does not come next shakes and says what to look for.
     Storage oao.g5ela.lantern.wk<NN> {day:{done:[i]}}. */
  function buildLanterns() {
    var G = D.game; if (!G || G.type !== 'lantern' || !G.words || !G.words.length) return;
    var wkKey = 'lantern.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [] };
    var W = G.words, idx = 0;
    while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">🏮</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Light the Lanterns') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-river g5-lan', role: 'img', 'aria-label': 'Lanterns hang from a branch in the dark woods. Each word you build lights one.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var slots = h('div', { 'class': 'g5-lan-slots', 'aria-live': 'polite' });
    var pick = h('div', { 'class': 'g5-lan-pick' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, slots, pick, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function draw(cur) {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var n = mine.done.length, w = 900, hgt = 190, svg = '';
      svg += '<svg viewBox="0 0 ' + w + ' ' + hgt + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><linearGradient id="g5lsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101829"/><stop offset="1" stop-color="#222C44"/></linearGradient>' +
        '<radialGradient id="g5glow"><stop offset="0" stop-color="#FFE3A0" stop-opacity=".9"/><stop offset=".45" stop-color="#E9B44C" stop-opacity=".45"/><stop offset="1" stop-color="#E9B44C" stop-opacity="0"/></radialGradient></defs>' +
        '<rect width="' + w + '" height="' + hgt + '" fill="url(#g5lsky)"/>';
      for (var s = 0; s < 26; s++) svg += '<circle cx="' + ((s * 173) % w) + '" cy="' + (8 + (s * 41) % 60) + '" r="1" fill="rgba(255,255,255,.3)"/>';
      for (var t = 0; t < 7; t++) { var tx = 30 + t * 140; svg += '<path d="M' + tx + ',190 L' + (tx + 22) + ',120 L' + (tx + 44) + ',190 Z" fill="#0B1220"/>'; }
      svg += '<path d="M40,34 C260,60 640,60 860,30" stroke="#3A2A18" stroke-width="7" fill="none" stroke-linecap="round"/>';
      var gap = 760 / (W.length + 1);
      for (var i = 0; i < W.length; i++) {
        var lx = 70 + gap * (i + 1), ly = 52 + Math.sin((i + 1) / (W.length + 1) * Math.PI) * 10, lit = mine.done.indexOf(i) >= 0, on = i === cur;
        svg += '<line x1="' + lx + '" y1="' + (ly - 8) + '" x2="' + lx + '" y2="' + (ly + 22) + '" stroke="#6B5530" stroke-width="2"/>';
        if (lit) svg += '<circle cx="' + lx + '" cy="' + (ly + 56) + '" r="62" fill="url(#g5glow)"/>';
        svg += '<rect x="' + (lx - 16) + '" y="' + (ly + 22) + '" width="32" height="8" rx="2" fill="#7D5E26"/>' +
          '<path d="M' + (lx - 20) + ',' + (ly + 30) + ' L' + (lx + 20) + ',' + (ly + 30) + ' L' + (lx + 16) + ',' + (ly + 82) + ' L' + (lx - 16) + ',' + (ly + 82) + ' Z" fill="' + (lit ? '#F4CF73' : '#2F3850') + '" stroke="' + (on ? '#E9B44C' : '#7D5E26') + '" stroke-width="' + (on ? 3 : 2) + '"/>' +
          '<rect x="' + (lx - 18) + '" y="' + (ly + 82) + '" width="36" height="7" rx="2" fill="#7D5E26"/>';
        if (lit) svg += '<ellipse cx="' + lx + '" cy="' + (ly + 62) + '" rx="5" ry="9" fill="#FFF4D2"/>';
      }
      svg += '</svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + n + ' of ' + W.length + (W.length === 1 ? ' lantern' : ' lanterns') + ' lit. This week: ' + allDone + '.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function shuffled(a) {   // fixed order per word so a reload looks the same
      var out = a.slice(), seed = 7;
      for (var i = out.length - 1; i > 0; i--) { seed = (seed * 31 + i * 17) % 101; var j = seed % (i + 1); var tmp = out[i]; out[i] = out[j]; out[j] = tmp; }
      if (out.length > 1 && out[0] === a[0]) out.push(out.shift());   // never start with the right first part
      return out;
    }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; pick.innerHTML = ''; slots.innerHTML = '';
      if (idx >= W.length) {
        draw(-1);
        stepBox.innerHTML = '<b>Every lantern is lit.</b> ' + esc(G.doneLine || 'Come back tomorrow for more.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Build them again']);
        again.addEventListener('click', function () { mine.done = []; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = W[idx], got = 0;
      draw(idx);
      stepBox.innerHTML = '<span class="g5-stepn">Lantern ' + (idx + 1) + ' of ' + W.length + '</span> Build the word that means: <b>' + esc(S.means) + '</b>' +
        (S.clue ? '<br><span class="g5-lan-clue">Part you know: ' + esc(S.clue) + '</span>' : '');
      var boxes = S.parts.map(function () { var b = h('span', { 'class': 'g5-lan-slot' }, ['?']); slots.appendChild(b); return b; });
      shuffled(S.parts.concat(S.decoys || [])).forEach(function (p) {
        var b = h('button', { type: 'button', 'class': 'g5-beat g5-lan-tile' }, [p]);
        b.addEventListener('click', function () {
          if (p !== S.parts[got]) {
            fb.textContent = got === 0 ? 'Not the first part. Which part of the meaning comes first in the word?' : 'That part does not come next. Say what you have built so far, then listen for the next part.';
            shake(b); return;
          }
          boxes[got].textContent = p; boxes[got].classList.add('g5-lan-full'); b.disabled = true; b.classList.add('g5-beat-on'); got++; fb.textContent = '';
          if (got < S.parts.length) return;
          pick.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
          save(); draw(idx);
          fb.innerHTML = '<b>' + esc(S.w) + '</b>. ' + esc(S.why || 'The lantern is lit.');
          var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < W.length ? 'Next lantern →' : 'Finish →']);
          next.addEventListener('click', function () { idx++; while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = pick.querySelector('button') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
          ctrl.appendChild(next);
        });
        pick.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 12f. the week's word game: Raise Your Voice (week 23) ──
     DATA.game = {type:'voice', title, sub, after, look, how, doneLine,
                  lines:[{who:'A council member', before:'…', after:'…', opts:['advocate','predict','revoke'], ok:0, hint:'…', why:'…'}]}
     A cloze: read a line someone in the book's world could say, tap the voc/voke or dict word that fits
     the blank; the line rings out and a gold voice ring rises over the camp. A wrong word shakes and says
     what to look for. Storage oao.g5ela.voice.wk<NN> {day:{done:[i]}}. */
  function buildVoice() {
    var G = D.game; if (!G || G.type !== 'voice' || !G.lines || !G.lines.length) return;
    var wkKey = 'voice.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [] };
    var W = G.lines, idx = 0;
    while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">📣</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Raise Your Voice') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-river g5-voice', role: 'img', 'aria-label': 'A camp in the snowy woods at dusk. Each line you finish sends a gold voice ring into the sky.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var card = h('p', { 'class': 'g5-voice-line', 'aria-live': 'polite' });
    var pick = h('div', { 'class': 'g5-voice-pick' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, card, pick, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function draw() {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var n = mine.done.length, w = 900, hgt = 190, cx = 450, svg = '';
      svg += '<svg viewBox="0 0 ' + w + ' ' + hgt + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><linearGradient id="g5vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A2340"/><stop offset="1" stop-color="#4A4560"/></linearGradient></defs>' +
        '<rect width="' + w + '" height="' + hgt + '" fill="url(#g5vsky)"/>';
      for (var s = 0; s < 24; s++) svg += '<circle cx="' + ((s * 167) % w) + '" cy="' + (8 + (s * 37) % 70) + '" r="1" fill="rgba(255,255,255,.3)"/>';
      for (var r = 0; r < W.length; r++) {   // one ring per line, lit when that line is done today
        var on = mine.done.indexOf(r) >= 0, rr = 46 + r * 26;
        svg += '<path d="M' + (cx - rr) + ',150 A' + rr + ',' + (rr * 0.9) + ' 0 0 1 ' + (cx + rr) + ',150" fill="none" stroke="' + (on ? '#E9B44C' : 'rgba(255,255,255,.12)') + '" stroke-width="' + (on ? 4 : 2) + '" stroke-linecap="round"/>';
      }
      for (var t = 0; t < 9; t++) { var tx = t * 110 - 20; if (tx > cx - 160 && tx < cx + 120) continue; svg += '<path d="M' + tx + ',165 L' + (tx + 24) + ',92 L' + (tx + 48) + ',165 Z" fill="#141B2E"/>'; }
      svg += '<path d="M0,160 C200,148 700,148 900,160 L900,190 L0,190 Z" fill="#E8ECF2"/>';
      for (var p = -2; p <= 2; p++) {   // people sitting together around the circle
        var px = cx + p * 34, py = 158 - Math.abs(p) * 2;
        svg += '<circle cx="' + px + '" cy="' + (py - 20) + '" r="7" fill="#222A3D"/><path d="M' + (px - 11) + ',' + py + ' Q' + px + ',' + (py - 22) + ' ' + (px + 11) + ',' + py + ' Z" fill="#222A3D"/>';
      }
      svg += '</svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + n + ' of ' + W.length + (W.length === 1 ? ' voice' : ' voices') + ' raised. This week: ' + allDone + '.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function line(S, word) {
      return (S.who ? '<span class="g5-voice-who">' + esc(S.who) + ':</span> ' : '') + '&ldquo;' + esc(S.before) +
        (word ? '<b class="g5-voice-fill">' + esc(word) + '</b>' : '<span class="g5-voice-blank">______</span>') + esc(S.after) + '&rdquo;';
    }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; pick.innerHTML = ''; card.innerHTML = '';
      if (idx >= W.length) {
        draw();
        stepBox.innerHTML = '<b>Every voice is raised.</b> ' + esc(G.doneLine || 'Come back tomorrow for more.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Say them again']);
        again.addEventListener('click', function () { mine.done = []; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = W[idx];
      draw();
      stepBox.innerHTML = '<span class="g5-stepn">Line ' + (idx + 1) + ' of ' + W.length + '</span> Read the whole line. Tap the word that fits the blank.';
      card.innerHTML = line(S, null);
      S.opts.forEach(function (o, k) {
        var b = h('button', { type: 'button', 'class': 'g5-beat g5-voice-opt' }, [o]);
        b.addEventListener('click', function () {
          if (k !== S.ok) { fb.textContent = S.hint || 'Read the line again. Does it need a word about voice and calling (voc, voke) or about saying (dict)?'; shake(b); return; }
          b.classList.add('g5-beat-on'); pick.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          card.innerHTML = line(S, o);
          if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
          save(); draw();
          fb.innerHTML = '<b>' + esc(o) + '</b>. ' + esc(S.why || 'That word fits.');
          var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < W.length ? 'Next line →' : 'Finish →']);
          next.addEventListener('click', function () { idx++; while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = pick.querySelector('button') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
          ctrl.appendChild(next);
        });
        pick.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 12g. the week's word game: Ears of Corn (week 24) ──
     DATA.game = {type:'corn', title, sub, after, look, how, doneLine,
                  ears:[{w:'mistreatment', parts:['mis','treat','ment'], base:1, means:'…', why:'…', hint:'…'}]}
     A take-apart: a long word is an ear of corn. Tap each husk (a part added to the front or the end) to peel
     it away; the base word is the ear inside. Tapping the base shakes and says what a husk is.
     Storage oao.g5ela.corn.wk<NN> {day:{done:[i]}}. */
  function buildCorn() {
    var G = D.game; if (!G || G.type !== 'corn' || !G.ears || !G.ears.length) return;
    var wkKey = 'corn.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [] };
    var W = G.ears, idx = 0, peeled = [];
    while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">🌽</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Ears of Corn') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-river g5-corn', role: 'img', 'aria-label': 'A row of ears of corn on a blanket by a cooking fire. Each word you take apart opens one ear.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var row = h('div', { 'class': 'g5-corn-word' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, row, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function draw() {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var n = mine.done.length, w = 900, hgt = 170, svg = '';
      svg += '<svg viewBox="0 0 ' + w + ' ' + hgt + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<rect width="' + w + '" height="' + hgt + '" fill="#2B2A3A"/>' +
        '<path d="M0,120 C220,104 680,104 900,120 L900,170 L0,170 Z" fill="#E8ECF2"/>' +
        '<path d="M150,128 L750,128 L790,160 L110,160 Z" fill="#8B3A20"/><path d="M150,128 L750,128 L756,134 L144,134 Z" fill="#C8A850"/>';
      svg += '<circle cx="70" cy="118" r="26" fill="rgba(233,180,76,.25)"/><path d="M58,128 Q70,84 82,128 Z" fill="#E9B44C"/><path d="M64,128 Q70,104 76,128 Z" fill="#F6E27A"/><path d="M48,130 L92,130" stroke="#3A2A1A" stroke-width="6" stroke-linecap="round"/>';
      var gap = 600 / (W.length + 1);
      for (var r = 0; r < W.length; r++) {
        var on = mine.done.indexOf(r) >= 0, x = 150 + gap * (r + 1), y = 132;
        if (on) {
          svg += '<ellipse cx="' + x + '" cy="' + (y - 34) + '" rx="13" ry="38" fill="#E9B44C"/>';
          for (var k = 0; k < 6; k++) svg += '<path d="M' + (x - 11) + ',' + (y - 62 + k * 10) + ' L' + (x + 11) + ',' + (y - 62 + k * 10) + '" stroke="#C8922A" stroke-width="1.5"/>';
          svg += '<path d="M' + x + ',' + (y - 72) + ' L' + x + ',' + y + '" stroke="#C8922A" stroke-width="1.5"/>' +
            '<path d="M' + (x - 13) + ',' + (y - 20) + ' Q' + (x - 34) + ',' + (y - 4) + ' ' + (x - 30) + ',' + (y + 6) + ' Q' + (x - 12) + ',' + (y + 4) + ' ' + x + ',' + (y + 2) + ' Z" fill="#7FA05A"/>' +
            '<path d="M' + (x + 13) + ',' + (y - 20) + ' Q' + (x + 34) + ',' + (y - 4) + ' ' + (x + 30) + ',' + (y + 6) + ' Q' + (x + 12) + ',' + (y + 4) + ' ' + x + ',' + (y + 2) + ' Z" fill="#7FA05A"/>';
        } else {
          svg += '<path d="M' + x + ',' + (y - 76) + ' Q' + (x + 20) + ',' + (y - 36) + ' ' + x + ',' + (y + 4) + ' Q' + (x - 20) + ',' + (y - 36) + ' ' + x + ',' + (y - 76) + ' Z" fill="#6F8F4E"/>' +
            '<path d="M' + x + ',' + (y - 76) + ' L' + x + ',' + (y + 2) + '" stroke="#587A3C" stroke-width="2"/>';
        }
      }
      svg += '</svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + n + ' of ' + W.length + (W.length === 1 ? ' ear' : ' ears') + ' opened. This week: ' + allDone + '.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; row.innerHTML = ''; peeled = [];
      if (idx >= W.length) {
        draw();
        stepBox.innerHTML = '<b>Every ear is open.</b> ' + esc(G.doneLine || 'Come back tomorrow for more.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Take them apart again']);
        again.addEventListener('click', function () { mine.done = []; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = W[idx], husks = S.parts.length - 1;
      draw();
      stepBox.innerHTML = '<span class="g5-stepn">Word ' + (idx + 1) + ' of ' + W.length + '</span> <b>' + esc(S.w) + '</b>. Tap each husk: a part added to the front or the end. Leave the base word.';
      S.parts.forEach(function (p, k) {
        var b = h('button', { type: 'button', 'class': 'g5-beat g5-corn-part', 'aria-label': 'word part ' + p }, [p]);
        b.addEventListener('click', function () {
          if (k === S.base) { fb.textContent = S.hint || 'That part can stand alone as a word, so it is the base. Tap a part that was added to the front or the end.'; shake(b); return; }
          if (peeled.indexOf(k) >= 0) return;
          peeled.push(k); b.classList.add('g5-corn-husk'); b.disabled = true;
          if (peeled.length < husks) { fb.textContent = 'One husk off. Is there another?'; return; }
          row.querySelectorAll('button').forEach(function (x, j) { x.disabled = true; if (j === S.base) x.classList.add('g5-corn-base'); });
          if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
          save(); draw();
          fb.innerHTML = 'The base word is <b>' + esc(S.parts[S.base]) + '</b>. ' + esc(S.why || '') + (S.means ? ' <b>' + esc(S.w) + '</b>: ' + esc(S.means) : '');
          var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < W.length ? 'Next word →' : 'Finish →']);
          next.addEventListener('click', function () { idx++; while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = row.querySelector('button') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
          ctrl.appendChild(next);
        });
        row.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 12h. The Assayer's Scale (week 25): weigh each word on the HEAR pan (aud), the SPEAK pan (or),
     or the FOOL'S GOLD tray when it only looks like one. DATA game.type 'scale', game.nuggets[{w, pan, why, miss}] */
  function buildScale() {
    var G = D.game; if (!G || G.type !== 'scale' || !G.nuggets || !G.nuggets.length) return;
    var wkKey = 'scale.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [], hear: 0, speak: 0, fool: 0 };
    var W = G.nuggets, idx = 0;
    while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++;
    var PANS = [['hear', '👂 HEAR pan', 'aud'], ['speak', '🗣️ SPEAK pan', 'or'], ['fool', '🪨 Fool’s gold', 'looks like it, but no']];
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">⚖️</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'The Assayer’s Scale') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-river g5-scale', role: 'img', 'aria-label': 'An assayer’s brass scale with a HEAR pan and a SPEAK pan, and a tray for fool’s gold below. Each word you weigh adds gold.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var nug = h('div', { 'class': 'g5-scale-word' });
    var row = h('div', { 'class': 'g5-scale-pans' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, nug, row, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function flakes(cx, cy, n, col) {
      var s = '';
      for (var i = 0; i < n; i++) { var x = cx - 22 + (i % 5) * 11, y = cy - 4 - Math.floor(i / 5) * 7; s += '<ellipse cx="' + x + '" cy="' + y + '" rx="6" ry="3.6" fill="' + col + '" stroke="#8A6514" stroke-width=".8"/>'; }
      return s;
    }
    function draw() {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var tilt = Math.max(-10, Math.min(10, (mine.speak - mine.hear) * 4));
      var w = 900, hgt = 190, cx = 450, py = 46, arm = 190;
      var rad = tilt * Math.PI / 180, dx = Math.cos(rad) * arm, dy = Math.sin(rad) * arm;
      var lx = cx - dx, ly = py - dy, rx = cx + dx, ry = py + dy;
      var svg = '<svg viewBox="0 0 ' + w + ' ' + hgt + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<rect width="' + w + '" height="' + hgt + '" fill="#2B2A3A"/>' +
        '<rect x="0" y="160" width="' + w + '" height="30" fill="#5A3A1E"/><rect x="0" y="158" width="' + w + '" height="4" fill="#8B5E34"/>' +
        '<rect x="' + (cx - 6) + '" y="' + py + '" width="12" height="104" fill="#C8A850"/><path d="M' + (cx - 40) + ',160 L' + (cx + 40) + ',160 L' + (cx + 26) + ',146 L' + (cx - 26) + ',146 Z" fill="#B08A3A"/>' +
        '<line x1="' + lx + '" y1="' + ly + '" x2="' + rx + '" y2="' + ry + '" stroke="#E2C46A" stroke-width="6" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + py + '" r="8" fill="#F5D77A"/>';
      [[lx, ly, mine.hear, 'aud · hear'], [rx, ry, mine.speak, 'or · speak']].forEach(function (p) {
        var x = p[0], y = p[1], bot = y + 62;
        svg += '<line x1="' + x + '" y1="' + y + '" x2="' + (x - 44) + '" y2="' + bot + '" stroke="#C8A850" stroke-width="1.5"/><line x1="' + x + '" y1="' + y + '" x2="' + (x + 44) + '" y2="' + bot + '" stroke="#C8A850" stroke-width="1.5"/>' +
          '<path d="M' + (x - 52) + ',' + bot + ' Q' + x + ',' + (bot + 22) + ' ' + (x + 52) + ',' + bot + ' Z" fill="#B08A3A" stroke="#E2C46A" stroke-width="1.5"/>' +
          flakes(x, bot, Math.min(p[2], 15), '#F5C842') +
          '<text x="' + x + '" y="' + (bot + 34) + '" fill="#F5E6C8" font-family="Georgia,serif" font-size="14" text-anchor="middle">' + p[3] + '</text>';
      });
      svg += '<rect x="700" y="132" width="150" height="24" rx="5" fill="#4A3A2A" stroke="#8B5E34"/>' + flakes(775, 140, Math.min(mine.fool, 10), '#9A9A8A') +
        '<text x="775" y="126" fill="#D8D0C0" font-family="Georgia,serif" font-size="13" text-anchor="middle">fool’s gold</text>';
      svg += '<path d="M90,150 Q70,120 96,104 L124,104 Q150,120 130,150 Z" fill="#8B5E34" stroke="#C8A850"/><path d="M98,104 L122,104" stroke="#3A2A1A" stroke-width="3"/>' +
        '<text x="110" y="134" fill="#F5E6C8" font-family="Georgia,serif" font-size="16" text-anchor="middle">' + (mine.hear + mine.speak) + '</text>' +
        '<text x="110" y="176" fill="#F5E6C8" font-family="Georgia,serif" font-size="13" text-anchor="middle">pouch</text></svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + mine.done.length + ' of ' + W.length + ' words weighed. This week: ' + allDone + '.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; row.innerHTML = ''; nug.innerHTML = '';
      if (idx >= W.length) {
        draw();
        stepBox.innerHTML = '<b>Every word is weighed.</b> ' + esc(G.doneLine || 'Come back tomorrow for more.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Weigh them again']);
        again.addEventListener('click', function () { mine = { done: [], hear: 0, speak: 0, fool: 0 }; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = W[idx];
      draw();
      stepBox.innerHTML = '<span class="g5-stepn">Word ' + (idx + 1) + ' of ' + W.length + '</span> Does this word really carry <b>aud</b> (hear) or <b>or</b> (speak)? Or is it fool’s gold?';
      nug.appendChild(h('span', { 'class': 'g5-scale-nugget' }, [S.w]));
      PANS.forEach(function (P) {
        var b = h('button', { type: 'button', 'class': 'g5-beat g5-scale-pan', 'aria-label': P[1] + ', ' + P[2] }, [P[1]]);
        b.appendChild(h('small', { text: P[2] }));
        b.addEventListener('click', function () {
          if (P[0] !== S.pan) { fb.textContent = S.miss || (P[0] === 'fool' ? 'Look again. This one really does carry a hear or speak root.' : 'Look again. Think about what the word means, not just how it looks.'); shake(b); return; }
          row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          b.classList.add('g5-scale-right');
          if (mine.done.indexOf(idx) < 0) { mine.done.push(idx); mine[S.pan]++; }
          save(); draw();
          fb.innerHTML = '<b>' + esc(S.w) + '</b>: ' + esc(S.why || '');
          var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < W.length ? 'Next word →' : 'Finish →']);
          next.addEventListener('click', function () { idx++; while (idx < W.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = row.querySelector('button') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
          ctrl.appendChild(next);
        });
        row.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 12i. Through the Strait (week 26): a route game ─────────
     The ship works west through the narrows of the Strait of Magellan. At each
     narrows a clue and two channels; the right word is the safe channel. A wrong
     channel bumps the rocks (try again). Each narrows passed lights a fire on the
     south shore; the last one opens the Pacific. DATA: game {type:'strait',
     narrows:[{clue, a, b, ok:'a'|'b', why, miss}]}. */
  function buildStrait() {
    var G = D.game; if (!G || G.type !== 'strait' || !G.narrows || !G.narrows.length) return;
    var wkKey = 'strait.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [] };
    var N = G.narrows, idx = 0;
    while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">🧭</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Through the Strait') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-river g5-strait', role: 'img', 'aria-label': 'A map of a narrow, winding strait between Patagonia to the north and Tierra del Fuego to the south. The ship moves west from the Atlantic toward the Pacific as you pass each narrows.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var row = h('div', { 'class': 'g5-strait-chan' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, row, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function pt(i) { // points along the channel, east (right) to west (left)
      var n = N.length, t = n > 1 ? i / (n - 1) : 0;
      var x = 790 - t * 680, y = 100 + Math.sin(t * Math.PI * 2.2) * 26;
      return [x, y];
    }
    function draw() {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var passed = mine.done.length, finished = passed >= N.length;
      var path = 'M880,96';
      for (var i = 0; i < N.length; i++) { var p = pt(i); path += ' L' + p[0] + ',' + p[1]; }
      path += ' L20,98';
      var svg = '<svg viewBox="0 0 900 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<rect width="900" height="200" fill="#9CC3D5"/>' +
        '<rect x="0" y="0" width="120" height="200" fill="' + (finished ? '#6FB0D8' : '#7FA9BE') + '"/>' +
        '<path d="M120,0 L900,0 L900,70 Q780,58 700,80 Q600,104 500,72 Q400,40 300,78 Q220,108 120,74 Z" fill="#C9B98A" stroke="#8C7A4A"/>' +
        '<path d="M120,200 L900,200 L900,124 Q780,140 700,122 Q600,146 500,120 Q400,96 300,128 Q220,150 120,126 Z" fill="#B7A777" stroke="#8C7A4A"/>' +
        '<path d="' + path + '" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="6 6" opacity=".8"/>' +
        '<text x="500" y="26" fill="#5A4A22" font-family="Georgia,serif" font-size="16" text-anchor="middle">Patagonia</text>' +
        '<text x="500" y="186" fill="#4A3A18" font-family="Georgia,serif" font-size="16" text-anchor="middle">Tierra del Fuego</text>' +
        '<text x="60" y="104" fill="' + (finished ? '#0E3A5C' : '#3A5A6C') + '" font-family="Georgia,serif" font-size="' + (finished ? 17 : 14) + '" text-anchor="middle" font-weight="' + (finished ? 700 : 400) + '">PACIFIC</text>' +
        '<text x="860" y="44" fill="#2A4A5C" font-family="Georgia,serif" font-size="13" text-anchor="middle">ATLANTIC</text>';
      for (var j = 0; j < N.length; j++) {
        var q = pt(j), on = mine.done.indexOf(j) >= 0;
        svg += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="7" fill="' + (on ? '#F5D77A' : '#FFFFFF') + '" stroke="#2A4A5C" stroke-width="1.5"/>';
        var fx = q[0], fy = 158 + (j % 2) * 10;
        svg += on ? '<path d="M' + fx + ',' + (fy - 16) + ' Q' + (fx + 8) + ',' + (fy - 6) + ' ' + fx + ',' + fy + ' Q' + (fx - 8) + ',' + (fy - 6) + ' ' + fx + ',' + (fy - 16) + ' Z" fill="#F08A24" stroke="#B5501A"/><circle cx="' + fx + '" cy="' + (fy - 5) + '" r="2.5" fill="#FFE07A"/>'
                  : '<circle cx="' + fx + '" cy="' + (fy - 4) + '" r="3" fill="#7A6A4A"/>';
      }
      var sp = finished ? [60, 130] : (idx < N.length ? pt(idx) : pt(N.length - 1));
      var sx = finished ? 70 : sp[0] + 22, sy = finished ? 140 : sp[1];
      svg += '<g transform="translate(' + sx + ',' + (sy - 4) + ')"><path d="M-18,0 L18,0 L12,9 L-12,9 Z" fill="#3A2A1A"/><rect x="-2" y="-22" width="3" height="22" fill="#3A2A1A"/><path d="M1,-21 L14,-6 L1,-6 Z" fill="#FFFFFF" stroke="#8C7A4A" stroke-width=".8"/><circle cx="-8" cy="4" r="5" fill="#8B3A20"/></g>';
      svg += '</svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + passed + ' of ' + N.length + ' narrows passed. This week: ' + allDone + '.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; row.innerHTML = '';
      if (idx >= N.length) {
        draw();
        stepBox.innerHTML = '<b>Through the Strait!</b> ' + esc(G.doneLine || 'The Pacific is open.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Sail it again']);
        again.addEventListener('click', function () { mine = { done: [] }; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = N[idx];
      draw();
      stepBox.innerHTML = '<span class="g5-stepn">Narrows ' + (idx + 1) + ' of ' + N.length + '</span> ' + esc(S.clue);
      [['a', '⬆ North channel'], ['b', '⬇ South channel']].forEach(function (C) {
        var b = h('button', { type: 'button', 'class': 'g5-beat g5-strait-btn', 'aria-label': C[1] + ': ' + S[C[0]] }, [h('small', { text: C[1] }), h('span', { text: S[C[0]] })]);
        b.addEventListener('click', function () {
          if (C[0] !== S.ok) { fb.textContent = '🪨 Rocks! ' + (S.miss || 'Look again at what the word means, not just how it looks.'); shake(b); return; }
          row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          b.classList.add('g5-strait-right');
          if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
          save(); draw();
          fb.innerHTML = '<b>' + esc(S[S.ok]) + '</b>: ' + esc(S.why || '');
          var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < N.length ? 'Sail on →' : 'Into the Pacific →']);
          next.addEventListener('click', function () { idx++; while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = row.querySelector('button') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
          ctrl.appendChild(next);
        });
        row.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  function buildRace() {
    var G = D.game; if (!G || G.type !== 'race' || !G.rounds || !G.rounds.length) return;
    var wkKey = 'race.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [], miss: 0 };
    if (typeof mine.miss !== 'number') mine.miss = 0;
    var N = G.rounds, idx = 0;
    while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">🚢</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Race to the Golden Gate') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-river g5-race', role: 'img', 'aria-label': 'Two sidewheel steamers race north along the coast toward the Golden Gate. The Lady Wilma moves ahead each time you answer; the Sea Raven creeps up when you miss.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var row = h('div', { 'class': 'g5-race-opts' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, row, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });

    function ship(x, y, dark, sparks) {
      var hull = dark ? '#2B2B33' : '#5A2E1A', sail = dark ? '#C9C2B0' : '#FFFFFF';
      var s = '<g transform="translate(' + x + ',' + y + ')">' +
        '<path d="M-30,0 L30,0 L22,11 L-24,11 Z" fill="' + hull + '"/>' +
        '<rect x="-12" y="-9" width="22" height="9" fill="' + (dark ? '#4A4A55' : '#8B5A2B') + '"/>' +
        '<circle cx="-2" cy="3" r="8" fill="none" stroke="' + (dark ? '#9A9AA5' : '#E8C46A') + '" stroke-width="2.5"/>' +
        '<rect x="12" y="-26" width="5" height="17" fill="#222"/>' +
        '<rect x="-20" y="-34" width="2.5" height="34" fill="#3A2A1A"/><path d="M-18,-33 L-4,-14 L-18,-14 Z" fill="' + sail + '"/>';
      if (dark) s += '<path d="M8,-6 L28,-6 L26,-2 L10,-2 Z" fill="#111"/><path d="M6,-10 l6,-4 l6,4 l6,-4 l6,4 Z" fill="#111" opacity=".9"/>';
      if (sparks) s += '<circle cx="15" cy="-32" r="2.2" fill="#FFB347"/><circle cx="20" cy="-38" r="1.6" fill="#FF7A1A"/><circle cx="11" cy="-40" r="1.4" fill="#FFD27A"/><circle cx="18" cy="-46" r="1.2" fill="#FF9A3A"/>';
      else s += '<circle cx="15" cy="-32" r="4" fill="#666" opacity=".5"/><circle cx="19" cy="-39" r="5" fill="#777" opacity=".35"/>';
      return s + '</g>';
    }
    function draw(stoke) {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var passed = mine.done.length, finished = passed >= N.length;
      var lw = finished ? 820 : 70 + passed * (720 / N.length);
      var sr = Math.min(finished ? 690 : 770, 150 + passed * 60 + mine.miss * 28);
      var svg = '<svg viewBox="0 0 900 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><linearGradient id="g5rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E7C8"/><stop offset="1" stop-color="#E9D3A6"/></linearGradient></defs>' +
        '<rect width="900" height="200" fill="#6E9FB8"/>' +
        '<rect width="900" height="58" fill="url(#g5rsky)"/>' +
        '<path d="M0,58 Q90,40 180,56 Q280,72 380,50 Q480,30 600,54 Q700,70 790,52 L790,86 L812,58 L840,58 L862,86 L862,50 Q880,46 900,52 L900,0 L0,0 Z" fill="#B59A64" opacity=".85"/>' +
        '<path d="M0,58 Q90,40 180,56 Q280,72 380,50 Q480,30 600,54 Q700,70 790,52" fill="none" stroke="#7E6A3E" stroke-width="1.5"/>' +
        '<text x="826" y="22" fill="#5A4220" font-family="Georgia,serif" font-size="13" text-anchor="middle" font-weight="700">GOLDEN GATE</text>' +
        '<text x="40" y="34" fill="#5A4220" font-family="Georgia,serif" font-size="12" text-anchor="middle">Mexico</text>' +
        '<line x1="826" y1="62" x2="826" y2="196" stroke="#F5D77A" stroke-width="2" stroke-dasharray="5 5"/>' +
        '<path d="M0,170 Q60,164 120,170 T240,170 T360,170 T480,170 T600,170 T720,170 T840,170 T960,170" fill="none" stroke="#9CC3D5" stroke-width="2" opacity=".7"/>';
      svg += ship(sr, 150, true, false);
      svg += ship(lw, 112, false, !!stoke || finished);
      svg += '<text x="' + lw + '" y="138" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="11" text-anchor="middle" font-weight="700">Lady Wilma</text>';
      svg += '<text x="' + sr + '" y="176" fill="#E6E6EE" font-family="system-ui,sans-serif" font-size="11" text-anchor="middle">Sea Raven</text>';
      svg += '</svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + passed + ' of ' + N.length + ' planks in the furnace. This week: ' + allDone + '.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; row.innerHTML = '';
      if (idx >= N.length) {
        draw();
        stepBox.innerHTML = '<b>Through the Golden Gate!</b> ' + esc(G.doneLine || 'The Lady Wilma wins.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Race again']);
        again.addEventListener('click', function () { mine = { done: [], miss: 0 }; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = N[idx];
      draw();
      stepBox.innerHTML = '<span class="g5-stepn">Plank ' + (idx + 1) + ' of ' + N.length + '</span> ' + esc(S.clue);
      S.opts.forEach(function (w, k) {
        var b = h('button', { type: 'button', 'class': 'g5-beat g5-race-btn' }, [w]);
        b.addEventListener('click', function () {
          if (k !== S.ok) { mine.miss++; save(); draw(); fb.textContent = '💨 The Sea Raven gains! ' + (S.miss || 'Look again at the base word and the root.'); shake(b); return; }
          row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          b.classList.add('g5-race-right');
          if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
          save(); draw(true);
          fb.innerHTML = '🔥 <b>' + esc(w) + '</b>: ' + esc(S.why || '');
          var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < N.length ? 'Full steam →' : 'Into the Golden Gate →']);
          next.addEventListener('click', function () { idx++; while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = row.querySelector('button') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
          ctrl.appendChild(next);
        });
        row.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* Pan for Color (week 28): each pan holds word chips. Tap the slickens (a misspelled ending, a word with no real root)
     to wash them over the side; the gold stays. When only gold is left, its spangles slide into Jack's pouch.
     DATA game.type 'pan', game.pans[{clue, chips[{w, gold, why}]}] */
  function buildPan() {
    var G = D.game; if (!G || G.type !== 'pan' || !G.pans || !G.pans.length) return;
    var wkKey = 'pan.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [], miss: 0 };
    if (typeof mine.miss !== 'number') mine.miss = 0;
    var N = G.pans, idx = 0;
    while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">🪙</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Pan for Color') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var pan = h('div', { 'class': 'g5-pan', role: 'group', 'aria-label': 'A gold pan full of words' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var pouch = h('p', { 'class': 'g5-stone-tally g5-pouch' });
    [stepBox, pan, ctrl, fb, pouch].forEach(function (n) { body.appendChild(n); });
    function spangles() {
      var n = 0;
      Object.keys(st).forEach(function (k) {
        (st[k].done || []).forEach(function (i) { var P = N[i]; n += P ? P.chips.filter(function (c) { return c.gold; }).length : 2; });
      });
      return n;
    }
    function tally() { pouch.textContent = '👝 Today: ' + mine.done.length + ' of ' + N.length + ' pans washed. Spangles in the pouch this week: ' + spangles() + '.'; }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; pan.innerHTML = ''; pan.classList.remove('g5-pan-done');
      tally();
      if (idx >= N.length) {
        stepBox.innerHTML = '<b>Every pan washed!</b> ' + esc(G.doneLine || 'The pouch is full.');
        pan.classList.add('g5-pan-done');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Pan again']);
        again.addEventListener('click', function () { mine = { done: [], miss: 0 }; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var P = N[idx];
      stepBox.innerHTML = '<span class="g5-stepn">Pan ' + (idx + 1) + ' of ' + N.length + '</span> ' + esc(P.clue);
      var left = P.chips.filter(function (c) { return !c.gold; }).length;
      P.chips.forEach(function (c) {
        var b = h('button', { type: 'button', 'class': 'g5-pan-chip' }, [c.w]);
        b.addEventListener('click', function () {
          if (b.disabled) return;
          if (c.gold) { mine.miss++; save(); fb.innerHTML = '✨ <b>' + esc(c.w) + '</b> is color. Keep it! ' + esc(c.why || ''); shake(b); return; }
          b.disabled = true; b.classList.add('g5-pan-washed'); b.setAttribute('aria-label', c.w + ', washed out');
          fb.innerHTML = '💧 Washed out <b>' + esc(c.w) + '</b>. ' + esc(c.why || '');
          left--;
          if (left <= 0) {
            pan.classList.add('g5-pan-done');
            pan.querySelectorAll('.g5-pan-chip').forEach(function (x) { if (!x.disabled) { x.classList.add('g5-pan-gold'); x.disabled = true; } });
            if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
            save(); tally();
            var golds = P.chips.filter(function (x) { return x.gold; });
            fb.innerHTML = '🪙 Only color left: ' + golds.map(function (x) { return '<b>' + esc(x.w) + '</b>'; }).join(' and ') + '. ' + esc(golds.map(function (x) { return x.why || ''; }).join(' '));
            var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < N.length ? 'Next pan →' : 'Fill the pouch →']);
            next.addEventListener('click', function () { idx++; while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = pan.querySelector('button:not([disabled])') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
            ctrl.appendChild(next);
          }
        });
        pan.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* Climb Out of the Coyote Hole (week 29): a coyote hole is a deep shaft dug down to bedrock. Each clue has three
     word choices; a right answer hauls the bucket of pay dirt up one notch of the rope, a miss lets loose dirt slide
     it back down one notch. A climbing mechanic with setbacks. DATA game.type 'climb', game.rounds[{clue, opts[3], ok, why, miss}] */
  function buildClimb() {
    var G = D.game; if (!G || G.type !== 'climb' || !G.rounds || !G.rounds.length) return;
    var wkKey = 'climb.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [], miss: 0, pos: 0 };
    if (typeof mine.miss !== 'number') mine.miss = 0;
    if (typeof mine.pos !== 'number') mine.pos = mine.done.length;
    var N = G.rounds, idx = 0;
    while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">⛏️</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Climb Out of the Coyote Hole') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-climb', role: 'img', 'aria-label': 'A deep coyote hole seen from the side, with a rope and a bucket of pay dirt. The bucket rises one notch for each right answer and slides down one for a miss.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var row = h('div', { 'class': 'g5-race-opts' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, row, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });
    function draw(flash) {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var top = 70, bot = 318, finished = mine.done.length >= N.length;
      var pos = finished ? N.length : Math.min(mine.pos, N.length);
      var by = bot - pos * ((bot - top - 10) / N.length);
      var svg = '<svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<rect width="600" height="60" fill="#F3E4C2"/>' +
        '<path d="M0,44 Q80,28 160,40 Q240,52 330,34 Q420,18 520,36 Q570,44 600,38 L600,60 L0,60 Z" fill="#B9A06A" opacity=".7"/>' +
        '<rect y="58" width="600" height="282" fill="#9A7448"/>' +
        '<rect y="58" width="600" height="8" fill="#6F8A3E"/>' +
        '<path d="M0,120 Q150,112 300,122 T600,118 L600,128 Q450,134 300,130 T0,128 Z" fill="#87633B"/>' +
        '<path d="M0,200 Q150,192 300,204 T600,198 L600,210 Q450,214 300,212 T0,208 Z" fill="#7A5733"/>' +
        '<path d="M0,280 Q150,272 300,284 T600,278 L600,292 Q450,296 300,294 T0,290 Z" fill="#6B4A2A"/>' +
        '<rect y="326" width="600" height="14" fill="#5A5A5E"/>' +
        '<text x="470" y="337" fill="#E8E8EC" font-family="Georgia,serif" font-size="11">bedrock</text>' +
        '<rect x="250" y="58" width="100" height="270" fill="#3A2818"/>' +
        '<rect x="250" y="58" width="6" height="270" fill="#2A1C10"/><rect x="344" y="58" width="6" height="270" fill="#4A3420"/>';
      for (var i = 0; i <= N.length; i++) {
        var ny = bot - i * ((bot - top - 10) / N.length);
        svg += '<line x1="256" y1="' + ny.toFixed(1) + '" x2="266" y2="' + ny.toFixed(1) + '" stroke="#C8A26A" stroke-width="2"/>';
      }
      svg += '<rect x="226" y="20" width="8" height="42" fill="#5A3A1A"/><rect x="366" y="20" width="8" height="42" fill="#5A3A1A"/>' +
        '<rect x="226" y="18" width="148" height="10" rx="5" fill="#7A5230"/><circle cx="300" cy="23" r="9" fill="#5A3A1A"/>' +
        '<line x1="300" y1="28" x2="300" y2="' + (by - 16).toFixed(1) + '" stroke="#D9C08A" stroke-width="3"/>' +
        '<g transform="translate(300,' + by.toFixed(1) + ')">' +
        '<path d="M-18,-14 L18,-14 L14,12 L-14,12 Z" fill="#8B5A2B" stroke="#4A2E14" stroke-width="2"/>' +
        '<path d="M-18,-14 Q0,-30 18,-14" fill="none" stroke="#4A2E14" stroke-width="2"/>' +
        '<ellipse cx="0" cy="-14" rx="17" ry="4" fill="' + (finished || flash === 'up' ? '#F5D77A' : '#B99A6B') + '"/>' +
        (finished || flash === 'up' ? '<circle cx="-6" cy="-16" r="1.8" fill="#FFF3C0"/><circle cx="5" cy="-15" r="1.6" fill="#FFF3C0"/>' : '') +
        '</g>';
      if (flash === 'down') svg += '<path d="M268,' + (by - 40).toFixed(1) + ' l8,10 l-14,4 Z M322,' + (by - 34).toFixed(1) + ' l9,9 l-13,5 Z" fill="#B48A5A"/>';
      svg += '</svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + mine.done.length + ' of ' + N.length + ' notches. This week: ' + allDone + '.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; row.innerHTML = '';
      if (idx >= N.length) {
        draw();
        stepBox.innerHTML = '<b>Out of the hole!</b> ' + esc(G.doneLine || 'The bucket is at the top.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Dig again']);
        again.addEventListener('click', function () { mine = { done: [], miss: 0, pos: 0 }; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = N[idx];
      draw();
      stepBox.innerHTML = '<span class="g5-stepn">Notch ' + (idx + 1) + ' of ' + N.length + '</span> ' + esc(S.clue);
      S.opts.forEach(function (w, k) {
        var b = h('button', { type: 'button', 'class': 'g5-beat g5-race-btn' }, [w]);
        b.addEventListener('click', function () {
          if (k !== S.ok) {
            mine.miss++; mine.pos = Math.max(0, mine.pos - 1); save(); draw('down');
            fb.textContent = '🪨 Loose dirt! The bucket slides down a notch. ' + (S.miss || 'Look again at the base word and the ending.'); shake(b); return;
          }
          row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          b.classList.add('g5-race-right');
          if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
          mine.pos = Math.min(N.length, mine.pos + 1);
          save(); draw('up');
          fb.innerHTML = '⬆️ <b>' + esc(w) + '</b>: ' + esc(S.why || '');
          var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < N.length ? 'Haul it up →' : 'Out of the hole →']);
          next.addEventListener('click', function () { idx++; while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = row.querySelector('button') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
          ctrl.appendChild(next);
        });
        row.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* Jack's Letter Home (week 30): a proofreading mechanic. Each day a short made-up letter from Jack, one line at a
     time; every line has one misspelled word. Tap the word that is wrong (a right word says so and counts a miss),
     then tap the right spelling of three to ink it clean. A clean letter gets a wax seal.
     DATA game.type 'letter', game.greet, game.sign, game.lines[{text (slip in [brackets]), opts[3], ok, why, miss}] */
  function buildLetter() {
    var G = D.game; if (!G || G.type !== 'letter' || !G.lines || !G.lines.length) return;
    var wkKey = 'letter.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [], miss: 0 };
    if (typeof mine.miss !== 'number') mine.miss = 0;
    var N = G.lines, idx = 0;
    while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">✉️</div><div>' +
      '<div class="activity-title">' + esc(G.title || "Jack's Letter Home") + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var paper = h('div', { 'class': 'g5-letter', 'aria-live': 'polite' });
    var stepBox = h('div', { 'class': 'g5-stone-step' });
    var row = h('div', { 'class': 'g5-race-opts' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, paper, row, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });
    function parts(t) { var m = /^(.*)\[([^\]]+)\](.*)$/.exec(t); return m ? { a: m[1], slip: m[2], b: m[3] } : { a: t, slip: '', b: '' }; }
    function fixed(i) { var p = parts(N[i].text); return esc(p.a) + '<span class="g5-letter-ink">' + esc(N[i].opts[N[i].ok]) + '</span>' + esc(p.b); }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function tally_() {
      var allDone = 0; Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      tally.textContent = 'Today: ' + mine.done.length + ' of ' + N.length + ' lines clean. This week: ' + allDone + '.';
    }
    function drawPaper(cur) {
      var html = '<p class="g5-letter-greet">' + esc(G.greet || 'Dear Aunt Arabella,') + '</p>';
      N.forEach(function (S, i) {
        if (mine.done.indexOf(i) >= 0) html += '<p class="g5-letter-line g5-letter-clean">' + fixed(i) + '</p>';
        else if (i === cur) html += '<p class="g5-letter-line g5-letter-cur" data-cur="1"></p>';
        else html += '<p class="g5-letter-line g5-letter-blot">' + esc(parts(S.text).a + parts(S.text).slip + parts(S.text).b) + '</p>';
      });
      var sealed = mine.done.length >= N.length;
      html += '<p class="g5-letter-sign">' + esc(G.sign || 'Jack') + '</p>';
      if (sealed) html += '<div class="g5-letter-seal" aria-label="wax seal">J</div>';
      paper.innerHTML = html;
      paper.classList.toggle('g5-letter-sealed', sealed);
      return paper.querySelector('[data-cur]');
    }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; row.innerHTML = '';
      tally_();
      if (idx >= N.length) {
        drawPaper(-1);
        stepBox.innerHTML = '<b>Sealed!</b> ' + esc(G.doneLine || 'Every line is clean.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Proofread again']);
        again.addEventListener('click', function () { mine = { done: [], miss: 0 }; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = N[idx], p = parts(S.text);
      var line = drawPaper(idx);
      stepBox.innerHTML = '<span class="g5-stepn">Line ' + (idx + 1) + ' of ' + N.length + '</span> One word is spelled wrong. Tap it.';
      function addWords(txt, isSlip) {
        txt.split(/(\s+)/).forEach(function (tok) {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { line.appendChild(document.createTextNode(tok)); return; }
          var m = /^([^A-Za-z']*)([A-Za-z'’-]+)([^A-Za-z']*)$/.exec(tok);
          if (!m) { line.appendChild(document.createTextNode(tok)); return; }
          if (m[1]) line.appendChild(document.createTextNode(m[1]));
          var b = h('button', { type: 'button', 'class': 'g5-letter-word' }, [m[2]]);
          b.addEventListener('click', function () { pick(b, isSlip); });
          line.appendChild(b);
          if (m[3]) line.appendChild(document.createTextNode(m[3]));
        });
      }
      addWords(p.a, false); addWords(p.slip, true); addWords(p.b, false);
      function pick(b, isSlip) {
        if (row.childNodes.length) return;
        if (!isSlip) { mine.miss++; save(); fb.textContent = '✔️ ' + b.textContent + ' is spelled right. ' + (S.miss || 'Look for a word that does not look quite right.'); shake(b); return; }
        b.classList.add('g5-letter-found');
        fb.textContent = 'Found it. Now tap the right spelling.';
        S.opts.forEach(function (w, k) {
          var o = h('button', { type: 'button', 'class': 'g5-beat g5-race-btn' }, [w]);
          o.addEventListener('click', function () {
            if (k !== S.ok) { mine.miss++; save(); fb.textContent = '🖋️ Not that one. ' + (S.miss || 'Look again at the base word.'); shake(o); return; }
            row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
            o.classList.add('g5-race-right');
            if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
            save(); tally_();
            fb.innerHTML = '🖋️ <b>' + esc(w) + '</b>: ' + esc(S.why || '');
            var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < N.length ? 'Next line →' : 'Seal the letter →']);
            next.addEventListener('click', function () { idx++; while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = paper.querySelector('.g5-letter-word') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
            ctrl.appendChild(next);
          });
          row.appendChild(o);
        });
        setTimeout(function () { var f = row.querySelector('button'); if (f) f.focus(); }, 30);
      }
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 12h. Two Books, One Root (week 31): a memory game. Flip two cards; a matching root pair stays up and
        draws a gold thread between the two worlds on the shelf. DATA game {type:'pairs', title, sub, after, look, how, doneLine,
        shelf:[{id, name}], pairs:[{root, means, a:{w, at}, b:{w, at}, why}]}. Storage pairs.wk<N> {done:[i], miss}. */
  function buildPairs() {
    var G = D.game; if (!G || G.type !== 'pairs' || !G.pairs || !G.pairs.length) return;
    var wkKey = 'pairs.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [], miss: 0 };
    if (typeof mine.miss !== 'number') mine.miss = 0;
    var P = G.pairs, shelf = G.shelf || [];
    var cards = [];
    P.forEach(function (p, i) { cards.push({ p: i, side: 'a' }); cards.push({ p: i, side: 'b' }); });
    // fixed shuffle (same order every visit): a simple seeded sort
    var seed = (L.week * 31 + L.day * 7) % 97 + 3;
    cards.forEach(function (c, i) { c.k = (i * seed * 13 + 7) % 101; });
    cards.sort(function (x, y) { return x.k - y.k; });
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">📚</div><div>' +
      '<div class="activity-title">' + esc(G.title || 'Two Books, One Root') + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var shelfBox = h('div', { 'class': 'g5-shelf', 'aria-label': 'bookshelf' });
    var threads = h('ul', { 'class': 'g5-threads' });
    var stepBox = h('div', { 'class': 'g5-stone-step' });
    var grid = h('div', { 'class': 'g5-pairs', role: 'group', 'aria-label': 'cards' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, shelfBox, grid, fb, threads, ctrl, tally].forEach(function (n) { body.appendChild(n); });
    function nameOf(id) { for (var i = 0; i < shelf.length; i++) if (shelf[i].id === id) return shelf[i].name; return id; }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function drawShelf() {
      var lit = {};
      mine.done.forEach(function (i) { lit[P[i].a.at] = 1; lit[P[i].b.at] = 1; });
      shelfBox.innerHTML = '';
      shelf.forEach(function (s) {
        shelfBox.appendChild(h('span', { 'class': 'g5-spine' + (lit[s.id] ? ' g5-spine-lit' : '') + (s.id === 'you' ? ' g5-spine-you' : '') }, [s.name]));
      });
      threads.innerHTML = '';
      mine.done.forEach(function (i) {
        var p = P[i];
        var li = h('li', {});
        li.innerHTML = '<b>' + esc(p.root) + '</b> (' + esc(p.means) + '): ' + esc(p.a.w) + ' <span class="g5-thread-at">' + esc(nameOf(p.a.at)) + '</span> 🧵 ' + esc(p.b.w) + ' <span class="g5-thread-at">' + esc(nameOf(p.b.at)) + '</span>';
        threads.appendChild(li);
      });
      var allDone = 0; Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      tally.textContent = 'Today: ' + mine.done.length + ' of ' + P.length + ' threads. This week: ' + allDone + '.';
    }
    var open = [], lock = false, btns = [];
    function render() {
      grid.innerHTML = ''; btns = []; ctrl.innerHTML = ''; open = []; lock = false;
      cards.forEach(function (c, ci) {
        var p = P[c.p], card = p[c.side], done = mine.done.indexOf(c.p) >= 0;
        var b = h('button', { type: 'button', 'class': 'g5-card' + (done ? ' g5-card-done' : ''), 'aria-label': done ? card.w : 'card ' + (ci + 1) + ', face down' });
        b.innerHTML = done ? '<span class="g5-card-w">' + esc(card.w) + '</span><span class="g5-card-at">' + esc(nameOf(card.at)) + '</span>' : '<span class="g5-card-back">?</span>';
        if (done) b.disabled = true;
        b.addEventListener('click', function () { flip(ci, b); });
        grid.appendChild(b); btns.push(b);
      });
      drawShelf();
      if (mine.done.length >= P.length) {
        stepBox.innerHTML = '<b>Shelf tied!</b> ' + esc(G.doneLine || 'Every pair is matched.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Play again']);
        again.addEventListener('click', function () { mine = { done: [], miss: 0 }; save(); fb.textContent = ''; render(); });
        ctrl.appendChild(again);
      } else stepBox.innerHTML = '<span class="g5-stepn">' + (P.length - mine.done.length) + ' pairs left</span> Tap two cards. Find two words with the same root.';
    }
    function face(ci, b) { var c = cards[ci], card = P[c.p][c.side]; b.classList.add('g5-card-up'); b.innerHTML = '<span class="g5-card-w">' + esc(card.w) + '</span><span class="g5-card-at">' + esc(nameOf(card.at)) + '</span>'; b.setAttribute('aria-label', card.w); }
    function down(ci, b) { b.classList.remove('g5-card-up'); b.innerHTML = '<span class="g5-card-back">?</span>'; b.setAttribute('aria-label', 'card ' + (ci + 1) + ', face down'); }
    function flip(ci, b) {
      if (lock || b.disabled || open.indexOf(ci) >= 0) return;
      face(ci, b); open.push(ci);
      if (open.length < 2) { fb.textContent = 'Now find a word with the same root.'; return; }
      var x = cards[open[0]], y = cards[open[1]];
      if (x.p === y.p) {
        var p = P[x.p];
        if (mine.done.indexOf(x.p) < 0) mine.done.push(x.p);
        save();
        fb.innerHTML = '🧵 <b>' + esc(p.root) + '</b> means ' + esc(p.means) + '. ' + esc(p.why || '');
        open = [];
        setTimeout(function () { var keep = fb.innerHTML; render(); fb.innerHTML = keep; var f = grid.querySelector('button:not([disabled])') || ctrl.querySelector('button'); if (f) f.focus(); }, 650);
      } else {
        mine.miss++; save(); lock = true;
        var px = P[x.p][x.side].w, py = P[y.p][y.side].w;
        fb.textContent = 'Not a pair: ' + px + ' and ' + py + ' have different roots. ' + (G.miss || 'Look for the same few letters inside both words.');
        var a = btns[open[0]], c2 = btns[open[1]], o0 = open[0], o1 = open[1];
        setTimeout(function () { down(o0, a); down(o1, c2); open = []; lock = false; }, 1400);
      }
    }
    render();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* The Year's Map (week 32): a journey/lighting mechanic. A parchment map of the year with five stops, one per
     novel's world, joined by a dotted trail. Each round is a clue for a word built from a root taught in that book's
     unit; three choices. A right answer lights the stop and inks the trail to it; a miss flickers the lantern (no
     setback). DATA game.type 'yearmap', game.stops[{name, place, icon}] (5, in year order),
     game.rounds[{stop, clue, opts[3], ok, why, miss}]; storage 'yearmap.wk<N>' {day: {done[], miss}} */
  function buildYearMap() {
    var G = D.game; if (!G || G.type !== 'yearmap' || !G.rounds || !G.rounds.length || !G.stops) return;
    var wkKey = 'yearmap.wk' + L.week;
    var st = store(wkKey) || {};
    var mine = st[L.day] || { done: [], miss: 0 };
    if (typeof mine.miss !== 'number') mine.miss = 0;
    var N = G.rounds, idx = 0;
    while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game' });
    wrap.innerHTML =
      '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">🗺️</div><div>' +
      '<div class="activity-title">' + esc(G.title || "The Year's Map") + '</div>' +
      '<div class="activity-sub">' + esc(G.sub || 'Word game for this week') + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' });
    wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]);
    if (!mine.done.length) look.open = true;
    body.appendChild(look);
    if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-ymap', role: 'img', 'aria-label': 'A parchment map of the year with five stops joined by a dotted trail, one for each novel. A stop lights up for each right answer.' });
    body.appendChild(scene);
    var stepBox = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' });
    var row = h('div', { 'class': 'g5-race-opts' });
    var ctrl = h('div', { 'class': 'g5-stone-ctrl' });
    var fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' });
    var tally = h('p', { 'class': 'g5-stone-tally' });
    [stepBox, row, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });
    var P = [[85, 195], [200, 115], [310, 190], [420, 110], [525, 170]];
    function lit(si) { for (var i = 0; i < N.length; i++) if (N[i].stop === si && mine.done.indexOf(i) >= 0) return true; return false; }
    function draw(flash) {
      var allDone = 0;
      Object.keys(st).forEach(function (k) { allDone += (st[k].done || []).length; });
      var svg = '<svg viewBox="0 0 610 280" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><radialGradient id="g5ymGlow"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient></defs>' +
        '<rect width="610" height="280" fill="#F3E4C2"/>' +
        '<rect x="8" y="8" width="594" height="264" fill="none" stroke="#B89A62" stroke-width="2" stroke-dasharray="2 4"/>' +
        '<path d="M20,250 Q60,236 110,246 T220,240" fill="none" stroke="#8FB3C9" stroke-width="3" opacity=".5"/>' +
        '<path d="M380,40 Q420,52 470,40 T590,46" fill="none" stroke="#8FB3C9" stroke-width="3" opacity=".5"/>' +
        '<g transform="translate(40,48)" opacity=".7"><circle r="16" fill="none" stroke="#8B6B3A" stroke-width="1.5"/>' +
        '<path d="M0,-14 L4,0 L0,14 L-4,0 Z" fill="#8B6B3A"/><text y="-18" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="#8B6B3A">N</text></g>';
      for (var s = 1; s < P.length; s++) {
        var a = P[s - 1], b = P[s], on = lit(s) && lit(s - 1);
        var mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 30;
        svg += '<path d="M' + a[0] + ',' + a[1] + ' Q' + mx + ',' + my + ' ' + b[0] + ',' + b[1] + '" fill="none" stroke="' + (on ? '#B5651D' : '#B8A27A') +
          '" stroke-width="' + (on ? 4 : 2.5) + '" stroke-dasharray="' + (on ? '0' : '6 6') + '" stroke-linecap="round"/>';
      }
      G.stops.forEach(function (S, i) {
        var p = P[i], on = lit(i), cur = idx < N.length && N[idx].stop === i;
        if (on) svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="34" fill="url(#g5ymGlow)"/>';
        svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="18" fill="' + (on ? '#F5C542' : '#E6D6B0') + '" stroke="' + (cur ? '#0E1C42' : '#8B6B3A') + '" stroke-width="' + (cur ? 3 : 2) + '"' +
          (cur && flash === 'miss' ? ' opacity=".55"' : '') + '/>' +
          '<text x="' + p[0] + '" y="' + (p[1] + 6) + '" text-anchor="middle" font-size="17">' + esc(on ? S.icon : '•') + '</text>' +
          '<text x="' + p[0] + '" y="' + (p[1] + 36) + '" text-anchor="middle" font-family="Georgia,serif" font-size="12" font-weight="700" fill="#4A3418">' + esc(S.place) + '</text>' +
          '<text x="' + p[0] + '" y="' + (p[1] + 50) + '" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-style="italic" fill="#6B5430">' + esc(S.name) + '</text>';
      });
      svg += '</svg>';
      scene.innerHTML = svg;
      tally.textContent = 'Today: ' + mine.done.length + ' of ' + N.length + ' stops lit. This week: ' + allDone + '.';
    }
    function save() { st[L.day] = mine; store(wkKey, st); }
    function shake(b) { b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); }
    function show() {
      fb.textContent = ''; ctrl.innerHTML = ''; row.innerHTML = '';
      if (idx >= N.length) {
        draw();
        stepBox.innerHTML = '<b>The whole map is lit!</b> ' + esc(G.doneLine || 'Five books, one year.');
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Travel again']);
        again.addEventListener('click', function () { mine = { done: [], miss: 0 }; idx = 0; save(); show(); });
        ctrl.appendChild(again); return;
      }
      var S = N[idx], stp = G.stops[S.stop] || {};
      draw();
      stepBox.innerHTML = '<span class="g5-stepn">Stop ' + (idx + 1) + ' of ' + N.length + ': ' + esc(stp.place || '') + '</span> ' + esc(S.clue);
      S.opts.forEach(function (w, k) {
        var b = h('button', { type: 'button', 'class': 'g5-beat g5-race-btn' }, [w]);
        b.addEventListener('click', function () {
          if (k !== S.ok) {
            mine.miss++; save(); draw('miss');
            fb.textContent = '🕯️ The lantern flickers. ' + (S.miss || 'Look for the root in the clue.'); shake(b); return;
          }
          row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          b.classList.add('g5-race-right');
          if (mine.done.indexOf(idx) < 0) mine.done.push(idx);
          save(); draw('lit');
          fb.innerHTML = '✨ <b>' + esc(w) + '</b>: ' + esc(S.why || '');
          var next = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < N.length ? 'On to the next stop →' : 'Light the last stop →']);
          next.addEventListener('click', function () { idx++; while (idx < N.length && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = row.querySelector('button') || ctrl.querySelector('button'); if (f) f.focus(); }, 30); });
          ctrl.appendChild(next);
        });
        row.appendChild(b);
      });
    }
    show();
    var ref = G.after ? activityByTitle(G.after, panel('words')) : null;
    if (ref) afterNode(ref, wrap);
    else { var nw = nextWrap('words'); if (nw) panel('words').insertBefore(wrap, nw); }
  }

  /* ── 13. the Commonplace Book page ─────────────────────────── */
  var NAME_BAD = /\b(ass|butt|poop|fart|stupid|dumb|idiot|hate|kill|sex|damn|hell|crap)\b/i;
  function profileName() { var p = store('profile'); return p && p.name ? p.name : ''; }

  function buildBook() {
    var B = D.book; if (!B) return;
    var all = bookAll();
    var page = all[KEY] || {};
    function persist() {
      page.book = L.bookTitle; page.chapters = L.chapters; page.week = L.week; page.day = L.day;
      page.lesson = L.week + '.' + L.day; page.when = new Date().toISOString().slice(0, 10);
      page.line = B.line && B.line.text; page.lineCite = B.line && B.line.cite;
      page.word = B.word && B.word.w; page.root = B.word && B.word.root; page.means = B.word && B.word.means;
      all = bookAll(); all[KEY] = page;
      var ok = store('book', all);
      status.textContent = ok ? 'Saved on this computer.' : 'Could not save on this computer. Copy your page before you leave.';
      paintRibbon(); paintDone();
    }

    var card = h('section', { 'class': 'g5-page', 'aria-labelledby': 'g5-page-h' });
    var nm = profileName();
    card.innerHTML =
      '<div class="g5-page-marble" aria-hidden="true"></div>' +
      '<div class="g5-page-head"><div class="g5-page-k">My Commonplace Book</div>' +
      '<h2 id="g5-page-h" class="g5-page-h">Page ' + esc(B.page || L.day) + ' · <em>' + esc(L.bookTitle) + '</em>, ' + esc(L.chapters) + '</h2></div>';

    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: B.look || '' })]);
    if (!Object.keys(all).length) look.open = true;
    card.appendChild(look);

    // name, once
    var nameRow = h('div', { 'class': 'g5-name' });
    function paintName() {
      var n = profileName();
      nameRow.innerHTML = '';
      if (n) { nameRow.appendChild(h('p', { 'class': 'g5-owner', text: 'The Commonplace Book of ' + n })); return; }
      var inp = h('input', { type: 'text', maxlength: '24', id: 'g5-name-in', autocomplete: 'given-name' });
      var lab = h('label', { 'for': 'g5-name-in', text: 'Write your first name for the front of your book: ' });
      var go = h('button', { type: 'button', 'class': 'g5-btn g5-btn-small' }, ['Save name']);
      var msg = h('span', { 'class': 'g5-name-msg', 'aria-live': 'polite' });
      go.addEventListener('click', function () {
        var v = inp.value.trim().replace(/[^A-Za-z' -]/g, '');
        if (!v) { msg.textContent = 'Type your first name.'; return; }
        if (NAME_BAD.test(v)) { msg.textContent = 'Please use your real first name.'; return; }
        store('profile', { name: v }); paintName();
      });
      nameRow.appendChild(lab); nameRow.appendChild(inp); nameRow.appendChild(go); nameRow.appendChild(msg);
    }
    paintName(); card.appendChild(nameRow);

    // 1. lines worth keeping
    var s1 = h('div', { 'class': 'g5-pg-sec' });
    s1.innerHTML = '<h3 class="g5-pg-h">1 · Lines worth keeping</h3>';
    s1.appendChild(howLine(B.how1 || { 'do': ['Read the line copied for you.', 'Find a second line in your book.', 'Copy it exactly, with its page number.'] }));
    if (B.line) s1.appendChild(h('blockquote', { 'class': 'g5-quote g5-kept', html: '“' + esc(B.line.text) + '”<cite>' + esc(B.line.cite) + '</cite>' }));
    var ownL = h('label', { 'class': 'g5-lab', 'for': 'g5-own', text: 'A line I chose from ' + (L.chapters || 'today\'s chapters') + ' (copy it exactly):' });
    var own = h('textarea', { id: 'g5-own', 'class': 'g5-ta g5-ta-line', rows: '2' });
    own.value = page.own || '';
    var pgL = h('label', { 'class': 'g5-lab g5-lab-inline', 'for': 'g5-own-pg', text: 'Page number in my book: ' });
    var pg = h('input', { id: 'g5-own-pg', type: 'text', inputmode: 'numeric', maxlength: '4', 'class': 'g5-pg-in' });
    pg.value = page.ownPage || '';
    s1.appendChild(ownL); s1.appendChild(own); s1.appendChild(h('div', {}, [pgL, pg]));
    var whyL = h('label', { 'class': 'g5-lab', 'for': 'g5-why', text: B.prompt || 'Pick one of your two lines. Why does it matter?' });
    var why = h('textarea', { id: 'g5-why', 'class': 'g5-ta', rows: '4' });
    why.value = page.why || '';
    var whyN = h('span', { 'class': 'g5-count' });
    s1.appendChild(whyL); s1.appendChild(why); s1.appendChild(whyN);
    card.appendChild(s1);

    // 2. word of the day
    if (B.word) {
      var s2 = h('div', { 'class': 'g5-pg-sec' });
      s2.innerHTML = '<h3 class="g5-pg-h">2 · Word of the day</h3>' +
        '<p class="g5-wod"><b>' + esc(B.word.w) + '</b> <span class="g5-wod-root">root <i>' + esc(B.word.root) + '</i> = ' + esc(B.word.means) + '</span></p>' +
        (B.word.def ? '<p class="g5-wod-def">' + esc(B.word.def) + '</p>' : '');
      var senL = h('label', { 'class': 'g5-lab', 'for': 'g5-sen', text: 'Write your own sentence with ' + B.word.w + ' (8 or more words). Make it show what the word means.' });
      var sen = h('textarea', { id: 'g5-sen', 'class': 'g5-ta', rows: '2' });
      sen.value = page.sentence || '';
      var senN = h('span', { 'class': 'g5-count' });
      s2.appendChild(senL); s2.appendChild(sen); s2.appendChild(senN);
      card.appendChild(s2);
    }

    // 3. the author's move (RWM days only; carried forward, never asked twice)
    var mimicBox = document.getElementById('journal-rwm-mimic');
    if (B.move && mimicBox) {
      var s3 = h('div', { 'class': 'g5-pg-sec' });
      s3.innerHTML = '<h3 class="g5-pg-h">3 · The author’s move</h3><p class="g5-move">' + esc(B.move) + '</p>';
      var carry = h('blockquote', { 'class': 'g5-carry' });
      var carryNote = h('p', { 'class': 'g5-note', text: 'This is your sentence from the Read Like a Writer “Try It” box. Change it there and it changes here.' });
      function paintCarry() { carry.textContent = mimicBox.value.trim() || '(You have not written your Try It sentence yet. It is in Read Like a Writer, on the Reading tab.)'; page.mimic = mimicBox.value.trim(); }
      paintCarry();
      mimicBox.addEventListener('input', function () { paintCarry(); persist(); });
      s3.appendChild(carry); s3.appendChild(carryNote);
      card.appendChild(s3);
    }

    var foot = h('div', { 'class': 'g5-pg-foot' });
    var status = h('span', { 'class': 'g5-status', 'aria-live': 'polite' });
    var doneMark = h('span', { 'class': 'g5-done' });
    var openB = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['📖 Open my whole book']);
    openB.addEventListener('click', openBook);
    foot.appendChild(doneMark); foot.appendChild(status); foot.appendChild(openB);
    card.appendChild(foot);

    function paintCounts() {
      var n = sentences(why.value);
      whyN.textContent = n >= 2 ? '✓ ' + n + ' sentences' : n + ' of 2 sentences';
      whyN.classList.toggle('ok', n >= 2);
      var sn = card.querySelector('#g5-sen');
      if (sn) { var w = words(sn.value), c = sn.nextElementSibling; c.textContent = w >= 8 ? '✓ ' + w + ' words' : w + ' of 8 words'; c.classList.toggle('ok', w >= 8); }
    }
    function paintDone() {
      var left = [];
      if (words(page.own) < 4) left.push('copy a line you chose');
      if (sentences(page.why) < 2) left.push('write 2 sentences about why it matters');
      if (B.word && words(page.sentence) < 8) left.push('write your word sentence');
      doneMark.innerHTML = left.length ? 'Still to do: ' + esc(left.join('; ')) + '.' : '<b>✓ This page is written.</b>';
      doneMark.classList.toggle('ok', !left.length);
    }
    var t;
    function onType(field, el) { return function () { page[field] = el.value; paintCounts(); clearTimeout(t); t = setTimeout(persist, 350); }; }
    own.addEventListener('input', onType('own', own));
    pg.addEventListener('input', onType('ownPage', pg));
    why.addEventListener('input', onType('why', why));
    var senEl = card.querySelector('#g5-sen'); if (senEl) senEl.addEventListener('input', onType('sentence', senEl));
    paintCounts(); paintDone();

    var p = panel(B.tab || 'reading'), nw = nextWrap(B.tab || 'reading');
    if (nw) p.insertBefore(card, nw); else if (p) p.appendChild(card);
  }

  /* ── 14. the whole book: view, download, print ────────────── */
  function bookText() {
    var all = bookAll(), name = profileName();
    var keys = Object.keys(all).sort(function (a, b) {
      var x = all[a], y = all[b]; return (x.week - y.week) || (x.day - y.day);
    });
    var out = 'MY COMMONPLACE BOOK' + (name ? ' · ' + name : '') + '\n\n';
    var lastBook = '';
    keys.forEach(function (k) {
      var p = all[k];
      if (p.book !== lastBook) { out += '════ ' + p.book + ' ════\n\n'; lastBook = p.book; }
      out += 'Lesson ' + p.lesson + ' · ' + (p.chapters || '') + '\n';
      if (p.line) out += '  Line: “' + p.line + '” (' + (p.lineCite || '') + ')\n';
      if (p.own) out += '  My line: “' + p.own.trim() + '”' + (p.ownPage ? ' (page ' + p.ownPage + ')' : '') + '\n';
      if (p.why) out += '  Why it matters: ' + p.why.trim() + '\n';
      if (p.word) out += '  Word of the day: ' + p.word + ' (' + p.root + ' = ' + p.means + ')\n';
      if (p.sentence) out += '  My sentence: ' + p.sentence.trim() + '\n';
      if (p.mimic) out += '  Author’s move, my try: ' + p.mimic + '\n';
      out += '\n';
    });
    return out;
  }
  var lastFocus = null;
  function openBook() {
    var old = document.querySelector('.g5-modal'); if (old) old.remove();
    lastFocus = document.activeElement;
    var all = bookAll(), name = profileName();
    var keys = Object.keys(all).sort(function (a, b) { return (all[a].week - all[b].week) || (all[a].day - all[b].day); });
    var m = h('div', { 'class': 'g5-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'My Commonplace Book' });
    var inner = h('div', { 'class': 'g5-modal-in' });
    var html = '<div class="g5-page-marble" aria-hidden="true"></div><div class="g5-book-title"><div class="g5-page-k">My Commonplace Book</div><h2>' + (name ? 'The Commonplace Book of ' + esc(name) : 'My Commonplace Book') + '</h2>' +
      '<p class="g5-note">A reader’s book of lines worth keeping, one page for every lesson. You will use it again at the end of the year.</p></div>';
    var lastBook = '';
    if (!keys.length) html += '<p>No pages yet. Your first page is at the bottom of the Reading tab.</p>';
    keys.forEach(function (k) {
      var p = all[k];
      if (p.book !== lastBook) {
        var tp = (D.titlePages || {})[p.book] || {};
        html += '<div class="g5-tp"><h3><em>' + esc(p.book) + '</em></h3>' + (tp.author ? '<p>' + esc(tp.author) + '</p>' : '') + (tp.setting ? '<p class="g5-tp-set">' + esc(tp.setting) + '</p>' : '') + '</div>';
        lastBook = p.book;
      }
      html += '<article class="g5-bp"><h4>Lesson ' + esc(p.lesson) + ' · ' + esc(p.chapters || '') + '</h4>' +
        (p.line ? '<blockquote class="g5-quote">“' + esc(p.line) + '”<cite>' + esc(p.lineCite || '') + '</cite></blockquote>' : '') +
        (p.own ? '<blockquote class="g5-quote g5-mine">“' + esc(p.own.trim()) + '”<cite>' + (p.ownPage ? 'page ' + esc(p.ownPage) : 'my line') + '</cite></blockquote>' : '') +
        (p.why ? '<p>' + esc(p.why) + '</p>' : '') +
        (p.word ? '<p class="g5-wod"><b>' + esc(p.word) + '</b> <span class="g5-wod-root">' + esc(p.root) + ' = ' + esc(p.means) + '</span></p>' : '') +
        (p.sentence ? '<p>' + esc(p.sentence) + '</p>' : '') +
        (p.mimic ? '<p><i>My try at the author’s move:</i> ' + esc(p.mimic) + '</p>' : '') + '</article>';
    });
    inner.innerHTML = html;
    var bar = h('div', { 'class': 'g5-modal-bar' });
    var dl = h('button', { type: 'button', 'class': 'g5-btn' }, ['⬇ Download (.txt)']);
    dl.addEventListener('click', function () {
      var blob = new Blob([bookText()], { type: 'text/plain' });
      var a = h('a', { href: URL.createObjectURL(blob), download: 'my-commonplace-book.txt' }); document.body.appendChild(a); a.click(); a.remove();
    });
    var pr = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['🖨 Print or save as PDF']);
    pr.addEventListener('click', function () {
      var w = window.open('', '_blank'); if (!w) return;
      w.document.write('<!doctype html><meta charset="utf-8"><title>My Commonplace Book</title><style>body{font:16px/1.6 Georgia,serif;max-width:680px;margin:30px auto;padding:0 20px;color:#2B2118}blockquote{border-left:3px solid #C8A850;margin:10px 0;padding:4px 12px;font-style:italic}cite{display:block;font-size:13px;font-style:normal;color:#6B5E4E}.g5-tp{margin:24px 0 8px;border-top:2px solid #2B2118;padding-top:10px}.g5-bp{page-break-inside:avoid;border-bottom:1px solid #E5D8BD;padding:8px 0}.g5-page-marble,.g5-modal-bar{display:none}</style>' + inner.innerHTML);
      w.document.close(); w.focus(); w.print();
    });
    var cl = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost g5-close', 'aria-label': 'Close my book' }, ['Close ✕']);
    function close() { m.remove(); document.removeEventListener('keydown', key); if (lastFocus) lastFocus.focus(); }
    function key(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = m.querySelectorAll('button, a[href]'); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    cl.addEventListener('click', close);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    document.addEventListener('keydown', key);
    bar.appendChild(dl); bar.appendChild(pr); bar.appendChild(cl);
    inner.insertBefore(bar, inner.firstChild);
    m.appendChild(inner); document.body.appendChild(m);
    dl.focus();
  }
  window.openCommonplaceBook = openBook;


  /* ── 14. Pilot-review fixes (Nov 10 2026), from the G3 ELA review,
     applied ahead of G5's: a new tab starts at the top; 👆 on every
     button that does something (it taps now and then, so the eye goes
     there); a key line under the header; Opti's "How to use your
     lesson" video in a Start here drawer at the very top. ───────── */
  function navTabTop() {
    if (typeof window.switchTab !== 'function' || window.switchTab._navTop) return;
    var inner = window.switchTab;
    var f = function () {
      var r = inner.apply(this, arguments);
      var t = document.getElementById('pageTop');
      try { if (t) t.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0); } catch (e) { window.scrollTo(0, 0); }
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage(JSON.stringify({ subject: 'lti.scrollToTop' }), '*');
          window.parent.postMessage({ subject: 'lti.scrollToTop' }, '*');
        }
      } catch (e) {}
      return r;
    };
    f._navTop = true; window.switchTab = f;
  }
  var NAV_TAP = 'button.dol-check-btn, button.fillin-check-btn, button.tab-next-btn, button.g5-hint-b, button.g5-btn, button.gathered-btn';
  function navTaps() {
    document.querySelectorAll(NAV_TAP).forEach(function (b) {
      if (b.querySelector('.nav-hand')) return;
      var t = b.firstChild;
      if (t && t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/^\s*(?:\p{Extended_Pictographic}️?\s*)+/u, '');
      var hd = document.createElement('span'); hd.className = 'nav-hand'; hd.setAttribute('aria-hidden', 'true'); hd.textContent = '👆';
      b.insertBefore(hd, b.firstChild);
    });
    // the book-words drawer keeps its ▸ arrow in ::before, so its hand is a real span
    document.querySelectorAll('.g5-extra > summary').forEach(function (sm) {
      if (sm.querySelector('.nav-hand')) return;
      var hd = document.createElement('span'); hd.className = 'nav-hand'; hd.setAttribute('aria-hidden', 'true'); hd.textContent = '👆 ';
      sm.insertBefore(hd, sm.firstChild);
    });
  }
  function navKeyAndStart() {
    var hdr = document.querySelector('.header'); if (!hdr || document.querySelector('.nav-key')) return;
    var k = h('div', { 'class': 'nav-key' });
    k.innerHTML = '<span><b>👆</b> You can tap it.</span><span><b>🔊</b> You can listen.</span><span><b class="nav-dot">dotted word</b> Point to it (or tap it) to see what it means.</span>';
    afterNode(hdr, k);
    var src = window.NAV_HOWTO_SRC || 'assets/video/g5ela-howto-v2.mp4';
    var poster = window.NAV_HOWTO_POSTER || 'assets/video/g5ela-howto.jpg';
    var owl = window.NAV_OWL || 'assets/companions/owl.png';
    var card = document.createElement('details'); card.className = 'nav-start';
    card.innerHTML = '<summary class="nav-start-bar"><span class="nav-start-play" aria-hidden="true">▶</span>' +
      '<span class="nav-start-txt"><span class="nav-start-k">Start here</span>' +
      '<span class="nav-start-t">Watch how to use your lesson · 1 minute</span></span>' +
      '<span class="nav-start-face" aria-hidden="true"><img src="' + owl + '" alt="" onerror="this.remove()"></span>' +
      '<span class="nav-start-chev" aria-hidden="true">▾</span></summary>' +
      '<div class="nav-howto"><video class="nav-howto-v" controls preload="metadata" playsinline></video></div>';
    var v = card.querySelector('video');
    v.poster = poster; v.src = src;
    v.addEventListener('play', function () { if (nowPlaying) { try { nowPlaying.pause(); } catch (e) {} } });
    card.addEventListener('toggle', function () { if (!card.open) { try { v.pause(); } catch (e) {} } });
    afterNode(k, card);
  }
  function buildNav() {
    document.documentElement.classList.add('nav-fixes');
    navTabTop(); navKeyAndStart(); navTaps();
    if (window.MutationObserver) {
      var t = null;
      new MutationObserver(function () { clearTimeout(t); t = setTimeout(navTaps, 60); }).observe(document.body, { childList: true, subtree: true });
    }
  }

  /* ── 15. Hear the word: 🔊 beside each vocabulary word (Nov 2026).
     One recording per word, course-wide: assets/audio/words/g5ela-word-<word>.mp3.
     A word with no recording (e.g. Choctaw words, on purpose) gets no button.
     Cards, word bank, match words and use-it lines only: not inside book
     sentences (clutter) and not on the fill-in (it would give the answer away). ── */
  function wordSlug(w) { return String(w).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function wordUrl(w) { return clip('assets/audio/words/g5ela-word-' + wordSlug(w) + '.mp3'); }
  function sayBtn(word) {
    var b = h('button', { type: 'button', 'class': 'g5-say', hidden: 'hidden', 'aria-label': 'Hear the word ' + word, title: 'Hear the word' }, ['🔊']);
    b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); play(wordUrl(word), b); });
    fileExists(wordUrl(word), function (ok) { if (ok) b.hidden = false; });
    return b;
  }
  function firstText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return n;
    return null;
  }
  function buildWordSay() {
    var act = activityByTitle('Vocabulary', panel('words')); if (!act) return;
    function add(el, word) {
      if (!el || !word || el.querySelector(':scope > .g5-say')) return;
      el.appendChild(sayBtn(word.trim()));
    }
    act.querySelectorAll('.fc-word').forEach(function (el) { add(el, el.textContent); });
    act.querySelectorAll('.vocab-bank strong').forEach(function (el) { add(el, el.textContent); });
    act.querySelectorAll('.match-item.is-word').forEach(function (el) { add(el, el.textContent); });
    act.querySelectorAll('.vocab-use-item > div:first-child').forEach(function (el) {
      var t = firstText(el); if (!t) return;
      if (el.querySelector('.g5-say')) return;
      var b = sayBtn(t.nodeValue.trim()); el.insertBefore(b, t.nextSibling);
    });
  }

  /* ── section icons: one hand-drawn set (assets/icons/*.png) in every activity circle ──
     Matched on the activity title; the emoji in front of the title goes (the icon replaces it).
     A missing file leaves the original circle exactly as it was. */
  var ICONS = [[/Good Readers/i, 'lens'], [/Daily Oral/i, 'dol'], [/Morpholog/i, 'morphology'], [/Vocabular/i, 'vocabulary'],
    [/(Chapter|Craft|Research|Story) Thinking/i, 'chapter'], [/Chapter Introduction|^\W*Reading/i, 'reading'], [/Poetry|By Heart/i, 'poetry'],
    [/Spelling/i, 'spelling'], [/Virtue/i, 'virtue'], [/Writer|Writing Connection/i, 'writing'], [/Grammar/i, 'grammar']];
  function buildIcons() {
    document.querySelectorAll('.activity > .activity-head').forEach(function (hd) {
      var num = hd.querySelector('.activity-num'), t = hd.querySelector('.activity-title');
      if (!num || !t || num.querySelector('.g5-ico')) return;
      var name = 'compass';
      for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(t.textContent)) { name = ICONS[i][1]; break; }
      var img = new Image();
      img.className = 'g5-ico'; img.alt = ''; img.setAttribute('aria-hidden', 'true');
      img.onload = function () {
        num.setAttribute('data-g5-was', num.innerHTML);
        num.innerHTML = ''; num.appendChild(img); num.classList.add('g5-ico-num');
        var tn = t.firstChild;
        while (tn && tn.nodeType !== 3) tn = tn.nextSibling;
        if (tn && tn.nodeType === 3) {
          var stripped = tn.nodeValue.replace(/^[\s☀-➿️‍]*(?:[\uD83C-\uD83E][\uDC00-\uDFFF][️‍]*)*\s*/, '');
          if (stripped !== tn.nodeValue) { t.setAttribute('data-g5-was', tn.nodeValue); tn.nodeValue = stripped; }
        }
      };
      img.src = 'assets/icons/' + name + '.png';
    });
  }

  /* ── the reading lens: What Good Readers Do becomes a choice that follows the student ──
     The lenses ARE the page's own "How to Do It" steps (scope-and-sequence content untouched):
     <strong>name:</strong> tip. The student taps one; it shows as a bookmark on the later tabs and
     comes back as one short line at the end of Chapter Thinking (added to My Work). */
  function buildLens() {
    var act = activityByTitle('What Good Readers Do'); if (!act) return;
    var kc = null;
    act.querySelectorAll('.key-concept').forEach(function (k) { if (!kc && /How to Do It/i.test(k.textContent) && k.querySelector('ol li strong')) kc = k; });
    if (!kc) return;
    var lenses = [];
    kc.querySelectorAll('ol > li').forEach(function (li) {
      var st = li.querySelector('strong'); if (!st) return;
      var name = st.textContent.replace(/[:\s]+$/, '').trim();
      var tip = li.textContent.slice(li.textContent.indexOf(st.textContent) + st.textContent.length).trim();
      lenses.push({ name: name, tip: tip });
    });
    if (lenses.length < 2) return;
    kc.hidden = true; kc.classList.add('g5-lens-src');
    act.querySelectorAll('.thinking-stop').forEach(function (n) { n.hidden = true; n.style.display = 'none'; n.classList.add('g5-lens-src'); });

    var pick = store(KEY + '.lens');
    var box = h('div', { 'class': 'g5-lens' });
    box.innerHTML = '<div class="g5-lens-hero" aria-hidden="true"></div>' +
      '<div class="g5-lens-h">Choose your reading lens</div>' +
      '<p class="g5-lens-sub">' + (D.readnow ? 'Tap one. Keep it in mind as you work today.' : 'Tap one. You will read today’s chapters through it.') + '</p>';   // no-chapter days (readnow) don't mention chapters
    var hero = new Image(); hero.alt = '';
    hero.onload = function () { box.querySelector('.g5-lens-hero').appendChild(hero); box.classList.add('has-hero'); };
    hero.src = 'assets/icons/lens-hero.jpg';
    var row = h('div', { 'class': 'g5-lens-row', role: 'group', 'aria-label': 'Reading lenses' });
    var said = h('div', { 'class': 'g5-lens-said', 'aria-live': 'polite' });
    lenses.forEach(function (L2, i) {
      var b = h('button', { type: 'button', 'class': 'g5-lens-card', 'aria-pressed': 'false' });
      b.innerHTML = '<span class="g5-lens-n">' + (i + 1) + '</span><span class="g5-lens-name">' + esc(L2.name) + '</span><span class="g5-lens-tip">' + esc(L2.tip) + '</span>';
      b.addEventListener('click', function () { choose(i); });
      row.appendChild(b);
    });
    box.appendChild(row); box.appendChild(said);
    kc.parentNode.insertBefore(box, kc);

    /* the bookmark on every tab after the lens's own tab. Placed at paint time, not now:
       onestep.js moves What Good Readers Do to Warm-Up after this layer runs. */
    var marks = [];
    function placeMarks() {
      /* one bookmark only, at the top of the Chapter Introduction box (Bethany, Nov 12 2026) */
      marks.forEach(function (m) { m.remove(); }); marks = [];
      var ci = activityByTitle('Chapter Introduction') || activityByTitle('Today’s Passage'); if (!ci) return;   // weeks 16 and 17 print the passage on the page
      var body = ci.querySelector(':scope > .activity-body') || ci;
      var m = h('div', { 'class': 'g5-lens-mark' });
      var first = body.querySelector(':scope > .os-todo') || body.querySelector(':scope > .g5-do');
      if (first) afterNode(first, m); else body.insertBefore(m, body.firstChild);
      marks.push(m);
    }
    /* one line at the end of Chapter Thinking */
    var ct = activityByTitle('Chapter Thinking') || activityByTitle('Craft Thinking') || activityByTitle('Research Thinking') || activityByTitle('Story Thinking'), use = null, ta = null;
    if (ct) {
      var body = ct.querySelector(':scope > .activity-body') || ct;
      use = h('div', { 'class': 'g5-lens-use' });
      use.innerHTML = '<div class="g5-lens-use-h">🔍 Through your lens</div><p class="g5-lens-use-q"></p>';
      ta = h('textarea', { 'class': 'journal-box g5-lens-ta', id: 'journal-lens', rows: '3',
        placeholder: 'Through my lens, I noticed…' });
      ta.value = store(KEY + '.lensNote') || '';
      ta.addEventListener('input', function () { store(KEY + '.lensNote', ta.value); if (typeof window.gatherAnswers === 'function') window.gatherAnswers(); });
      use.appendChild(ta);
      body.appendChild(use);
    }
    function goHome() {
      var home = box.closest('.tab-panel');
      if (home && typeof window.switchTab === 'function') window.switchTab(home.id.replace(/^tab-/, ''));
      setTimeout(function () { box.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); }, 60);
    }
    function paint() {
      var L2 = typeof pick === 'number' ? lenses[pick] : null;
      row.querySelectorAll('.g5-lens-card').forEach(function (b, j) { b.setAttribute('aria-pressed', j === pick ? 'true' : 'false'); });
      placeMarks();
      said.innerHTML = L2 ? '<b>Your lens today:</b> ' + esc(L2.name) + '. Keep it in mind as you read. You will use it at the end of the lesson.' : '';
      marks.forEach(function (m) {
        m.hidden = false;
        m.innerHTML = L2
          ? '<span class="g5-lens-mark-ico" aria-hidden="true"></span><span><b>Your lens:</b> ' + esc(L2.name) + '<span class="g5-lens-mark-tip">' + esc(L2.tip) + '</span></span><button type="button" class="g5-lens-change">Change</button>'
          : '<span class="g5-lens-mark-ico" aria-hidden="true"></span><span><b>Pick your reading lens first.</b></span><button type="button" class="g5-lens-change">Go pick</button>';
        m.querySelector('button').addEventListener('click', goHome);
      });
      if (use) {
        use.querySelector('.g5-lens-use-q').innerHTML = L2
          ? 'Your lens was <b>' + esc(L2.name) + '</b>. In 1 or 2 sentences, tell what it helped you notice ' + (D.readnow ? 'today.' : 'in today’s chapters.')
          : 'First pick a reading lens in What Good Readers Do. Then tell what it helped you notice.';
      }
      if (typeof window.gatherAnswers === 'function') try { window.gatherAnswers(); } catch (e) {}
    }
    function choose(i) { pick = i; store(KEY + '.lens', i); paint(); }
    window.addEventListener('load', function () { setTimeout(paint, 900); });   /* after onestep.js (load + 400 ms) moves the activity */

    /* My Work: add the lens and the line to the gathered answers */
    var orig = window.gatherAnswers;
    if (typeof orig === 'function' && !orig.__g5lens) {
      var wrapped = function () {
        var r = orig.apply(this, arguments);
        var out = document.getElementById('gatheredOutput');
        if (out && typeof pick === 'number') {
          out.value += '\n🔍 MY READING LENS\n────────────────────────────────\nLens: ' + lenses[pick].name + '\n' +
            ((ta && ta.value.trim()) || '(no answer)') + '\n';
        }
        return r;
      };
      wrapped.__g5lens = true; window.gatherAnswers = wrapped;
    }
    paint();
  }

  /* ── the year board: one painted path, one space per week, Mr. Johnson walks it ──
     Replaces the page's old chapter tracker on the Reading tab. The art is
     assets/maps/year-board.jpg; BOARD.spaces are measured off it in PATH order
     (tools/g5sparkle/measure_board.py), so a repaint means re-measuring.
     Weeks before this lesson's week count as travelled. Books not reached yet
     lie quiet: colour drained, paper veiled. */
  var BOARD = {
    src: 'assets/maps/year-board.jpg', w: 1536, h: 1024, r: 33,
    spaces: [[212,216],[312,214],[412,214],[508,212],[608,212],[1118,214],[1216,212],[1316,212],[1346,478],[1262,478],[1176,478],[1094,478],[1006,476],[920,476],[382,476],[294,478],[200,476],[206,702],[302,706],[402,706],[494,708],[588,708],[682,710],[778,710],[1366,956],[1276,954],[1186,956],[1090,956],[996,956],[902,956],[392,956],[300,958]],
    books: [
      { t: 'The Witch of Blackbird Pond', weeks: [1, 5],   ink: '#7F9A55', rect: [140, 40, 560, 170] },
      { t: 'Johnny Tremain',              weeks: [6, 8],   ink: '#B5573F', rect: [1030, 0, 506, 190] },
      { t: 'Carry On, Mr. Bowditch',      weeks: [9, 14],  ink: '#4C5F96', rect: [790, 280, 700, 180] },
      { t: 'Writer’s Workshop',      weeks: [15, 17], ink: '#C9962F', rect: [20, 280, 480, 180] },
      { t: 'How I Became a Ghost',        weeks: [18, 24], ink: '#4F8C7E', rect: [80, 510, 760, 170] },
      { t: 'By the Great Horn Spoon!',    weeks: [25, 30], ink: '#D07A2C', rect: [780, 770, 720, 170] },
      { t: 'Journey’s End',          weeks: [31, 32], ink: '#8C6FA6', rect: [120, 770, 420, 160] }
    ]
  };
  function bookOfWeek(w) { for (var i = 0; i < BOARD.books.length; i++) if (w >= BOARD.books[i].weeks[0] && w <= BOARD.books[i].weeks[1]) return BOARD.books[i]; return BOARD.books[0]; }
  function buildBoard() {
    if (typeof L.week !== 'number' || L.week < 1 || L.week > 32) return;
    var rp = panel('reading'); if (!rp) return;
    var old = rp.querySelector('.tracker-card');
    var B = BOARD, cur = L.week, here = B.spaces[cur - 1]; if (!here) return;
    var card = h('div', { 'class': 'g5-board' });
    card.innerHTML = '<div class="g5-board-head"><div class="g5-card-k">My reading journey</div>' +
      '<div class="g5-board-t">Week ' + cur + ' of 32 · <em>' + esc(bookOfWeek(cur).t) + '</em></div></div>';
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + B.w + ' ' + B.h); svg.setAttribute('class', 'g5-board-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Year map. You are on week ' + cur + ' of 32, in ' + bookOfWeek(cur).t + '.');
    var s = '<defs><filter id="g5bUnread" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.12"/></filter>' +
      '<filter id="g5bSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>' +
      '<clipPath id="g5bFace"><circle cx="0" cy="0" r="52"/></clipPath>';
    B.books.forEach(function (b, i) {
      var r = b.rect;
      s += '<mask id="g5bM' + i + '" maskUnits="userSpaceOnUse" x="0" y="0" width="' + B.w + '" height="' + B.h + '">' +
        '<rect x="' + (r[0] + 6) + '" y="' + (r[1] + 6) + '" width="' + (r[2] - 12) + '" height="' + (r[3] - 12) + '" rx="26" fill="#fff" filter="url(#g5bSoft)"/></mask>';
    });
    s += '</defs><image id="g5bImg" href="' + B.src + '" x="0" y="0" width="' + B.w + '" height="' + B.h + '"/>';
    B.books.forEach(function (b, i) {
      if (cur >= b.weeks[0]) return;
      var r = b.rect;
      s += '<g mask="url(#g5bM' + i + ')"><use href="#g5bImg" filter="url(#g5bUnread)"/>' +
        '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="#FBF3DF" opacity=".42"/></g>';
    });
    /* book titles: a cream label under each book's own spaces */
    B.books.forEach(function (b) {
      var xs = [], ys = [];
      for (var w = b.weeks[0]; w <= b.weeks[1]; w++) { xs.push(B.spaces[w - 1][0]); ys.push(B.spaces[w - 1][1]); }
      var cx = (Math.min.apply(0, xs) + Math.max.apply(0, xs)) / 2, cy = Math.max.apply(0, ys) + 62;
      if (cy + 18 > B.h) cy = Math.min.apply(0, ys) - 56;   /* bottom row: label above the spaces */
      var reached = cur >= b.weeks[0], tw = 16 + b.t.length * 11.5;
      s += '<g opacity="' + (reached ? 1 : .6) + '"><rect x="' + (cx - tw / 2) + '" y="' + (cy - 20) + '" width="' + tw + '" height="34" rx="17" fill="#FFF8E9" stroke="' + b.ink + '" stroke-width="2"/>' +
        '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-family="Libre Baskerville,Georgia,serif" font-size="19" font-style="italic" fill="#3A2C1E">' + esc(b.t) + '</text></g>';
    });
    B.spaces.forEach(function (p, i) {
      var w = i + 1, ink = bookOfWeek(w).ink;
      if (w < cur) {
        s += '<g><title>Week ' + w + ' · done</title><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + B.r + '" fill="' + ink + '" opacity=".9"/>' +
          '<path d="M' + (p[0] - 12) + ' ' + p[1] + ' l8 9 16 -18" stroke="#FFF8E9" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
      } else if (w === cur) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (B.r + 7) + '" fill="none" stroke="#C7922C" stroke-width="6"/>';
      } else {
        s += '<g><title>Week ' + w + '</title><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (B.r + 1) + '" fill="#FBF3DF" opacity=".55"/></g>';
      }
    });
    /* today's space: the gold ring and the lesson tag (no portrait on the map, Bethany Nov 12 2026) */
    var mx = here[0], my = here[1];
    var label = 'LESSON ' + L.week + '.' + (typeof L.day === 'number' ? L.day : 4), bw = 22 + label.length * 11;
    var bx = Math.max(8, Math.min(B.w - bw - 8, mx - bw / 2)); my = my - 66;   /* tag sits just above the ring */
    s += '<rect x="' + bx + '" y="' + (my - 19) + '" width="' + bw + '" height="38" rx="19" fill="#8B3A20"/>' +
      '<text x="' + (bx + bw / 2) + '" y="' + (my + 7) + '" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="19" fill="#FFF8E9">' + label + '</text>';
    svg.innerHTML = s;
    card.appendChild(svg);
    card.appendChild(h('p', { 'class': 'g5-board-note', text: 'Every colored space is one week. The gold ring shows where you are, all the way to Finish.' }));
    if (old) { old.hidden = true; old.style.display = 'none'; old.classList.add('g5-board-old'); }
    rp.insertBefore(card, rp.firstChild);   /* back at the top of Reading (Bethany, Nov 12 2026) */
  }

  /* ── today's reading, said plainly at the top of the Reading tab, with the tab's order:
     the card lists the jobs in order and each job gets a matching "Step N" chip, so a student
     always knows what comes first (Bethany, Nov 12 2026: read first, or the courage activity first?) ── */
  function buildReadNow() {
    var rp = panel('reading'); if (!rp || !L.chapters || rp.querySelector('.g5-readnow')) return;
    var card = h('div', { 'class': 'g5-readnow' });
    card.innerHTML = '<div class="g5-readnow-ico" aria-hidden="true"></div><div class="g5-readnow-main"><div class="g5-readnow-k">Today’s reading</div>' +
      '<div class="g5-readnow-t">' + (D.readnow && D.readnow.text ? esc(D.readnow.text) : 'Read <b>' + esc(L.chapters) + '</b> of <em>' + esc(L.bookTitle) + '</em> in your book.') + '</div>' +
      '<div class="g5-readnow-s">On this tab, in order:</div><ol class="g5-readnow-steps"></ol></div>';
    var li = rp.querySelector(':scope > .g5-listen');
    if (li) afterNode(li, card); else rp.insertBefore(card, rp.firstChild);
    function paintSteps() {
      var ol = card.querySelector('.g5-readnow-steps'); ol.innerHTML = '';
      rp.querySelectorAll('[data-g5-step]').forEach(function (c) { c.removeAttribute('data-g5-step'); });
      var n = 0;
      Array.prototype.forEach.call(rp.children, function (el) {
        if (el.offsetParent === null && getComputedStyle(el).display === 'none') return;
        var label = null, host = null, t;
        if (el.classList.contains('activity')) {
          t = (el.querySelector('.activity-title') || el).textContent;
          host = el.querySelector('.activity-title');
          if (/Chapter Introduction|Today’s Passage/i.test(t)) label = D.readnow && D.readnow.step ? esc(D.readnow.step) : '<b>Read ' + esc(L.chapters) + '</b> in your book';
          else if (/Virtue/i.test(t)) label = 'Learn the virtue: <b>' + esc(t.replace(/^\W*Virtue Watch:?\s*/i, '').trim().toLowerCase()) + '</b> (before you read)';
          else label = esc(t.replace(/^[^A-Za-z]+/, '').trim());
        } else if (el.classList.contains('g5-virtue')) {
          host = el.querySelector('.g5-virtue-t'); label = 'Virtue Watch: <b>' + esc(host.textContent) + '</b> (after you read)';
        } else if (el.classList.contains('rwm-box')) {
          host = el.querySelector('.rwm-header'); label = 'The <b>Read Like a Writer</b> box';
        }
        if (!label || !host) return;
        n++;
        ol.insertAdjacentHTML('beforeend', '<li>' + label + '</li>');
        host.setAttribute('data-g5-step', n);   /* drawn by CSS, so it never becomes part of the title text */
      });
      card.querySelector('.g5-readnow-s').hidden = n < 2; ol.hidden = n < 2;
    }
    paintSteps();
    window.addEventListener('load', function () { setTimeout(paintSteps, 1000); });   /* after onestep.js has moved things */
  }

  /* ── Virtue Watch, active: the page's own Virtue Watch introduces the virtue; after the
     reading, one short job at the end of the Reading tab. The kind changes across the week
     (DATA.virtue.kind): sort (Courage or not?), log (tap the bravest moment + one line),
     meter (slide how brave, one line, then Mr. Johnson's take), best (bravest of the week).
     The week's answers are kept together (oao.g5ela.virtue.wk<NN>) and go into My Work. */
  function buildVirtue() {
    var V = D.virtue; if (!V || !V.kind) return;
    var rp = panel(V.tab || 'reading'); if (!rp) return;
    var wkKey = 'virtue.wk' + L.week, all = store(wkKey) || {}, mine = all[L.day] || {};
    function save() { all[L.day] = mine; store(wkKey, all); if (typeof window.gatherAnswers === 'function') try { window.gatherAnswers(); } catch (e) {} }
    var Name = V.name.charAt(0).toUpperCase() + V.name.slice(1);
    var card = h('div', { 'class': 'g5-card g5-virtue' });
    card.innerHTML = '<div class="g5-virtue-head"><span class="g5-virtue-ico" aria-hidden="true"></span><div>' +
      '<div class="g5-card-k">Virtue Watch · after you read</div><div class="g5-virtue-t">' + esc(V.title) + '</div></div></div>' +
      (V.intro ? '<p class="g5-virtue-intro">' + esc(V.intro) + '</p>' : '');
    function lineBox(ph) {
      var ta = h('textarea', { 'class': 'journal-box g5-virtue-ta', rows: '2', placeholder: ph || 'It took ' + V.name + ' because…' });
      ta.value = mine.why || '';
      ta.addEventListener('input', function () { mine.why = ta.value; save(); });
      return ta;
    }
    function choiceList(opts, onPick) {
      var g = h('div', { 'class': 'g5-virtue-opts', role: 'group' });
      opts.forEach(function (o, i) {
        var b = h('button', { type: 'button', 'class': 'g5-virtue-opt', 'aria-pressed': mine.pick === i ? 'true' : 'false' }, [o.t]);
        b.addEventListener('click', function () {
          mine.pick = i; mine.pickText = o.t;
          g.querySelectorAll('.g5-virtue-opt').forEach(function (x, j) { x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
          save(); onPick && onPick(i);
        });
        g.appendChild(b);
      });
      return g;
    }
    if (V.kind === 'sort') {
      mine.sort = mine.sort || {};
      V.items.forEach(function (it, i) {
        var row = h('div', { 'class': 'g5-virtue-row' });
        row.appendChild(h('p', { 'class': 'g5-virtue-moment', text: it.t }));
        var btns = h('div', { 'class': 'g5-virtue-btns' }), fb = h('p', { 'class': 'g5-virtue-fb', 'aria-live': 'polite' });
        [[true, Name], [false, 'Not ' + V.name]].forEach(function (pair) {
          var b = h('button', { type: 'button', 'class': 'g5-btn g5-virtue-sortbtn' }, [pair[1]]);
          b.addEventListener('click', function () { mine.sort[i] = pair[0]; paintRow(); save(); });
          btns.appendChild(b);
        });
        function paintRow() {
          var a = mine.sort[i]; if (a === undefined) return;
          var right = a === it.ok;
          btns.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-pressed', (j === 0) === a ? 'true' : 'false'); });
          fb.className = 'g5-virtue-fb ' + (right ? 'ok' : 'no');
          fb.textContent = (right ? '✓ Yes. ' : 'Look again. ') + it.why;
        }
        row.appendChild(btns); row.appendChild(fb); card.appendChild(row); paintRow();
      });
    } else if (V.kind === 'log' || V.kind === 'best') {
      if (V.kind === 'best') {
        var past = [];
        Object.keys(all).sort().forEach(function (d) { if (+d !== L.day && all[d] && (all[d].pickText || all[d].why)) past.push(all[d]); });
        if (past.length) {
          var lg = h('div', { 'class': 'g5-virtue-log' }, [h('div', { 'class': 'g5-virtue-log-h', text: 'Your Virtue log this week' })]);
          past.forEach(function (x) { lg.appendChild(h('p', { text: (x.pickText ? x.pickText + ' ' : '') + (x.why ? '“' + x.why.trim() + '”' : '') })); });
          card.appendChild(lg);
        }
      }
      card.appendChild(choiceList(V.options));
      card.appendChild(h('p', { 'class': 'g5-virtue-q', text: V.line || 'Finish the sentence.' }));
      card.appendChild(lineBox(V.placeholder));
    } else if (V.kind === 'meter') {
      card.appendChild(h('p', { 'class': 'g5-virtue-moment', text: V.moment }));
      card.appendChild(h('p', { 'class': 'g5-virtue-q', text: V.ask }));
      var lab = V.scale || ['Not brave', 'A little brave', 'Somewhat brave', 'Brave', 'Very brave'];
      var wrap = h('div', { 'class': 'g5-virtue-meter' });
      var sl = h('input', { type: 'range', min: '1', max: String(lab.length), step: '1', value: String(mine.score || 3), 'aria-label': V.ask });
      var out = h('div', { 'class': 'g5-virtue-meter-out', 'aria-live': 'polite' });
      var take = h('div', { 'class': 'g5-virtue-take', hidden: 'hidden' });
      take.innerHTML = '<img src="assets/companions/mason-v2.jpg" alt="" class="g5-virtue-take-av"><p></p>';
      take.querySelector('p').textContent = V.take;
      function paintM() { out.textContent = lab[(+sl.value) - 1]; }
      sl.addEventListener('input', function () { mine.score = +sl.value; mine.scoreLabel = lab[mine.score - 1]; paintM(); take.hidden = false; save(); });
      wrap.appendChild(sl); wrap.appendChild(out);
      var ends = h('div', { 'class': 'g5-virtue-ends' }, [h('span', { text: lab[0] }), h('span', { text: lab[lab.length - 1] })]);
      card.appendChild(wrap); card.appendChild(ends); paintM();
      card.appendChild(h('p', { 'class': 'g5-virtue-q', text: V.line }));
      card.appendChild(lineBox(V.placeholder));
      card.appendChild(take);
      if (mine.score) take.hidden = false;
    }
    /* after the Quick check if there is one, else after the reading activity */
    var checks = rp.querySelectorAll(':scope > .g5-check'), at = checks.length ? checks[checks.length - 1] : activityByTitle('Chapter Introduction', rp) || activityByTitle('Today’s Passage', rp);
    if (at) afterNode(at, card); else { var nx = rp.querySelector(':scope > .tab-next-wrap'); rp.insertBefore(card, nx); }

    var orig = window.gatherAnswers;
    if (typeof orig === 'function' && !orig.__g5virtue) {
      var wrapped = function () {
        var r = orig.apply(this, arguments), o = document.getElementById('gatheredOutput');
        if (o) {
          var t = '';
          if (V.kind === 'sort') V.items.forEach(function (it, i) { if (mine.sort && mine.sort[i] !== undefined) t += (mine.sort[i] === it.ok ? '✅ ' : '⬜ ') + it.t + '\n'; });
          else {
            if (mine.pickText) t += 'Moment: ' + mine.pickText + '\n';
            if (mine.scoreLabel) t += 'Rating: ' + mine.scoreLabel + '\n';
            t += (mine.why && mine.why.trim()) || '(no answer)';
            t += '\n';
          }
          if (t) o.value += '\n🏮 VIRTUE WATCH: ' + Name.toUpperCase() + '\n────────────────────────────────\n' + t;
        }
        return r;
      };
      wrapped.__g5virtue = true; window.gatherAnswers = wrapped;
    }
  }

  /* ── the compact banner (Bethany, Nov 12 2026: "match the condensed version", as in G3/G4 buildTop) ──
     One navy row: the Optima logo, the title, a meta line (Lesson · Week), a 🔊 Read aloud pill that opens
     the page's own read-aloud player, and an ⓘ Lesson details pill holding the unit/week/reading/focus
     cells and the standards. Nothing is deleted: the original nodes are moved or hidden, so the lesson's
     own scripts keep working. Logo and navy color stay. */
  function buildTop() {
    var header = document.querySelector('.header'); if (!header || header.classList.contains('g5-hd')) return;
    var root = document.documentElement;
    root.classList.add('g5-top'); header.classList.add('g5-hd');
    var title = header.querySelector('.header-title'), badge = header.querySelector('.header-badge-text');
    var meta = h('div', { 'class': 'g5-hd-meta' }), bits = [];
    if (badge && badge.textContent.trim()) bits.push('<b>' + esc(badge.textContent.trim()) + '</b>');
    if (L.week) bits.push('Week ' + L.week);
    meta.innerHTML = bits.join(' · ');
    if (title) title.appendChild(meta);
    var tools = h('div', { 'class': 'g5-hd-tools' }); header.appendChild(tools);
    var after = header;
    var panels = [];
    function pnl() { var pn = h('div', { 'class': 'g5-hd-panel' }); afterNode(after, pn); after = pn; panels.push(pn); return pn; }
    /* the panels open right under the banner, above the key line and Start here (built later) */
    function placePanels() { var a = header; panels.forEach(function (pn) { afterNode(a, pn); a = pn; }); }
    setTimeout(placePanels, 0);
    window.addEventListener('load', function () { setTimeout(placePanels, 950); });
    function pill(label, pn) {
      var b = h('button', { type: 'button', 'class': 'g5-pill', 'aria-expanded': 'false', html: label });
      b.addEventListener('click', function () {
        var open = !pn.classList.contains('open');
        document.querySelectorAll('.g5-hd-panel.open').forEach(function (x) { x.classList.remove('open'); });
        document.querySelectorAll('.g5-pill[aria-expanded="true"]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
        if (open) { pn.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
      });
      tools.appendChild(b); return b;
    }
    var ra = document.getElementById('optima-read-aloud');
    if (ra) { var rp = pnl(); rp.classList.add('g5-hd-ra'); rp.appendChild(ra); pill('🔊 Read aloud', rp); }
    var dl = '';
    document.querySelectorAll('.info-strip .info-cell').forEach(function (c) {
      var l = c.querySelector('.info-label'), v = c.querySelector('.info-value'), d = c.querySelector('.info-detail');
      if (!l || !v) return;
      dl += '<dt>' + esc(l.textContent.trim()) + '</dt><dd><b>' + esc(v.textContent.trim()) + '</b>' +
        (d && d.textContent.trim() ? ' · ' + esc(d.textContent.replace(/\s+/g, ' ').trim()) : '') + '</dd>';
    });
    document.querySelectorAll('.standards-panel .standards-group').forEach(function (g) {
      var l = g.querySelector('.standards-group-label');
      var codes = Array.prototype.map.call(g.querySelectorAll('.standards-codes span, .fl-code, .tx-code'), function (x) { return x.textContent.trim(); })
        .filter(function (x, i, a) { return x && x !== '·' && a.indexOf(x) === i; });
      if (!l || !codes.length) return;
      dl += '<dt>' + esc(l.textContent.trim()) + '</dt><dd class="g5-std">' + codes.map(esc).join(' · ') + '</dd>';
    });
    if (dl) { var dp = pnl(); dp.innerHTML = '<dl>' + dl + '</dl>'; pill('ⓘ Lesson details', dp); }
    function mark(id) { root.setAttribute('data-g5-tab', id || 'warmup'); }
    var active = document.querySelector('.tab-panel.active');
    mark(active && active.id ? active.id.replace(/^tab-/, '') : 'warmup');
    var inner = window.switchTab;
    if (typeof inner === 'function') window.switchTab = function (id) { var r = inner.apply(this, arguments); mark(id); return r; };
  }

  /* ── spot ornaments: the same pen-and-ink set and the same places as G4 ELA ──
     A divider before every tab's Next button (two designs, alternating) and one
     under the opening card; ivy in the corner of the opening card and the book
     page; the quill on the Writer's Workshop; the blossom on Poetry Corner.
     All decorative: CSS backgrounds or aria-hidden, so a screen reader never meets them. */
  function buildOrnaments() {
    var O = { divider: 'divider.png', divider2: 'divider-books.png', corner: 'corner.png', quill: 'quill.png', blossom: 'blossom.png' };
    var root = document.documentElement;
    Object.keys(O).forEach(function (k) { root.style.setProperty('--g5-orn-' + k, 'url("assets/ornaments/' + O[k] + '")'); });
    function rule(alt) { return h('div', { 'class': 'g5-divider' + (alt ? ' g5-divider-b' : ''), 'aria-hidden': 'true' }); }
    var n = 0;
    document.querySelectorAll('.tab-panel > .tab-next-wrap').forEach(function (w) {
      if (w.previousElementSibling && w.previousElementSibling.classList.contains('g5-divider')) return;
      w.parentNode.insertBefore(rule(n++ % 2), w);
    });
    var hook = document.querySelector('.g5-hook');
    if (hook && !(hook.nextElementSibling && hook.nextElementSibling.classList.contains('g5-divider'))) afterNode(hook, rule(false));
    document.querySelectorAll('.activity > .activity-head').forEach(function (hd) {
      var t = (hd.querySelector('.activity-title') || hd).textContent;
      if (/Writer.s Workshop|Writing Connection/i.test(t)) hd.classList.add('g5-orn-quill');
      else if (/Poetry/i.test(t)) hd.classList.add('g5-orn-blossom');
    });
  }


  /* ══ WRITER'S WORKSHOP ROUTINE (Dec 26 2026), the approved G3/G4 routine with Mr. Johnson and Alex.
     On only when DATA has "ww":
       ww = { who:{guide,writer}, demo:{title,doc,moves:[{who,act,say,find,text}],end,ask}, guess:[{id,q,opts:[{t,ok,why}]}],
              check:{box,title,items,next,min}, carry:[{lid,title}], fill:true, studio:{...} }
     carry shows the earlier writing right above the box; fill puts it IN the box (edit and revise days).
     studio only in revise weeks. Lines use the browser's voice until clips exist (demo.clips, demo.endClip, ask.clip, ask.clips, goalClip). ══ */
  var LID = L.week + '.' + L.day;
  var Sparkle = {
    get: function (k, d) { try { var s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  function audioStopAll() {
    g5wHush();
    if (nowPlaying) { try { nowPlaying.pause(); if (nowPlaying._btn) nowPlaying._btn.classList.remove('g5-playing'); } catch (e) {} nowPlaying = null; }
    document.querySelectorAll('.g5-film video').forEach(function (o) { try { o.pause(); } catch (e) {} });
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  }
  function g5wFace(who, size) {
    var pic = who === 'guide' ? 'assets/companions/mason-v2.jpg' : (D.ww && D.ww.who && D.ww.who.writer && D.ww.who.writer.pic) || (((D.ww && D.ww.who && D.ww.who.writer && D.ww.who.writer.name) || 'Alex') === 'Alex' ? 'assets/companions/alex.jpg' : '');
    return '<span class="g5w-face g5w-face-' + who + '" style="width:' + size + 'px;height:' + size + 'px" aria-hidden="true">' +
      (pic ? '<img src="' + esc(pic) + '" alt="">' : esc(G5W_WHO[who].name.charAt(0))) + '</span>';
  }
  var G5W_WHO = { guide: { name: 'Mr. Johnson', pitch: 0.92, rate: 0.95, male: true }, writer: { name: 'Alex', pitch: 1.2, rate: 1 }, me: { name: 'You', pitch: 1, rate: 1 } };
  var G5W_NB = 'oao.g5ela.ww.nb';
  function g5wSay(text, who, done) {
    var w = G5W_WHO[who] || G5W_WHO.guide;
    if (!('speechSynthesis' in window)) { if (done) done(); return; }
    try {
      var q = speechSynthesis; q.cancel();
      var u = new SpeechSynthesisUtterance(text), v = q.getVoices().filter(function (x) { return /^en(-|_)US/i.test(x.lang); });
      var want = who === 'writer' || w.male ? /Guy|Andrew|Brian|David|Mark|Alex|Fred|(^|\W)Male/i : /Aria|Jenny|Ava|Samantha|Zira|Google US English/i;
      var pick = v.filter(function (x) { return want.test(x.name); })[0] || v[0];
      if (pick) u.voice = pick; u.pitch = w.pitch; u.rate = w.rate;
      u.onend = u.onerror = function () { if (done) done(); };
      q.speak(u);
    } catch (e) { if (done) done(); }
  }
  /* a recorded Workshop line (tools/g5sparkle/attach_ww.py puts the paths in DATA). No file: the browser voice reads it.
     g5wHush stops both kinds. */
  var g5wAu = null;
  function g5wHush() {
    var a = g5wAu; g5wAu = null; if (a) { try { a.pause(); } catch (e) {} }
    document.querySelectorAll('.g5w-hear-eg.on').forEach(function (b) { b.classList.remove('on'); });
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
  }
  function g5wPlay(src, text, who, done) {
    g5wHush(); if (nowPlaying) { try { nowPlaying.pause(); if (nowPlaying._btn) nowPlaying._btn.classList.remove('g5-playing'); } catch (e) {} nowPlaying = null; }
    document.querySelectorAll('.g5-film video').forEach(function (o) { try { o.pause(); } catch (e) {} });
    if (!src) { g5wSay(text, who, done); return; }
    var a = new Audio(clip(src)), fell = false; g5wAu = a;
    var fall = function () { if (fell || g5wAu !== a) return; fell = true; g5wAu = null; if (text) g5wSay(text, who, done); else if (done) done(); };
    a.onended = function () { if (g5wAu === a) { g5wAu = null; if (done) done(); } };
    a.onerror = fall; var p = a.play(); if (p && p.catch) p.catch(fall);
  }
  function g5wSpeak(text, onWord, onEnd) {
    if (!('speechSynthesis' in window)) { if (onEnd) onEnd(); return null; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    var vs = speechSynthesis.getVoices(), pref = [/Natural/i, /Aria/i, /Jenny/i, /Samantha/i, /Google US English/i, /Zira/i];
    var en = vs.filter(function (v) { return /^en(-|_)US/i.test(v.lang); });
    for (var i = 0; i < pref.length && !u.voice; i++) { var hit = en.filter(function (v) { return pref[i].test(v.name); })[0]; if (hit) u.voice = hit; }
    if (!u.voice && en[0]) u.voice = en[0];
    u.rate = 0.9; u.pitch = 1.05;
    if (onWord) u.onboundary = function (e) { if (e.name === 'word' || e.name === undefined) onWord(e.charIndex); };
    u.onend = u.onerror = function () { if (onEnd) onEnd(); };
    speechSynthesis.speak(u);
    return u;
  }
  function g5wWords(text) { var out = [], re = /\S+/g, m; while ((m = re.exec(text))) out.push({ w: m[0], i: m.index }); return out; }
  var G5W_TIRED = {
    big: [['enormous', 'an enormous bulletin board'], ['huge', 'a huge wave'], ['giant', 'a giant pancake'], ['gigantic', 'a gigantic dog']],
    small: [['tiny', 'a tiny bird'], ['little', 'a little nest'], ['teeny', 'a teeny bug']],
    good: [['great', 'a great day'], ['wonderful', 'a wonderful surprise'], ['kind', 'a kind friend'], ['tasty', 'a tasty pancake']],
    bad: [['awful', 'an awful smell'], ['terrible', 'a terrible storm'], ['scary', 'a scary noise']],
    said: [['shouted', '“Look!” he shouted.'], ['whispered', 'She whispered a secret.'], ['asked', '“Why?” I asked.'], ['laughed', '“Ha!” Dad laughed.'], ['cried', '“Help!” she cried.']],
    went: [['ran', 'I ran outside.'], ['hurried', 'We hurried home.'], ['walked', 'I walked to the door.'], ['raced', 'He raced down the hall.']],
    got: [['grabbed', 'I grabbed my coat.'], ['found', 'I found a shell.'], ['picked up', 'I picked up the bird.']],
    happy: [['glad', 'I was glad to see her.'], ['excited', 'I was excited to go.'], ['proud', 'I felt proud.'], ['thrilled', 'She was thrilled!']],
    sad: [['upset', 'I was upset.'], ['gloomy', 'a gloomy day'], ['heartbroken', 'He was heartbroken.']],
    scared: [['afraid', 'I was afraid of the dark.'], ['nervous', 'My hands felt nervous.'], ['frightened', 'The cat looked frightened.']],
    nice: [['friendly', 'a friendly neighbor'], ['kind', 'a kind nurse'], ['gentle', 'a gentle voice']],
    fun: [['exciting', 'an exciting ride'], ['silly', 'a silly game'], ['amazing', 'an amazing trip']],
    looked: [['stared', 'I stared at the bird.'], ['peeked', 'I peeked under the bed.'], ['noticed', 'I noticed a crack.']],
    very: [['really', 'really fast'], ['super', 'super loud']],
    things: [['toys', 'my toys'], ['tools', 'Dad’s tools'], ['clothes', 'my clothes']],
    stuff: [['toys', 'my toys'], ['snacks', 'our snacks'], ['books', 'my books']]
  };
  var G5W_GLASS_Q = {
    capital: 'Does this sentence start with a capital letter?',
    endmark: 'How does this sentence end? Does it need a period, a question mark or an exclamation point?',
    i: 'When you write about yourself, how do you write the word I?',
    andthen: 'You used “and then” a lot. Could some of these start new sentences?',
    repeat: 'You used this word three times or more. Could you use a different word for one of them?',
    samestart: 'These sentences start the same way. Could you start one a different way?',
    long: 'This sentence is very long. Is it really two sentences?'
  };
  var G5W_STOP = /^(the|and|then|that|this|with|they|were|have|from|when|what|there|their|very|just|into|your|said|went|was|for|but|she|her|his|him|you|are|had|not|all|our|one|two|got|out|saw)$/i;
  function g5wGlasses(text, rules) {
    var marks = [], on = {}; (rules || []).forEach(function (r) { on[r] = 1; });
    var sents = [], re = /[^.!?\n]+[.!?]*["”’]?/g, m;
    while ((m = re.exec(text))) { var s = m[0], lead = s.match(/^\s*/)[0].length; if (s.trim()) sents.push({ t: s.trim(), i: m.index + lead, end: m.index + s.replace(/\s+$/, '').length }); }
    sents.forEach(function (s, k) {
      var fw = s.t.match(/^["“‘(]*([A-Za-z]+)/);
      if (on.capital && fw && /^[a-z]/.test(fw[1])) { var off = s.t.indexOf(fw[1]); marks.push({ a: s.i + off, b: s.i + off + fw[1].length, r: 'capital' }); }
      if (on.endmark && !/[.!?]["”’]?$/.test(s.t)) { var lw = s.t.match(/(\S+)$/); if (lw) marks.push({ a: s.end - lw[1].length, b: s.end, r: 'endmark' }); }
      if (on.long && s.t.split(/\s+/).length > 25) { var f = s.t.match(/^\S+/)[0]; marks.push({ a: s.i, b: s.i + f.length, r: 'long' }); }
    });
    if (on.i) { var ri = /(^|[^A-Za-z’'])(i)(?=$|[^A-Za-z’'])/g; while ((m = ri.exec(text))) marks.push({ a: m.index + m[1].length, b: m.index + m[1].length + 1, r: 'i' }); }
    if (on.andthen) { var at = [], ra = /\band then\b/gi; while ((m = ra.exec(text))) at.push({ a: m.index, b: m.index + m[0].length, r: 'andthen' }); if (at.length >= 2) marks = marks.concat(at); }
    if (on.repeat) {
      var cnt = {}, rw = /[A-Za-z’']+/g, ws = [];
      while ((m = rw.exec(text))) { var w = m[0].toLowerCase(); if (w.length < 4 || G5W_STOP.test(w)) continue; ws.push({ w: w, a: m.index, b: m.index + m[0].length }); cnt[w] = (cnt[w] || 0) + 1; }
      ws.forEach(function (x) { if (cnt[x.w] >= 3) marks.push({ a: x.a, b: x.b, r: 'repeat', w: x.w }); });
    }
    if (on.samestart) {
      for (var k = 0; k + 2 < sents.length; k++) {
        var f0 = (sents[k].t.match(/^[A-Za-z]+/) || [''])[0].toLowerCase();
        if (f0 && [1, 2].every(function (d) { return ((sents[k + d].t.match(/^[A-Za-z]+/) || [''])[0].toLowerCase() === f0); })) {
          [0, 1, 2].forEach(function (d) { marks.push({ a: sents[k + d].i, b: sents[k + d].i + f0.length, r: 'samestart' }); });
        }
      }
    }
    marks.sort(function (x, y) { return x.a - y.a || y.b - x.b; });
    var out = [], last = -1; marks.forEach(function (x) { if (x.a >= last) { out.push(x); last = x.b; } });
    return out;
  }
  function g5wMarkHTML(text, marks, cls) {
    var h = '', p = 0;
    marks.forEach(function (x, n) { h += esc(text.slice(p, x.a)) + '<mark class="' + cls + '" data-n="' + n + '" tabindex="0" role="button">' + esc(text.slice(x.a, x.b)) + '</mark>'; p = x.b; });
    return (h + esc(text.slice(p))).replace(/\n/g, '<br>');
  }
  function g5wDiff(a, b) {   /* word-level LCS: [{t, k:'same'|'del'|'add'}] */
    var A = a.split(/(\s+)/).filter(Boolean), B = b.split(/(\s+)/).filter(Boolean), n = A.length, m = B.length;
    if (n * m > 400000) return [{ t: a, k: 'del' }, { t: ' ', k: 'same' }, { t: b, k: 'add' }];
    var L = []; for (var i = 0; i <= n; i++) { L.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var out = []; i = 0; j = 0;
    while (i < n && j < m) { if (A[i] === B[j]) { out.push({ t: A[i], k: 'same' }); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) { out.push({ t: A[i++], k: 'del' }); } else { out.push({ t: B[j++], k: 'add' }); } }
    while (i < n) out.push({ t: A[i++], k: 'del' }); while (j < m) out.push({ t: B[j++], k: 'add' });
    return out;
  }
  function g5wMountStudio(ta, cfg) {
    if (!ta || ta._studio) return; ta._studio = 1; cfg = cfg || {};
    var KEY = 'oao.g5ela.ww.st.' + LID + '.' + ta.id;
    var wrap = document.createElement('div'); wrap.className = 'g5w-st';
    var tools = [['bold', '<b>B</b>', 'Bold'], ['italic', '<i>I</i>', 'Italic'], ['underline', '<u>U</u>', 'Underline'], ['insertUnorderedList', '•&nbsp;List', 'Bulleted list'], ['undo', '↶', 'Undo'], ['redo', '↷', 'Redo']];
    wrap.innerHTML = '<div class="g5w-st-bar" role="toolbar" aria-label="Writing tools">' +
      tools.map(function (t) { return '<button type="button" class="g5w-st-b" data-cmd="' + t[0] + '" aria-label="' + t[2] + '" title="' + t[2] + '">' + t[1] + '</button>'; }).join('') +
      '<button type="button" class="g5w-st-b g5w-st-size" aria-label="Make the words bigger" title="Bigger words">A<span>A</span></button>' +
      '<span class="g5w-st-wc" aria-live="polite">0 words</span></div>' +
      '<div class="g5w-st-ed" contenteditable="true" spellcheck="true" lang="en" role="textbox" aria-multiline="true" aria-label="' + esc(cfg.label || 'Your writing') + '" data-ph="' + esc(ta.getAttribute('placeholder') || 'Start writing here...') + '"></div>' +
      '<div class="g5w-st-read" hidden aria-live="off"></div>' +
      '<div class="g5w-st-row">' +
        '<button type="button" class="g5w-st-act g5w-st-hear">🔊 Hear your writing</button>' +
        (cfg.mic !== false && (window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" class="g5w-st-act g5w-st-mic">🎤 Say it, then fix it</button>' : '') +
        ((cfg.glasses || []).length ? '<button type="button" class="g5w-st-act g5w-st-gl">👓 Put on the editing glasses</button>' : '') +
        (cfg.stronger ? '<button type="button" class="g5w-st-act g5w-st-sw">💪 Stronger words</button>' : '') +
        (cfg.compare ? '<button type="button" class="g5w-st-act g5w-st-ba">↔ Before and after</button>' : '') +
      '</div><p class="g5w-st-live" aria-live="polite"></p><div class="g5w-st-panel" hidden></div>';
    ta.parentNode.insertBefore(wrap, ta); ta.classList.add('g5w-seed-hidden'); ta.hidden = true;
    var ed = wrap.querySelector('.g5w-st-ed'), wc = wrap.querySelector('.g5w-st-wc'), rd = wrap.querySelector('.g5w-st-read'),
        live = wrap.querySelector('.g5w-st-live'), panel = wrap.querySelector('.g5w-st-panel');
    var saved = Sparkle.get(KEY, null);
    if (saved && saved.html) ed.innerHTML = saved.html;
    else if (cfg.startHTML) ed.innerHTML = cfg.startHTML;
    else if (ta.value) ed.innerHTML = esc(ta.value).replace(/\n/g, '<br>');
    function text() {
      var c = ed.cloneNode(true);
      c.querySelectorAll('li').forEach(function (li) { li.insertBefore(document.createTextNode('• '), li.firstChild); li.appendChild(document.createTextNode('\n')); });
      c.querySelectorAll('br').forEach(function (b) { b.replaceWith('\n'); });
      c.querySelectorAll('div, p').forEach(function (d) { d.insertBefore(document.createTextNode('\n'), d.firstChild); });
      return c.textContent.replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    }
    function sync() {
      var t = text(), n = t ? t.split(/\s+/).length : 0;
      wc.textContent = n + (n === 1 ? ' word' : ' words');
      ed.classList.toggle('empty', !t);
      Sparkle.set(KEY, { html: ed.innerHTML, text: t, t: Date.now() });
      if (ta.value !== t) { ta.value = t; ta.dispatchEvent(new Event('input', { bubbles: true })); }
      if (!panel.hidden && panel._mode) paint(panel._mode);
    }
    ed.addEventListener('input', sync);
    function pull() { if (ta.value.trim() && ta.value.trim() !== text()) { ed.innerHTML = esc(ta.value).replace(/\n/g, '<br>'); sync(); } }
    ta.addEventListener('input', pull);
    [600, 1600].forEach(function (ms) { setTimeout(function () { if (!text()) pull(); }, ms); });
    ed.addEventListener('paste', function (e) { e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text'); document.execCommand('insertText', false, t); });
    wrap.querySelectorAll('.g5w-st-b[data-cmd]').forEach(function (b) {
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () { ed.focus(); document.execCommand(b.getAttribute('data-cmd'), false, null); sync(); });
    });
    var sizes = ['', 'g5w-st-big', 'g5w-st-bigger'], si = 0;
    wrap.querySelector('.g5w-st-size').addEventListener('click', function () { ed.classList.remove(sizes[si]); rd.classList.remove(sizes[si]); si = (si + 1) % 3; if (sizes[si]) { ed.classList.add(sizes[si]); rd.classList.add(sizes[si]); } });

    /* Hear your writing: the browser's voice, each word lights up */
    var hear = wrap.querySelector('.g5w-st-hear');
    function stopHear() { if ('speechSynthesis' in window) speechSynthesis.cancel(); rd.hidden = true; ed.hidden = false; hear.textContent = '🔊 Hear your writing'; hear.classList.remove('on'); }
    document.addEventListener('click', function (e) { if (hear.classList.contains('on') && e.target.closest && e.target.closest('.os-next, .os-back, .tab-btn')) stopHear(); });
    hear.addEventListener('click', function () {
      if (hear.classList.contains('on')) { stopHear(); return; }
      var t = text(); if (!t) { live.textContent = 'Write something first. Then you can hear it.'; return; }
      if (!('speechSynthesis' in window)) { live.textContent = 'This browser can’t read aloud. Try reading it to yourself in a whisper.'; return; }
      var ws = g5wWords(t); rd.innerHTML = ''; var p = 0;
      ws.forEach(function (x, k) { rd.appendChild(document.createTextNode(t.slice(p, x.i))); var s = document.createElement('span'); s.textContent = x.w; s.dataset.i = x.i; rd.appendChild(s); p = x.i + x.w.length; });
      rd.innerHTML = rd.innerHTML.replace(/\n/g, '<br>');
      var spans = rd.querySelectorAll('span');
      ed.hidden = true; rd.hidden = false; hear.textContent = '⏹ Stop'; hear.classList.add('on');
      g5wSpeak(t, function (ci) { spans.forEach(function (s) { var i = +s.dataset.i; s.classList.toggle('now', ci >= i && ci < i + s.textContent.length); }); }, stopHear);
    });

    /* Say it, then fix it: speech to text */
    var micB = wrap.querySelector('.g5w-st-mic'), rec = null;
    if (micB) micB.addEventListener('click', function () {
      if (rec) { rec.stop(); return; }
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition; rec = new SR();
      rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = true;
      micB.textContent = '⏹ Stop talking'; micB.classList.add('on'); live.textContent = 'I’m listening. Say your sentence.';
      rec.onresult = function (e) {
        var fin = '', mid = '';
        for (var i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) fin += e.results[i][0].transcript; else mid += e.results[i][0].transcript; }
        if (mid) live.textContent = '… ' + mid;
        if (fin) {
          ed.focus(); var sel = window.getSelection();
          if (!sel.rangeCount || !ed.contains(sel.anchorNode)) { var r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); }
          var before = text(); document.execCommand('insertText', false, (before && !/\s$/.test(before) ? ' ' : '') + fin.trim());
          sync(); live.textContent = 'Got it. Now read it and fix anything that’s not right.';
        }
      };
      rec.onerror = function (e) { live.textContent = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'The microphone is blocked. Ask a grown-up to allow it.' : 'I didn’t catch that. Try again.'; };
      rec.onend = function () { rec = null; micB.textContent = '🎤 Say it, then fix it'; micB.classList.remove('on'); };
      try { rec.start(); } catch (e) { rec = null; }
    });

    /* the three panels: glasses, stronger words, before and after */
    function paint(mode) {
      var t = text(); panel._mode = mode;
      if (mode === 'gl') {
        var mk = g5wGlasses(t, cfg.glasses);
        panel.innerHTML = '<div class="g5w-st-ph">👓 Editing glasses</div>' +
          (!t ? '<p>Write something first.</p>' : mk.length ? '<p class="g5w-st-pk">There ' + (mk.length > 1 ? 'are' : 'is') + ' <b>' + mk.length + '</b> thing' + (mk.length > 1 ? 's' : '') + ' to check. Tap each yellow part.</p><div class="g5w-st-view">' + g5wMarkHTML(t, mk, 'g5w-gl') + '</div><p class="g5w-st-q" hidden></p>'
            : '<p class="g5w-st-pk">✓ Nothing to check here. Read it out loud one more time to be sure.</p>') +
          '<button type="button" class="g5w-st-close">Back to my writing</button>';
        panel.querySelectorAll('.g5w-gl').forEach(function (g) {
          function show() { var x = mk[+g.dataset.n], q = panel.querySelector('.g5w-st-q'); panel.querySelectorAll('.g5w-gl').forEach(function (o) { o.classList.toggle('on', o === g); }); q.hidden = false; q.innerHTML = '' + esc(G5W_GLASS_Q[x.r] || ''); }
          g.addEventListener('click', show); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
        });
      } else if (mode === 'sw') {
        var tired = Object.assign({}, G5W_TIRED), add = cfg.addWords || {};
        Object.keys(add).forEach(function (k) { tired[k] = add[k].map(function (w) { return w; }).concat(tired[k] || []); });
        var marks = [], re = new RegExp('\\b(' + Object.keys(tired).join('|') + ')\\b', 'gi'), m;
        while ((m = re.exec(t))) marks.push({ a: m.index, b: m.index + m[0].length, w: m[0].toLowerCase(), occ: marks.filter(function (x) { return x.w === m[0].toLowerCase(); }).length });
        panel.innerHTML = '<div class="g5w-st-ph">💪 Stronger words</div>' +
          (marks.length ? '<p class="g5w-st-pk">Tap a dotted word to see stronger choices. You decide which word fits.</p><div class="g5w-st-view">' + g5wMarkHTML(t, marks, 'g5w-sw') + '</div><div class="g5w-st-choose" hidden></div>'
            : '<p class="g5w-st-pk">No tired words found. Nice word choices!</p>') + '<button type="button" class="g5w-st-close">Back to my writing</button>';
        panel.querySelectorAll('.g5w-sw').forEach(function (s) {
          s.addEventListener('click', function () {
            var x = marks[+s.dataset.n], box = panel.querySelector('.g5w-st-choose'), opts = tired[x.w] || [];
            box.hidden = false;
            box.innerHTML = '<p>Instead of <b>' + esc(t.slice(x.a, x.b)) + '</b>, you could try:</p><div class="g5w-st-opts">' +
              opts.map(function (o, k) { var w = Array.isArray(o) ? o : [o, '']; return '<button type="button" class="g5w-st-opt" data-k="' + k + '"><b>' + esc(w[0]) + '</b>' + (w[1] ? '<small>' + esc(w[1]) + '</small>' : '') + '</button>'; }).join('') +
              '<button type="button" class="g5w-st-opt keep">Keep my word</button></div>';
            box.querySelectorAll('.g5w-st-opt').forEach(function (b) {
              b.addEventListener('click', function () {
                if (b.classList.contains('keep')) { box.hidden = true; return; }
                var o = opts[+b.dataset.k], nw = Array.isArray(o) ? o[0] : o, orig = t.slice(x.a, x.b);
                if (/^[A-Z]/.test(orig)) nw = nw.charAt(0).toUpperCase() + nw.slice(1);
                replaceNth(x.w, x.occ, nw); sync(); paint('sw'); live.textContent = 'Swapped in “' + nw + '.” Read the sentence again to check it sounds right.';
              });
            });
          });
        });
      } else if (mode === 'ba') {
        var old = typeof cfg.compare === 'string' ? ((Sparkle.get(cfg.compare, null) || {}).text || '') : (cfg.compare.text || '');
        panel.innerHTML = '<div class="g5w-st-ph">↔ Before and after</div>' +
          (!old ? '<p class="g5w-st-pk">There’s no earlier draft on this computer to compare with.</p>' :
          '<p class="g5w-st-pk"><span class="g5w-ba-add">Green</span> words are new. <span class="g5w-ba-del">Crossed-out</span> words you took away.</p><div class="g5w-ba"><div><b>Before</b><div class="g5w-st-view">' + esc(old).replace(/\n/g, '<br>') + '</div></div><div><b>After (now)</b><div class="g5w-st-view">' +
            g5wDiff(old, t).map(function (d) { return d.k === 'same' ? esc(d.t) : d.k === 'add' ? '<ins>' + esc(d.t) + '</ins>' : '<del>' + esc(d.t) + '</del>'; }).join('').replace(/\n/g, '<br>') + '</div></div></div>') +
          '<button type="button" class="g5w-st-close">Back to my writing</button>';
      }
      var cl = panel.querySelector('.g5w-st-close'); if (cl) cl.onclick = function () { panel.hidden = true; panel._mode = null; ed.hidden = false; ed.focus(); };
    }
    function replaceNth(word, nth, nw) {
      var walker = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), node, seen = 0, re = new RegExp('\\b' + word + '\\b', 'gi'), m;
      while ((node = walker.nextNode())) { re.lastIndex = 0; while ((m = re.exec(node.nodeValue))) { if (seen === nth) { node.nodeValue = node.nodeValue.slice(0, m.index) + nw + node.nodeValue.slice(m.index + m[0].length); return; } seen++; } }
    }
    [['.g5w-st-gl', 'gl'], ['.g5w-st-sw', 'sw'], ['.g5w-st-ba', 'ba']].forEach(function (p) {
      var b = wrap.querySelector(p[0]); if (b) b.addEventListener('click', function () { stopHear(); panel.hidden = false; paint(p[1]); panel.scrollIntoView({ block: 'nearest' }); });
    });
    sync();
    return { text: text, ed: ed };
  }
  function g5wStudio() {
    var S = D.ww.studio; if (!S) return;
    (S.boxes || ['journal-writing']).forEach(function (id) {
      var ta = document.getElementById(id); if (!ta) return;
      var cfg = Object.assign({}, S);
      if (S.compareLid) cfg.compare = 'oao.g5ela.ww.st.' + S.compareLid + '.' + id;
      g5wMountStudio(ta, cfg);
    });
  }
  function g5wDemoApply(doc, mv) {
    var i = mv.find ? doc.indexOf(mv.find) : -1;
    if (mv.act === 'type') return mv.find && i >= 0 ? doc.slice(0, i + mv.find.length) + mv.text + doc.slice(i + mv.find.length) : doc + mv.text;
    if (mv.act === 'replace' && i >= 0) return doc.slice(0, i) + mv.text + doc.slice(i + mv.find.length);
    if (mv.act === 'strike' && i >= 0) return doc.slice(0, i) + doc.slice(i + mv.find.length);
    return doc;
  }
  function g5wDemo(D) {
    var host = document.querySelector(D.host || (D.id ? '.g5w-demo-host[data-demo="' + D.id + '"]' : '.g5w-demo-host:not([data-demo])'));
    if (!host) return;
    var states = [D.doc], crossed = [[]];
    D.moves.forEach(function (mv) {
      states.push(g5wDemoApply(states[states.length - 1], mv));
      crossed.push(crossed[crossed.length - 1].concat(mv.act === 'cross' && mv.find ? [mv.find] : []));
    });
    var N = D.moves.length, cur = -1, playing = false, timer = null, token = 0;
    var box = document.createElement('div'); box.className = 'g5w-demo g5w-demo-talk';
    box.innerHTML = '<div class="g5w-demo-grid"><div class="g5w-demo-pagewrap"><div class="g5w-demo-pagek">' + esc(D.pageLabel || (G5W_WHO.writer.name + '’s page')) + '</div><div class="g5w-demo-paper" aria-live="polite"></div></div>' +
      '<div class="g5w-demo-chat" aria-live="polite"></div></div>' +
      '<div class="g5w-demo-ask" hidden></div>' +
      '<div class="g5w-demo-ctl"><button type="button" class="g5w-demo-back" aria-label="Back one part">◀ Back</button>' +
      '<button type="button" class="g5w-demo-play">▶ Play</button><button type="button" class="g5w-demo-next" aria-label="Next part">Next ▶</button><span class="g5w-demo-step"></span></div>';
    host.appendChild(box);
    var paper = box.querySelector('.g5w-demo-paper'), chat = box.querySelector('.g5w-demo-chat'),
        stepL = box.querySelector('.g5w-demo-step'), playB = box.querySelector('.g5w-demo-play'), askB = box.querySelector('.g5w-demo-ask');
    function bubble(who, text, now) {
      var w = G5W_WHO[who] ? who : (who === 'me' ? 'me' : 'guide');
      var name = w === 'me' ? (((store('profile') || {}).name) || 'You') : G5W_WHO[w].name;
      return '<div class="g5w-bub g5w-bub-' + w + (now ? ' now' : '') + '">' + (w === 'me' ? '' : g5wFace(w, 40)) + '<p><b>' + esc(name) + '</b>' + esc(text) + '</p></div>';
    }
    function paintChat(n) {
      var h = '';
      if (n < 0 && D.intro) h = '<p class="g5w-demo-hint">' + esc(D.intro) + '</p>';
      for (var k = 0; k <= Math.min(n, N - 1); k++) h += bubble(D.moves[k].who || 'guide', D.moves[k].say || '', k === n);
      if (n >= N) h += bubble(D.endWho || 'guide', D.end || 'Now it’s your turn.', true);
      chat.innerHTML = h;
      var last = chat.lastElementChild; if (last) chat.scrollTop = chat.scrollHeight;
    }
    function crossHTML(html, n) { (crossed[n] || []).forEach(function (c) { var e = esc(c); html = html.split(e).join('<s class="g5w-d-cross">' + e + '</s>'); }); return html; }
    function render(doc, mv, phase, n) {
      var ci = n === undefined ? cur + 1 : n;
      if (!mv || !mv.find || doc.indexOf(mv.find) < 0 || phase === 'after' && mv.act !== 'highlight' && mv.act !== 'glasses') { paper.innerHTML = crossHTML(esc(doc), ci).replace(/\n/g, '<br>'); return; }
      var i = doc.indexOf(mv.find), a = crossHTML(esc(doc.slice(0, i)), ci), f = esc(mv.find), z = crossHTML(esc(doc.slice(i + mv.find.length)), ci);
      var cls = { highlight: 'g5w-d-hl', glasses: 'g5w-d-gl', replace: 'g5w-d-x', strike: 'g5w-d-x', type: 'g5w-d-at', cross: 'g5w-d-hl' }[mv.act] || 'g5w-d-hl';
      var inner = (crossed[ci - 1] || []).indexOf(mv.find) >= 0 ? '<s class="g5w-d-cross">' + f + '</s>' : f;
      paper.innerHTML = (a + '<span class="' + cls + '">' + inner + '</span>' + (mv.act === 'glasses' && mv.q ? '<span class="g5w-d-q">👓 ' + esc(mv.q) + '</span>' : '') + '<span class="g5w-d-type"></span>' + z).replace(/\n/g, '<br>');
    }
    function typeIn(txt, done, my) {
      var slot = paper.querySelector('.g5w-d-type'); if (!slot) { done(); return; }
      var k = 0; (function tick() { if (my !== token) return; slot.textContent = txt.slice(0, ++k); if (k < txt.length) timer = setTimeout(tick, 34); else done(); })();
    }
    function showAsk() {
      var A = D.ask; if (!A) return;
      var KEY = 'oao.g5ela.ww.ask.' + LID + (D.id ? '.' + D.id : ''), mine = Sparkle.get(KEY, null), who = A.who || 'writer';
      askB.hidden = false;
      function paint() {
        askB.innerHTML = bubble(who, A.q, !mine) +
          '<p class="g5w-demo-askk">Tap your answer. It’s just for you and ' + esc(G5W_WHO[who].name) + '.</p><div class="g5w-opts">' +
          A.opts.map(function (o, k) { return '<button type="button" class="g5w-opt-btn' + (mine && mine.k === k ? ' picked' : '') + '" data-k="' + k + '">' + esc(o.t) + '</button>'; }).join('') + '</div>' +
          (mine ? bubble('me', A.opts[mine.k].t, false) + bubble(who, A.opts[mine.k].reply, true) : '');
        askB.querySelectorAll('.g5w-opt-btn').forEach(function (b) {
          b.onclick = function () {
            var k = +b.dataset.k, o = A.opts[k]; mine = { k: k, t: o.t }; Sparkle.set(KEY, mine); paint();
            if (window.innerWidth <= 760) { var lb = askB.lastElementChild, r = lb && lb.getBoundingClientRect(); if (r && r.bottom > innerHeight - 110) scrollBy({ top: r.bottom - innerHeight + 130, behavior: 'smooth' }); }
            g5wPlay(A.clips && A.clips[k], o.reply, who);
          };
        });
      }
      paint();
      /* the caller speaks the question, after the demo's closing line; recorded clip only */
      return mine || !A.clip ? null : function () { if (Sparkle.get(KEY, null)) return; g5wPlay(A.clip, '', who); };
    }
    function show(n, animate) {
      token++; var my = token; clearTimeout(timer); g5wHush();
      cur = n;
      stepL.textContent = n < 0 || n >= N ? '' : 'Part ' + (n + 1) + ' of ' + N;
      box.querySelector('.g5w-demo-back').disabled = n < 0; box.querySelector('.g5w-demo-next').disabled = n >= N;
      if (n < N) askB.hidden = true;
      paintChat(n);
      if (n < 0) { render(states[0], null, null, 0); return; }
      if (n >= N) {
        render(states[N], null, null, N); var wasPlaying = playing; playing = false; playB.textContent = '↺ Again'; var sayAsk = showAsk();
        if (animate && wasPlaying) {
          var then = function () { if (my === token && sayAsk) sayAsk(); };
          if (!D.end) then();
          else g5wPlay(D.endClip, D.end, D.endWho || 'guide', then);
        }
        return;
      }
      var mv = D.moves[n];
      var after = function () {
        if (my !== token) return;
        if (mv.act === 'replace' || mv.act === 'type') render(states[n + 1], mv, 'after', n + 1);
        if (mv.act === 'cross') render(states[n + 1], mv, 'show', n + 1);
        if (mv.act === 'strike') { var x = paper.querySelector('.g5w-d-x'); if (x) x.classList.add('gone'); setTimeout(function () { if (my === token) render(states[n + 1], null, null, n + 1); }, 500); }
      };
      if (!animate) { if (mv.act === 'highlight' || mv.act === 'glasses') render(states[n], mv, null, n + 1); else render(states[n + 1], mv, 'after', n + 1); return; }
      render(states[n], mv.act === 'none' ? null : mv, null, n);
      var spoken = false, moved = false;
      function both() { if (spoken && moved && playing && my === token) timer = setTimeout(function () { show(cur + 1, true); }, 650); }
      var moveDone = function () { after(); moved = true; both(); };
      if (mv.act === 'type' || mv.act === 'replace') setTimeout(function () { typeIn(mv.text, moveDone, my); }, mv.act === 'replace' ? 900 : 300);
      else setTimeout(moveDone, mv.act === 'none' ? 100 : 900);
      g5wPlay(D.clips && D.clips[n], mv.say || '', mv.who, function () { spoken = true; both(); });
    }
    /* leaving the step stops the talk */
    document.addEventListener('click', function (e) {
      if (g5wAu && e.target.closest && e.target.closest('.os-next, .os-back, .tab-btn')) g5wHush();
      if (playing && e.target.closest && e.target.closest('.os-next, .os-back, .tab-btn')) { playing = false; token++; clearTimeout(timer); g5wHush(); playB.textContent = '▶ Play'; }
    });
    playB.addEventListener('click', function () {
      if (playing) { playing = false; token++; clearTimeout(timer); g5wHush(); playB.textContent = '▶ Play'; return; }
      audioStopAll(); playing = true; playB.textContent = '⏸ Pause'; show(cur >= N - 1 ? 0 : cur + 1, true);
    });
    box.querySelector('.g5w-demo-next').addEventListener('click', function () { playing = false; playB.textContent = '▶ Play'; show(Math.min(N, cur + 1), true); });
    box.querySelector('.g5w-demo-back').addEventListener('click', function () { playing = false; playB.textContent = '▶ Play'; show(Math.max(-1, cur - 1), false); });
    show(-1);
  }
  function g5wGuess() {
    (D.ww.guess || []).forEach(function (G) {
      var host = document.querySelector('.g5w-guess-host[data-guess="' + G.id + '"]'); if (!host || host._g) return; host._g = 1;
      var KEY = 'oao.g5ela.ww.guess.' + LID + '.' + G.id, mine = Sparkle.get(KEY, null);
      var rv = G.reveal && document.querySelector(G.reveal);
      function paint() {
        host.innerHTML = '<div class="g5w-guess"><p class="g5w-guess-q">' + esc(G.q) + '</p><div class="g5w-opts">' +
          G.opts.map(function (o, k) {
            var cls = mine === null ? '' : (o.ok ? ' right' : (mine === k ? ' wrong' : ' dim'));
            return '<button type="button" class="g5w-opt-btn g5w-guess-btn' + cls + '" data-k="' + k + '"' + (mine !== null ? ' aria-pressed="' + (mine === k) + '"' : '') + '>' + esc(o.t) + '</button>';
          }).join('') + '</div>' +
          (mine !== null ? '<p class="g5w-guess-why ' + (G.opts[mine].ok ? 'ok' : 'no') + '">' + (G.opts[mine].ok ? '✅ ' : '🤔 ') + esc(G.opts[mine].why) + '</p>' +
            (G.opts[mine].ok ? '' : '<p class="g5w-guess-why ok">✅ ' + esc(G.opts.filter(function (o) { return o.ok; })[0].why) + '</p>') +
            (G.more ? '<p class="g5w-guess-more">' + esc(G.more) + '</p>' : '') : '') + '</div>';
        host.querySelectorAll('.g5w-guess-btn').forEach(function (b) {
          b.onclick = function () {
            if (mine !== null) return;
            mine = +b.dataset.k; Sparkle.set(KEY, mine); paint();
          };
        });
        if (rv) rv.classList.toggle('show', mine !== null);
      }
      paint();
    });
  }
  function g5wNbSave(page) {
    var L = Sparkle.get(G5W_NB, []) || [], i = L.map(function (x) { return x.lid; }).indexOf(page.lid), first = i < 0;
    page.t = Date.now(); if (first) L.push(page); else L[i] = page;
    Sparkle.set(G5W_NB, L); return first;
  }
  function g5wNbShelf(nowLid, fresh) {
    var L = Sparkle.get(G5W_NB, []) || []; if (!L.length) return '';
    return '<div class="g5w-nb' + (fresh ? ' fresh' : '') + '"><div class="g5w-nb-h">📒 My Writer’s Notebook' + (fresh ? ' <span class="g5w-nb-saved">Page saved!</span>' : '') + '</div><div class="g5w-nb-row">' +
      L.map(function (p) {
        return '<details class="g5w-nb-page' + (p.lid === nowLid ? ' now' : '') + '"><summary><span class="g5w-nb-l">Lesson ' + esc(p.lid) + '</span><b>' + esc(p.title) + '</b></summary><div class="g5w-nb-text">' + esc(p.text).replace(/\n/g, '<br>') + '</div></details>';
      }).join('') + '<div class="g5w-nb-page next" aria-hidden="true"><span class="g5w-nb-l">Next</span><b>Your next page</b></div></div>' +
      '<p class="g5w-nb-note">Your notebook keeps your pages on this computer.</p></div>';
  }
  function g5wCheck() {
    var W = D.ww.check; if (!W) return;
    var host = document.querySelector('.g5w-wwcheck-host'), box = document.getElementById(W.box || 'journal-writing');
    if (!host || !box || host._w) return; host._w = 1;
    var KEY = 'oao.g5ela.ww.wwcheck.' + LID, on = Sparkle.get(KEY, []) || [];
    function paint() {
      var wrote = (box.value || '').trim().length >= (W.min || 10), all = on.length >= W.items.length && wrote;
      var fresh = false;
      if (all && true) fresh = g5wNbSave({ lid: LID, title: W.title || 'My writing', text: box.value.trim() });
      host.innerHTML = '<ul class="g5w-seed-checks g5w-wwc">' + W.items.map(function (t, i) {
          var ok = on.indexOf(i) >= 0;
          return '<li><button type="button" class="g5w-wwc-btn' + (ok ? ' ok' : '') + '" data-i="' + i + '" aria-pressed="' + ok + '"><span aria-hidden="true">' + (ok ? '✅' : '⬜') + '</span> ' + esc(t) + '</button></li>';
        }).join('') + '</ul>' +
        (!wrote ? '<p class="g5w-seed-notyet">Write in your box first. Then these lines will save your page.</p>' : '') +
        (all ? '<p class="g5w-seed-next">' + esc(W.next || '') + '</p>' : '') +
        (all ? g5wNbShelf(LID, fresh) : '');
      host.querySelectorAll('.g5w-wwc-btn').forEach(function (b) {
        b.onclick = function () { var i = +b.dataset.i, k = on.indexOf(i); if (k >= 0) on.splice(k, 1); else on.push(i); Sparkle.set(KEY, on); paint(); };
      });
    }
    box.addEventListener('input', function () { clearTimeout(host._t); host._t = setTimeout(paint, 400); });
    paint();
  }
  /* every keystroke in the writing box is mirrored by lesson number, so the next lesson can find it even if
     the student never tapped the checklist */
  var G5W_MIRROR = 'oao.g5ela.writing';
  function g5wMirror() {
    var box = document.getElementById((D.ww && D.ww.check && D.ww.check.box) || 'journal-writing'); if (!box || typeof L.day !== 'number') return;
    function put() { if (!box.value.trim()) return; var m = Sparkle.get(G5W_MIRROR, {}) || {}; m[LID] = { text: box.value, t: Date.now() }; Sparkle.set(G5W_MIRROR, m); }
    box.addEventListener('input', put); put();
  }
  function g5wEarlier(lid) {   /* the mirror first, then the notebook */
    var m = (Sparkle.get(G5W_MIRROR, {}) || {})[lid]; if (m && m.text && m.text.trim()) return m.text.trim();
    var p = (Sparkle.get(G5W_NB, []) || []).filter(function (x) { return String(x.lid) === String(lid); })[0];
    return p && p.text ? p.text.trim() : '';
  }
  function g5wLastTime() {
    var C = D.ww.carry || [], host = document.querySelector('.g5w-carry-host'), box = document.getElementById(D.ww.check.box || 'journal-writing');
    if (!host || !box || !C.length) return;
    var got = C.map(function (c) { return { lid: c.lid, title: c.title, text: g5wEarlier(c.lid) }; }).filter(function (p) { return p.text; });
    var none = '<p class="g5w-carry-none">We couldn’t find your writing from last time on this computer. ' + (D.ww.fill ? 'Open it in Canvas and type it in the box.' : 'You can open it in Canvas.') + '</p>';
    if (D.ww.fill) {
      var st = Sparkle.get('oao.g5ela.ww.st.' + LID + '.' + box.id, null), had = box.value.trim() || (st && st.text && st.text.trim());
      if (!had && got.length) {   /* only an empty box, and before the Studio is built */
        box.value = got.map(function (x) { return x.text; }).join('\n\n');
        box.dispatchEvent(new Event('input', { bubbles: true }));
      }
      host.innerHTML = '<div class="g5w-page-carry"><div class="g5w-carry-k">✏️ Your writing from last time</div>' +
        (got.length ? '<p class="g5w-carry-note">It’s already in the box below. Make your changes right in the box.</p>' : none) + '</div>';
      return;
    }
    host.innerHTML = '<div class="g5w-page-carry"><div class="g5w-carry-k">📒 Your writing from last time</div>' + (got.length
      ? '<div class="g5w-carry-pages">' + got.map(function (p) {
          return '<div class="g5w-carry-page"><b>Lesson ' + esc(p.lid) + ' · ' + esc(p.title) + '</b><p>' + esc(p.text).replace(/\n/g, '<br>') + '</p></div>'; }).join('') + '</div>'
      : none) + '</div>';
  }
  function buildWW() {
    g5wMirror();
    var W = D.ww; if (!W) return;
    ['guide', 'writer'].forEach(function (k) { var o = (W.who || {})[k] || {}; for (var p in o) G5W_WHO[k][p] = o[p]; });
    var goal = document.querySelector('.g5w-goal'); if (!goal) return;
    goal.querySelectorAll('.g5w-hear-eg').forEach(function (b) {
      b.onclick = function () {
        if (b.classList.contains('on')) { audioStopAll(); b.classList.remove('on'); return; }
        audioStopAll();
        var txt = b.parentNode.querySelector('.g5w-eg-t').textContent, off = function () { b.classList.remove('on'); };
        g5wPlay(W.goalClip, txt, 'guide', off); b.classList.add('on');
      };
    });
    if (W.demo) g5wDemo(W.demo);
    g5wGuess(); g5wLastTime(); if (W.studio) g5wStudio(); g5wCheck();
  }

  /* ══ PAGE GAMES (Dec 26 2026): match, sort, pick and fill-in. Words live in the page; every wrong tap says why. ══ */
  function buildGames() {
    var gk = KEY + '.gx', st = store(gk) || {};
    function save(id, v) { st[id] = v; store(gk, st); if (typeof window.gatherAnswers === 'function') try { window.gatherAnswers(); } catch (e) {} }
    function say(g, ok, t) { var f = g.querySelector('.gx-fb'); f.className = 'gx-fb ' + (ok ? 'ok' : 'no'); f.textContent = t; }
    document.querySelectorAll('.gx-match').forEach(function (g) {
      var on = null, items = [].slice.call(g.querySelectorAll('.match-item')), n = items.length / 2, done = st[g.id] || [];
      function key(x) { return x.getAttribute('data-match'); }
      function fin() { if (g.querySelectorAll('.matched').length >= items.length) say(g, true, '✓ ' + (g.getAttribute('data-end') || 'All matched.')); }
      items.forEach(function (x) {
        x.setAttribute('role', 'button'); x.tabIndex = 0;
        if (done.indexOf(key(x)) >= 0) x.classList.add('matched');
        x.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); x.click(); } });
        x.addEventListener('click', function () {
          if (x.classList.contains('matched')) return;
          if (on === x) { x.classList.remove('selected'); on = null; return; }
          if (!on || on.classList.contains('is-word') === x.classList.contains('is-word')) { if (on) on.classList.remove('selected'); on = x; x.classList.add('selected'); return; }
          var w = on.classList.contains('is-word') ? on : x; on.classList.remove('selected');
          if (key(on) === key(x)) {
            on.classList.add('matched'); x.classList.add('matched'); if (done.indexOf(key(x)) < 0) done.push(key(x)); save(g.id, done);
            say(g, true, '✓ Yes. That’s what ' + w.textContent.trim() + ' means.'); fin();
          } else {
            say(g, false, w.getAttribute('data-why')); [on, x].forEach(function (y) { y.classList.add('gx-no'); setTimeout(function () { y.classList.remove('gx-no'); }, 500); });
          }
          on = null;
        });
      });
      fin();
    });
    document.querySelectorAll('.gx-sort').forEach(function (g) {
      var on = null, chips = [].slice.call(g.querySelectorAll('.sort-bank .sort-chip')), done = st[g.id] || [];
      function place(c) {
        var d = g.querySelector('.sort-col-drop[data-col="' + c.getAttribute('data-group') + '"]'), k = document.createElement('span');
        k.className = 'sort-chip correct'; k.textContent = c.textContent; d.appendChild(k); c.classList.add('placed'); c.disabled = true;
      }
      function fin() { if (g.querySelectorAll('.sort-chip.correct').length >= chips.length) say(g, true, '✓ ' + (g.getAttribute('data-end') || 'All sorted.')); }
      chips.forEach(function (c) {
        if (done.indexOf(c.textContent) >= 0) place(c);
        c.addEventListener('click', function () { if (on) on.classList.remove('selected'); on = on === c ? null : c; if (on) on.classList.add('selected'); });
      });
      g.querySelectorAll('.sort-col').forEach(function (col) {
        var b = col.querySelector('.sort-col-title');
        col.addEventListener('click', function () {
          if (!on) { say(g, false, 'Tap a word first. Then tap the group it belongs in.'); return; }
          var name = col.querySelector('.sort-col-drop').getAttribute('data-col'), c = on; on = null; c.classList.remove('selected');
          if (c.getAttribute('data-group') === name) { place(c); done.push(c.textContent); save(g.id, done); say(g, true, '✓ Yes. ' + c.textContent + ' goes with ' + b.textContent.trim() + '.'); fin(); }
          else { say(g, false, c.getAttribute('data-why')); c.classList.add('gx-no'); setTimeout(function () { c.classList.remove('gx-no'); }, 500); }
        });
      });
      fin();
    });
    document.querySelectorAll('.gx-pick').forEach(function (g) {
      var bs = [].slice.call(g.querySelectorAll('.gx-opt'));
      function win(b) { bs.forEach(function (x) { x.disabled = true; x.classList.toggle('right', x === b); }); g.classList.add('gx-done'); g.setAttribute('data-done', 'true'); say(g, true, '✓ Yes. ' + b.getAttribute('data-why')); }
      bs.forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.getAttribute('data-ok') === '1') { win(b); save(g.id, 1); }
          else { b.classList.add('wrong'); say(g, false, b.getAttribute('data-why')); }
        });
        if (st[g.id] && b.getAttribute('data-ok') === '1') win(b);
      });
    });
    document.querySelectorAll('.gx-fill').forEach(function (g) {
      var ins = [].slice.call(g.querySelectorAll('.fillin-input')), btn = g.querySelector('.gx-check');
      function ok(i) { return i.value.trim().toLowerCase() === i.getAttribute('data-answer').toLowerCase(); }
      function lock(i) { i.classList.add('correct'); i.disabled = true; }
      ins.forEach(function (i) { var v = (st[g.id] || {})[i.id]; if (v) { i.value = v; if (ok(i)) lock(i); } });
      function fin() { if (ins.every(ok)) { say(g, true, '✓ ' + (g.getAttribute('data-end') || 'All correct.')); btn.disabled = true; return true; } }
      btn.addEventListener('click', function () {
        var v = {}, no = []; ins.forEach(function (i) { v[i.id] = i.value.trim(); if (ok(i)) lock(i); else if (i.value.trim()) no.push(i.getAttribute('data-why')); });
        save(g.id, v); if (fin()) return;
        say(g, false, no.length ? no[0] : 'Type an answer in each empty box. Then tap Check.');
      });
      fin();
    });
  }

  /* Pictures for the week-long word game. Each takes the share done (0-1) and the count done (0-24). Week 1 is the river (in buildHaul). */
  var HAUL_SCENES = {
    press: function (p, n) {   // week 15, Writer's Bridge: 24 pieces of type spell NEWS FROM BOSTON HARBOR 1773
      var o = '<svg viewBox="0 0 900 320" aria-hidden="true"><rect width="900" height="320" fill="#4B3626"/><path d="M0,60 H900 M0,132 H900 M0,204 H900 M0,276 H900" stroke="#3E2C1E" stroke-width="3"/><rect x="118" y="14" width="664" height="292" rx="8" fill="#2E2A28"/><rect x="134" y="30" width="632" height="260" fill="#6C6660"/><g fill="#8D867E"><circle cx="126" cy="22" r="5"/><circle cx="774" cy="22" r="5"/><circle cx="126" cy="298" r="5"/><circle cx="774" cy="298" r="5"/></g>';
      var rows = [['NEWS', 'FROM'], ['BOSTON'], ['HARBOR'], ['1773']], i = 0, y = 40;
      rows.forEach(function (r) {
        var len = r.join('').length + (r.length - 1) * .6, x = 450 - len * 30 + 2;
        r.forEach(function (w, wi) { if (wi) x += 36; w.split('').forEach(function (c) {
          var on = i < n; i++;
          o += '<rect x="' + x + '" y="' + y + '" width="54" height="54" rx="4" fill="' + (on ? '#E9E1CF' : '#5A544E') + '" stroke="' + (on ? '#8A7446' : '#7C756C') + '" stroke-width="2"' + (on ? '' : ' stroke-dasharray="5 4"') + '/>';
          if (on) o += '<text x="' + (x + 27) + '" y="' + (y + 42) + '" text-anchor="middle" font-family="Georgia,serif" font-size="42" font-weight="700" fill="#1D1A17">' + c + '</text>';
          x += 60; }); });
        y += 62; });
      o += '<g transform="translate(58,232)"><circle r="40" fill="#1D1A17"/><path d="M-9,-36 q9,-20 18,0" fill="none" stroke="#8D867E" stroke-width="5"/><ellipse rx="28" ry="24" fill="#2F2B45"/></g><g transform="translate(842,226)"><rect x="-10" y="-70" width="20" height="54" rx="8" fill="#8A5A34"/><circle r="32" fill="#C9A36A"/><circle cy="4" r="27" fill="#1D1A17"/></g>';
      return o + '</svg>'; },
    bridge: function (p, n) {   // week 16, Writer's Bridge: 24 planks across a creek
      var o = '<svg viewBox="0 0 900 320" aria-hidden="true"><rect width="900" height="320" fill="#D8E8EC"/><circle cx="700" cy="58" r="30" fill="#F7DD93"/><path d="M0,132 q110,-54 230,-14 t240,-10 t230,6 t200,-12 V230 H0z" fill="#A9C3A0"/><path d="M0,160 q150,-30 300,-6 t320,-4 t280,0 V240 H0z" fill="#86A97C"/><rect y="236" width="900" height="84" fill="#5E93A8"/><path d="M150,262 q60,8 120,0 t120,0 t120,0 t120,0 M210,292 q60,8 120,0 t120,0 t120,0 t120,0" stroke="#9CC4D1" stroke-width="4" fill="none"/>';
      o += '<path d="M0,196 H112 q26,40 20,124 H0z M900,196 H788 q-26,40 -20,124 H900z" fill="#7A6A3E"/><path d="M0,196 H112 v14 H0z M900,196 H788 v14 H900z" fill="#6E8F4C"/>';
      [[40, 0], [846, 1]].forEach(function (t) { o += '<g transform="translate(' + t[0] + ',196)"><rect x="-6" y="-58" width="12" height="60" fill="#6B4A2C"/><circle cy="-78" r="34" fill="#4F7B4A"/><circle cx="-20" cy="-58" r="22" fill="#5C8A55"/><circle cx="22" cy="-60" r="22" fill="#5C8A55"/></g>'; });
      var Y = function (x) { return 200 + 26 * Math.sin((x - 108) / 684 * Math.PI); };
      var rope = function (dy) { var d = ''; for (var x = 100; x <= 800; x += 20) d += (d ? ' L' : 'M') + x + ',' + (Y(Math.max(108, Math.min(792, x))) + dy); return d; };
      o += '<path d="M100,140 V214 M800,140 V214" stroke="#5A3E26" stroke-width="13" stroke-linecap="round"/>';
      for (var i = 0; i < 24; i++) { var x = 108 + i * 28.5; if (i < n) o += '<rect x="' + x + '" y="' + (Y(x + 14) - 7) + '" width="26" height="15" rx="2" fill="' + (i % 2 ? '#B98A54' : '#A97A46') + '" stroke="#6B4A2C" stroke-width="1.5"/>'; }
      o += '<path d="' + rope(0) + '" fill="none" stroke="#7A5A36" stroke-width="3" opacity="' + (n ? .5 : 1) + '"/><path d="' + rope(-56) + '" fill="none" stroke="#7A5A36" stroke-width="5"/>';
      for (var k = 1; k < 12; k++) { var kx = 108 + k * 57; o += '<path d="M' + kx + ',' + (Y(kx) - 56) + ' V' + Y(kx) + '" stroke="#7A5A36" stroke-width="2.5"/>'; }
      if (n >= 24) o += '<g fill="#fff" stroke="#8A7446" stroke-width="1.5">' + [[300, 60], [360, 40], [430, 66]].map(function (b) { return '<path d="M' + b[0] + ',' + b[1] + ' q14,-16 24,0 q12,-16 24,0 q-12,-6 -24,6 q-12,-12 -24,-6z"/>'; }).join('') + '</g>';
      return o + '</svg>'; },
    shelf: function (p, n) {   // week 17, Writer's Bridge: 24 books go back on two shelves
      var o = '<svg viewBox="0 0 900 320" aria-hidden="true"><rect width="900" height="320" fill="#3D2B1D"/><rect x="24" y="14" width="852" height="292" fill="#24180F"/><rect x="24" y="146" width="852" height="16" fill="#7A5330"/><rect x="24" y="290" width="852" height="16" fill="#7A5330"/><rect x="24" y="14" width="852" height="12" fill="#7A5330"/><path d="M24,14 V306 M876,14 V306" stroke="#7A5330" stroke-width="14"/>';
      var C = ['#8C2F2B', '#1F4E5F', '#C7922C', '#3F6B45', '#5B3A6B', '#A65A2E', '#21406B', '#7C6A3A'], H = [104, 96, 110, 90, 102, 112, 94, 106], W = [50, 44, 56, 42, 52, 46, 54, 48];
      for (var i = 0; i < 24; i++) {
        var row = i < 12 ? 0 : 1, c = i % 12, b = (i * 3 + row) % 8, x = 44 + c * 58, base = row ? 290 : 146, h = H[b], w = W[b];
        if (i < n) o += '<g><rect x="' + x + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '" rx="3" fill="' + C[(i * 5 + row * 3) % 8] + '"/><path d="M' + x + ',' + (base - h + 16) + ' h' + w + ' M' + x + ',' + (base - h + 22) + ' h' + w + ' M' + x + ',' + (base - 16) + ' h' + w + '" stroke="#F2D899" stroke-width="2.5"/><rect x="' + (x + w / 2 - 9) + '" y="' + (base - h + 34) + '" width="18" height="24" rx="2" fill="#F2D899" opacity=".85"/></g>';
        else o += '<rect x="' + x + '" y="' + (base - 92) + '" width="44" height="92" rx="3" fill="none" stroke="#5A422C" stroke-width="2" stroke-dasharray="6 5"/>';
      }
      o += '<g transform="translate(806,146)"><path d="M-26,0 h52 l-6,-12 h-40z" fill="#C7922C"/><rect x="-11" y="-62" width="22" height="50" fill="#F4EBD2"/><path d="M0,-90 q13,16 0,28 q-13,-12 0,-28z" fill="' + (n >= 24 ? '#FFD45E' : '#8A7A5C') + '"/></g>';
      if (n >= 24) o += '<circle cx="806" cy="72" r="66" fill="#FFE08A" opacity=".18"/>';
      o += '<g transform="translate(806,290)"><path d="M-24,0 q-4,-40 24,-40 q28,0 24,40z" fill="#2B2F45"/><path d="M4,-38 q8,-52 44,-70 q-8,44 -36,72" fill="#F4F0E4" stroke="#8A7446" stroke-width="2"/></g>';
      return o + '</svg>'; },
    chart: function (p, n) {   // week 12, Chapters 14-16: 24 marks take the Astrea from Salem to Manila
      var P = [[94, 29], [163, 32], [231, 39], [298, 41], [270, 62], [249, 100], [236, 143], [249, 187], [257, 230], [291, 273], [351, 305], [420, 312], [480, 316], [540, 301], [600, 280], [660, 258], [711, 237], [754, 215], [791, 202], [804, 187], [810, 161], [827, 143], [844, 133], [855, 127]], L = [['Salem', 42 - 8, 28 - 14, 'middle'], ['Lisbon', P[3][0] + 14, P[3][1] - 10, 'start'], ['Cape of Good Hope', P[11][0], P[11][1] + 28, 'middle'], ['Manila', 892, P[23][1] - 34, 'end']];
      var o = '<svg viewBox="0 -26 900 392" aria-hidden="true"><rect y="-26" width="900" height="392" fill="#F3E6C8"/><path d="M0,82 H900 M0,179 H900 M0,264 H900 M171,-26 V366 M343,-26 V366 M514,-26 V366 M686,-26 V366" stroke="#D9C79C" stroke-width="2"/><path d="M270,126 L274,79 L317,54 L386,47 L480,68 L527,136 L561,136 L514,197 L514,233 L493,265 L463,298 L420,301 L394,244 L381,179 L364,161 L309,161z M304,47 L304,25 L339,22 L326,7 L364,-11 L514,-11 L514,32 L463,47 L429,43 L403,36 L364,25 L339,47z M493,68 L497,47 L506,-11 L917,-11 L917,29 L866,43 L861,72 L814,108 L806,136 L784,143 L784,172 L763,143 L737,100 L686,126 L673,151 L651,108 L591,90 L557,75 L587,108 L536,133 L493,79z M-17,-11 L94,-11 L69,18 L43,27 L21,43 L-17,68z M-17,151 L86,143 L129,179 L193,204 L171,258 L107,305 L64,344 L-17,344z M750,161 L789,187 L793,197 L776,190z M797,204 L831,204 L831,210 L797,208z M810,176 L844,158 L849,176 L836,194 L814,190z M857,115 L866,115 L870,129 L860,129z M531,265 L557,233 L549,269z M831,258 L917,222 L917,301 L836,301z" fill="#CDB98A" stroke="#8A7446" stroke-width="2" stroke-linejoin="round"/>';
      o += '<g transform="translate(96,112) scale(.8)" stroke="#8A7446" stroke-width="2" fill="#F3E6C8"><circle r="26"/><path d="M0,-34 L6,-6 L34,0 L6,6 L0,34 L-6,6 L-34,0 L-6,-6z" fill="#B88A2C"/></g>';
      var d = 'M' + 42 + ',' + 28; for (var k = 0; k < n; k++) d += ' L' + P[k][0] + ',' + P[k][1];
      o += '<path d="' + d + '" fill="none" stroke="#A63B2A" stroke-width="4" stroke-dasharray="9 6"/>';
      for (var j = 0; j < 24; j++) o += j < n ? '<path d="M' + (P[j][0] - 5) + ',' + (P[j][1] - 5) + ' l10,10 m0,-10 l-10,10" stroke="#A63B2A" stroke-width="3.5"/>' : '<circle cx="' + P[j][0] + '" cy="' + P[j][1] + '" r="2.6" fill="#B9A677"/>';
      L.forEach(function (t) { o += '<text x="' + t[1] + '" y="' + t[2] + '" text-anchor="' + t[3] + '" font-family="Georgia,serif" font-size="19" font-weight="700" fill="#3B2C14" stroke="#F3E6C8" stroke-width="5" paint-order="stroke">' + t[0] + '</text>'; });
      o += '<circle cx="' + 42 + '" cy="' + 28 + '" r="6" fill="#0E1C42"/>';
      var s = n ? P[n - 1] : [42, 28];
      return o + '<g transform="translate(' + s[0] + ',' + (s[1] - 8) + ')"><path d="M-18,-4 H20 l-6,11 H-12z" fill="#0E1C42"/><path d="M-6,-6 V-34 M8,-6 V-30" stroke="#0E1C42" stroke-width="3"/><path d="M-15,-31 q9,4 18,0 v20 q-9,4 -18,0z M1,-27 q7,3 14,0 v16 q-7,3 -14,0z" fill="#FFFDF6" stroke="#0E1C42" stroke-width="1.5"/></g></svg>'; },
    ledger: function (p, n) {   // week 13, Chapters 18-20: 24 smudged numbers on a page of tables get fixed
      var o = '<svg viewBox="0 0 900 330" aria-hidden="true"><rect width="900" height="330" fill="#6B4A30"/><rect x="24" y="14" width="852" height="302" rx="6" fill="#FBF3DF"/><text x="450" y="44" text-anchor="middle" font-family="Georgia,serif" font-size="21" font-weight="700" fill="#3B2C14">A TABLE OF NUMBERS FOR SAILORS</text><path d="M44,56 H856 M44,300 H856" stroke="#8A7446" stroke-width="2"/><path d="M247,56 V300 M450,56 V300 M653,56 V300" stroke="#D3C08F" stroke-width="2"/>', bad = 0;
      for (var r = 0; r < 6; r++) for (var c = 0; c < 8; c++) {
        var x = 95 + c * 101.5, y = 88 + r * 40, v = ((r * 7919 + c * 6151 + 31337) % 89999 + 10000), t = String(v).slice(0, 2) + '.' + String(v).slice(2), isBad = (r + c) % 2 === 0;
        if (!isBad) { o += '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Georgia,serif" font-size="21" fill="#7A6A4A">' + t + '</text>'; continue; }
        if (bad++ < n) o += '<rect x="' + (x - 44) + '" y="' + (y - 23) + '" width="88" height="31" rx="6" fill="#E2F0E4"/><text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Georgia,serif" font-size="21" font-weight="700" fill="#17573A">' + t + '</text>';
        else o += '<ellipse cx="' + x + '" cy="' + (y - 7) + '" rx="40" ry="14" fill="#E9C9BE"/><text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Georgia,serif" font-size="22" font-weight="700" fill="#A63B2A">?</text>';
      }
      return o + '</svg>'; },
    fog: function (p, n) {   // week 14, Chapter 24: 24 clouds of fog lift off Salem Harbor
      var o = '<svg viewBox="0 0 900 320" aria-hidden="true"><defs><radialGradient id="g5fog"><stop offset="0" stop-color="#F4F6F8"/><stop offset=".7" stop-color="#E3E8ED" stop-opacity=".97"/><stop offset="1" stop-color="#D5DCE3" stop-opacity="0"/></radialGradient></defs><rect width="900" height="320" fill="#1B2745"/><g fill="#F4E9BE"><circle cx="120" cy="40" r="3"/><circle cx="300" cy="28" r="2.5"/><circle cx="470" cy="52" r="3"/><circle cx="640" cy="26" r="2.5"/><circle cx="560" cy="80" r="2"/></g><rect y="208" width="900" height="112" fill="#2A3B62"/><path d="M200,250 q120,8 240,0 t240,0 M160,286 q120,8 240,0 t240,0" stroke="#41568A" stroke-width="3" fill="none"/>';
      if (n >= 24) o += '<path d="M112,96 L900,30 V150z" fill="#FFE9A6" opacity=".32"/>';
      o += '<path d="M0,222 q60,-34 190,-6 v20 H0z" fill="#3A3F45"/><path d="M92,206 l8,-96 h24 l8,96z" fill="#F2EFE6"/><path d="M95,170 h34 l2,20 h-38z" fill="#A63B2A"/><rect x="98" y="88" width="28" height="22" fill="' + (n >= 24 ? '#FFE08A' : '#8C93A0') + '"/><path d="M94,88 l18,-16 l18,16z" fill="#2B2F36"/>';
      o += '<path d="M640,214 q120,-30 260,-12 v24 H640z" fill="#4A4F55"/><rect x="730" y="116" width="132" height="92" fill="#F4F0E4"/><path d="M718,118 l78,-40 l78,40z" fill="#5A4636"/><rect x="782" y="66" width="28" height="14" fill="#F4F0E4"/><rect x="784" y="164" width="26" height="44" fill="#5A4636"/>';
      [[744, 134], [830, 134], [744, 170], [830, 170], [786, 130]].forEach(function (w) { o += '<rect x="' + w[0] + '" y="' + w[1] + '" width="20" height="22" fill="#FFD979"/>'; });
      o += '<g transform="translate(330,60)"><path d="M52,14 V170 M112,0 V170 M172,20 V170" stroke="#C9B48C" stroke-width="6"/><path d="M26,30 h54 q-7,34 0,56 h-54 q7,-26 0,-56z M82,16 h62 q-8,40 0,68 h-62 q8,-30 0,-68z M148,36 h50 q-7,30 0,50 h-50 q7,-22 0,-50z" fill="#F7EFDC"/><path d="M-10,164 H236 l-26,40 H16z" fill="#6B4A30"/><path d="M-10,164 H236 l-5,9 H-5z" fill="#C7922C"/></g>';
      var ord = [0, 7, 16, 23, 3, 20, 12, 9, 5, 18, 1, 22, 14, 8, 6, 17, 10, 21, 2, 15, 13, 4, 19, 11];
      for (var k = n; k < 24; k++) { var q = ord[k], c = q % 8, r = Math.floor(q / 8); o += '<ellipse cx="' + (56 + c * 113) + '" cy="' + (62 + r * 98) + '" rx="112" ry="82" fill="url(#g5fog)"/>'; }
      return o + '</svg>'; },
    onions: function (p, n) {   // week 2, Chapter 8: 24 onion plants, one weed each
      var o = '<svg viewBox="0 0 900 260" aria-hidden="true"><rect width="900" height="66" fill="#CFE3EE"/><path d="M0,66 q220,-26 450,-6 t450,-4 v40 H0z" fill="#8FB58A"/><path d="M700,58 q60,-10 130,0 v12 H700z" fill="#86AFC2"/><g><rect x="770" y="34" width="40" height="22" fill="#7A6248"/><path d="M762,36 l28,-18 l28,18z" fill="#A98F5B"/></g><rect y="70" width="900" height="16" fill="#8FB58A"/><rect y="84" width="900" height="176" fill="#8A6443"/>';
      for (var r = 0; r < 4; r++) { o += '<path d="M0,' + (118 + r * 42) + ' h900" stroke="#6E4D31" stroke-width="9" opacity=".55"/>';
        for (var c = 0; c < 6; c++) { var k = r * 6 + c, x = 80 + c * 148, y = 118 + r * 42;
          o += '<g transform="translate(' + x + ',' + y + ')"><ellipse cx="0" cy="-2" rx="9" ry="7" fill="#F1E3C4" stroke="#C9AE78"/><path d="M0,-6 q-2,-16 -8,-26 M0,-6 q0,-18 1,-30 M0,-6 q4,-14 10,-24" stroke="#3F8A4B" stroke-width="4" fill="none" stroke-linecap="round"/>';
          if (k >= n) o += '<g><path d="M26,0 q-10,-14 -20,-12 M26,0 q0,-18 -6,-26 M26,0 q6,-16 16,-20 M26,0 q12,-6 22,-6" stroke="#5B6B2A" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="20" cy="-26" r="5" fill="#D9C64A"/></g>';
          o += '</g>'; } }
      return o + '</svg>'; },
    thatch: function (p, n) {   // week 3, Chapter 12: 24 bundles on Hannah's roof
      var o = '<svg viewBox="0 0 900 270" aria-hidden="true"><rect width="900" height="270" fill="#DCEAF0"/><path d="M0,176 q230,-22 450,-4 t450,-6 v104 H0z" fill="#93B47E"/><ellipse cx="760" cy="218" rx="118" ry="20" fill="#7FA6B8"/><rect x="250" y="160" width="400" height="86" fill="#A58A66"/><rect x="418" y="182" width="58" height="64" fill="#5A4129"/><rect x="300" y="182" width="50" height="34" fill="#F6DF9C" stroke="#5A4129" stroke-width="4"/><rect x="560" y="26" width="32" height="50" fill="#8C6E58"/><path d="M300,48 H600 L684,166 H216z" fill="#6B5136"/>';
      for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) { var k = (3 - r) * 6 + c; if (k >= n) continue;
        var y = 48 + r * 29.5, l = 300 - r * 21, w = (300 + r * 42) / 6, x = l + c * w;
        o += '<path d="M' + x + ',' + y + ' h' + w + ' l' + (c - 2.5) * 2 + ',34 h-' + w + 'z" fill="' + (k % 2 ? '#D8B65E' : '#C9A24A') + '" stroke="#A9843A"/><path d="M' + (x + w * .3) + ',' + (y + 4) + ' v24 M' + (x + w * .6) + ',' + (y + 4) + ' v24" stroke="#A9843A" stroke-width="2"/>'; }
      return o + '<path d="M660,246 l40,-150 M684,250 l40,-150 M668,214 h26 M678,178 h26 M688,142 h26" stroke="#5A4129" stroke-width="6"/></svg>'; },
    lanterns: function (p, n) {   // week 4, Chapter 16: a dark new house, 24 pumpkin lanterns
      var o = '<svg viewBox="0 0 900 280" aria-hidden="true"><rect width="900" height="280" fill="#1B2440"/><circle cx="806" cy="50" r="24" fill="#F2E6BE"/><path d="M0,244 q300,-16 900,0 v36 H0z" fill="#121A2E"/><path d="M196,64 L450,12 L704,64z" fill="#3B2B22"/><rect x="214" y="62" width="472" height="190" fill="#5B4635"/>';
      for (var i = 0; i < 9; i++) o += '<path d="M214,' + (82 + i * 19) + ' h472" stroke="#4A3829" stroke-width="2"/>';
      for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) { var k = r * 6 + c, x = 234 + c * 75, y = 70 + r * 45, on = k < n;
        o += '<rect x="' + x + '" y="' + y + '" width="54" height="38" fill="' + (on ? '#FFD979' : '#1A1712') + '" stroke="#2C2018" stroke-width="3"/>';
        if (on) o += '<g transform="translate(' + (x + 27) + ',' + (y + 23) + ')"><ellipse rx="17" ry="12" fill="#E0812B"/><path d="M-6,-12 q0,-5 4,-6" stroke="#4E6B2C" stroke-width="3" fill="none"/><path d="M-9,-3 l4,-4 l3,5z M9,-3 l-4,-4 l-3,5z M-8,4 q8,6 16,0 q-8,2 -16,0z" fill="#FFF3B8"/></g>'; }
      return o + '</svg>'; },
    ice: function (p, n) {   // week 5, Chapter 21: 24 pieces of river ice melt, and the ketch comes in
      var o = '<svg viewBox="0 0 900 280" aria-hidden="true"><rect width="900" height="280" fill="#CFE4EF"/><path d="M0,62 q200,-34 420,-12 t480,-14 v40 H0z" fill="' + (p > .5 ? '#9DBB84' : '#DDE6EA') + '"/><rect y="66" width="900" height="214" fill="#5E93AE"/><path d="M0,104 q225,10 450,0 t450,0 M0,164 q225,10 450,0 t450,0 M0,226 q225,10 450,0 t450,0" stroke="#7FB0C6" stroke-width="3" fill="none"/>';
      for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) { var k = r * 6 + c; if (k < n) continue; var x = 78 + c * 128 + (r % 2) * 40, y = 96 + r * 47;
        o += '<g transform="translate(' + x + ',' + y + ')"><path d="M-50,-8 l24,-14 l44,2 l30,14 l-12,18 l-52,6z" fill="#F4FAFD" stroke="#A9C7D6" stroke-width="3" stroke-linejoin="round"/><path d="M-36,12 l50,2 l22,-4" stroke="#C6DCE6" stroke-width="5" fill="none"/></g>'; }
      if (n >= 24) o += '<g transform="translate(450,190)"><path d="M-120,0 H124 l-26,42 H-88z" fill="#6B4A30"/><path d="M-120,0 H124 l-4,8 H-116z" fill="#C7922C"/><path d="M-24,0 V-150 M66,0 V-112" stroke="#4E3621" stroke-width="7"/><path d="M-32,-140 q-62,60 -70,124 h70z M-14,-140 q56,60 60,124 h-60z M74,-104 q40,44 44,88 h-44z" fill="#FBF6E8" stroke="#C9BFA4" stroke-width="2"/></g>';
      return o + '</svg>'; },
    spoons: function (p, n) {   // week 6, Mr. Lapham's shop: 24 dull spoons, polished one by one
      var o = '<svg viewBox="0 0 900 300" aria-hidden="true"><rect width="900" height="300" fill="#6B4A30"/><path d="M0,60 h900 M0,130 h900 M0,205 h900 M0,275 h900" stroke="#5A3D27" stroke-width="3"/>';
      for (var r = 0; r < 2; r++) o += '<rect x="24" y="' + (14 + r * 144) + '" width="852" height="16" rx="6" fill="#A87A4E" stroke="#3E2A1A" stroke-width="2"/>';
      for (var k = 0; k < 24; k++) { var c = k % 12, w = Math.floor(k / 12), x = 62 + c * 70.5, y = 30 + w * 144, on = k < n, a = on ? '#EEF2F6' : '#4B463F', b = on ? '#A9B4C0' : '#2F2B26';
        o += '<g transform="translate(' + x + ',' + y + ')"><path d="M-5,0 h10 l-2,58 h-6z" fill="' + a + '" stroke="' + b + '" stroke-width="2"/><ellipse cx="0" cy="80" rx="17" ry="25" fill="' + a + '" stroke="' + b + '" stroke-width="3"/>' + (on ? '<ellipse cx="-5" cy="73" rx="4" ry="10" fill="#fff"/><path d="M14,52 l3,7 l7,3 l-7,3 l-3,7 l-3,-7 l-7,-3 l7,-3z" fill="#FFF3B8"/>' : '') + '</g>'; }
      return o + '</svg>'; },
    tea: function (p, n) {   // week 7, Chapter 6: 24 chests of tea go over the side
      var o = '<svg viewBox="0 0 900 300" aria-hidden="true"><rect width="900" height="300" fill="#1B2745"/><circle cx="96" cy="46" r="22" fill="#F2E6BE"/><path d="M0,150 h210 v-34 h22 v-16 h26 v16 h34 v34z" fill="#111A30"/><path d="M430,150 V14 M640,150 V26" stroke="#3E2C1C" stroke-width="10"/><path d="M340,44 h180 M356,84 h148 M560,56 h160" stroke="#3E2C1C" stroke-width="7"/><path d="M345,46 q85,18 170,0 v12 q-85,14 -170,0z M565,58 q75,16 150,0 v11 q-75,13 -150,0z" fill="#CFC4A4"/><path d="M250,136 H846 l-44,78 H306z" fill="#5E3F27"/><path d="M250,136 H846 l-7,12 H258z" fill="#8A6239"/><rect y="206" width="900" height="94" fill="#2C4A68"/><path d="M0,232 q225,12 450,0 t450,0 M0,266 q225,12 450,0 t450,0" stroke="#4A6C8C" stroke-width="3" fill="none"/>';
      function chest(x, y, t) { return '<g transform="translate(' + x + ',' + y + ') rotate(' + t + ')"><rect x="-19" y="-13" width="38" height="26" rx="2" fill="#C99A5B" stroke="#5B3C1E" stroke-width="2"/><path d="M-19,-4 h38 M-8,-13 v26 M8,-13 v26" stroke="#5B3C1E" stroke-width="1.6"/></g>'; }
      for (var k = 0; k < 24; k++) {
        if (k < n) o += chest(40 + Math.round((k * .618 % 1) * 820), 234 + (k * 29) % 52, (k * 47) % 60 - 30);
        else { var i = k; o += chest(326 + (i % 12) * 41, 122 - Math.floor(i / 12) * 27, 0); } }
      return o + '</svg>'; },
    stars: function (p, n) {   // week 9, Chapter 4: 24 stars over the wharf; the last eight are the Big Dipper and the North Star
      var S = [[70, 40], [150, 86], [212, 34], [60, 130], [132, 168], [236, 118], [610, 58], [690, 30], [770, 74], [846, 36], [640, 128], [734, 142], [826, 128], [560, 172], [872, 176], [668, 186],
        [318, 132], [352, 122], [384, 128], [412, 138], [404, 170], [446, 178], [460, 148], [528, 24]];
      var o = '<svg viewBox="0 0 900 300" aria-hidden="true"><rect width="900" height="300" fill="#141C38"/><rect y="196" width="900" height="104" fill="#1C2A4E"/><path d="M0,212 q225,8 450,0 t450,0 M0,236 q225,8 450,0 t450,0" stroke="#2E4070" stroke-width="3" fill="none"/>';
      if (n >= 24) o += '<path d="M318,132 L352,122 L384,128 L412,138 L404,170 L446,178 L460,148 L412,138" stroke="#8FA6DA" stroke-width="2" fill="none"/><path d="M460,148 L528,24" stroke="#8FA6DA" stroke-width="2" stroke-dasharray="4 8"/><text x="544" y="30" font-size="17" fill="#E9EEFB" font-family="Georgia,serif">North Star</text><text x="300" y="112" font-size="17" fill="#E9EEFB" font-family="Georgia,serif">Big Dipper</text>';
      for (var k = 0; k < 24; k++) { var q = S[k], r = k === 23 ? 13 : k > 15 ? 10 : 8;
        o += k < n ? '<path transform="translate(' + q[0] + ',' + q[1] + ')" d="M0,-' + r + ' L' + r * .26 + ',-' + r * .26 + ' L' + r + ',0 L' + r * .26 + ',' + r * .26 + ' L0,' + r + ' L-' + r * .26 + ',' + r * .26 + ' L-' + r + ',0 L-' + r * .26 + ',-' + r * .26 + 'z" fill="#FFF3B8"/>' : '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.4" fill="#4A5A8C"/>'; }
      return o + '<path d="M0,262 H610 v12 H0z" fill="#5A432E"/><path d="M60,274 v26 M190,274 v26 M320,274 v26 M450,274 v26 M580,274 v26" stroke="#46331F" stroke-width="12"/><g fill="#0B1022"><path d="M470,262 q-4,-34 8,-44 q14,10 14,44z"/><circle cx="480" cy="211" r="9"/><path d="M504,262 q0,-20 6,-28 q10,6 10,28z"/><circle cx="511" cy="228" r="7"/></g></svg>'; },
    oars: function (p, n) {   // week 10, Chapter 6: no wind, so a rowboat pulls the ship to the harbor
      var x = 90 + p * 350, o = '<svg viewBox="0 0 900 280" aria-hidden="true"><rect width="900" height="280" fill="#F1E3C6"/><circle cx="330" cy="96" r="34" fill="#FBF1D2"/><path d="M640,142 q90,-34 260,-26 v40 H640z" fill="#9AA78A"/><rect y="146" width="900" height="134" fill="#B9C3BE"/><path d="M60,176 h180 M420,196 h150 M120,238 h220 M600,250 h170" stroke="#DCE2DC" stroke-width="4" stroke-linecap="round"/>';
      o += '<g><path d="M748,170 H900 v14 H748z" fill="#7A5B3E"/><path d="M764,184 v34 M812,184 v34 M860,184 v34" stroke="#5E452E" stroke-width="9"/><rect x="786" y="116" width="52" height="54" fill="#C9B48C"/><path d="M780,118 l32,-26 l32,26z" fill="#6B4A36"/><rect x="848" y="126" width="46" height="44" fill="#A9543F"/><path d="M842,128 l29,-22 l29,22z" fill="#54402F"/><rect x="804" y="132" width="14" height="16" fill="' + (n >= 24 ? '#FFE08A' : '#5E6B70') + '"/></g>';
      o += '<g transform="translate(' + x + ',0)"><path d="M40,60 V168 M96,46 V168 M150,66 V168" stroke="#4E3621" stroke-width="6"/><path d="M18,70 h46 q-6,34 0,58 h-46 q6,-28 0,-58z M68,58 h56 q-7,42 0,72 h-56 q7,-34 0,-72z M128,76 h44 q-6,30 0,54 h-44 q6,-26 0,-54z" fill="#F7EFDC" stroke="#C9B994" stroke-width="2"/><path d="M-6,162 H204 l-22,40 H18z" fill="#6B4A30"/><path d="M-6,162 H204 l-4,8 H-2z" fill="#C7922C"/><path d="M204,164 l34,-14" stroke="#4E3621" stroke-width="5"/><path d="M200,176 q40,22 74,10" stroke="#8A6D4B" stroke-width="3" fill="none"/>';
      return o + '<g><path d="M272,180 h76 l-12,18 h-54z" fill="#7B4F31"/><circle cx="294" cy="168" r="7" fill="#3B2C22"/><circle cx="322" cy="168" r="7" fill="#3B2C22"/><path d="M288,175 h12 v8 h-12z M316,175 h12 v8 h-12z" fill="#33507A"/><path d="M296,180 l' + (n % 2 ? '-20,24' : '14,26') + ' M324,180 l' + (n % 2 ? '-20,24' : '14,26') + '" stroke="#E4D6B4" stroke-width="4" stroke-linecap="round"/></g></g></svg>'; },
    cargo: function (p, n) {   // week 11, Chapter 12: 24 boxes go from the wharf onto the Henry
      function box(x, y) { return '<g transform="translate(' + x + ',' + y + ')"><rect width="36" height="26" fill="#C99A5B" stroke="#5B3C1E" stroke-width="2"/><path d="M0,8 h36 M10,0 v26 M26,0 v26" stroke="#5B3C1E" stroke-width="1.5"/></g>'; }
      var o = '<svg viewBox="0 0 900 300" aria-hidden="true"><rect width="900" height="300" fill="#D7E1EA"/><path d="M0,120 q160,-26 330,-8 v40 H0z" fill="#EEF3F7"/><rect y="196" width="900" height="104" fill="#6F8FA6"/><path d="M360,232 q135,8 270,0 t270,0 M360,268 q135,8 270,0 t270,0" stroke="#93AFC3" stroke-width="3" fill="none"/><rect x="18" y="78" width="104" height="94" fill="#9A5B45"/><path d="M8,82 L70,40 L132,82z" fill="#F7FAFC" stroke="#8C99A6"/><rect x="54" y="122" width="32" height="50" fill="#4E3525"/>';
      o += '<path d="M470,34 V196 M610,20 V196 M740,38 V196" stroke="#4E3621" stroke-width="8"/><path d="M420,58 h100 M430,98 h80 M552,46 h116 M562,90 h96 M694,62 h92 M702,100 h76" stroke="#4E3621" stroke-width="6"/><path d="M424,60 q46,14 92,0 v9 q-46,13 -92,0z M556,48 q54,15 108,0 v9 q-54,14 -108,0z M698,64 q42,13 84,0 v9 q-42,12 -84,0z" fill="#F5EEDC"/><path d="M392,176 H846 l-34,76 H440z" fill="#5E3F27"/><path d="M392,176 H846 l-6,13 H398z" fill="#C7922C"/><text x="620" y="226" text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="#F3E3BE">HENRY</text>';
      for (var k = 0; k < n; k++) o += box(436 + (k % 9) * 40, 150 - Math.floor(k / 9) * 26);
      o += '<path d="M0,172 H362 v16 H0z" fill="#8A6A4A"/><path d="M0,168 H362 v7 H0z" fill="#F7FAFC"/><path d="M40,188 v60 M150,188 v60 M260,188 v60 M346,188 v60" stroke="#5E452E" stroke-width="12"/><path d="M352,172 l58,2" stroke="#8A6A4A" stroke-width="8"/>';
      for (var j = 0; j < 24 - n; j++) o += box(142 + (j % 5) * 40, 142 - Math.floor(j / 5) * 26);
      return o + '</svg>'; },
    ride: function (p, n) {   // week 8, Chapter 11: 24 farmhouses along the road to Lexington wake up
      var o = '<svg viewBox="0 0 900 300" aria-hidden="true"><rect width="900" height="300" fill="#18213D"/><circle cx="450" cy="30" r="18" fill="#F2E6BE"/><path d="M0,92 q180,-40 380,-12 t520,-22 V300 H0z" fill="#223152"/><path d="M0,120 C260,96 640,120 900,104 M0,190 C260,166 640,190 900,174 M0,264 C260,240 640,264 900,248" stroke="#8B7A58" stroke-width="10" fill="none" opacity=".75"/>';
      function pt(k) { var r = Math.floor(k / 8), c = r % 2 ? 7 - k % 8 : k % 8; return [66 + c * 110, 106 + r * 72 - (c > 1 && c < 5 ? 2 : 0)]; }
      for (var k = 0; k < 24; k++) { var q = pt(k), on = k < n;
        o += '<g transform="translate(' + q[0] + ',' + q[1] + ')"><rect x="-24" y="-34" width="48" height="30" fill="' + (on ? '#7A5B3E' : '#2B2A33') + '"/><path d="M-30,-34 L0,-56 L30,-34z" fill="' + (on ? '#4E3725' : '#1D1D27') + '"/><rect x="-16" y="-26" width="12" height="13" fill="' + (on ? '#FFD979' : '#12141F') + '"/><rect x="4" y="-26" width="12" height="13" fill="' + (on ? '#FFD979' : '#12141F') + '"/></g>'; }
      var h = pt(Math.min(23, Math.max(0, n - 1))), flip = Math.floor(Math.max(0, n - 1) / 8) % 2;
      return o + '<g transform="translate(' + (h[0] + (flip ? -34 : 34)) + ',' + (h[1] + 6) + ') scale(' + (flip ? -1 : 1) + ',1)"><path d="M-22,-8 q8,-10 24,-8 l10,-10 l8,2 l-2,7 l-6,2 l-4,10 l6,12 l-4,1 l-8,-11 h-10 l-10,11 l-4,-2 l5,-10z" fill="#F3EBDA"/><path d="M-6,-16 l2,-13 l8,0 l3,9z" fill="#B4532A"/><circle cx="1" cy="-33" r="5" fill="#E9C9A6"/><path d="M-6,-36 h14 l-5,-6 h-5z" fill="#0F1424"/></g></svg>'; }
  };
  /* ══ WORD GAME: Haul the Dolphin (week 1). game = {type:'haul', title, sub, after, look, how, doneLine, total, items:[{w, parts:[..], hot:i, opts:[..], a:i, yes, no:{type:why}}]}
     Other weeks: scene:'onions'|'thatch'|'lanterns'|'ice'|'spoons'|'tea'|'ride'|'stars'|'oars'|'cargo'|'chart'|'ledger'|'fog', icon, aria, unit:[one, many], ask, allDone, and items with show (word with _ for the gap) and full (the finished word) in place of parts.
     In Chapter 2 the crew rows an anchor ahead and pulls the becalmed ship to it. Each right answer is one pull; the week's pulls add up. */
  function buildHaul() {
    var G = D.game; if (!G || G.type !== 'haul') return;
    var wk = 'haul.wk' + L.week, st = store(wk) || {}, mine = st[L.day] || { done: [] }, N = G.items.length, idx = 0;
    while (idx < N && mine.done.indexOf(idx) >= 0) idx++;
    var wrap = h('div', { 'class': 'activity g5-game g5-haul' });
    wrap.innerHTML = '<div class="activity-head"><div class="activity-num g5-game-num" aria-hidden="true">' + esc(G.icon || '⛵') + '</div><div><div class="activity-title">' + esc(G.title) + '</div><div class="activity-sub">' + esc(G.sub) + '</div></div></div>';
    var body = h('div', { 'class': 'activity-body' }); wrap.appendChild(body);
    var look = h('details', { 'class': 'g5-look' }, [h('summary', { text: '👀 What am I looking at?' }), h('p', { text: G.look })]); if (!mine.done.length) look.open = true;
    body.appendChild(look); if (G.how) body.appendChild(howLine(G.how));
    var scene = h('div', { 'class': 'g5-haul-scene', role: 'img', 'aria-label': G.aria || 'A sailing ship on a calm river between Saybrook and Wethersfield. Each right answer pulls it upriver.' });
    var q = h('div', { 'class': 'g5-stone-step', 'aria-live': 'polite' }), word = h('div', { 'class': 'g5-haul-word' }), ctrl = h('div', { 'class': 'g5-stone-ctrl' }), fb = h('p', { 'class': 'g5-stone-fb', 'aria-live': 'polite' }), tally = h('p', { 'class': 'g5-stone-tally' });
    [scene, q, word, ctrl, fb, tally].forEach(function (n) { body.appendChild(n); });
    function pulls() { var t = 0; Object.keys(st).forEach(function (k) { t += (st[k].done || []).length; }); return t; }
    var U = G.unit || ['pull', 'pulls'];
    function draw() {
      if (HAUL_SCENES[G.scene]) {
        scene.innerHTML = HAUL_SCENES[G.scene](Math.min(1, pulls() / 24), pulls());
        tally.textContent = 'Today: ' + mine.done.length + ' of ' + N + ' ' + U[1] + '. This week: ' + pulls() + ' of ' + (G.total || 24) + '.'; return;
      }
      var T = G.total || 24, p = Math.min(1, pulls() / T), x = 120 + p * 610, pines = '';
      for (var i = 0; i < 26; i++) { var px = i * 37 - 6, ph = 34 + (i * 53 % 26); pines += '<path d="M' + px + ',78 l11,-' + ph + ' l11,' + ph + 'z" fill="' + (i % 3 ? '#3F5B45' : '#33503C') + '"/>'; }
      scene.innerHTML = '<svg viewBox="0 0 900 220" aria-hidden="true"><defs><linearGradient id="g5hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FB9BC"/><stop offset="1" stop-color="#5F8288"/></linearGradient></defs>' +
        '<rect width="900" height="80" fill="#EADFC4"/>' + pines + '<rect y="76" width="900" height="144" fill="url(#g5hw)"/>' +
        '<path d="M0,120 q60,-8 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0" stroke="rgba(255,255,255,.3)" stroke-width="2" fill="none"/>' +
        '<g font-family="Libre Baskerville,Georgia,serif" font-size="17" fill="#2B2118"><rect x="10" y="186" width="98" height="26" rx="13" fill="#FFF8E9"/><text x="59" y="204" text-anchor="middle">Saybrook</text><rect x="764" y="186" width="126" height="26" rx="13" fill="#FFF8E9"/><text x="827" y="204" text-anchor="middle">Wethersfield</text></g>' +
        '<g fill="#7A6248"><rect x="820" y="54" width="34" height="26"/><path d="M814,56 l23,-18 l23,18z" fill="#4D3B2A"/></g>' +
        (p < 1 ? '<path d="M' + (x + 62) + ',150 L' + (x + 118) + ',158" stroke="#4D3B2A" stroke-width="3"/><path d="M' + (x + 112) + ',154 q16,14 34,0 z" fill="#6B4A2B"/><circle cx="' + (x + 124) + '" cy="146" r="5" fill="#2B2118"/><circle cx="' + (x + 136) + '" cy="146" r="5" fill="#2B2118"/>' : '') +
        '<g class="g5-haul-ship" transform="translate(' + x + ',0)"><path d="M-58,140 L62,140 L46,168 L-46,168z" fill="#5A3A22"/><path d="M-58,140 L62,140 L60,146 L-55,146z" fill="#C7922C"/><rect x="-24" y="52" width="4" height="90" fill="#3D2A1A"/><rect x="18" y="44" width="4" height="98" fill="#3D2A1A"/>' +
        '<path d="M-46,64 h48 q-5,26 0,54 h-48 q-6,-28 0,-54z" fill="#F4EBD7" stroke="#BCA984"/><path d="M-2,56 h46 q-6,30 0,62 h-46 q-5,-32 0,-62z" fill="#FBF5E6" stroke="#BCA984"/><path d="M62,140 l22,-14" stroke="#3D2A1A" stroke-width="4"/></g></svg>';
      tally.textContent = 'Today: ' + mine.done.length + ' of ' + N + ' pulls. This week: ' + pulls() + ' of ' + T + '.';
    }
    function save() { st[L.day] = mine; store(wk, st); }
    function show() {
      draw(); fb.textContent = ''; ctrl.innerHTML = ''; word.innerHTML = '';
      if (idx >= N) {
        q.innerHTML = '<b>' + esc(G.allDone || 'That’s all of today’s pulls.') + '</b> ' + esc(G.doneLine);
        var again = h('button', { type: 'button', 'class': 'g5-btn g5-btn-ghost' }, ['↺ Play again']); again.addEventListener('click', function () { mine.done = []; idx = 0; save(); show(); }); ctrl.appendChild(again); return;
      }
      var S = G.items[idx];
      q.innerHTML = '<span class="g5-stepn">' + esc(U[0].charAt(0).toUpperCase() + U[0].slice(1)) + ' ' + (idx + 1) + ' of ' + N + '</span> ' + esc(S.ask || G.ask || 'Say the word. Look at the gold syllable. What kind is it?');
      if (S.show) S.show.split('_').forEach(function (t, i) { if (i) word.appendChild(h('span', { 'class': 'hot', text: ' ? ' })); if (t) word.appendChild(h('span', { text: t })); });
      (S.parts || []).forEach(function (t, i) { if (i) word.appendChild(h('i', { text: '·' })); word.appendChild(h('span', { 'class': i === S.hot ? 'hot' : '', text: t })); });
      S.opts.forEach(function (o, i) {
        var b = h('button', { type: 'button', 'class': 'g5-btn g5-btn-choice' }, [o]);
        b.addEventListener('click', function () {
          if (i !== S.a) { fb.textContent = S.no[i] || S.no[String(i)]; b.classList.add('g5-shake'); setTimeout(function () { b.classList.remove('g5-shake'); }, 450); return; }
          if (mine.done.indexOf(idx) < 0) mine.done.push(idx); save(); draw(); fb.textContent = '✓ ' + S.yes; if (S.full) { word.innerHTML = ''; word.appendChild(h('span', { text: S.full })); }
          var nx = h('button', { type: 'button', 'class': 'g5-btn' }, [idx + 1 < N ? 'Next ' + U[0] + ' →' : 'Finish →']);
          nx.addEventListener('click', function () { idx++; while (idx < N && mine.done.indexOf(idx) >= 0) idx++; show(); setTimeout(function () { var f = ctrl.querySelector('button'); if (f) f.focus({ preventScroll: true }); }, 30); });
          ctrl.innerHTML = ''; ctrl.appendChild(nx);
        });
        ctrl.appendChild(b);
      });
    }
    show();
    var ref = activityByTitle(G.after || 'Spelling', panel('words'));
    if (ref) afterNode(ref, wrap); else panel('words').insertBefore(wrap, nextWrap('words'));
  }

  /* ── boot, in page order ──────────────────────────────────── */
  function boot() {
    guard('theme', buildTheme);
    guard('top', buildTop);
    guard('listen', buildListen);
    guard('hook', buildHook);
    guard('art', buildArt);
    guard('board', buildBoard);
    guard('how', buildHow);
    guard('lens', buildLens);
    guard('icons', buildIcons);
    guard('glossary', buildGlossary);
    guard('wordsay', buildWordSay);
    guard('hints', buildHints);
    guard('miss', buildMiss);
    guard('games', buildGames);
    guard('haul', buildHaul);
    guard('stones', buildStones);
    guard('footprints', buildFootprints);
    guard('fire', buildFire);
    guard('spy', buildSpyglass);
    guard('lantern', buildLanterns);
    guard('voice', buildVoice);
    guard('corn', buildCorn);
    guard('scale', buildScale);
    guard('strait', buildStrait);
    guard('race', buildRace);
    guard('pan', buildPan);
    guard('climb', buildClimb);
    guard('letter', buildLetter);
    guard('pairs', buildPairs);
    guard('yearmap', buildYearMap);
    guard('cards', buildCards);
    guard('checks', buildChecks);
    guard('virtue', buildVirtue);
    guard('readnow', buildReadNow);
    guard('ww', buildWW);
    guard('book', buildBook);
    guard('ornaments', buildOrnaments);
    guard('ribbon', buildRibbon);
    guard('nav', buildNav);
    window.__g5SparkleAPI = {
      teardown: function () {
        document.querySelectorAll('.g5-say, .g5-board, .g5-readnow, .g5-virtue, .g5-divider, .g5-lens, .g5-lens-mark, .g5-lens-use, .g5-listen, .g5-hook, .g5-check, .g5-do, .g5-plate, .g5-extra, .g5-game, .g5-page, .g5-ribbon, .g5-modal, .g5-marble, .g5-kicker, .g5-miss, .g5-hint-b, .g5-hint').forEach(function (n) { n.remove(); });
        document.querySelectorAll('.g5-gloss').forEach(function (b) { b.replaceWith(document.createTextNode(b.textContent)); }); document.querySelectorAll('.g5-gloss-tip').forEach(function (t) { t.remove(); });
        document.documentElement.classList.remove('g5-on');
        return document.querySelectorAll('.g5-listen, .g5-hook, .g5-check, .g5-do, .g5-plate, .g5-extra, .g5-game, .g5-page, .g5-ribbon, .g5-modal, .g5-marble, .g5-kicker, .g5-miss, .g5-hint-b, .g5-gloss').length;
      }
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* One step at a time (onestep.js), on for every sparkled lesson since Nov 10 2026; ?steps=0 turns it off */
(function () { try { if (/[?&]steps=0/.test(location.search)) return;
  var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "onestep.css"; document.head.appendChild(l);
  var s = document.createElement("script"); s.src = "onestep.js"; document.body.appendChild(s); } catch (e) {} })();
