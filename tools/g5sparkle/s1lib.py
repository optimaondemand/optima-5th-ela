#!/usr/bin/env python3
"""Builders for the Semester 1 refresh (weeks 1-17). A week's words live in tools/g5sparkle/wkNN.py; this file only knows markup.
Reads the pre-sparkle page from git (or a folder), keeps its head, banner, tabs and scripts, and writes new tab panels:
exactly 5 graded boxes, page games with a reason on every wrong tap, the Writer's Workshop routine, one gather list."""
import html, io, json, os, re, subprocess, sys

def esc(t): return html.escape(t, quote=False)
def att(t): return html.escape(t, quote=True)
_n = [0]
def nid(p):
    _n[0] += 1; return 'gx-%s%d' % (p, _n[0])

# ---- small blocks
def P(t): return '      <p>%s</p>\n' % t
def KC(label, body, style=''): return '      <div class="key-concept"%s>\n        <div class="key-concept-label">%s</div>\n        %s\n      </div>\n' % (' style="%s"' % style if style else '', label, body)
def CALL(t, icon='👉'):
    if icon == '💛': return '      <div class="callout callout-info" style="background:#FFF6D6;border-color:#E8C65A;"><span class="callout-icon">💛</span><p>%s</p></div>\n' % t   # Mr. Johnson calls this one the yellow note (week 5 on)
    return '      <div class="callout callout-info"><span class="callout-icon">%s</span><p>%s</p></div>\n' % (icon, t)
def SEC(t): return '      <h3 class="chapter-section-title">%s</h3>\n' % t
def REVEAL(i, btn, body): return ('      <button class="dol-check-btn" onclick="document.getElementById(\'%s\').classList.toggle(\'show\')">%s</button>\n      <div class="dol-answer" id="%s">\n        %s\n      </div>\n') % (i, btn, i, body)
def ACT(color, num, title, sub, body):
    # one-step folds a lone first line away, so a directions line gets the subtitle as its heading and stays on screen
    if num in ('1', '2', '3', '4') and body.startswith('      <p>'): body = SEC(sub) + body
    return ('  <div class="activity %s">\n    <div class="activity-head"><div class="activity-num">%s</div><div style="flex:1;"><div class="activity-title">%s</div><div class="activity-sub">%s</div></div></div>\n'
    '    <div class="activity-body">\n%s    </div>\n  </div>\n\n') % (color, num, title, sub, body)
LABELS = {'Complete sentence', 'Open', 'Closed', 'Vowel team', 'Consonant-le', 'Compound subject', 'It needs a capital letter'}
_turn = {'pick': 0, 'guess': 0}
def spread(kind, opts, right):   # the right answer must not always come first
    if len(opts) != 3 or not right(opts[0]): return list(opts)
    k = (1, 2, 0)[_turn[kind] % 3]; _turn[kind] += 1
    r = list(opts[1:]); r.insert(k, opts[0]); return r
def PICK(q, *opts):
    if ' · ' not in q and not any(o[0] in LABELS or o[0][0] == '-' or o[0][-1] == '-' for o in opts): opts = spread('pick', opts, lambda o: o[1])
    assert sum(1 for o in opts if o[1]) == 1 and all(len(o[2]) > 12 for o in opts), q
    return '        <div class="gx-pick" id="%s">\n          <p class="gx-q">%s</p>\n          <div class="gx-opts">%s</div>\n          <p class="gx-fb" aria-live="polite"></p>\n        </div>\n' % (
        nid('p'), q, ''.join('<button type="button" class="gx-opt" data-ok="%d" data-why="%s">%s</button>' % (1 if ok else 0, att(why), esc(t)) for t, ok, why in opts))
def PICKS(*p): return '      <div class="spotter-game">\n%s      </div>\n' % ''.join(p)
def MATCH(end, *rows, order=None):   # (word, meaning, why-when-wrong)
    n = len(rows); order = order or [(i + 2) % n for i in range(n)]
    cells = ''
    for i, (w, m, y) in enumerate(rows):
        k = order[i]
        cells += '          <div class="match-item is-word" data-match="%s" data-why="%s">%s</div>\n          <div class="match-item" data-match="%s">%s</div>\n' % ('ABCDEFGH'[i], att(y), esc(w), 'ABCDEFGH'[k], esc(rows[k][1]))
    return '      <div class="match-game gx-match" id="%s" data-end="%s">\n        <div class="match-grid">\n%s        </div>\n        <p class="gx-fb" aria-live="polite"></p>\n      </div>\n' % (nid('m'), att(end), cells)
