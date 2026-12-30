#!/usr/bin/env python3
"""The recorded voices made ready for the game: WAV (E-0751 raw/voices) -> Ogg Vorbis in the assets repo, v6/voices/<set>/<kind>-<n>.ogg. The procedure: docs/design/voices.md section 10.

  python3 tools/voices/to_ogg.py            every finished set that is new or was recorded again
  python3 tools/voices/to_ogg.py SET ...    only these ("grump-him")
  --again                                   also those already made (after a change of the numbers below)

A clip: the silence cut off at both ends, set to the loudness of its kind (all people equally loud, a sad word still quieter than a shout), mono at Google's 24 kHz, quality 5.
Every clip is read back and checked. index.json: set -> archetype, gender and the words of each clip. The WAVs stay as they are."""
import collections, json, os, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from scipy.signal import lfilter
R = Path(__file__).resolve().parents[2]; E = next((R/'experiments').glob('E-0751*')); SRC = E/'raw/voices'; OUT = Path('/mnt/work/airaider/assets/v6/voices')
QUALITY, LOUD, PEAK, MOST = 5, -18.0, -1.0, 14.0   # Vorbis quality; loudness of a plain word (LUFS); the highest peak (dBFS); never more than this many dB louder (it would lift the hiss)
KIND = {'sad': -3, 'worried': -2, 'sighing': -2, 'knocked-out': -1, 'flustered': -1, 'surprised': 1, 'calling-out': 1, 'angry': 2, 'attacking': 2, 'hurt': 2, 'attack': 3}   # dB beside a plain word: as Gemini spoke them, the middle of 34 sets
db = lambda v: 20*np.log10(max(float(v), 1e-9))
def loudness(x, r):
    """LUFS (BS.1770) in blocks of 0.1 s, since many clips are shorter than the 0.4 s of the standard; blocks 15 dB under the loudest do not count"""
    K = np.tan(np.pi*1681.974450955533/r); Q = .7071752369554196; V = 10**(3.999843853973347/20); B = V**.4996667741545416; a = 1+K/Q+K*K
    y = lfilter([(V+B*K/Q+K*K)/a, 2*(K*K-V)/a, (V-B*K/Q+K*K)/a], [1, 2*(K*K-1)/a, (1-K/Q+K*K)/a], x)
    K = np.tan(np.pi*38.13547087602444/r); Q = .5003270373238773; a = 1+K/Q+K*K; y = lfilter([1/a, -2/a, 1/a], [1, 2*(K*K-1)/a, (1-K/Q+K*K)/a], y)
    n = r//10; y = np.pad(y, (0, max(0, n-len(y)))); P = np.array([np.mean(y[i:i+n]**2) for i in range(0, len(y)-n+1, n//4)])+1e-12
    return -.691+10*np.log10(P[P > P.max()*10**-1.5].mean())
def cut(x, r):
    """0.02 s kept before the first sound, 0.08 s after the last; both ends faded so nothing clicks"""
    n = r//100; f = np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0, max(1, len(x)-n+1), n)]); on = np.flatnonzero(f > f.max()*10**(-40/20))
    y = x[max(0, on[0]*n-r//50):(on[-1]+1)*n+r*8//100].copy(); a, b = r//200, min(r//25, len(y)//2); y[:a] *= np.linspace(0, 1, a); y[-b:] *= np.linspace(1, 0, b); return y
def one(src, dst, down=0):
    w = wave.open(str(src)); r = w.getframerate(); assert w.getnchannels() == 1 and w.getsampwidth() == 2, src
    y = cut(np.frombuffer(w.readframes(w.getnframes()), '<i2')/32768, r); kind = src.stem.rsplit('-', 1)[0]; want = LOUD+KIND.get(kind, 0)
    g = min(want-loudness(y, r), MOST, PEAK-db(abs(y).max()))-down; y = y*10**(g/20); tmp = dst.with_suffix('.tmp')
    raw = ['-f', 's16le', '-ar', str(r), '-ac', '1', '-i', '-']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *raw, '-c:a', 'libvorbis', '-q:a', str(QUALITY), '-map_metadata', '-1', '-flags', '+bitexact', '-fflags', '+bitexact', '-f', 'ogg', str(tmp)], input=(y*32767).round().astype('<i2').tobytes(), check=True)
    z = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(tmp), '-f', 's16le', '-'], capture_output=True, check=True).stdout, '<i2')/32768
    got = loudness(z, r); bad = [t for t, no in (('length', abs(len(z)-len(y)) > r//20), ('loudness', abs(got-loudness(y, r)) > 2), ('clipped', abs(z).max() >= .999)) if no]
    if bad == ['clipped'] and down < 4: return one(src, dst, down+1)   # Vorbis lifts a peak now and then: a dB softer
    if not bad: tmp.replace(dst); s = src.stat(); os.utime(dst, ns=(s.st_atime_ns, s.st_mtime_ns))   # an equal time says "made from this very WAV"
    return dict(file=f'{src.parent.name}/{src.stem}', bad=bad, short=round(want-got, 1), wav=src.stat().st_size, ogg=(dst if not bad else tmp).stat().st_size, cut=1-len(y)/w.getnframes())
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if a[0] != '-']; again = '--again' in sys.argv; os.chdir(E); sys.path.insert(0, str(E)); import bulk
    done = [s for s, x in bulk.ST['sets'].items() if x['state'] == 'done']; assert set(A) <= set(done), f'not finished: {set(A)-set(done)}'
    J = []; OUT.mkdir(parents=True, exist_ok=True); IX = OUT/'index.json'; I = json.loads(IX.read_text()) if IX.exists() else {}
    for s in A or done:
        C = bulk.clips(s); miss = [c for c in C if not (SRC/s/f'{c}.wav').exists()]
        if miss: print('LEFT OUT, clips missing:', s, miss); continue
        (OUT/s).mkdir(exist_ok=True); I[s] = dict(archetype=bulk.W[s][0], gender=bulk.W[s][1], clips={c: C[c][1] for c in C})
        for c in C:
            a, b = SRC/s/f'{c}.wav', OUT/s/f'{c}.ogg'
            if again or not b.exists() or b.stat().st_mtime_ns != a.stat().st_mtime_ns: J.append((a, b))
    with ThreadPoolExecutor(3) as ex: Z = list(ex.map(lambda j: one(*j), J))
    IX.write_text(json.dumps(dict(sorted(I.items())), ensure_ascii=False, indent=1)+'\n'); bad = [z for z in Z if z['bad']]
    print(len(I), 'sets in the game folder;', len(Z), 'clips made now;', len(bad), 'at fault', bad[:5])
    if Z:
        m = 1048576; print(f"WAV {sum(z['wav'] for z in Z)/m:.0f} MB -> Ogg {sum(z['ogg'] for z in Z)/m:.0f} MB; silence cut {np.mean([z['cut'] for z in Z]):.0%} of the length"); q = [z for z in Z if z['short'] > 1.5]
        print(len(q), 'stay quieter than wanted:', [(z['file'], z['short']) for z in sorted(q, key=lambda z: -z['short'])[:8]])
