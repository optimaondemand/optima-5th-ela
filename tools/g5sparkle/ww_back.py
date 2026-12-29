#!/usr/bin/env python3
"""Weeks 18-32: puts the refreshed Writer's Workshop on pages that are already sparkled. Dec 29 2026.
It changes only the Writer's Workshop block (same box, same id) and three DATA keys: ww, the Workshop "how" lines, nothing recorded.
Everything else on the page stays byte for byte. Run std_tag.py for the week afterward.
    python3 tools/g5sparkle/ww_back.py ww18_20 <folder with the pages> [--apply]      (safe to run again)"""
import sys, os, re, json, glob, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from s1lib import WW, ww_data, balanced, _h
START = '  <div class="activity '
def one(root, w, d, X, path, sub, go):
    f, = glob.glob(os.path.join(root, 'lesson-%d-%d-*.html' % (w, d))); raw = open(f, encoding='utf8', newline='').read(); crlf = '\r\n' in raw; s = raw.replace('\r\n', '\n')
    k = s.index('id="journal-writing"'); a = s.rindex('<div class="activity ', 0, k); i = s.rindex('\n', 0, a) + 1; a = a if s[i:a].strip() else i; b = balanced(s, s.index('<div', a))   # weeks 25 on have no id on the block, and no indent
    assert s[a:b].count('<textarea') == (2 if 'journal-envelope' in s[a:b] else 1) and 'id="journal-writing"' in s[a:b]
    n = WW('Writer’s Workshop', sub, path, d, X).rstrip('\n')
    if X.get('src'):   # week 24: the box with the two real sources stays, right before the student writes
        i = s.index('<div class="key-concept"', a); box = s[i:balanced(s, i)]; assert 'Your two real sources' in box and i < b
        box = re.sub(r'<div class="key-concept-label".*?</div><p>.*?</p>', '', box, count=1, flags=re.S); assert 'Source A' in box and 'Source B' in box
        box = box.replace('<p>', '<p style="color:#0E1C42;font-size:17px;line-height:1.6;">')
        h = '      <h3 class="chapter-section-title g5w-h">' + X['turnH']; assert n.count(h) == 1
        n = n.replace(h, '      <h3 class="chapter-section-title g5w-h">Your two real sources</h3>\n      <p class="g5w-ww-say">%s</p>\n      %s\n' % (X['src'], box) + h)
    if X.get('extra'):   # weeks 29-32: a list the student needs while writing sits in the same step as the box
        t, say, box = X['extra']; h = '      <div class="g5w-box">\n        <div class="g5w-carry-host">'; assert n.count(h) == 1
        n = n.replace(h, '      ' + box.replace('<ol', '<div class="key-concept-label">%s</div><p style="color:#0E1C42;font-size:17px;margin:0;">%s</p><ol' % (t, say), 1) + '\n' + h)
    if X.get('after'):   # 32.4: the recording and the booklet, before the check
        h = _h('Check your work', 'Tap each line that is true. Three taps save this page to your notebook.'); assert n.count(h) == 1
        n = n.replace(h, _h(*X['after'][:2]) + '      ' + X['after'][2] + '\n' + h)
    n = n.replace('<div class="activity bl-sage"', '<div class="activity bl-sage" id="writers-workshop"', 1).replace('>C</div>', '>✍️</div>', 1)
    n = n.replace('<div class="textbox-prompt">', '<div class="textbox-prompt" style="' + ('background:#FFF8E8;' if w >= 25 else '') + 'color:#0E1C42;font-size:17px;line-height:1.55;font-weight:600;">', 1)   # directions are never green, and never small
    n = n.replace('gatherAnswers();"></textarea>', "gatherAnswers();updateProgress();\"></textarea>", 1) if "querySelectorAll('textarea[data-label]')" in s else n   # weeks 25 on: the progress bar counts the boxes
    assert s[a:b].count('activity-title') == 1 and re.search('Workshop|Comparison Project|Letter Packet', s[a:b])
    assert 'id="writers-workshop"' in n and '✍️</div>' in n
    s = s[:a] + '  ' + n.lstrip() + s[b:]
    df = os.path.join(root, 'data', 'g5ela-%d-%d.json' % (w, d)); dr = open(df, encoding='utf8', newline='').read(); D = json.loads(dr)
    D['ww'] = ww_data(X); h, = [i for i, x in enumerate(D['how']) if x['match'] in ('Workshop', 'Writer', 'Writer’s Workshop', 'Comparison Project', 'Letter Packet')]
    D['how'][h] = dict(match='Writer’s Workshop' if w >= 29 else 'Workshop', do=['Listen to today’s goal.', 'Play Alex’s demo and answer the question.', 'Try the practice question.', X['do'], 'Tap the three check lines.'], why=X['why'])
    js = json.dumps(D, ensure_ascii=False, indent=1)
    m = re.search(r'(<script type="application/json" id="oao-data">)(.*?)(</script>)', s, re.S)
    s = s[:m.start(2)] + '\n' + js.replace('</', '<\\/') + '\n' + s[m.end(2):] if m.group(2).startswith('\n') else s[:m.start(2)] + js.replace('</', '<\\/') + s[m.end(2):]
    body = re.sub(r'<script.*?</script>', '', s, flags=re.S); assert body.count('<div') == body.count('</div>') and body.count('id="journal-writing"') == 1
    if go:
        open(f, 'w', encoding='utf8', newline='').write(s.replace('\n', '\r\n') if crlf else s)
        js += '\n' * (dr.endswith('\n')); open(df, 'w', encoding='utf8', newline='').write(js.replace('\n', '\r\n') if '\r\n' in dr else js)
    q = X['demo']; c = len(X['example']) + sum(len(m['say']) for m in q['moves']) + len(q['end']) + len(q['ask']['q']) + sum(len(o['reply']) for o in q['ask']['opts'])
    doc = q['doc']
    for m in q['moves']:
        g = m.get('find'); j = doc.find(g) if g else -1
        doc = {'type': (doc[:j + len(g)] + m.get('text', '') + doc[j + len(g):]) if g else doc + m.get('text', ''), 'replace': doc[:j] + m.get('text', '') + doc[j + len(g or ''):], 'strike': doc[:j] + doc[j + len(g or ''):]}.get(m['act'], doc)
    print('%d.%d %s %d credits | Alex ends with: %s' % (w, d, 'saved' if go else 'dry run', c, doc.replace('\n', ' / ')))
if __name__ == '__main__':
    S = importlib.import_module(sys.argv[1])
    for w in sorted(S.WEEKS):
        for d in (1, 2, 3, 4): one(sys.argv[2], w, d, S.WEEKS[w]['days'][d], S.WEEKS[w]['path'], S.WEEKS[w]['sub'], '--apply' in sys.argv)
