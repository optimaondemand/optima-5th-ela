#!/usr/bin/env python3
"""Week 1 fluency page, Check-In (page, JSON, teacher key) and the two family guides. Dec 26 2026.
    python3 tools/g5sparkle/wk01_extras.py <folder with the old pages> <output folder>
Book facts checked against the novel. No book text is printed for fluency or the Check-In passage."""
import html, json, os, re, sys
SRC, OUT = sys.argv[1], sys.argv[2]
rd = lambda f: open(os.path.join(SRC, f), encoding='utf8', newline='').read()
def wr(f, s, crlf):
    os.makedirs(os.path.dirname(os.path.join(OUT, f)) or '.', exist_ok=True)
    open(os.path.join(OUT, f), 'w', encoding='utf8', newline='').write(s.replace('\r\n', '\n').replace('\n', '\r\n') if crlf else s)
e = lambda t: html.escape(t, quote=False)

# ───────── fluency
raw = rd('lesson-1-fluency.html'); crlf = '\r\n' in raw; s = raw.replace('\r\n', '\n').replace('Florida B.E.S.T.', 'CPALMS')
a = s.index('  <!-- Intro -->'); b = s.index('<!-- ═══════════ FOOTER', a)
step = lambda n, t, d: '    <div class="step">\n      <div class="step-num">%d</div>\n      <div class="step-content">\n        <div class="step-label">%s</div>\n        <div class="step-detail">%s</div>\n      </div>\n    </div>\n' % (n, t, d)
chk = lambda i, t: '    <div class="check-item">\n      <span class="check-icon">%s</span>\n      <span>%s</span>\n    </div>\n' % (i, t)
s = s[:a] + '''  <!-- Intro -->
  <div class="intro">
    <p>In Chapter 1, Kit jumps into the river to get a little girl’s doll. You’ll read that part out loud. You need your book and something that can record your voice.</p>
  </div>

  <!-- Fluency Passage: read from the student's own book -->
  <div class="fluency-passage">
    <div class="fluency-passage-label" style="padding-top:12px;">Find It in Your Book</div>
    <div class="fluency-passage-text" style="font-style:normal;">
      <p style="margin:0 0 10px;"><strong>Open your book to Chapter 1.</strong> Look for the part where the doll is floating away and the captain won’t turn back.</p>
      <p style="margin:0 0 10px;"><strong>Start reading at:</strong> “Without a second’s deliberation she acted.”</p>
      <p style="margin:0;"><strong>Stop reading after:</strong> “set her blood moving again.”</p>
    </div>
    <div class="fluency-passage-source">— Elizabeth George Speare, <em>The Witch of Blackbird Pond</em>, Chapter 1</div>
  </div>

  <!-- Words to say first -->
  <div class="intro">
    <p><strong>Say these words first:</strong> <em>deliberation</em> (dih-lib-uh-RAY-shun), stopping to think it over · <em>headlong</em> (HED-long), headfirst · <em>instinctively</em> (in-STINGK-tiv-lee), without having to think · <em>vigorous</em> (VIG-er-us), strong</p>
  </div>

  <!-- Steps -->
  <div class="steps">
    <div class="steps-title">🗺️ Your Fluency Path</div>
''' + step(1, 'Read it once to yourself', 'Go slowly. Stop at any word you don’t know, and say it two times.') + step(2, 'Read it again, smoothly', 'Read out loud. Don’t stop after every word. Take a short breath at each comma and a longer one at each period.') + step(3, 'Read it like it’s happening', 'Kit moves fast, so read the jump quickly. Slow down when the cold water hits her.') + step(4, 'Record it and turn it in', 'Record yourself one time all the way through. Then upload your recording to this assignment in Canvas.') + '''  </div>

  <!-- Self-Check -->
  <div class="self-check">
    <div class="self-check-title">✅ Before You Turn It In</div>
''' + chk('🎯', 'Did I read every word that’s in the book?') + chk('🌊', 'Did I stop only at commas and periods?') + chk('🎭', 'Could a listener tell that Kit was in a hurry, and then cold?') + '''  </div>

</div>

''' + s[b:]
i = s.rindex('</body>'); s = s[:i].rstrip('\n') + '\n\n</div>\n</body>' + s[i + 7:]   # the old page never closed .page-wrap
assert s.count('<div') == s.count('</div>'), (s.count('<div'), s.count('</div>'))
wr('lesson-1-fluency.html', s, crlf)
json.dump({}, open(os.path.join(OUT, 'data', 'g5ela-1-fluency.json'), 'w'))