def SORT(end, cols, *chips):         # cols {key: title}; chips (word, key, why)
    return ('      <div class="sort-game gx-sort" id="%s" data-end="%s">\n        <div class="sort-bank">%s</div>\n        <div class="sort-cols">%s</div>\n        <p class="gx-fb" aria-live="polite"></p>\n      </div>\n') % (
        nid('s'), att(end), ''.join('<button type="button" class="sort-chip" data-group="%s" data-why="%s">%s</button>' % (k, att(y), esc(w)) for w, k, y in chips),
        ''.join('<div class="sort-col"><button type="button" class="sort-col-title">%s</button><div class="sort-col-drop" data-col="%s"></div></div>' % (esc(t), k) for k, t in cols.items()))
def FILL(end, *rows):                # (html with {} for the blank, answer, why)
    g = nid('f')
    return '      <div class="fillin-game gx-fill" id="%s" data-end="%s">\n%s        <button type="button" class="fillin-check-btn gx-check">Check My Work</button>\n        <p class="gx-fb" aria-live="polite"></p>\n      </div>\n' % (
        g, att(end), ''.join('        <div class="fillin-item">%s</div>\n' % t.replace('{}', '<input class="fillin-input" id="%s-%d" data-answer="%s" data-why="%s" aria-label="Type the missing word" autocomplete="off">' % (g, i, att(a), att(y))) for i, (t, a, y) in enumerate(rows)))
def SWYK(strand, prompt, tip, bid, label, ph): return ('      <div class="swyk">\n        <div class="swyk-label">🪶 Show What You Know · %s</div>\n        <div class="swyk-prompt">%s</div>\n        <div class="textbox-prompt">%s</div>\n'
    '        <textarea class="journal-box" id="%s" data-label="%s" rows="4" placeholder="%s" oninput="autoSave(this,\'dot-%s\');gatherAnswers();"></textarea>\n        <div class="journal-label">📓 <span class="saved-dot" id="dot-%s"></span></div>\n      </div>\n') % (strand, prompt, tip, bid, att(label), att(ph), bid, bid)
def Q(n, q, tip, label, ph): return ('      <div class="q-block"%s><div class="q-text"><span class="q-num">%d</span>%s</div></div>\n      <div class="textbox-prompt">%s</div>\n'
    '      <textarea class="journal-box" id="journal-q%d" data-label="%s" rows="5" placeholder="%s" oninput="autoSave(this,\'dot-q%d\');gatherAnswers();"></textarea>\n') % (' style="margin-top:16px;"' if n > 1 else '', n, q, tip, n, att(label), att(ph), n)
def PASSAGE(title, paras, cite): return ('      <div class="poem-block spk-wg-whole" style="background:#FFFBF2;border-left:5px solid #C7922C;border-radius:10px;padding:18px 22px;margin:12px 0;">\n        <p style="font:700 21px \'Libre Baskerville\',Georgia,serif;margin:0 0 10px;">%s</p>\n%s        <p style="margin:0;font-size:16px;color:#5B6785;">%s</p>\n      </div>\n') % (title, ''.join('        <p style="font-size:19px;line-height:1.75;margin:0 0 14px;">%s</p>\n' % t for t in paras), cite)   # weeks 15-17: a passage that is printed on the page. The class spk-wg-whole tells onestep.js to keep the reading box in one step, like a chapter
def JOURNAL(t): return CALL('<strong>Reading journal:</strong> ' + t, '📓')
def ALOUD(t): return CALL('<strong>Say it out loud:</strong> ' + t, '🗣️')

