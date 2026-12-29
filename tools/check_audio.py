#!/usr/bin/env python3
"""Is every Grade 5 ELA clip recorded? Run from the repo root.

  python tools/check_audio.py             what is still missing, by group (exit code 1 if anything is)
  python tools/check_audio.py --list      every clip still missing, with its file name
  python tools/check_audio.py --attached  also check that the Writer's Workshop clips are connected to the pages

tools/audio_list.json is the list to record: file, voice, voice_id and text for each clip (built Dec 29 2026 by opening
every page in a browser and noting each sound it asked for). This script does not trust that list. It reads the lesson
pages again and also reports any sound a page needs that is not on the list, or whose words don't match."""
import glob, html, json, os, re, sys
A = 'assets/audio/'
LIST = json.load(open('tools/audio_list.json', encoding='utf-8'))
clips, skip = LIST['clips'], {s['file'] for s in LIST['skip']}
listed = {c['file']: c for c in clips}; problems = []

def ok(p): return os.path.exists(p) and os.path.getsize(p) > 2000
def slug(w): return re.sub(r'^-+|-+$', '', re.sub(r'[^a-z0-9]+', '-', w.strip().lower()))
def plain(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()
def spoken(t): return re.sub(r'\s+', ' ', t.replace('___', 'blank')).strip()      # a blank on the page is read as the word "blank"
def page_words(h):
    """the same words buildWordSay() in g5-sparkle.js puts a speaker on"""
    h = h[h.index('id="tab-words"'):h.index('id="tab-reading"')]
    t = list(re.finditer(r'class="activity-title"[^>]*>(.*?)</div>', h, re.S))
    for i, m in enumerate(t):
        if 'Vocabulary' not in plain(m.group(1)): continue
        a = h[m.end():t[i + 1].start() if i + 1 < len(t) else len(h)]; out = set()
        for rx in (r'class="fc-word"[^>]*>(.*?)</div>', r'class="match-item is-word[^"]*"[^>]*>(.*?)</(?:div|button)>', r'class="vocab-use-item"[^>]*>\s*<div[^>]*>\s*([^<]+)'):
            out |= {plain(x) for x in re.findall(rx, a, re.S)}
        for b in re.findall(r'class="vocab-bank"[^>]*>(.*?)</div>', a, re.S): out |= {plain(x) for x in re.findall(r'<strong[^>]*>(.*?)</strong>', b, re.S)}
        return {w for w in out if w}
    return set()
def need(p, text, where):
    if p in skip: return
    if p not in listed:
        if not ok(p): problems.append('on the page but not on the list (%s): %s' % (where, p))
    elif listed[p]['text'] != text: problems.append('the page and the list have different words (%s): %s' % (where, p))

# 1. the list
miss = {}
for c in clips:
    if not ok(c['file']): miss.setdefault(c['group'], []).append(c)
    elif c['group'] != 'words':
        sec, want = os.path.getsize(c['file']) / 16000.0, len(c['text']) / 15.0     # 128 kbps mp3, about 15 characters a second
        if sec < want * 0.45 or sec > want * 3 + 3: problems.append('odd length (%.0f s, expected about %.0f s): %s' % (sec, want, c['file']))
print('%-34s %6s %8s %8s' % ('GROUP', 'CLIPS', 'RECORDED', 'MISSING'))
for g, name in LIST['groups'].items():
    n = [c for c in clips if c['group'] == g]; k = len(miss.get(g, []))
    print('%-34s %6d %8d %8d' % (name, len(n), len(n) - k, k))

# 2. the pages themselves
seen = set()
for w in range(1, 33):
    for d in (1, 2, 3, 4):
        f, = glob.glob('lesson-%d-%d-*.html' % (w, d)); L = '%d.%d' % (w, d); h = open(f, encoding='utf-8').read()
        for x in page_words(h):
            p = A + 'words/g5ela-word-%s.mp3' % slug(x); seen.add(p); need(p, x + '.', L)
        D = json.loads(re.search(r'<script type="application/json" id="oao-data">(.*?)</script>', h, re.S).group(1))
        for tab, v in D['listen'].items(): need(A + 'guide/g5ela-%d-%d-%s.mp3' % (w, d, v.get('clip') or 'listen-' + tab), v['text'], L)
        W = D['ww']; X = W['demo']; Q = X['ask']; p = A + 'guide/ww/g5ela-%d-%d-ww-' % (w, d)
        r = {'goal': plain(re.search(r'class="g5w-eg-t">(.*?)</p>', h, re.S).group(1)), 'demo-end': X['end'], 'ask': Q['q']}
        r.update({'demo-%d' % (i + 1): m['say'] for i, m in enumerate(X['moves'])}); r.update({'ask-reply-%d' % (i + 1): o['reply'] for i, o in enumerate(Q['opts'])})
        for k, say in r.items(): need(p + k + '.mp3', spoken(say), L)
        if '--attached' in sys.argv:
            for n, got in ((1, [W.get('goalClip')]), (len(X['moves']), X.get('clips')), (1, [X.get('endClip')]), (1, [Q.get('clip')]), (len(Q['opts']), Q.get('clips'))):
                if not got or len(got) != n or not all(got): problems.append('Writer’s Workshop clips not connected: ' + f); break
                for g in got:
                    if not ok(g): problems.append('%s points to a missing file: %s' % (f, g))

if '--list' in sys.argv:
    for g in miss: print(); [print('  ', c['file'], '|', c['voice'], '|', c['text'][:70]) for c in miss[g]]
print('\nVocabulary words with a speaker button: %d. Recorded: %d.' % (len(seen - skip), sum(ok(p) for p in seen)))
print('Problems: %s' % (len(problems) or 'none')); [print('  ', p) for p in problems[:60]]
n = sum(map(len, miss.values())); print('\n%s' % ('ALL RECORDED' if not n and not problems else '%d clips still to record, %d problems' % (n, len(problems))))
sys.exit(1 if n or problems else 0)