# ───────── check-in
MC, ES = 'multiple_choice_question', 'essay_question'
Q = dict(id='g5-ela-wk01-checkin', title='Week 1 Check-In · The Witch of Blackbird Pond', chapters='Ch. 1–4',
 description='This week you read Chapters 1–4 and met Kit. You worked on complete sentences, word parts, syllables and ship words. Show what you know.',
 passage=dict(before=10, title='Reading passage: a retelling from Chapter 1', text='Kit climbed back into the boat, dripping wet and laughing. She had the doll. Then she looked around, and she stopped laughing. Everyone was staring at her. Some of them looked angry.\nKit told them that her grandfather had taught her to swim when she was very small. That only made it worse. Nobody said another word, and the men pulled harder on the oars.\nKit pulled her cloak around her and tried to keep her teeth from chattering. Then she saw the little girl. The girl was holding her wet doll tight, and she was looking at Kit as if Kit were a hero.', cite='Retold from The Witch of Blackbird Pond by Elizabeth George Speare, Chapter 1'),
 questions=[
 dict(n=1, section='Grammar', label='Find It', type=MC, points=1, text='Which one is a fragment?', options=['The fog lifted at last.', 'Behind the stack of old barrels.', 'Mercy smiled and shook her head.', 'The men rowed, and the boat moved.'], answer=1, frm='1.1–1.2 Grammar', status='changed (the old answer began with an -ing phrase, which wasn’t taught)'),
 dict(n=2, section='Grammar', label='Fix It', type=ES, points=1, text='Fix this run-on sentence. Write it as two sentences, or join it with a comma and a joining word.', excerpt='The storm ended the sailors cheered.', key='The storm ended. The sailors cheered. OR The storm ended, and the sailors cheered.', frm='1.3 Grammar', status='changed (new sentence)'),
 dict(n=3, section='Grammar', label='Write It', type=ES, points=1, text='Write one complete sentence about Kit. Tell who, and tell what she did.', key='Any complete sentence about Kit with a subject and an action, a capital letter and an end mark.', frm='1.1–1.4 Grammar', status='kept (plainer words)'),
 dict(n=4, section='Morphology & Vocabulary', label='Word Parts', type=ES, points=1, text='Break the word unbreakable into its prefix, base word and suffix.', key='un / break / able', frm='1.1–1.4 Morphology', status='changed (the old word was already worked out on the page)'),
 dict(n=5, section='Morphology & Vocabulary', label='Context Clues', type=MC, points=1, text='Read the sentence. What does fortification mean?', excerpt='The soldiers stood on top of the fortification and watched for enemy ships.', options=['a tall church', 'a strong wall that protects a place', 'a small rowboat', 'a road into town'], answer=1, frm='1.1 Vocabulary', status='fixed (the old sentence was in quotation marks but isn’t in the book)'),
 dict(n=6, section='Morphology & Vocabulary', label='Use It', type=ES, points=1, text='Use the word threshold in a sentence. Put in a clue that shows what it means.', key='Uses threshold for the place where you step into a house or room, with a clue. Ex.: She stopped on the threshold and wiped her feet before she came in.', frm='1.3 Vocabulary', status='changed (deliberation wasn’t taught)'),
 dict(n=7, section='Spelling', label='Syllable Sort', type=ES, points=1, text='Look at the first syllable in each word. Write the two words that start with an open syllable. Then write the two that start with a closed syllable.', excerpt='rabbit     tiger     basin     ribbon', key='Open: tiger, basin. Closed: rabbit, ribbon.', frm='1.1 Spelling and word game', status='kept (one word changed)'),
 dict(n=8, section='Spelling', label='Explain It', type=ES, points=1, text='How can you tell if a syllable is open or closed? Explain it in your own words.', key='Open: ends in a vowel, and the vowel is long (says its name). Closed: ends in a consonant, and the vowel is short.', frm='1.1 Spelling', status='kept (plainer words)'),
 dict(n=9, section='Spelling', label='Spelling Fix', type=ES, points=1, text='One of these words is spelled wrong. Find it, and write it the right way.', excerpt='settlement     uncomfertable     disagreement', key='uncomfortable', frm='1.3 Morphology and Vocabulary', status='changed (instinctively wasn’t taught)'),
 dict(n=10, section='Reading', label='Find a Detail', type=ES, points=1, text='How do the people in the boat act after Kit comes back with the doll? Use one detail from the passage.', key='They’re shocked and angry. Any one: they stare, some look angry, nobody says another word, the men row harder.', frm='1.1 Reading', status='changed (new passage)'),
 dict(n=11, section='Reading', label='What It Shows', type=ES, points=2, text='What does this passage show you about Kit? What does it show you about the people in Connecticut? Use one detail for each.', key='2 pts: something true about Kit with a detail (brave, kind or quick to act; she isn’t used to being judged) AND something true about the people with a detail (they don’t trust a girl who can swim; they don’t like anything different). 1 pt: only one side, or no details.', frm='1.1 and 1.4 Reading; What Good Readers Do', status='changed (new passage; now compares two worlds)'),
 dict(n=12, section='Writing', label='Read Like a Writer', type=ES, points=1, text='In the model, a place causes a problem. Write your own sentence that works the same way.', excerpt='The fog hid the rocks, and the captain had to guess.', key='A sentence where something about a place causes a problem for someone. Ex.: The wind blew out the candle, and we couldn’t find the stairs.', frm='1.2 Read Like a Writer', status='changed (the -ing pattern wasn’t taught; the question had no number)'),
 dict(n=13, section='Writing', label='First Impression', type=ES, points=1, text='What is your first impression of Uncle Matthew’s house? Write 2 or 3 sentences. Give one detail from Chapter 3 or 4, and tell what it shows.', key='States a first impression, gives a true detail from Ch. 3 or 4, and says what it shows. Ex.: It’s strict. Matthew makes Judith take off the blue dress. This shows that fancy clothes aren’t allowed there.', frm='1.2–1.3 Writer’s Workshop', status='changed (matches this week’s writing)')])