def DOL(model, taps, fix, right, note):
    """model: the correct sentence; taps {word as it appears: why}"""
    m = esc(model)
    for w in taps: assert m.count(w) >= 1, w
    left = dict(taps)   # one pass, so a word inside another word's reason is never touched
    def tap(x):
        why = left.pop(x.group(0), None)
        return x.group(0) if why is None else '<span class="dol-highlight-word" onclick="dolWordClick(this,\'%s\')">%s</span>' % (att(why.replace("'", '’')), x.group(0))
    m = re.sub('|'.join(r'(?<!\w)' + re.escape(w) for w in sorted(taps, key=len, reverse=True)), tap, m)
    assert not left, left
    m = m.replace('\n', '<br>')
    lab = '      <p style="font-size:16px;color:#5B6785;font-weight:800;margin:%s 0 6px;">%s</p>\n'
    return (lab % ('0', 'Sentence 1: the correct model') + P('Tap each gold word to see why it’s right.') +
        '      <div class="dol-gold"><div class="dol-model-sentence" id="dolModel">%s</div><div class="dol-explanation" id="dolExplanation"></div></div>\n' % m +
        lab % ('16px', 'Sentence 2: fix it') + '      <div class="task-box" style="background:none;border:0;padding:0;margin:0;">\n        <p>Find the mistakes. Type the sentence the right way.</p>\n        <div class="dol-fix-sentence">%s</div>\n' % esc(fix) +
        '        <button class="dol-check-btn" onclick="document.getElementById(\'dolAns\').classList.toggle(\'show\')">🔍 Check My Work</button>\n        <div class="dol-answer" id="dolAns"><p><strong>Corrected:</strong> %s</p><p>%s</p></div>\n      </div>\n' % (esc(right).replace('\n', '<br>'), note))
def WGRD(intro, lenses, sub): return ACT('bl-plum', '📚', 'What Good Readers Do', sub, P(intro) + KC('🔍 How to Do It', '<ol style="margin:6px 0 6px 20px;">%s</ol>' % ''.join('<li><strong>%s:</strong> %s</li>' % l for l in lenses)))
def POEM(title, by, lines, q): return ACT('bl-gold', '🪶', 'Poetry Corner', 'A poem to notice and wonder about',
    CALL('Read the poem two times. Read it out loud the second time.', '🎧') + '      <div class="poem-block" style="background:#FFFBF2;border-left:5px solid #C7922C;border-radius:10px;padding:16px 20px;">\n        <p style="font:700 20px \'Libre Baskerville\',Georgia,serif;margin:0;">%s</p>\n        <p style="margin:2px 0 10px;">%s</p>\n        <p style="font:18px/1.8 \'Libre Baskerville\',Georgia,serif;margin:0;">%s</p>\n      </div>\n' % (title, by, '<br>'.join(lines)) +
    SEC('Think about it') + P(q))
def RWM(sent, cite, reader, writer, mimic): 
    st = '      <div class="rwm-step"><div class="rwm-step-label">%s</div>%s</div>\n'
    return ('  <div class="rwm-box">\n      <div class="rwm-header">Read Like a Writer</div>\n      <div class="rwm-sentence">%s<br><small>%s</small></div>\n' % (sent, cite) + st % ('📖 Read like a reader', reader) + st % ('✏️ Read like a writer', writer) + st % ('🖊️ Try it yourself', mimic) + '  </div>\n\n')
def NEXT(tab, name, line): return '  <div class="tab-next-wrap">\n    <p class="tab-transition-voice">%s</p>\n    <button class="tab-next-btn" onclick="switchTab(\'%s\')">Continue to %s →</button>\n  </div>\n' % (line, tab, name)

# ---- Writer's Workshop
def _h(t, say): return '      <h3 class="chapter-section-title g5w-h">%s</h3>\n      <p class="g5w-ww-say">%s</p>\n' % (t, say)
def WW(title, sub, S, day, X):
    """X keys: today, example, demo, guessH, guessSay, guess, turnH, turnSay, prompt(html), tip, ph, items, next, min, carry, fill, tips"""
    lis = ''.join('<li%s>%s</li>' % (' class="now"' if i == day - 1 else ' class="done"' if i < day - 1 else '', n) for i, n in enumerate(S['path']))
    b = ('      <div class="g5w-goal">\n        <p class="g5w-ww-today">Today: <strong>%s</strong></p>\n        <div class="g5w-eg"><button type="button" class="g5w-hear-eg" aria-label="Hear the example">🔊</button><p class="g5w-eg-t">%s</p></div>\n'
         '        <p class="g5w-arc-k">%s</p><ol class="g5w-arc">%s</ol>\n      </div>\n') % (X['today'], X['example'], S['label'], lis)
    b += _h(X['demo']['title'], 'Tap <b>Play</b>. Then answer Alex’s question.') + '      <div class="g5w-demo-host"></div>\n'
    b += _h(X['guessH'], X['guessSay']) + '      <div class="g5w-guess-host" data-guess="ww"></div>\n'
    b += _h(X['turnH'], X['turnSay']) + '      <div class="g5w-box">\n        <div class="g5w-carry-host"></div>\n'
    if X.get('tips'): b += '        <ul class="g5w-moves">%s</ul>\n' % ''.join('<li>%s</li>' % t for t in X['tips'])
    b += ('        <p>%s</p>\n        <div class="textbox-prompt">%s</div>\n        <textarea class="journal-box" id="journal-writing" data-label="%s" rows="8" placeholder="%s" oninput="autoSave(this,\'dot-writing\');gatherAnswers();"></textarea>\n      </div>\n') % (X['prompt'], X['tip'], att(X['title']), att(X['ph']))
    b += _h('Check your work', 'Tap each line that is true. Three taps save this page to your notebook.') + '      <div class="g5w-wwcheck-host"></div>\n'
    return ACT('bl-sage', 'C', title, sub, b)
