"""Shared builders for Semester 1 fluency pages, Check-Ins and weekly family guides (week 2 on). Dec 26 2026.
Each week's words are in wkNN_extras.py. No book text is printed for fluency or a Check-In passage."""
import html, json, os, re, sys
SRC, OUT = (sys.argv + ['', ''])[1:3]
rd = lambda f: open(os.path.join(SRC, f), encoding='utf8', newline='').read()
def wr(f, s, crlf=False):
    os.makedirs(os.path.dirname(os.path.join(OUT, f)) or '.', exist_ok=True)
    open(os.path.join(OUT, f), 'w', encoding='utf8', newline='').write(s.replace('\r\n', '\n').replace('\n', '\r\n') if crlf else s)
CK = lambda w: 'check-in' if 9 <= w <= 14 else 'checkin'   # the Bowditch check-in pages are named lesson-9-check-in.html, and Canvas links to that name
BK = dict(key='witch', title='The Witch of Blackbird Pond', by='Elizabeth George Speare')
def book(key, title, by): BK.update(key=key, title=title, by=by)
e = lambda t: html.escape(t, quote=False)
def load(f):
    raw = rd(f); return raw.replace('\r\n', '\n').replace('Florida B.E.S.T.', 'CPALMS'), '\r\n' in raw
def clean(f, s, crlf):
    assert s.count('<div') == s.count('</div>'), (f, s.count('<div'), s.count('</div>'))
    wr(f, s, crlf)

LOGO_URL = 'https://raw.githubusercontent.com/optimaondemand/optima-assets/eeb0b335630058906d52f478028361d352253a93/images/Optima%20Final%20Circle%20-%20Owl%20Only.png'
def logo(s): return re.sub(r'(<div class="header-logo">\s*)<svg.*?</svg>', lambda m: m.group(1) + '<img src="%s" alt="Optima Academy" style="width:40px;height:40px;border-radius:50%%;object-fit:cover;" />' % LOGO_URL, s, count=1, flags=re.S)
def header(s):   # the owl logo, and the standards bar under the header (it used to sit inside the brand row and push the name aside)
    s = logo(s); i = s.find('<div class="standards-toggle-bar"'); h = s.find('<div class="header">')
    if i < 0 or h < 0: return s
    def end(k):
        d = 0
        for m in re.finditer(r'<div\b|</div>', s[k:]):
            d += 1 if m.group(0) == '<div' else -1
            if d == 0: return k + m.end()
    he = end(h)
    if not h < i < he: return s
    j = end(s.index('<div class="standards-panel">', i)); bar = s[i:j]
    return s[:i].rstrip('\n ') + s[j:he] + '\n\n' + bar + s[he:]
def from5(kind, week, s, chapters):   # week 5's page as the frame, with this page's own standards bar
    own = [re.search(r'<div class="standards-codes"><span class="%s-code">.*?</div>' % k, s, re.S).group(0) for k in ('fl', 'tx')]
    s, crlf = load('lesson-5-%s.html' % kind)
    for k, o in zip(('fl', 'tx'), own): s, n = re.subn(r'<div class="standards-codes"><span class="%s-code">.*?</div>' % k, lambda m: o, s, count=1, flags=re.S); assert n == 1
    for x, y in (('Week 5', 'Week %d' % week), ('Lesson 5', 'Lesson %d' % week), ('The Witch of Blackbird Pond', BK['title']), ('Elizabeth George Speare', BK['by']), ('Chapters 18–21', chapters.replace('Ch.', 'Chapters')), ('Ch. 18–21', chapters), ('🕊️', {'bowditch': '⛵', 'bridge': '🪶'}.get(BK['key'], '⚒️'))): s = s.replace(x, y)
    return s, crlf

