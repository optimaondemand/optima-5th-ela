#!/usr/bin/env python3
"""Weeks 18-32: brings each lesson to exactly 5 typing boxes, like weeks 1-17 (Bethany, Dec 29 2026). Safe to run again.
Read Like a Writer, the Day 4 "use the word" sentences and a second Show What You Know become reading journal lines. Nothing is cut from the teaching.
    python3 tools/g5sparkle/five.py <folder with the pages> 18 19 20 ... [--apply]"""
import sys, os, re, glob, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import balanced
KEEP = ['journal-q1', 'journal-q2', 'journal-q3', 'journal-writing']   # plus the first Show What You Know box of the day
SWYK = ('journal-grammar', 'journal-morph', 'journal-spelling', 'journal-vocab')
NOTE = '<div class="%s" style="font-weight:700;margin-top:10px;">📓 Write it in your reading journal.</div>'
def boxes(s): return [x for x in re.findall(r'<textarea[^>]*\bid="([^"]+)"', re.sub(r'<script.*?</script>', '', s, flags=re.S)) if x != 'gatheredOutput']
def rm(s, pat, n=None, flags=re.S):
    s, c = re.subn(pat, '', s, flags=flags); assert n is None or c in (n if isinstance(n, tuple) else (n,)), (pat, c); return s
LINES = [   # Check Your Work lines that named a different day's job, or a box that is gone
    ('I revised one paragraph from my adventure draft for voice.', 'I chose one paragraph and listed three spots to change.'),
    ('I revised one dialogue exchange in my adventure draft to sound more like the character.', 'I rewrote my paragraph, starting with the dialogue.'),
    ('I replaced at least one vague detail in my adventure draft with a specific one.', 'I checked my paragraph five ways and made one detail specific.'),
    ('I made my final revision pass — adding one specific Fleischman technique to my writing.', 'I finished my paragraph and told my biggest change.'),
    ('I started the final version of my published adventure story.', 'I made three notes for my ending.'),
    ('I edited my published adventure story using the full conventions checklist.', 'I wrote my ending.'),
    ('I completed the final editing pass on my published adventure story.', 'I put my whole story together and checked it.'),
    ('I wrote my envelope and pasted my final letter.', 'I finished my letter and added my envelope.'),
    ('I wrote my Word Gift and my P.S.', 'I added my Word Gift and my P.S. to my letter.')]