def ww_data(X):
    doc = X['demo']['doc']
    for i, mv in enumerate(X['demo']['moves']):
        f = mv.get('find'); assert not f or f in doc, (i, f, doc)
        j = doc.find(f) if f else -1
        if mv['act'] == 'type': doc = doc[:j + len(f)] + mv['text'] + doc[j + len(f):] if f else doc + mv['text']
        elif mv['act'] == 'replace': doc = doc[:j] + mv['text'] + doc[j + len(f):]
        elif mv['act'] == 'strike': doc = doc[:j] + doc[j + len(f):]
    assert len(X['demo']['ask']['opts']) == 4 and sum(o['ok'] for o in X['guess']['opts']) == 1 and all(o['why'] for o in X['guess']['opts']) and len(X['items']) == 3
    d = dict(who=dict(guide=dict(name='Mr. Johnson'), writer=dict(name='Alex')), demo=X['demo'], guess=[dict(id='ww', **X['guess'])],
             check=dict(box='journal-writing', title=X['title'], items=X['items'], next=X['next'], min=X.get('min', 40)))
    if X.get('carry'): d['carry'] = [dict(lid=l, title=t) for l, t in X['carry']]
    if X.get('fill'): d['fill'] = True
    if X.get('studio'): d['studio'] = X['studio']
    return d
def M(who, act, say, find=None, text=None):
    d = dict(who=who, act=act, say=say)
    if find is not None: d['find'] = find
    if text is not None: d['text'] = text
    return d
def A(act, say, find=None, text=None): return M('writer', act, say, find, text)
def G(act, say, find=None, text=None): return M('guide', act, say, find, text)
def ASK(q, *o): return dict(who='writer', q=q, opts=[dict(t=t, reply=r) for t, r in o])
def GUESS(q, *o):
    o = spread('guess', o, lambda x: x[1])
    return dict(q=q, opts=[dict(t=t, ok=ok, why=w) for t, ok, w in o])

# ---- the assignment tab's fixed parts
def FINISH(checks): return '''  <div class="gathered-card">
    <div class="gathered-header">
      <div class="gathered-header-icon">📋</div>
      <div><div class="gathered-header-label">All Your Work</div><div class="gathered-header-title">Copy Your Work</div></div>
    </div>
    <div class="gathered-body">
      <p class="gathered-intro">Everything you typed is gathered here.</p>
      <textarea class="gathered-output" id="gatheredOutput" readonly></textarea>
      <div class="gathered-actions">
        <button class="gathered-btn gathered-btn-copy" onclick="copyToClipboard()">📋 Copy to Clipboard</button>
        <button class="gathered-btn gathered-btn-pdf" onclick="downloadPDF()">📄 Download as PDF</button>
      </div>
      <div class="gathered-copied" id="gatheredCopied">Copied to clipboard!</div>
    </div>
  </div>

  <div class="turn-in-card">
    <div class="turn-in-header"><div class="turn-in-header-icon">📬</div><div><div class="turn-in-header-label">Ready to Submit?</div><div class="turn-in-header-title">Before You Turn In</div></div></div>
    <div class="turn-in-body">
      <p class="turn-in-intro">Check off each item as you finish.</p>
      <div class="turn-in-checklist" id="checklist">
%s      </div>
    </div>
  </div>
''' % ''.join('        <div class="turn-in-item" onclick="toggleCheck(this)"><div class="turn-in-check"></div><div class="turn-in-item-text">%s</div></div>\n' % c for c in checks)