def fluency(week, intro, chapter, where, start, stop, words, steps, checks, printed=None):   # printed: (title, paragraphs, credit) when the passage is our own and goes on the page (week 16)
    f = 'lesson-%d-fluency.html' % week; s, crlf = load(f)
    if week in (7, 8) or 9 <= week <= 17: s, crlf = from5('fluency', week, s, chapter)
    s = header(s)
    a = s.index('  <!-- Intro -->'); b = s.index('<!-- ═══════════ FOOTER', a)
    st = ''.join('    <div class="step">\n      <div class="step-num">%d</div>\n      <div class="step-content">\n        <div class="step-label">%s</div>\n        <div class="step-detail">%s</div>\n      </div>\n    </div>\n' % (i + 1, t, d) for i, (t, d) in enumerate(steps + [('Record it and turn it in', 'Record yourself one time all the way through. Then upload your recording to this assignment in Canvas.')]))
    ck = ''.join('    <div class="check-item">\n      <span class="check-icon">%s</span>\n      <span>%s</span>\n    </div>\n' % c for c in checks)
    s = s[:a] + '''  <!-- Intro -->
  <div class="intro">
    <p>%s</p>
  </div>

  <!-- Fluency Passage: read from the student's own book -->
  <div class="fluency-passage">
    <div class="fluency-passage-label" style="padding-top:12px;">Find It in Your Book</div>
    <div class="fluency-passage-text" style="font-style:normal;">
      <p style="margin:0 0 10px;"><strong>Open your book to %s.</strong> %s</p>
      <p style="margin:0 0 10px;"><strong>Start reading at:</strong> “%s”</p>
      <p style="margin:0;"><strong>Stop reading after:</strong> “%s”</p>
    </div>
    <div class="fluency-passage-source">— %s, <em>%s</em>, %s</div>
  </div>

  <!-- Words to say first -->
  <div class="intro">
    <p><strong>Say these words first:</strong> %s</p>
  </div>

  <!-- Steps -->
  <div class="steps">
    <div class="steps-title">🗺️ Your Fluency Path</div>
%s  </div>

  <!-- Self-Check -->
  <div class="self-check">
    <div class="self-check-title">✅ Before You Turn It In</div>
%s  </div>

</div>

''' % (intro, chapter, where, start, stop, BK['by'], BK['title'], chapter, words, st, ck) + s[b:]
    if printed:
        a = s.index('    <div class="fluency-passage-label"'); b = s.index('  </div>\n\n  <!-- Words to say first -->', a)
        s = s[:a] + '    <div class="fluency-passage-label" style="padding-top:12px;">%s</div>\n    <div class="fluency-passage-text" style="font-style:normal;">\n%s    </div>\n    <div class="fluency-passage-source">%s</div>\n' % (printed[0], ''.join('      <p style="margin:0 0 12px;">%s</p>\n' % t for t in printed[1]), printed[2]) + s[b:]
    if s.count('<div') == s.count('</div>') + 1:
        i = s.rindex('</body>'); s = s[:i].rstrip('\n') + '\n\n</div>\n</body>' + s[i + 7:]   # the old page never closed .page-wrap
    clean(f, s, crlf); json.dump({}, open(os.path.join(OUT, 'data', 'g5ela-%d-fluency.json' % week), 'w'))

MC, ES = 'multiple_choice_question', 'essay_question'
def q(n, section, label, typ, text, key=None, frm='', status='', points=1, **k):
    d = dict(n=n, section=section, label=label, type=typ, points=points, text=text)
    d.update({x: k[x] for x in ('excerpt', 'options', 'answer', 'chips', 'model', 'bold') if x in k})
    if key: d['key'] = key
    d['from'] = frm; d['status'] = status; return d