LAB = r'(?:\s*<div class="journal-label">(?:(?!</div>).)*</div>)?'
def page2(s):   # weeks 25-32: pause boxes, no list of ids in gatherAnswers (it reads every box with a label)
    B = boxes(s); sw = [b for b in B if b in SWYK][0]; keep = [sw] + KEEP
    if 'journal-q4' in B:   # 28.4: the extra question keeps its words and its frame, all in one step
        s, c = re.subn(r'</p>\s*<div class="textbox-prompt">((?:(?!</div>).)*)</div>\s*<textarea[^>]*id="journal-q4"[^>]*></textarea>', r'<br><br>\1<br><br>📓 <strong>Write it in your reading journal.</strong></p>', s, flags=re.S); assert c == 1; B.remove('journal-q4')
    if 'journal-pc1' in B:   # 32.1: five postcards in two boxes
        i = s.index('📮 Postcard 1:'); i = s.rindex('<div class="swyk"', 0, i); e = i
        for _ in range(5): e = balanced(s, s.index('<div class="swyk"', e))
        assert s[i:e].count('<textarea') == 5
        T = ['The Witch of Blackbird Pond', 'Johnny Tremain', 'Carry On, Mr. Bowditch', 'How I Became a Ghost', 'By the Great Horn Spoon!']
        def card(q, lab, ts, first):
            ph = '&#10;&#10;'.join('%s&#10;Pitch: ...&#10;Quote: &quot;...&quot; (Chapter __)&#10;Read this if you...' % t for t in ts)
            how = '<p style="margin:8px 0 0;">For each book, write three lines:<br><strong>1.</strong> a pitch: what the book is about, in under 15 words<br><strong>2.</strong> a short quote copied exactly from the book, with its chapter<br><strong>3.</strong> &ldquo;Read this if you&hellip;&rdquo;</p>' if first else '<p style="margin:8px 0 0;">Write the same three lines for each book: a pitch, a quote with its chapter, and &ldquo;Read this if you&hellip;&rdquo;</p>'
            return '<div class="swyk" style="margin-bottom:12px;">\n        <div class="swyk-label">📮 %s</div>\n        <div class="swyk-prompt">%s%s</div>\n        <textarea class="journal-box" id="%s" data-label="Book %s: %s" rows="10" placeholder="%s" oninput="autoSave(this,\'dot-%s\');"></textarea>\n        <div class="journal-label">&#128211; <span class="saved-dot" id="dot-%s"></span></div>\n      </div>' % (lab, ' &middot; '.join('<em>%s</em>' % t for t in ts), how, q, lab, '; '.join(ts), ph, q, q)
        s = s[:i] + card('journal-q2', 'Postcards 1, 2 and 3', T[:3], True) + '\n      ' + card('journal-q3', 'Postcards 4 and 5', T[3:], False) + s[e:]
        B = boxes(s)
    for b in [b for b in B if b not in keep]:
        new = '' if b in ('journal-rwm-reader', 'journal-rwm-writer') else NOTE % ('rwm-step-text' if b == 'journal-rwm-mimic' else 'socratic-q')
        if b in ('journal-gift', 'journal-ps'): new = '<p style="font-weight:700;margin:10px 0 0;">✉️ You’ll type this at the end of your letter, on the Assignment tab. You can plan it in your reading journal first.</p>'   # 32.3
        if b.startswith('pt'): new = '<p style="font-weight:700;margin:10px 0 0;">🗣️ Say your answer out loud, or write it in your reading journal.</p>'
        s, c = re.subn(r'[ \t]*<textarea[^>]*id="%s"[^>]*></textarea>%s' % (re.escape(b), LAB), lambda m: new, s, flags=re.S); assert c == 1, (b, c)
    s = re.sub(r'[ \t]*<div class="turn-in-item"[^>]*><div class="turn-in-check"></div><div[^>]*>I answered the Read Like a Writer box(?:(?!</div>).)*</div></div>\n?', '', s, flags=re.S)
    s = s.replace('I argued the other side and answered it with evidence.', 'I argued the other side in my reading journal.')
    for x, y in LINES: s = s.replace(x, y)
    b = boxes(s); assert sorted(b) == sorted(keep), b; body = re.sub(r'<script.*?</script>', '', s, flags=re.S); assert body.count('<div') == body.count('</div>') and 'I answered the Read Like a Writer' not in body
    return s