def gather_js(head, groups):
    out = ["/* ───── GATHER ALL ANSWERS ───── */", "function gatherAnswers(){", "  var lines=[],g=document.getElementById('gatheredOutput');", "  lines.push(%s,'════════════════════════════════════════','');" % json.dumps(head, ensure_ascii=False)]
    for t, ids in groups:
        out.append("  lines.push(%s,'────────────────────────────────');" % json.dumps(t, ensure_ascii=False))
        out.append("  %s.forEach(function(id){var el=document.getElementById(id);if(!el)return;lines.push(el.getAttribute('data-label'),el.value.trim()||'(no answer)','');});" % json.dumps(ids))
    out += ["  if(g)g.value=lines.join('\\n');", "}", ""]
    return '\n'.join(out) + '\n'

def balanced(s, i):
    d = 0
    for m in re.finditer(r'<div\b|</div>', s[i:]):
        d += 1 if m.group(0) == '<div' else -1
        if d == 0: return i + m.end()
    sys.exit('unbalanced')
def panel_span(s, tab):
    i = s.index('<div class="tab-panel%s" id="tab-%s"' % (' active' if tab == 'warmup' else '', tab)); return i, balanced(s, i)

def build(src, dst, L):
    """L: panels {tab: html}, quote (text, who), gather (head, groups), subs [(old, new)], boxes [ids]"""
    raw = open(src, encoding='utf8', newline='').read(); crlf = '\r\n' in raw; s = raw.replace('\r\n', '\n')
    s = re.sub(r' data-std(?:-id)?="[^"]*"', '', s)   # week 17 was already tagged; std_tag.py puts the tags back at the end
    i, j = panel_span(s, 'warmup'); k = s.index('<div class="tab-panel" id="tab-words"')
    if j > k: s = s[:k] + '</div>\n\n' + s[k:j - 6] + s[j:]   # week 16 Day 2: the Warm-Up tab was never closed, so it held the other three tabs
    i, j = panel_span(s, 'reading'); t = s[i:j]; k = t.index('<div class="tracker-card">'); tracker = t[k:balanced(t, k)]
    for tab in ('assignment', 'reading', 'words', 'warmup'):
        i, j = panel_span(s, tab)
        body = L['panels'][tab]
        v = s[i:j].find('<div class="video-placeholder-wrap">')
        if v >= 0: body = s[i:j][v:balanced(s[i:j], v)] + '\n\n' + body   # the teacher's video slot stays where it was
        body = re.sub(r'(\n      </div>\n)(      <div class="spotter-game">)', lambda m: m.group(1) + SEC('Try the next ones') + m.group(2), body)  # one short step at a time
        if tab == 'reading': body = '  ' + tracker + '\n\n' + body + (L.get('keep') and s[s.index(L['keep'][0]):s.index(L['keep'][1], s.index(L['keep'][0])) + len(L['keep'][1])] + '\n\n' or '')   # keep: a block of the old tab that stays as it was (17.1's 3D room)
        s = s[:i] + '<div class="tab-panel%s" id="tab-%s">\n\n%s</div>' % (' active' if tab == 'warmup' else '', tab, body) + s[j:]
    if L.get('objs') and isinstance(L['objs'][0], tuple):   # (icon, label, text): the whole list is rewritten (weeks 9 on: the old pages had 3 to 5 lines, and one was never closed)
        o = list(re.finditer(r'<div class="obj-line"><span class="obj-icon">.*?</span>\s*<span>.*?</span>(?:\s*</div>)?', s, re.S)); a, b = o[0].start(), o[-1].end()
        s = s[:a] + '\n          '.join('<div class="obj-line"><span class="obj-icon">%s</span><span><strong>%s:</strong> %s</span></div>' % x for x in L['objs']) + s[b:]
        if len(o) > 1 and not o[0].group(0).endswith('</div>'):   # the line that was never closed had its close at the end of the card
            k = s.index('</div>', s.index(L['objs'][-1][2]) + len(L['objs'][-1][2] + '</span></div>')); s = s[:k] + s[k + 6:]
    elif L.get('objs'):
        o = list(re.finditer(r'(<div class="obj-line">.*?<strong>[^<]*</strong>)(.*?)(</span></div>)', s, re.S)); assert len(o) == len(L['objs']), len(o)
        for m, t in reversed(list(zip(o, L['objs']))): s = s[:m.start(2)] + ' ' + t + s[m.end(2):]
    if L.get('wonder'):   # weeks 9 on: the overview card and the four tiles are rewritten with the page
        i = s.index('<div class="intro-card theme-question">'); j = balanced(s, i)
        s = s[:i] + '<div class="intro-card theme-question">\n        <div class="intro-card-head"><div class="intro-card-head-icon">❓</div><div><div class="intro-card-head-label">Big Question</div><div class="intro-card-head-title">%s</div></div></div>\n        <div class="intro-card-body"><p>%s</p></div>\n      </div>' % L['wonder'] + s[j:]
        i = s.index('<div class="intro-card theme-objectives">')
        s = s[:i] + re.sub(r'(intro-card-head-label">).*?(</div>\s*<div class="intro-card-head-title">).*?(</div>)', lambda m: m.group(1) + 'Today’s Objectives' + m.group(2) + 'By the end of this lesson' + m.group(3), s[i:], count=1, flags=re.S)
        i = s.index('<div class="info-strip">'); j = balanced(s, i)
        s = s[:i] + '<div class="info-strip">\n%s</div>' % ''.join('  <div class="info-cell">\n    <div class="info-icon" style="background:%s;">%s</div>\n    <div><div class="info-label">%s</div><div class="info-value">%s</div><div class="info-detail">%s</div></div>\n  </div>\n' % ((c,) + t) for c, t in zip(('#EEF4FF', '#FFF8E1', '#F3E5F5', '#E0F2F1'), L['cells'])) + s[j:]
        i, j = panel_span(s, 'assignment')
        while '<div class="turn-in-card">' in s[j:]:   # week 11 had a second checklist under the tabs, with lines from the old lesson
            a = s.index('<div class="turn-in-card">', j); s = s[:a].rstrip() + '\n\n' + s[balanced(s, a):].lstrip()
    q, who = L['quote']
    s, n = re.subn(r'(<div class="quote-strip-text">).*?(</div>)', lambda m: m.group(1) + '“' + q + '”' + m.group(2), s, count=1, flags=re.S); assert n == 1, 'quote'
    s, n = re.subn(r'(<div class="quote-strip-(?:source|attr|cite)[^"]*">).*?(</div>)', lambda m: m.group(1) + who + m.group(2), s, count=1, flags=re.S); assert n == 1, 'quote source'
    if '/* ───── GATHER ALL ANSWERS' in s: a = s.index('/* ───── GATHER ALL ANSWERS'); b = s.index('/* ───── COPY', a); s = s[:a] + gather_js(*L['gather']) + '\n' + s[b:]
    else:   # weeks 10 and 11: no marker, so swap the function itself
        a = s.index('function gatherAnswers(){'); d = 0
        for m in re.finditer(r'[{}]', s[a:]):
            d += 1 if m.group(0) == '{' else -1
            if d == 0: b = a + m.end(); break
        s = s[:a] + gather_js(*L['gather']) + s[b:]
    k = s.index('</head>')   # weeks 13 and 14: inject.py needs </head> on its own line (the first one only; print code has another)
    s = s[:k].rstrip('\n') + '\n</head>\n' + s[k + 7:].lstrip('\n')
    o = 'pairs[mk].push(it.textContent.trim());'; assert o in s
    s = s.replace('          ' + o, "          pairs[mk][it.classList.contains('is-word') ? 'unshift' : 'push'](it.textContent.replace('🔊', '').trim());", 1)
    for o, n in L.get('subs', []):
        assert s.count(o) >= 1, ('sub', o); s = s.replace(o, n)
    body = re.sub(r'<script.*?</script>', '', s, flags=re.S)
    ids = [x for x in re.findall(r'<textarea[^>]*\bid="([^"]+)"', body) if x != 'gatheredOutput']
    assert ids == L['boxes'] and len(ids) == 5, ids
    assert body.count('<div') == body.count('</div>'), ('divs', body.count('<div') - body.count('</div>'))
    assert 'Optima%20Final%20Circle' in s, 'logo'
    allids = re.findall(r'\bid="([^"]+)"', body); dup = {x for x in allids if allids.count(x) > 1}; assert not dup, dup
    open(dst, 'w', encoding='utf8', newline='').write(s.replace('\n', '\r\n') if crlf else s)
    return s