def checkin(week, chapters, desc, passage, qs, heads, old_chapters):
    """heads: {section: page heading}. Section order is the order of the questions. passage shows before question 10."""
    Q = dict(id='g5-ela-wk%02d-checkin' % week, title='Week %d Check-In · %s' % (week, BK['title']), chapters=chapters, description=desc, passage=dict(before=10, title=passage[0], text=passage[1], cite=passage[3] if len(passage) > 3 else 'Retold from %s by %s, %s' % (BK['title'], BK['by'], passage[2])), questions=qs)
    assert len(qs) == 13 and sum(x['points'] for x in qs) == 14 and qs[4]['label'] == 'Context Clues'
    pub = json.loads(json.dumps(Q))
    for x in pub['questions']:
        if 'chips' in x: x['excerpt'] = '     '.join(x.pop('chips'))
        if 'model' in x: x['excerpt'] = x.pop('model')
        x.pop('bold', None)
    wr('assessments/g5-ela-wk%02d-checkin.json' % week, json.dumps(pub, ensure_ascii=False, indent=1))
    rows = ''
    for x in pub['questions']:
        if x['n'] == 10: rows += '<div class="psg"><b>%s</b><p>%s</p><p class="m">%s</p></div>' % (e(Q['passage']['title']), e(Q['passage']['text']).replace('\n', '<br><br>'), e(Q['passage']['cite']))
        opts = '<ol type="A">%s</ol>' % ''.join('<li%s>%s%s</li>' % (' class="ok"' if i == x['answer'] else '', e(o), ' ✓' if i == x['answer'] else '') for i, o in enumerate(x['options'])) if 'options' in x else ''
        rows += '<div class="q %s"><div class="h"><span class="n">%d</span> %s · %s · %d pt</div><p>%s</p>%s%s%s<div class="m">Taught in: %s<br>Audit: %s</div></div>' % ('' if x['status'].startswith('kept') else 'new', x['n'], e(x['section']), 'Multiple choice (auto-graded)' if opts else 'Written (teacher-graded)', x['points'], e(x['text']), '<p><i>%s</i></p>' % e(x['excerpt']) if x.get('excerpt') else '', opts, '<p class="ok">Key: %s</p>' % e(x['key']) if x.get('key') else '', e(x['from']), e(x['status']))
    wr('assessments/g5-ela-wk%02d-checkin-key.html' % week, '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>G5 Week %d Check-In Key</title>' % week + '<style>body{font:16px/1.5 system-ui,sans-serif;max-width:820px;margin:0 auto;padding:16px;background:#F0F2F8;color:#24324F}h1{font-size:22px;color:#0E1C42}.q,.psg{background:#fff;border:1px solid #D9E0F0;border-radius:10px;padding:12px 16px;margin:12px 0}.q.new{border-left:5px solid #2B5BA8}.psg{background:#FFF8E6}.h{font-weight:700;color:#0E1C42}.n{display:inline-block;background:#0E1C42;color:#fff;border-radius:50%;width:26px;height:26px;text-align:center;line-height:26px;margin-right:6px}.ok{color:#24502A;font-weight:700}.m{font-size:14px;color:#55617E;margin-top:6px}</style></head><body><h1>' + e(Q['title']) + '</h1><p>' + e(desc) + '</p><p><b>' + chapters + ' · 13 questions · 14 points.</b> Blue edge = changed or fixed from the old Check-In.</p>' + rows + '</body></html>')

    f = 'lesson-%d-%s.html' % (week, CK(week)); s, crlf = load(f)
    if 6 <= week <= 17: s, crlf = from5('checkin', week, s, chapters); old_chapters = chapters   # these three pages each had a different build, and week 6 had no place to copy answers
    s = header(s)
    CLS = {'Grammar': ('grammar', '📝'), 'Morphology & Vocabulary': ('morph', '🔬'), 'Spelling': ('spelling', '🔤'), 'Reading': ('reading', '📖'), 'Writing': ('writing', '✍️')}
    out, ids, mcs, sec = [], [], [], None
    for x in qs:
        if x['section'] != sec:
            if sec: out.append('  </div>\n\n')
            sec = x['section']; c, ic = CLS[sec]
            out.append('  <div class="section">\n    <div class="section-head">\n      <div class="section-icon %s">%s</div>\n      <div>\n        <div class="section-title">%s</div>\n        <div class="section-pts">%d points</div>\n      </div>\n    </div>\n\n' % (c, ic, heads[sec], sum(y['points'] for y in qs if y['section'] == sec)))
        if x['n'] == 10: out.append('    <div class="excerpt" style="font-style:normal;">\n      %s\n      <div class="excerpt-source">%s</div>\n    </div>\n\n' % (e(passage[1]).replace('\n', '<br><br>'), passage[3] if len(passage) > 3 else 'Retold from <em>%s</em>, %s' % (BK['title'], passage[2])))
        b = '    <div class="question">\n      <div class="q-label">%s <span class="pts">%d pt%s</span></div>\n' % (e(x['label']), x['points'], 's' if x['points'] > 1 else '')
        if 'model' in x: b += '      <div class="rwm-model">\n        <div class="rwm-model-label">Model Sentence</div>\n        <div class="rwm-model-text">%s</div>\n      </div>\n' % e(x['model'])
        txt = e(x['text'])
        for w in x.get('bold', []): txt, k = re.subn(r'\b%s\b' % re.escape(w), '<strong>%s</strong>' % w, txt); assert k, w
        b += '      <div class="q-text"><span class="q-number">%d</span>%s</div>\n' % (x['n'], txt)
        if 'chips' in x: b += '      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">%s</div>\n' % ''.join('<span style="display:inline-block;background:#E2E8F4;padding:6px 14px;border-radius:10px;font-size:17px;font-weight:700;">%s</span>' % w for w in x['chips'])
        elif x.get('excerpt'): b += '      <div class="excerpt">%s</div>\n' % e(x['excerpt'])
        if 'options' in x:
            i = 'mcq%d' % (len(mcs) + 1); mcs.append(dict(id=i, label='Q%d: %s' % (x['n'], x['label'])))
            b += '      <ul class="options" data-qid="%s">\n%s      </ul>\n' % (i, ''.join('        <li onclick="selectOption(this)" data-qid="%s"><span class="opt-letter">%s</span>%s</li>\n' % (i, 'ABCD'[k], e(o)) for k, o in enumerate(x['options'])))
        else:
            i = 'resp%d' % (len(ids) + 1); ids.append(i)
            b += '      <textarea oninput="gatherAnswers()" data-label="Q%d: %s" id="%s" class="response-box%s" placeholder="Write your answer here..."></textarea>\n' % (x['n'], e(x['label']), i, '' if x['n'] in (3, 11, 12, 13) else ' short')
        out.append(b + '    </div>\n\n')
    out.append('  </div>\n\n')
    a = re.search(r' *<!-- ═══════════ SECTION 1', s).start(); b = s.index('<!-- ═══════════ FOOTER', a); b -= 8 if s[:b].endswith('  </div>\n\n</div>\n\n') else 0; s = s[:a] + ''.join(out) + s[b:]
    s, n = re.subn(r'(<div class="intro">\s*<p>).*?</p>', r'\1Show what you learned this week. Answer in complete sentences when you write.</p>', s, count=1, flags=re.S); assert n == 1
    s, n = re.subn(r'var ids = \[[^\]]*\];', lambda m: 'var ids = %s;' % json.dumps(ids), s); assert n == 2, n
    s, n = re.subn(r'var mcGroups = \[[^\]]*\];', lambda m: 'var mcGroups = %s;' % json.dumps(mcs), s); assert n == 2, n
    assert s.count('>Download Your Answers<') == 1; s = s.replace('>Download Your Answers<', '>Copy Your Answers<')
    assert s.count(old_chapters) >= 1, old_chapters; s = s.replace(old_chapters, chapters)
    s, n = re.subn(r'<p class="gathered-intro">.*?</p>', '<p class="gathered-intro">Everything you typed is gathered here. Tap <strong>Copy to Clipboard</strong>. Go back to the Check-In in Canvas. Paste your work in the box, then tap Submit.</p>', s, count=1, flags=re.S); assert n == 1
    if '.section-icon.morph' not in s: s = s.replace('</style>\n</head>', '.section-icon.morph{background:#7B5EA7;}\n</style>\n</head>', 1)
    for c in ('morph', 'grammar', 'spelling', 'reading', 'writing'): assert '.section-icon.' + c in s, c
    clean(f, s, crlf)

