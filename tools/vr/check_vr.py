#!/usr/bin/env python3
"""Check a built G5 ELA VR page against its week JSON.
usage: python3 tools/vr/check_vr.py tools/vr/week18.json
Fails on: a model/map not in Planning docs/vr-assets.csv, wrong day or step count, a missing help image,
a duplicate <title> anywhere in the repo, an inlined data:image, a dash or a banned word in student text,
a VR mention in any lesson, an empty transcript, or too many words."""
import csv, glob, html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
D = json.load(open(sys.argv[1], encoding='utf-8'))
W = D['week']
path = os.path.join(ROOT, 'vr-%d.html' % W)
page = open(path, encoding='utf-8').read()
errs, notes = [], []

# 1. models + map exist in the asset list
rows = list(csv.reader(open(os.path.join(ROOT, 'Planning docs', 'vr-assets.csv'), encoding='utf-8-sig')))
names = {r[0].strip() for r in rows if r}
models = [m['name'] for m in D['models']]
if D.get('groups'):
    for m in D['models']:
        if m.get('group') not in {g['k'] for g in D['groups']}: errs.append('model has no group: ' + m['name'])
for m in models + D['steps']['extraModels']:
    if m not in names: errs.append('model not in vr-assets.csv: ' + m)
if D['map'] not in names: errs.append('map not in vr-assets.csv: ' + D['map'])
if not 5 <= len(models) <= 7: errs.append('need 5-7 models, have %d' % len(models))

# 2. Day 2, 7 steps, Canvas name
if D['day'] != 2: errs.append('VR must be Day 2')
nsteps = len(re.findall(r'<li class="step">', page))
if nsteps != 7: errs.append('need 7 steps, have %d' % nsteps)
canvas = '%d.2 VR · %s' % (W, D['title'])
if html.escape(canvas) not in page: errs.append('Canvas name missing: ' + canvas)

# 3. title unique across the repo (it is the localStorage key with PRE)
title = re.search(r'<title>(.*?)</title>', page).group(1)
for f in glob.glob(os.path.join(ROOT, '*.html')):
    if os.path.abspath(f) != os.path.abspath(path):
        m = re.search(r'<title>(.*?)</title>', open(f, encoding='utf-8', errors='ignore').read())
        if m and m.group(1) == title: errs.append('duplicate <title> in ' + os.path.basename(f))

# 4. nothing inlined, retired help, images exist
if 'data:image' in page: errs.append('data:image inlined')
if 'xVzX24ENnqk' in page or 'vr-help-0' in page: errs.append('retired help video/images')
for img in set(re.findall(r'assets/vr/([\w.-]+)', page)):
    if not os.path.exists(os.path.join(ROOT, 'assets', 'vr', img)): errs.append('missing image assets/vr/' + img)

# 5. transcripts
tr = json.loads(re.search(r'(?s)<script type="application/json" id="vr-data">(.*?)</script>', page).group(1))['transcripts']
for k in ('brief', 'alt', 'saved'):
    t = tr.get(k, '').strip()
    if not t: errs.append('empty transcript: ' + k)
    nw = len(t.split())
    if k == 'brief' and not 40 <= nw <= 75: errs.append('brief is %d words (40-70)' % nw)
    if re.search(r'\b(good morning|good night|tonight|this morning|this afternoon|this evening)\b', t, re.I): errs.append('time of day in ' + k)

# 5b. guide is Mr. Johnson; scripts never speak as Isaac or a Choctaw character (Bethany, Nov 2026)
if D['guide']['folder'] != 'mason': errs.append('G5 ELA VR guide must be Mr. Johnson')
if re.search(r"\b(I am|I'm|I’m) (Isaac|Luke|Nita|Joseph)\b", ' '.join(D['scripts'].values())): errs.append('a script speaks as a book character')

# 6. student-facing text: words, dashes, banned words
body = re.sub(r'(?s)<script.*?</script>|<style.*?</style>|<details class="helpdrawer".*?</details>|<svg.*?</svg>|<!--.*?-->', ' ', page)
body = re.sub(r'(?s)<head>.*?</head>|<footer>.*?</footer>|<div class="vslot-ph".*?</div>', ' ', body)
text = html.unescape(re.sub(r'<[^>]+>', ' ', body))
count = lambda t: len(re.findall(r"[A-Za-z0-9’']+", html.unescape(re.sub(r'<[^>]+>', ' ', t))))
cut = body.find('<section class="alt">')
top = body[:body.find('<section class="card vr-only" id="vr">')]
vr_words = count(body[:cut])
game = json.loads(re.search(r'(?s)id="vr-data">(.*?)</script>', page).group(1))['game']
def strings(o, skip=('ans', 'k', 'mode', 'rx', 'words', 'mix', 'fixed')):
    if isinstance(o, str): return [o]
    if isinstance(o, list): return [s for v in o for s in strings(v, skip)]
    if isinstance(o, dict): return [s for k, v in o.items() if k not in skip for s in strings(v, skip)]
    return []