# ---- shared week runner (week 2 on)
WLENS = ['Read the three lenses.', 'Tap the one you will use today.', 'Keep it in mind as you read. You will use it at the end.']
C = 'https://commons.wikimedia.org/wiki/File:'
BOOK = dict(key='witch', caps='THE WITCH OF BLACKBIRD POND')   # a week file for another novel calls book('tremain', 'JOHNNY TREMAIN')
def book(key, caps): BOOK.update(key=key, caps=caps)
def ART(f, title, alt, look, btn, who, date, lic, url): return dict(tab='top', file='assets/art/%s/' % BOOK['key'] + f, title=title, alt=alt, look=look, lookBtn=btn, creator=who, date=date, license=lic, url=C + url)
def HOW(m, do, why=None):
    d = dict(match=m, do=do)
    if why: d['why'] = why
    return d
def HREAD(ch): return HOW('Chapter Introduction', ['Read the chapter introduction below.', 'Open your book and read %s.' % ch, 'Then do the Virtue Watch at the end of this tab.'])
def HPASS(what='the passage'): return HOW('Today’s Passage', ['Read the introduction.', 'Read %s two times.' % what, 'Answer the Pause & Think questions out loud.', 'Then do the Virtue Watch at the end of this tab.'])
def HDOL(why): return HOW('Daily Oral Language', ['Tap each gold word.', 'Type the second sentence with every mistake fixed.', 'Tap Check My Work.'], why)
def HPOEM(why): return HOW('Poetry Corner', ['Read the poem two times.', 'Think about the question.', 'Say your answer out loud.'], why)
SWN = {'journal-morph': 'MORPHOLOGY', 'journal-grammar': 'GRAMMAR', 'journal-spelling': 'SPELLING', 'journal-vocab': 'VOCABULARY'}
def run(week, PG, D, PATH, SRC, OUT):
    os.makedirs(os.path.join(OUT, 'data'), exist_ok=True); bad = False
    for d in sorted(PG):
        p, X = PG[d], PG[d]['ww']; title = p.get('wwtitle', 'Part C: Writer’s Workshop')
        panels = dict(warmup=p['warmup'], words=p['words'], reading=p['reading'],
            assignment=ACT('bl-teal', 'A', 'Part A: ' + p.get('parta', 'Chapter Thinking'), 'Answer in complete sentences. Use evidence from the text.', p['qs']) + WW(title, p['wwsub'], PATH, d, X) + FINISH(p['checks']))
        build(os.path.join(SRC, p.get('frame', p['file'])), os.path.join(OUT, p['file']), dict(panels=panels, quote=p['quote'], objs=p.get('objs'), wonder=p.get('wonder'), cells=p.get('cells'), keep=p.get('keep'), boxes=[p['swyk'], 'journal-q1', 'journal-q2', 'journal-q3', 'journal-writing'],
            gather=('LESSON %d.%d: %s, %s' % (week, d, BOOK['caps'], p['chapters']), [('SHOW WHAT YOU KNOW: ' + SWN[p['swyk']], [p['swyk']]), (p.get('parta', 'Chapter Thinking').upper(), ['journal-q1', 'journal-q2', 'journal-q3']), (title.split(': ', 1)[1].upper(), ['journal-writing'])]), subs=p.get('subs', [])))
        D[d]['ww'] = ww_data(X)
        for k in D[d]['how']:   # every "what to do" line must find its activity on the page
            assert k['match'] in re.sub('<[^>]+>', '', ''.join(panels.values())), (d, k['match'])
        json.dump(D[d], open(os.path.join(OUT, 'data', 'g5ela-%d-%d.json' % (week, d)), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        lt = D[d]['listen']; T = [lt[k]['text'] for k in ('warmup', 'words', 'reading', 'assignment')]; lc = [len(t) for t in T]
        wc = len(X['example']) + sum(len(m['say']) for m in X['demo']['moves']) + len(X['demo']['end']) + len(X['demo']['ask']['q']) + sum(len(o['reply']) for o in X['demo']['ask']['opts'])
        print('%d.%d ok; Mr. Johnson %s = %d; words %s; workshop %d' % (week, d, lc, sum(lc), [len(t.split()) for t in T], wc))
        if sum(lc) > 950 or min(len(t.split()) for t in T) < 40: bad = True; print('   ^^ CARD LENGTH')
    if bad: sys.exit('fix the card lengths')
def ITEM(show, full, opts, a, yes, hint, **k):   # word-game item with one gap; hint is shown on any wrong tap
    no = hint if isinstance(hint, dict) else {str(i): hint for i in range(len(opts)) if i != a}
    return dict(show=show.replace('___', '_'), full=full, opts=opts, a=a, yes=yes, no=no, **k)