assert sum(q['points'] for q in Q['questions']) == 14
for q in Q['questions']: q['from'] = q.pop('frm')
wr('assessments/g5-ela-wk01-checkin.json', json.dumps(Q, ensure_ascii=False, indent=1), False)
rows = ''
for q in Q['questions']:
    if q['n'] == 10: rows += '<div class="psg"><b>%s</b><p>%s</p><p class="m">%s</p></div>' % (e(Q['passage']['title']), e(Q['passage']['text']).replace('\n', '<br><br>'), e(Q['passage']['cite']))
    opts = '<ol type="A">%s</ol>' % ''.join('<li%s>%s%s</li>' % (' class="ok"' if i == q['answer'] else '', e(o), ' ✓' if i == q['answer'] else '') for i, o in enumerate(q['options'])) if 'options' in q else ''
    rows += '<div class="q %s"><div class="h"><span class="n">%d</span> %s · %s · %d pt</div><p>%s</p>%s%s%s<div class="m">Taught in: %s<br>Audit: %s</div></div>' % ('' if q['status'].startswith('kept') else 'new', q['n'], e(q['section']), 'Multiple choice (auto-graded)' if opts else 'Written (teacher-graded)', q['points'], e(q['text']), '<p><i>%s</i></p>' % e(q['excerpt']) if q.get('excerpt') else '', opts, '<p class="ok">Key: %s</p>' % e(q['key']) if q.get('key') else '', e(q['from']), e(q['status']))