gstrings = strings(game)
gtxt = ' '.join(gstrings)
if D['alt']['game'] == 'vision-real':   # week 18 count, kept as it was
    gtxt = ' '.join(str(v) for v in re.findall(r'"(?:plain|hint|t|s|why)":\s*"([^"]*)"', json.dumps(game, ensure_ascii=False)))
    alt_words = count(top) + count(body[cut:]) + count(gtxt) + len(re.findall(r'\w+', json.dumps(game.get('cards', [])))) // 3
else:
    alt_words = count(top) + count(body[cut:]) + count(gtxt)
for s in gstrings:
    if re.search(r'\s[-–—]\s|—|–', s): errs.append('dash in game text: ' + s[:60])
for nm, nw in (('Story Expedition path', vr_words), ('Field Notes Day path', alt_words)):
    (errs if nw > 850 else notes).append('%s: about %d visible words (fail over 850 for G5; aim near 600; the help drawer is not counted)' % (nm, nw))
if re.search(r'\s[-–—]\s|—|–', text): errs.append('dash in student text: ' + re.search(r'.{0,30}(\s[-–—]\s|—|–).{0,30}', text).group(0))
for bad in ['bonus', 'backup', 'imagination trip', 'window seat', 'keepsake', 'bookmark']:
    if re.search(r'\b%s\b' % bad, text + ' ' + json.dumps(game, ensure_ascii=False), re.I): errs.append('banned word: ' + bad)
spoken = ' '.join(tr.values())
if re.search(r'\s[-–—]\s|—|–', spoken): errs.append('dash in a transcript')

# 7. the lessons stay VR-free (Bethany, 29 Oct 2026)
for f in glob.glob(os.path.join(ROOT, 'lesson-*.html')):
    s = open(f, encoding='utf-8', errors='ignore').read()
    if re.search(r'vr-\d+\.html', s): errs.append('a lesson links a VR page: ' + os.path.basename(f))

# 7b. the no-headset path is at least as demanding (Bethany, 2 Dec 2026): 4+ choices on fill, mystery and quote cards,
#     a reason step on sort cards, scene notes and a 3 sentence reflection on the page
A = D['alt']
if A['game'] == 'choice':
    for c in A['cards']:
        if A['mode'] in ('fill', 'mystery', 'quote') and len(c.get('opts') or A.get('opts')) < 4: errs.append('needs 4+ choices: ' + c.get('t', c.get('ch', ''))[:50])
        if A['mode'] == 'sort' and not (c.get('reasons') and c.get('reason') in [r['k'] for r in c['reasons']]): errs.append('sort card needs reasons: ' + c['t'][:50])
if A['game'] != 'vision-real':
    if 'class="wnote"' not in page.replace('class="answer wnote"', 'class="wnote"'): errs.append('scene notes (build it in words) missing')
    if 'id="refl"' not in page: errs.append('3 sentence reflection missing')

# 7c. no video on the no-headset path (2 Dec 2026): Field Notes Day is typed into Canvas Text Entry with Copy my field notes
if A['game'] != 'vision-real':
    alt_txt = html.unescape(re.sub(r'<[^>]+>', ' ', body[cut:])) + ' ' + json.dumps(A, ensure_ascii=False) + ' ' + D['scripts']['alt']
    if re.search(r'\bvideos?\b|media recording|record/upload', alt_txt, re.I): errs.append('the no-headset path mentions a video')
    if 'id="copy-btn"' not in page or 'Text Entry' not in page: errs.append('no-headset path needs Copy my field notes and the Text Entry steps')

# 8. variety: hook format, map, task shape and game mechanic may not repeat within the last 3 log rows before this week
logp = os.path.join(ROOT, 'Planning docs', 'vr-notes', 'g5-ela-vr-variety-log.md')
V = D.get('variety')
if not V: errs.append('week JSON needs a "variety" block (hook, task, mechanic)')
elif os.path.exists(logp):
    rows = [[c.strip() for c in l.strip().strip('|').split('|')] for l in open(logp, encoding='utf-8') if re.match(r'\|\s*\d+\s*\|', l)]
    head = [c.strip().lower() for c in next(l for l in open(logp, encoding='utf-8') if l.startswith('| Week')).strip().strip('|').split('|')]
    col = lambda name: next(i for i, h in enumerate(head) if h.startswith(name))
    prev = [r for r in rows if int(r[0]) < W][-3:]
    for key, cname, val in (('hook', 'hook', V['hook']), ('map', 'map', D['map']), ('task', 'task', V['task']), ('mechanic', 'field notes', V['mechanic'])):
        for r in prev:
            cell = r[col(cname)].lower()
            hit = (cell == val.lower()) if key == 'map' else (val.lower() in cell)
            if hit: errs.append('variety: %s "%s" was used in week %s (last 3 rows)' % (key, val, r[0]))
    notes.append('variety checked against weeks ' + ', '.join(r[0] for r in prev))

for n in notes: print('  ·', n)
if errs:
    for x in errs: print('  ✗', x)
    sys.exit(1)
print('✓ vr-%d.html passes (%d KB)' % (W, len(page.encode()) // 1024))