# ───────── family guides, in the week 18 guide's look
_g = rd('parent-guide-week-18.html').replace('\r\n', '\n'); HEAD = _g[:_g.index('<body>')]
LOGO = re.search(r'<img src="(https://raw[^"]+Optima%20Final%20Circle[^"]+)"', _g).group(1)
card = lambda ic, t, b, tag='', cls='': '  <section class="card%s">\n    <div class="card-head"><span class="ico">%s</span><h2>%s</h2>%s</div>\n%s\n  </section>\n\n' % (cls, ic, t, '<span class="tag">%s</span>' % tag if tag else '', b)
box = lambda c, l, b: '      <div class="box b-%s"><div class="box-label">%s</div>%s</div>\n' % (c, l, b)
li = lambda *x: ''.join('        <li>%s</li>\n' % i for i in x)
def page(title, h1, sub_, chips, art, alt, body, foot):
    return re.sub(r'<title>[^<]*</title>', '<title>%s · 5th Grade ELA · Optima Academy Online</title>' % title, HEAD) + '''<body>
<div class="wrap">

  <header class="hero">
    <div class="hero-text">
      <div class="brand"><img src="%s" alt="Optima Academy Online">Family Guide · 5th Grade ELA</div>
      <h1>%s</h1>
      <div class="sub">%s</div>
      <div class="chips">%s</div>
      <button class="print-btn" onclick="window.print()">🖨️ Print this guide</button>
    </div>
    <div class="hero-art" style="background-image:url('assets/art/%s/%s');background-position:center 60%%;" role="img" aria-label="%s"></div>
  </header>

%s  <p class="foot">%s</p>
</div>
</body>
</html>
''' % (LOGO, h1, sub_, ''.join('<span class="chip">%s</span>' % c for c in chips), BK['key'], art, alt, body, foot)
HOW = '''  <section class="howto">
    <h2>🧭 How the Lesson Pages Work</h2>
    <ul>
      <li><span>🗂️</span><strong>Four tabs, in order:</strong> Warm-Up → Word Study → Reading → Assignment. A button at the bottom of each tab moves to the next.</li>
      <li><span>👣</span><strong>One step at a time.</strong> Each tab shows one activity at a time, and a Next button moves through it.</li>
      <li><span>📝</span><strong>Five answers to type each day:</strong> one in Word Study, three about the chapter and one piece of writing. The games and journal lines are practice.</li>
      <li><span>💾</span><strong>Answers save as your student types</strong>, but only in that browser on that computer. Switching computers or clearing the browser loses them.</li>
      <li><span>📓</span><strong>Copy and paste to turn it in.</strong> Tap Copy my work at the bottom of the Assignment tab, then paste it into the assignment in Canvas and submit. A lesson isn’t turned in until that’s done.</li>
      <li><span>🎙️</span><strong>Fluency is a separate page</strong> in the Canvas module. Keep the book nearby, because the passage is in the book.</li>
    </ul>
  </section>

'''
row = lambda n, d, ch, t, pills, q: '        <tr>\n          <td class="day-n">%s<span>%s</span></td>\n          <td><span class="ch">%s</span><br>%s<br>%s</td>\n          <td>%s</td>\n        </tr>\n' % (n, d, ch, t, ''.join('<span class="pill p-%s">%s</span>' % p for p in pills), q)
ask = lambda q, l: '      <li><span class="q">%s</span><span class="listen">Listen for: %s</span></li>\n' % (q, l)