wr('assessments/g5-ela-wk01-checkin-key.html', '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>G5 Week 1 Check-In Key</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:820px;margin:0 auto;padding:16px;background:#F0F2F8;color:#24324F}h1{font-size:22px;color:#0E1C42}.q,.psg{background:#fff;border:1px solid #D9E0F0;border-radius:10px;padding:12px 16px;margin:12px 0}.q.new{border-left:5px solid #2B5BA8}.psg{background:#FFF8E6}.h{font-weight:700;color:#0E1C42}.n{display:inline-block;background:#0E1C42;color:#fff;border-radius:50%;width:26px;height:26px;text-align:center;line-height:26px;margin-right:6px}.ok{color:#24502A;font-weight:700}.m{font-size:14px;color:#55617E;margin-top:6px}</style></head><body><h1>' + e(Q['title']) + '</h1><p>' + e(Q['description']) + '</p><p><b>' + Q['chapters'] + ' · 13 questions · 14 points.</b> Blue edge = changed or fixed from the old Check-In.</p>' + rows + '</body></html>', False)

raw = rd('lesson-1-checkin.html'); crlf = '\r\n' in raw; s = raw.replace('\r\n', '\n').replace('Florida B.E.S.T.', 'CPALMS')
ICON = {'Grammar': ('grammar', '📝', 'Grammar: Complete Sentences'), 'Morphology & Vocabulary': ('morph', '🔬', 'Word Parts &amp; Vocabulary'), 'Spelling': ('spelling', '🔤', 'Spelling: Syllables'), 'Reading': ('reading', '📖', 'Reading'), 'Writing': ('writing', '✍️', 'Writing')}
out, ids, mcs, sec = [], [], [], None
for q in Q['questions']:
    if q['section'] != sec:
        if sec: out.append('  </div>\n\n')
        sec = q['section']; c, ic, t = ICON[sec]
        out.append('  <div class="section">\n    <div class="section-head">\n      <div class="section-icon %s">%s</div>\n      <div>\n        <div class="section-title">%s</div>\n        <div class="section-pts">%d points</div>\n      </div>\n    </div>\n\n' % (c, ic, t, sum(x['points'] for x in Q['questions'] if x['section'] == sec)))
    if q['n'] == 10: out.append('    <div class="excerpt" style="font-style:normal;">\n      %s\n      <div class="excerpt-source">Retold from <em>The Witch of Blackbird Pond</em>, Chapter 1</div>\n    </div>\n\n' % e(Q['passage']['text']).replace('\n', '<br><br>'))
    b = '    <div class="question">\n      <div class="q-label">%s <span class="pts">%d pt%s</span></div>\n' % (e(q['label']), q['points'], 's' if q['points'] > 1 else '')
    if q['n'] == 12: b += '      <div class="rwm-model">\n        <div class="rwm-model-label">Model Sentence</div>\n        <div class="rwm-model-text">%s</div>\n      </div>\n' % e(q['excerpt'])
    txt = e(q['text'])
    for w in ('unbreakable', 'fortification', 'threshold', 'fragment'): txt = re.sub(r'\b%s\b' % w, '<strong>%s</strong>' % w, txt)
    b += '      <div class="q-text"><span class="q-number">%d</span>%s</div>\n' % (q['n'], txt)
    if q.get('excerpt') and q['n'] in (7, 9): b += '      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">%s</div>\n' % ''.join('<span style="display:inline-block;background:#E2E8F4;padding:6px 14px;border-radius:10px;font-size:17px;font-weight:700;">%s</span>' % w for w in q['excerpt'].split())
    elif q.get('excerpt') and q['n'] != 12: b += '      <div class="excerpt">%s</div>\n' % e(q['excerpt'])
    if 'options' in q:
        i = 'mcq%d' % (len(mcs) + 1); mcs.append(dict(id=i, label='Q%d: %s' % (q['n'], q['label'])))
        b += '      <ul class="options" data-qid="%s">\n%s      </ul>\n' % (i, ''.join('        <li onclick="selectOption(this)" data-qid="%s"><span class="opt-letter">%s</span>%s</li>\n' % (i, 'ABCD'[k], e(o)) for k, o in enumerate(q['options'])))
    else:
        i = 'resp%d' % (len(ids) + 1); ids.append(i)
        b += '      <textarea oninput="gatherAnswers()" data-label="Q%d: %s" id="%s" class="response-box%s" placeholder="Write your answer here..."></textarea>\n' % (q['n'], e(q['label']), i, '' if q['n'] in (11, 12, 13) else ' short')
    out.append(b + '    </div>\n\n')