def page(s):
    if "querySelectorAll('textarea[data-label]')" in s: return page2(s)
    B = boxes(s)
    if 'journal-rwm-reader' in B:
        s, c = re.subn(r'\n[ \t]*<textarea[^>]*id="journal-rwm-(?:reader|writer)"[^>]*></textarea>', '', s); assert c == 2, c
        s, c = re.subn(r'<textarea[^>]*id="journal-rwm-mimic"[^>]*></textarea>', NOTE % 'rwm-step-text', s); assert c == 1, c
    s = rm(s, r"[ \t]*\{ title: '[^'\n]*', ids: \['journal-(?:rwm|vocab)[^\]]*\] \},?\n", None)
    s = rm(s, r"[ \t]*(?:output|html) \+= [^\n]*getElementById\('journal-vocab-[^\n]*\n", None)
    v = [b for b in B if b.startswith('journal-vocab-')]
    if v:
        s, c = re.subn(r'\n[ \t]*<div class="journal-label">(?:(?!</div>).)*id="dot-vocab-[^"]*"(?:(?!</div>).)*</div>\n[ \t]*<textarea[^>]*id="journal-vocab-[^>]*></textarea>', '', s, flags=re.S); assert c == len(v), (c, v)
        k = s.index('<div class="vocab-use-item"'); e = k
        while s[e:].lstrip().startswith('<div class="vocab-use-item"'): e = balanced(s, s.index('<div class="vocab-use-item"', e))
        assert s[k:e].count('vocab-use-item') == len(v)   # one step on the page: the direction and all the words together
        s = s[:k] + '<div class="vocab-use-all">\n      <p style="font-size:18px;margin:0 0 14px;">📓 <strong>In your reading journal,</strong> write one sentence for each word.</p>\n      ' + s[k:e].replace('font-size:13px;font-weight:400;color:#7A88A8;', 'font-size:17px;font-weight:400;color:#0E1C42;') + '\n      </div>' + s[e:]
    for x in [b for b in B if b.startswith('journal-') and b not in KEEP and b != 'journal-grammar' and not b.startswith(('journal-rwm', 'journal-vocab-'))]:
        k = s.index('id="%s"' % x); a = s.rindex('<div class="swyk"', 0, k); e = s.index('</textarea>', k) + 11; t = s[a:e]
        t = re.sub(r'(<div class="swyk-label">).*?(</div>)', r'\1📓 Reading Journal\2', t, count=1, flags=re.S)
        t = re.sub(r'<div class="journal-label">.*?</div>\s*<textarea.*?</textarea>', NOTE % 'swyk-prompt', t, count=1, flags=re.S); assert '<textarea' not in t
        s = s[:a] + t + s[e:]
    s = re.sub(r'[ \t]*<div class="turn-in-item"[^>]*><div class="turn-in-check"></div><div class="turn-in-item-text">I wrote my (?:three )?Read Like a Writer (?:(?!</div>).)*</div></div>\n', '', s, flags=re.S)
    assert boxes(s) == ['journal-grammar'] + KEEP, boxes(s); body = re.sub(r'<script.*?</script>', '', s, flags=re.S); assert body.count('<div') == body.count('</div>') and 'Read Like a Writer answers' not in body and 'Read Like a Writer responses' not in body
    assert 'journal-rwm' not in s and 'journal-vocab-' not in s; return s
def how(D):
    for h in D['how']:
        if h['match'] == 'Vocabulary': h['do'] = ['In your reading journal, write one sentence for each word.' if x == 'Write one sentence for each word.' else x for x in h['do']]
        if h['match'] == 'Word Gift': h['do'] = ['Choose three roots. Plan a word and a tip for each one.', 'Plan your P.S.', 'You will type them at the end of your letter, on the Assignment tab.']
    return D
if __name__ == '__main__':
    go = '--apply' in sys.argv
    for w in [int(x) for x in sys.argv[2:] if x.isdigit()]:
        for d in (1, 2, 3, 4):
            f, = glob.glob(os.path.join(sys.argv[1], 'lesson-%d-%d-*.html' % (w, d))); raw = open(f, encoding='utf8', newline='').read(); crlf = '\r\n' in raw; s = raw.replace('\r\n', '\n'); n = len(boxes(s)); s = page(s)
            df = os.path.join(sys.argv[1], 'data', 'g5ela-%d-%d.json' % (w, d)); dr = open(df, encoding='utf8', newline='').read(); js = json.dumps(how(json.loads(dr)), ensure_ascii=False, indent=1)
            m = re.search(r'(<script type="application/json" id="oao-data">)(\s*)(.*?)(\s*)(</script>)', s, re.S); s = s[:m.start(3)] + js.replace('</', '<\\/') + s[m.end(3):]
            if go:
                open(f, 'w', encoding='utf8', newline='').write(s.replace('\n', '\r\n') if crlf else s); js += '\n' * dr.endswith('\n'); open(df, 'w', encoding='utf8', newline='').write(js.replace('\n', '\r\n') if '\r\n' in dr else js)
            print('%d.%d: %d boxes -> 5' % (w, d, n))
