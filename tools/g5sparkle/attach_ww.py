#!/usr/bin/env python3
"""Connect the recorded Writer's Workshop clips to the Grade 5 lesson pages. Run from the repo root after recording.

  python tools/g5sparkle/attach_ww.py          every lesson, weeks 1-32
  python tools/g5sparkle/attach_ww.py 7 8      only these weeks

Adds the clip paths to the "ww" block in data/g5ela-W-D.json and in the page's own copy. It changes nothing else, and only
adds a path when the mp3 exists (a line with no clip is read by the browser voice). Safe to run again at any time.
ww_back.py and the week builders rewrite the "ww" block, so run this again after any rebuild with them."""
import glob, json, os, re, sys
A = 'assets/audio/guide/ww/g5ela-%s-%s-ww-%s.mp3'
def read(p):
    raw = open(p, encoding='utf-8', newline='').read()
    return raw.replace('\r\n', '\n'), '\r\n' if '\r\n' in raw else '\n'
def write(p, s, nl): open(p, 'w', encoding='utf-8', newline='').write(s.replace('\n', nl))
def dump(D, old):
    for kw in (dict(indent=1), dict(indent=2), dict(), dict(separators=(',', ':'))):
        for esc in (lambda x: x, lambda x: x.replace('</', '<\\/')):
            if esc(json.dumps(json.loads(old), ensure_ascii=False, **kw)) == old.strip(): return old.replace(old.strip(), esc(json.dumps(D, ensure_ascii=False, **kw)))
    sys.exit('unknown JSON layout')
def attach(D, w, d):
    W = D['ww']; X = W['demo']; Q = X['ask']; n = [0]
    def p(k):
        f = A % (w, d, k)
        if os.path.exists(f): n[0] += 1; return f
        return ''
    for box, key, v in ((W, 'goalClip', p('goal')), (X, 'clips', [p('demo-%d' % (i + 1)) for i in range(len(X['moves']))]), (X, 'endClip', p('demo-end')),
                        (Q, 'clip', p('ask')), (Q, 'clips', [p('ask-reply-%d' % (i + 1)) for i in range(len(Q['opts']))])):
        if v and any(v): box[key] = v
        else: box.pop(key, None)
    return n[0], 3 + len(X['moves']) + len(Q['opts'])
if __name__ == '__main__':
    weeks = [int(x) for x in sys.argv[1:]] or range(1, 33); tot = [0, 0]
    for w in weeks:
        for f in sorted(glob.glob('lesson-%d-[1-4]-*.html' % w)):
            d = f.split('-')[2]; jf = 'data/g5ela-%d-%s.json' % (w, d); js, jnl = read(jf); D = json.loads(js)
            got = attach(D, w, d); tot[0] += got[0]; tot[1] += got[1]
            s, nl = read(f); m = re.search(r'(<script type="application/json" id="oao-data">)(.*?)(</script>)', s, re.S); P = json.loads(m.group(2)); attach(P, w, d)
            new = s[:m.start(2)] + dump(P, m.group(2)) + s[m.end(2):]; nj = dump(D, js)
            if nj != js: write(jf, nj, jnl)
            if new != s: write(f, new, nl)
            if got[0] < got[1]: print('%d.%s  %d of %d clips connected' % (w, d, *got))
    print('\n%d of %d lines have a recorded clip' % tuple(tot))