out.append('  </div>\n\n')
a = s.index('  <!-- ═══════════ SECTION 1'); b = s.index('</div>\n\n<!-- ═══════════ FOOTER', a); s = s[:a] + ''.join(out) + s[b:]
def sub(o, n, c=1):
    global s
    assert s.count(o) == c, (o[:50], s.count(o)); s = s.replace(o, n)
sub('This check-in shows what you learned this week. You will answer questions about grammar, vocabulary, spelling, reading, and writing. Take your time — this is not a race. Show your best thinking!', 'Show what you learned this week. Answer in complete sentences when you write.')
sub('["resp1", "resp2", "resp3", "resp4", "resp5", "resp6", "resp7", "resp8", "resp9", "resp10", "resp11"]', json.dumps(ids), 2)
sub('[{"id":"mcq1","label":"Q1: Multiple Choice"}, {"id":"mcq2","label":"Q2: Multiple Choice"}]', json.dumps(mcs), 2)
sub('>Download Your Answers<', '>Copy Your Answers<')
s, n = re.subn(r'<p class="gathered-intro">.*?</p>', '<p class="gathered-intro">Everything you typed is gathered here. Tap <strong>Copy to Clipboard</strong>. Go back to the Check-In in Canvas. Paste your work in the box, then tap Submit.</p>', s, count=1, flags=re.S); assert n == 1
assert s.count('<div') == s.count('</div>'), (s.count('<div'), s.count('</div>'))
wr('lesson-1-checkin.html', s, crlf)

# ───────── family guides (week 1 and the unit), in the week 18 guide's look
g = rd('parent-guide-week-18.html').replace('\r\n', '\n'); HEAD = g[:g.index('<body>')]
LOGO = re.search(r'<img src="(https://raw[^"]+Optima%20Final%20Circle[^"]+)"', g).group(1)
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
    <div class="hero-art" style="background-image:url('assets/art/witch/%s');background-position:center 60%%;" role="img" aria-label="%s"></div>
  </header>

%s  <p class="foot">%s</p>
</div>
</body>
</html>
''' % (LOGO, h1, sub_, ''.join('<span class="chip">%s</span>' % c for c in chips), art, alt, body, foot)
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
W = HOW + card('🧭', 'This Week at a Glance', '''    <p>It’s 1687. Kit Tyler is sixteen, and she has sailed from the warm island of Barbados to Connecticut, where her aunt and uncle live. She jumps in the water to save a child’s doll, and people stare at her in fear, because they believe only a witch can swim. She reaches her aunt’s door without telling anyone she was coming. By the end of the week, she’s sharing a small room and learning to card wool.</p>
    <div class="box b-rose" style="margin-bottom:12px;"><div class="box-label">💛 A heads-up for families</div>Slavery comes up in these chapters. Kit’s grandfather owned a sugar plantation in Barbados, and enslaved people did the work. In Chapter 2, Nat describes how people died on slave ships, and he and Kit argue about it. In Chapter 3, Kit explains that she sold an enslaved girl to pay for her trip. The book was written in 1958, and it uses words for Black people that we don’t use today. In Chapter 4, Judith makes a cruel remark. The lessons tell students before each of these parts, and they say plainly that slavery was wrong. You may want to read Chapters 2 and 3 together. People also begin to whisper that Kit is a witch, and that grows later in the book.</div>
    <div class="glance">
