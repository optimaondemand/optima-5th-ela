#!/usr/bin/env python3
"""Record the Grade 5 ELA clips in tools/audio_list.json with ElevenLabs. Run from the repo root.

  python tools/record_audio.py --dry-run                     clips, characters and credits left. No recording.
  python tools/record_audio.py --all                         everything that isn't recorded yet, 4 clips at a time
  python tools/record_audio.py --group words                 one group: words, cards or ww
  python tools/record_audio.py --group ww --weeks 1-8        only these weeks of a group
  python tools/record_audio.py --file assets/audio/...mp3    one clip

The key comes only from ELEVENLABS_API_KEY and is never printed. One API call per clip, never retried. A clip whose mp3
exists is skipped, so the same command can be run again after a stop. A line the same voice already said, word for word,
is copied. Every new clip is brought to the loudness of the clips we have (about -19 LUFS) and added to clip-log.json and
clip-log.csv. It won't start if the account has too few credits for the clips that are left."""
import argparse, concurrent.futures as cf, csv, glob, hashlib, json, os, re, shutil, subprocess, sys, urllib.error, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cliplog
for _d in glob.glob(os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Microsoft', 'WinGet', 'Packages', 'Gyan.FFmpeg*', 'ffmpeg-*', 'bin')):
    os.environ['PATH'] = _d + os.pathsep + os.environ.get('PATH', '')
MODEL, TARGET, CEIL = 'eleven_v4', -19.0, 10 ** (-1.5 / 20)
L = json.load(open('tools/audio_list.json', encoding='utf-8')); CLIPS = L['clips']
have = lambda f: os.path.exists(f) and os.path.getsize(f) > 2000
same = lambda c: (c['voice_id'], c['text'])

API = os.environ.get('ELEVENLABS_API_BASE', 'https://api.elevenlabs.io')   # only the test changes this

def credits():
    k = os.environ.get('ELEVENLABS_API_KEY')
    if not k: return None
    try:
        r = json.load(urllib.request.urlopen(urllib.request.Request(API + '/v1/user/subscription', headers={'xi-api-key': k}), timeout=30))
        return r['character_limit'] - r['character_count']
    except Exception: return None

def todo(cs):
    """-> (clips to record, clips to copy)"""
    done = {same(c): c['file'] for c in CLIPS if have(c['file'])}; new, copy = [], []
    for c in cs:
        if have(c['file']): continue
        if same(c) in done: copy.append(c)
        else: new.append(c); done[same(c)] = c['file']
    return new, copy

def dry(cs):
    print('%-34s %7s %7s %7s %10s' % ('GROUP', 'ON DISK', 'COPY', 'RECORD', 'CHARACTERS')); T = [0, 0]
    for g, name in L['groups'].items():
        x = [c for c in cs if c['group'] == g]
        if not x: continue
        n, k = todo(x); ch = sum(len(c['text']) for c in n); T[0] += len(n); T[1] += ch
        print('%-34s %7d %7d %7d %10d' % (name, sum(have(c['file']) for c in x), len(k), len(n), ch))
    print('%-34s %7s %7s %7d %10d' % ('TOTAL', '', '', *T)); c = credits()
    print('Credits left on the account: %s' % ('unknown (no key, or the account could not be read)' if c is None else format(c, ',')))

def ff(*a): return subprocess.run(['ffmpeg', '-nostats', '-hide_banner', *a], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
def level(p):
    if not shutil.which('ffmpeg'): return False
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', ff('-i', p, '-af', 'ebur128', '-f', 'null', '-')); g = TARGET - float(m[-1]) if m and float(m[-1]) > -60 else None
    if g is None:      # under 0.4 seconds: too short to measure that way, so use the peak
        k = re.findall(r'max_volume: (-?[\d.]+) dB', ff('-i', p, '-af', 'volumedetect', '-f', 'null', '-'))
        if not k: return False
        g = -5 - float(k[-1])
    if abs(g) < 0.3: return True
    t = p + '.lvl.mp3'; ff('-y', '-i', p, '-af', 'volume=%.2fdB,alimiter=limit=%.4f:level=disabled' % (g, CEIL), '-ar', '44100', '-b:a', '128k', t)
    if not have(t):
        if os.path.exists(t): os.remove(t)
        return False
    os.replace(t, p); return True

def log(cs):
    f = 'clip-log.json'; rows = {r['file']: r for r in json.load(open(f, encoding='utf-8'))}
    for c in cs:
        b = open(c['file'], 'rb').read(); v = 'alex' if c['voice'] == 'Alex' else 'mason'   # Mr. Johnson's voice is still called mason in the log, so old clips can be matched
        rows[c['file']] = dict(repo='optima-5th-ela', grade='5', subject='ela', voice=v, file=c['file'], text=c['text'], key=cliplog.norm(c['text']), chars=len(c['text']),
                               kind='speech', script_source='tools/audio_list.json', bytes=len(b), md5=hashlib.md5(b).hexdigest())
    t = f + '.tmp'; json.dump([rows[k] for k in sorted(rows)], open(t, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); os.replace(t, f)
    t = 'clip-log.csv.tmp'; w = csv.writer(open(t, 'w', encoding='utf-8-sig', newline='')); H = ['repo', 'voice', 'text', 'chars', 'file', 'kind', 'script_source', 'md5']
    w.writerow(H); [w.writerow([rows[k].get(h, '') for h in H]) for k in sorted(rows)]; del w; os.replace(t, 'clip-log.csv')

def run(cs):
    key = os.environ.get('ELEVENLABS_API_KEY')
    if not key: sys.exit('ELEVENLABS_API_KEY is not set')
    new, _ = todo(cs); used, failed, made, quiet = 0, [], [], []; need, left = sum(len(c['text']) for c in new), credits()
    if left is not None and left < need: sys.exit('Not enough credits: these clips need up to %d and the account has %d left. Nothing was recorded.' % (need, left))
    stop = []
    def one(c):
        """one call, never retried -> (clip, error or None, leveled)"""
        if stop: return c, 'not sent', True
        q = urllib.request.Request('%s/v1/text-to-speech/%s?output_format=mp3_44100_128' % (API, c['voice_id']),
                                   data=json.dumps({'text': c['text'], 'model_id': MODEL}).encode('utf-8'), headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
        try:
            b = urllib.request.urlopen(q, timeout=180).read()
            if len(b) < 2000: raise RuntimeError('only %d bytes came back' % len(b))
        except urllib.error.HTTPError as e:
            msg = e.read()[:200].decode('utf-8', 'replace')
            if e.code in (401, 402, 403) or 'quota' in msg: stop.append(1)
            return c, '%s: %s' % (e.code, msg), True
        except Exception as e: return c, str(e), True
        os.makedirs(os.path.dirname(c['file']), exist_ok=True); t = c['file'] + '.part'; open(t, 'wb').write(b); os.replace(t, c['file'])
        return c, None, level(c['file'])
    pool = cf.ThreadPoolExecutor(4)
    try:
        for i, f in enumerate(cf.as_completed([pool.submit(one, c) for c in new]), 1):
            c, err, okay = f.result()
            if err:
                failed.append(c['file'])
                if err != 'not sent': print('FAILED %s: %s' % (c['file'], err), flush=True)
                continue
            used += len(c['text']); made.append(c)
            if not okay: quiet.append(c['file'])
            print('%d/%d %s (%s, %d)' % (i, len(new), c['file'], c['voice'], len(c['text'])), flush=True)
            if len(made) % 25 == 0: log(made[-25:])
        if stop: print('Stopped: the account refused the request.')
        for c in todo(cs)[1]:
            src = [x['file'] for x in CLIPS if same(x) == same(c) and have(x['file'])][0]
            os.makedirs(os.path.dirname(c['file']), exist_ok=True); shutil.copyfile(src, c['file']); made.append(c); print('copied', c['file'])
    finally:
        stop.append(1); pool.shutdown(wait=True, cancel_futures=True)
        if made: log(made)
    print('\nCharacters used: %d. New clips: %d. Failed: %d. Not leveled: %d.' % (used, len(made), len(failed), len(quiet)))
    for f in failed: print('  FAILED', f)
    for f in quiet: print('  not leveled', f)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--all', action='store_true')
    ap.add_argument('--group', choices=list(L['groups'])); ap.add_argument('--weeks'); ap.add_argument('--file'); a = ap.parse_args(); cs = CLIPS
    if a.group: cs = [c for c in cs if c['group'] == a.group]
    if a.weeks:
        lo, hi = (a.weeks.split('-') * 2)[:2]; cs = [c for c in cs if int(lo) <= int(c['where'].split('.')[0]) <= int(hi)]
    if a.file: cs = [c for c in CLIPS if c['file'] == a.file.replace('\\', '/')] or sys.exit('not on the list: ' + a.file)
    if a.dry_run: dry(cs)
    elif not (a.all or a.group or a.file): sys.exit('say --all, --group, --file or --dry-run')
    else: run(cs)
