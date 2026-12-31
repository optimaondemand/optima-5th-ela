#!/usr/bin/env python3
"""Batch-record G5 ELA Q4 (weeks 25-32) 'listen' guide clips (warmup, words, reading, assignment) with ElevenLabs, voice Mr. Johnson.

  python tools/record_q4.py --dry-run [--week 25]   per-lesson and per-week chars (no network, no key)
  python tools/record_q4.py --all                   record everything not yet on disk (credits per week)

Source: data/g5ela-W-D.json -> listen.<key>.text. Output: assets/audio/guide/g5ela-W-D-listen-<key>.mp3.
Key only from ELEVENLABS_API_KEY; one call per clip, never retried (first API error stops the run);
on-disk clips are skipped; exact same-voice script matches in the clip log are copied, not re-recorded.
"""
import os, sys, json, shutil, argparse, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..'))
sys.path.insert(0, HERE); import cliplog
MODEL = 'eleven_v4'; VOICE = 'mason'; VOICE_ID = '1Mx54eW85zYpnx1WfIdU'
OUTDIR = os.path.join(ROOT, 'assets', 'audio', 'guide')

def plan(weeks):
    os.chdir(ROOT); log = cliplog.load(); rows = []
    for w in weeks:
        for d in (1, 2, 3, 4):
            j = json.load(open(os.path.join(ROOT, 'data', 'g5ela-%d-%d.json' % (w, d)), encoding='utf-8'))
            for key, v in j['listen'].items():
                text = v['text']; out = os.path.join(OUTDIR, 'g5ela-%d-%d-listen-%s.mp3' % (w, d, key))
                same, _ = cliplog.lookup(log, text, VOICE); reuse = None
                for r in same:
                    p = os.path.join(ROOT, r['file'])
                    if r['repo'] == os.path.basename(ROOT) and os.path.exists(p) and os.path.abspath(p) != os.path.abspath(out): reuse = p; break
                rows.append(dict(week=w, lesson='%d-%d' % (w, d), key=key, text=text, chars=len(text), out=out, exists=os.path.exists(out), reuse=reuse))
    return rows

def dry_run(rows):
    grand = 0
    for w in sorted({r['week'] for r in rows}):
        wr = [r for r in rows if r['week'] == w]; wt = 0
        for l in sorted({r['lesson'] for r in wr}):
            lr = [r for r in wr if r['lesson'] == l]; t = sum(r['chars'] for r in lr if not r['exists'] and not r['reuse']); wt += t
            print('  %-5s %4d chars  (%s)%s' % (l, t, ', '.join('%s %d' % (r['key'], r['chars']) for r in lr), '  OVER 1000!' if t >= 1000 else ''))
        print('--- week %d: %d chars, %d clips (%d reused, %d on disk)\n' % (w, wt, sum(1 for r in wr if not r['exists'] and not r['reuse']),
              sum(1 for r in wr if r['reuse'] and not r['exists']), sum(1 for r in wr if r['exists']))); grand += wt
    print('GRAND TOTAL: %d chars, %d clips to record' % (grand, sum(1 for r in rows if not r['exists'] and not r['reuse'])))

def record(r):
    if r['exists']: print('skip (on disk):', os.path.basename(r['out'])); return 0
    if r['reuse']: shutil.copyfile(r['reuse'], r['out']); print('reused', os.path.basename(r['out'])); return 0
    key = os.environ.get('ELEVENLABS_API_KEY')
    if not key: sys.exit('ELEVENLABS_API_KEY is not set')
    req = urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=mp3_44100_128' % VOICE_ID,
        data=json.dumps({'text': r['text'], 'model_id': MODEL}).encode('utf8'),
        headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
    try: audio = urllib.request.urlopen(req, timeout=180).read()   # ONE call, no retry
    except urllib.error.HTTPError as e: sys.exit('API error %s for %s (not retried): %s' % (e.code, os.path.basename(r['out']), e.read()[:200]))
    open(r['out'], 'wb').write(audio); print('recorded %s (%d chars)' % (os.path.basename(r['out']), r['chars'])); return r['chars']

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--week', type=int); ap.add_argument('--all', action='store_true')
    a = ap.parse_args(); rows = plan([a.week] if a.week else range(25, 33))
    if a.dry_run: dry_run(rows); sys.exit()
    if not a.all: sys.exit('give --all or --dry-run')
    total = 0
    for w in sorted({r['week'] for r in rows}):
        wc = sum(record(r) for r in rows if r['week'] == w); total += wc; print('=== week %d credits (chars): %d' % (w, wc))
    print('TOTAL credits (chars):', total)