''' + box('sky', 'Reading skill', '<strong>How a setting causes trouble.</strong> Your student watches what’s different about each new place, and how that makes problems for Kit.') + box('green', 'Big idea', '<strong>Every place has rules nobody tells you.</strong> Kit keeps breaking rules she didn’t know about.') + '''    </div>
    <p class="quote">“I have come to stay with you.”<small>Kit to her aunt, Chapter 3</small></p>''') + card('📅', 'Day by Day', '''    <table class="days">
      <thead><tr><th>Lesson</th><th>Reading</th><th>Big question</th></tr></thead>
      <tbody>
''' + row('1.1', 'Day 1', 'Chapter 1', 'The <em>Dolphin</em> reaches Connecticut. Kit jumps in after a doll, and nobody thanks her.', [('museum', 'Van de Velde’s ships')], 'What happens when everything you know marks you as different?')
 + row('1.2', 'Day 2', 'Chapter 2', 'There’s no wind, so the ship sits on the river for nine days. Kit argues with Nat and reads out loud with John.', [('poem', 'Poetry Corner'), ('museum', 'Cole’s painting of the river')], 'What gets lost when two people come from different worlds?')
 + row('1.3', 'Day 3', 'Chapter 3', 'Kit surprises her aunt’s family. Aunt Rachel is overjoyed. Uncle Matthew isn’t.', [('museum', 'Hobbema’s muddy road')], 'What happens when nobody knew you were coming?')
 + row('1.4', 'Day 4', 'Chapter 4', 'Kit gives away dresses and gloves, and Uncle Matthew makes everyone give them back. Kit tells Mercy why she really left.', [('poem', 'Poetry Corner'), ('museum', 'A Dutch home in 1663')], 'What if the world you find is nothing like the one you expected?')
 + '''        <tr class="extra-row"><td class="day-n">🎙️<span>Fluency</span></td><td colspan="2">Your student finds the moment Kit jumps in the river (Chapter 1), practices it, then <strong>records it and turns it in in Canvas.</strong></td></tr>
        <tr class="extra-row"><td class="day-n">📋<span>Check-In</span></td><td colspan="2">13 questions for 14 points: complete sentences, word parts, syllables, two reading questions and two short writing questions.</td></tr>
      </tbody>
    </table>''') + card('🔤', 'Words to Know', '    <div class="words">\n' + ''.join('      <div class="word"><b>%s</b><span>%s</span></div>\n' % w for w in [('forecastle', 'the front of a ship’s upper deck (say FOKE-sul)'), ('hawser', 'a thick rope that ties a ship to land'), ('wharf', 'a dock where ships load and unload'), ('threshold', 'the doorway where you step into a house'), ('homespun', 'plain cloth made at home')]) + '    </div>\n    <div class="skills">\n'
 + box('sky', 'Word parts', 'A <strong>base word</strong> can stand alone. A <strong>prefix</strong> goes in front, and a <strong>suffix</strong> goes at the end.<span class="eg">un + comfort + able</span>') + box('gold', 'Spelling', '<strong>Six kinds of syllables</strong> tell you how a vowel sounds. An open syllable ends in a vowel. A closed one ends in a consonant.<span class="eg">open: ti-ger · closed: rab-bit</span>') + box('green', 'Grammar', 'A <strong>fragment</strong> is missing a piece. A <strong>run-on</strong> is two sentences stuck together.<span class="eg">Because it was late. · It was late we went home.</span>') + '    </div>', 'Use them at home!') + card('✨', 'On the Page This Week', '    <div class="extras">\n'
 + box('plum', '⛵ Haul the Dolphin', 'The word game. With no wind, sailors had to pull a ship along with a rope. Each syllable your student names is one pull. It takes all four days to reach Wethersfield.') + box('gold', '🏮 Virtue Watch: compassion', 'After reading, your student looks for moments when someone notices a person who’s hurting and helps.') + box('sky', '🎧 Mr. Johnson', 'Mr. Johnson is the guide. He has something short to say on each tab, and “Read the words instead” shows his words.') + '    </div>') + card('✍️', 'Your Student’s Writing: First Impressions', '''    <div class="essay"><span class="now">Day 1 · Be Kit</span><span class="now">Day 2 · First impression</span><span class="now">Day 3 · Revise</span><span class="now">Day 4 · A surprise</span></div>
    <p>There’s a short piece of writing every day. Each one starts the same way: Mr. Johnson explains the goal, a student named Alex shows some writing and asks for help, and your student tries one practice question. Then it’s your student’s turn. On <strong>Day 1</strong>, they write as Kit on the deck. On <strong>Day 2</strong>, they tell their first impression of Kit’s new world and prove it with a detail. On <strong>Day 3</strong>, that paragraph is already in the box, and they make it stronger. On <strong>Day 4</strong>, they write about what surprised Kit most.</p>
    <p>Yesterday’s writing only shows up on the same computer and browser. If it’s missing, your student can open it in Canvas.</p>''', 'Writer’s Workshop') + card('💬', 'Ask at Home', '    <ol class="ask">\n'
 + ask('Why were people angry when Kit jumped in the water?', 'They were shocked that she could swim. Nat tells her about a test: people thought a witch would always float.') + ask('Why is Nat proud of a ship that smells like horses?', 'His family carries horses because they refuse to carry enslaved people.') + ask('What did Aunt Rachel say when she opened the door?', '“Margaret!” For a moment, she thought Kit was her sister, Kit’s mother.') + ask('What did Uncle Matthew let Mercy keep?', 'The blue shawl.') + ask('Read me your first impression. What proves it?', 'One clear idea and a detail from the book.') + '    </ol>', 'Better than “How was school?”')
W += '''  <div class="two">
''' + card('📬', 'What Gets Turned In', '      <ul class="check">\n' + li('<strong>Each lesson:</strong> five typed answers, copied and pasted into Canvas', '<strong>Fluency:</strong> one recording', '<strong>Check-In:</strong> at the end of the week') + '      </ul>') + card('🏡', 'Try at Home', '      <ul class="check">\n' + li('<strong>Find it on a map.</strong> Trace a line from Barbados to Connecticut.', '<strong>Clap a long word.</strong> Take turns splitting words like <em>remember</em> into beats.', '<strong>Tell a first-impression story.</strong> Did you ever move or start somewhere new? What did you notice first?') + '      </ul>', '5 minutes') + '''  </div>

