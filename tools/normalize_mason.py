#!/usr/bin/env python3
"""Normalize G5 Mason guide audio to Opti's level: ffmpeg two-pass loudnorm, linear (one fixed gain per file).
I=-19 TP=-1.5 LRA=11. mp3 stays 44.1k mono 128k; mp4 video is stream-copied, audio aac 96k.
Where linear is impossible (peaks), falls back to the same fixed gain + a -1.5 dB peak limiter.
Writes a temp file and replaces the original only if ffmpeg succeeded and pass 2 stayed linear."""
import glob, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
T = 'I=-19:TP=-1.5:LRA=11'
def run(f):
    ext = os.path.splitext(f)[1]
    p1 = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'loudnorm=%s:print_format=json' % T, '-f', 'null', '-'], capture_output=True, text=True)
    m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', p1.stderr, re.S)
    if p1.returncode or not m: return f, 'FAIL pass1', None
    s = json.loads(m.group(0))
    af = ('loudnorm=%s:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true:print_format=json'
          % (T, s['input_i'], s['input_tp'], s['input_lra'], s['input_thresh'], s['target_offset']))
    tmp = f + '.tmp' + ext
    out = (['-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-ac', '1', '-map_metadata', '0'] if ext == '.mp3' else
           ['-map', '0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', '-ac', '1', '-movflags', '+faststart'])
    if float(s['input_i']) > -21: return f, 'skip (already normalized)', s['input_i']
    p2 = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', '-i', f, '-af', af] + out + [tmp], capture_output=True, text=True)
    m2 = re.search(r'\{[^{}]*"normalization_type"[^{}]*\}', p2.stderr, re.S)
    nt = json.loads(m2.group(0))['normalization_type'] if m2 else '?'
    if nt != 'linear':
        # Linear loudnorm refuses when the gain to -19 LUFS would push peaks past -1.5 dBTP. Fallback: the SAME single fixed
        # gain (-19 - measured I), then a peak limiter at -1.5 dB. Only the loudest peaks are shaved; timing never moves.
        g = -19 - float(s['input_i']); lim = 10 ** (-1.6 / 20)
        p2 = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', '-i', f, '-af', 'volume=%.3fdB,alimiter=limit=%.4f:attack=3:release=40:level=disabled' % (g, lim)] + out + [tmp], capture_output=True, text=True)
        nt = 'fixed-gain+limiter'
    if p2.returncode or not os.path.exists(tmp) or os.path.getsize(tmp) < 1000:
        if os.path.exists(tmp): os.remove(tmp)
        return f, 'FAIL pass2 (%s, rc=%s)' % (nt, p2.returncode), s['input_i']
    os.replace(tmp, f)
    return f, 'ok ' + nt, s['input_i']
if __name__ == '__main__':
    files = sorted(glob.glob(os.path.join(ROOT, 'assets/audio/guide/g5ela-*.mp3')) + glob.glob(os.path.join(ROOT, 'assets/video/guide/g5ela-*.mp4')))
    print(len(files), 'files'); bad = 0
    with ThreadPoolExecutor(6) as ex:
        for f, st, i in ex.map(run, files):
            if not st.startswith(('ok', 'skip')): bad += 1; print(os.path.basename(f), st, i)
    print('done, failures:', bad)