FOOT = 'Optima Academy Online · 5th Grade ELA · %s<br>Questions? Reach out to your student’s teacher anytime.'
def guide(week, title, chapters, cover, alt, story, headsup, skill, idea, quote, qcite, days, flu, chk, words, parts, game, virtue, wtitle, wdays, wtext, asks, tries, nxt):
    how = HOW.replace('three about the chapter', 'three about the reading').replace('Keep the book nearby, because the passage is in the book.', 'The page tells where to find the passage.') if BK['key'] == 'bridge' else HOW
    W = (how if flu else re.sub(r'      <li><span>🎙️</span>.*?</li>\n', '', how)) + card('🧭', 'This Week at a Glance', '    <p>%s</p>\n    <div class="box b-rose" style="margin-bottom:12px;"><div class="box-label">💛 A heads-up for families</div>%s</div>\n    <div class="glance">\n' % (story, headsup) + box('sky', 'Reading skill', skill) + box('green', 'Big idea', idea) + '    </div>\n    <p class="quote">“%s”<small>%s</small></p>' % (quote, qcite))
    W += card('📅', 'Day by Day', '    <table class="days">\n      <thead><tr><th>Lesson</th><th>Reading</th><th>Big question</th></tr></thead>\n      <tbody>\n' + ''.join(row('%d.%d' % (week, i + 1), 'Day %d' % (i + 1), c, t, ([('poem', 'Poetry Corner')] if i in ((1,) if week in (14, 17) else (1, 3)) else []) + [('museum', a)], b) for i, (c, t, a, b) in enumerate(days))
        + ('        <tr class="extra-row"><td class="day-n">🎙️<span>Fluency</span></td><td colspan="2">%s Then your student <strong>records it and turns it in in Canvas.</strong></td></tr>\n' % flu if flu else '') + '        <tr class="extra-row"><td class="day-n">📋<span>Check-In</span></td><td colspan="2">13 questions for 14 points: %s</td></tr>\n      </tbody>\n    </table>' % chk)
    W += card('🔤', 'Words to Know', '    <div class="words">\n' + ''.join('      <div class="word"><b>%s</b><span>%s</span></div>\n' % w for w in words) + '    </div>\n    <div class="skills">\n' + ''.join(box(c, l, '%s<span class="eg">%s</span>' % (t, x)) for c, (l, t, x) in zip(('sky', 'gold', 'green'), parts)) + '    </div>', 'Use them at home!')
    W += card('✨', 'On the Page This Week', '    <div class="extras">\n' + box('plum', *game) + box('gold', '🏮 Virtue Watch: ' + virtue[0], virtue[1]) + box('sky', '🎧 Mr. Johnson', 'Mr. Johnson is the guide. He has something short to say on each tab, and “Read the words instead” shows his words.') + '    </div>')
    W += card('✍️', 'Your Student’s Writing: ' + wtitle, '    <div class="essay">%s</div>\n    <p>%s</p>\n    <p>Writing from an earlier lesson only shows up on the same computer and browser. If it’s missing, your student can open it in Canvas.</p>' % (''.join('<span class="now">Day %d · %s</span>' % (i + 1, t) for i, t in enumerate(wdays)), wtext), 'Writer’s Workshop')
    W += card('💬', 'Ask at Home', '    <ol class="ask">\n' + ''.join(ask(*a) for a in asks) + '    </ol>', 'Better than “How was school?”')
    W += '  <div class="two">\n' + card('📬', 'What Gets Turned In', '      <ul class="check">\n' + li(*(['<strong>Each lesson:</strong> five typed answers, copied and pasted into Canvas'] + (['<strong>Fluency:</strong> one recording'] if flu else []) + ['<strong>Check-In:</strong> at the end of the week'])) + '      </ul>') + card('🏡', 'Try at Home', '      <ul class="check">\n' + li(*tries) + '      </ul>', '5 minutes') + '  </div>\n\n' + card('🔭', 'Coming Up in Week %d' % (week + 1), '    <p>%s</p>' % nxt, '', ' next')
    wr('parent-guide-week-%02d.html' % week, page('Week %d Parent Guide' % week, 'Week %d: %s' % (week, title), ('<em>%s</em>, ' % BK['title'] if BK['key'] == 'bridge' else '<em>%s</em> by %s, ' % (BK['title'], BK['by'])) + chapters, ['4 lessons'] + (['1 fluency recording'] if flu else ['No fluency this week']) + ([] if BK['key'] == 'bridge' else [chapters.replace('Chapters', 'Ch.')]) + ['Check-In at week’s end'], cover, alt, W, ('' if BK['key'] == 'bridge' else '<a href="parent-guide-%s-unit.html" style="color:#1F6FA8;font-weight:700;">See the whole %s unit →</a><br><br>' % (BK['key'], BK['title'].replace('The ', '', 1))) + FOOT % ('Week %d Family Guide' % week)))
    print('week %d extras ok' % week)