''' + card('🔭', 'Coming Up in Week 2', '    <p><strong>Chapters 5–8.</strong> Kit goes to Meeting for the first time, a young man starts to visit, and she learns how hard the work is. She also finds a place where she can breathe.</p>', '', ' next')
FOOT = 'Optima Academy Online · 5th Grade ELA · %s<br>Questions? Reach out to your student’s teacher anytime.'
wr('parent-guide-week-01.html', page('Week 1 Parent Guide', 'Week 1: A New World', '<em>The Witch of Blackbird Pond</em> by Elizabeth George Speare, Chapters 1–4', ['4 lessons', '1 fluency recording', 'Ch. 1–4', 'Check-In at week’s end'], 'van-de-velde-calm.jpg', 'A painting of tall sailing ships on calm water', W, '<a href="parent-guide-witch-unit.html" style="color:#1F6FA8;font-weight:700;">See the whole Witch of Blackbird Pond unit →</a><br><br>' + FOOT % 'Week 1 Family Guide'), False)

wk = lambda n, ch, t, w: '        <tr><td class="day-n">%s<span>%s</span></td><td>%s</td><td>%s</td></tr>\n' % (n, ch, t, w)
U = HOW + card('📕', 'About the Book', """    <p><em>The Witch of Blackbird Pond</em> is a novel by Elizabeth George Speare. It came out in 1958 and won the Newbery Medal. Kit Tyler has lost the grandfather who raised her in Barbados. She sails to the Connecticut Colony in 1687 to live with an aunt she has never met. She wears silk, she swims, and she says what she thinks. Her uncle’s Puritan town doesn’t know what to do with her.</p>
    <p>Kit makes friends with Hannah Tupper, an old Quaker woman who lives alone by Blackbird Pond. Some people in town call Hannah a witch. When sickness comes, they look for someone to blame.</p>
    <p>We read it because it asks a question fifth graders already care about: how do you stay yourself and still belong?</p>""") + card('🧭', 'Story and History: What’s What', '    <div class="glance">\n' + box('sky', 'Made up', 'Kit, the Wood family, Hannah, Nat and Prudence never lived. The author says so in a note at the end of the book.') + box('gold', 'Real', 'Wethersfield is a real town, and it was one of Connecticut’s first. Governor Andros was real, and so was the fight over Connecticut’s charter, the paper that let the colony govern itself.') + '    </div>') + card('💛', 'Hard Parts to Know About', """    <ul class="check">
""" + li('<strong>Slavery.</strong> Kit’s grandfather owned enslaved people, and Kit sold a girl to pay for her trip (Chapters 2 and 3). The book uses some old words for Black people. Our lessons say plainly that slavery was wrong.', '<strong>Witch accusations.</strong> A crowd goes after Hannah, and later Kit is locked in a shed and questioned (Chapters 17 to 19). Hannah gets away safely, and Kit is set free.', '<strong>Sickness.</strong> Judith, Kit and Mercy all get sick, and Mercy nearly dies (Chapter 17). Children in town die, but we don’t meet them.', '<strong>Treatment of Quakers.</strong> Hannah and her husband were jailed and branded for their faith before the story starts.', '<strong>A child who’s treated harshly.</strong> Prudence’s mother hits her and gives her too little to eat.') + """    </ul>
    <p>Families feel differently about stories with witch talk in them. In this book, nobody has magic. The danger comes from fear and gossip.</p>""") + card('📅', 'Five Weeks', """    <table class="days">
      <thead><tr><th>Week</th><th>What happens</th><th>Writing</th></tr></thead>
      <tbody>
""" + wk('1', 'Ch. 1–4', 'Kit arrives, and nothing is what she expected.', 'First impressions of a new world') + wk('2', 'Ch. 5–8', 'Kit goes to Meeting. William Ashby starts to visit. After a long day in the onion field, she finds the Great Meadows and hears about Hannah.', 'Writing as Kit, then weighing two of her hopes') + wk('3', 'Ch. 9–13', 'Kit teaches young children and loses the job for a day. She meets Hannah and begins to teach Prudence to read in secret.', 'Taking a side, then explaining how the author builds tension') + wk('4', 'Ch. 14–17', 'The governor comes for the charter. Sickness spreads, and a crowd turns on Hannah.', 'One full paragraph: plan, draft, revise, submit') + wk('5', 'Ch. 18–21', 'Kit is accused. Someone small speaks up for her. Winter passes, and Kit decides where home is.', 'What Kit has learned about freedom') + """      </tbody>
    </table>
    <p class="small">Each week also has one fluency recording and a 14-point Check-In.</p>""") + card('💬', 'Questions for the Whole Book', '    <ol class="ask">\n' + ask('What does Kit have to change, and what does she keep?', 'She learns to work and to think before she acts. She stays brave and kind.') + ask('Why are people afraid of Hannah?', 'She’s a Quaker, she lives alone and she doesn’t come to Meeting. People fear what they don’t understand.') + ask('Did you change your mind about Uncle Matthew?', 'He’s strict, but he stands up for his colony, and he stands up for Kit.') + '    </ol>', 'Any week')
wr('parent-guide-witch-unit.html', page('The Witch of Blackbird Pond Unit Guide', 'Unit: The Witch of Blackbird Pond', 'Weeks 1–5 · 21 chapters · Elizabeth George Speare', ['5 weeks', '20 lessons', 'A weekly Check-In', 'Writing every week'], 'cole-oxbow.jpg', 'Thomas Cole’s painting of the Connecticut River', U, '<a href="parent-guide-week-01.html" style="color:#1F6FA8;font-weight:700;">See the Week 1 guide →</a><br><br>' + FOOT % 'Witch of Blackbird Pond Unit Guide'), False)
print('extras ok')
