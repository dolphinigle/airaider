# E-0405: converts every pick in picks.py into /home/irvan/airaider-assets/sound/picked/<event>-<n>.ogg and writes sounds.json.
# Run: python3 -I build.py   (needs numpy and /home/irvan/.local/bin/ffmpeg; no network)
# One-shots: mono, the leading and trailing silence cut (-45 dB / -50 dB under the peak), a cap with a fade, then a gain to -16 LUFS
# measured by ffmpeg loudnorm, through a -1 dBFS limiter (at most 4 dB of limiting; past that the gain is held back). Ambience: stereo, a window of len + 2 s, the last 2 s
# crossfaded (equal power) into the first 2 s so the loop is seamless, then a gain to -24 LUFS. Vorbis q5, 44.1 kHz.
import json, os, re, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from picks import PICKS  # noqa: E402

FF = '/home/irvan/.local/bin/ffmpeg'
ROOT = '/home/irvan/airaider-assets/sound/'
OUT = ROOT + 'picked/'
SR = 44100
XF = 2.0  # ambience crossfade, s

def lic(src):
    if src.startswith('kenney'):
        return 'CC0 1.0 (Kenney, kenney.nl)'
    if src.startswith('sonniss-extra/') or src.startswith('sonniss-lib/'):
        return f'Royalty-free, commercial use without attribution (Sonniss #GameAudioGDC bundle {src.split("/")[1]})'
    return 'Royalty-free, commercial use without attribution (Sonniss #GameAudioGDC bundle 2026)'

def decode(path, ch, start=None, dur=None):
    cmd = [FF, '-v', 'error']
    if start is not None: cmd += ['-ss', str(start)]
    if dur is not None: cmd += ['-t', str(dur)]
    cmd += ['-i', path, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    r = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, ch).copy()

def env_db(x, win):
    m = np.abs(x).max(axis=1)
    k = np.ones(win) / win
    e = np.convolve(m, k, mode='same')
    return 20 * np.log10(e + 1e-9)

def trim_one(x, seg=None):
    win = int(0.005 * SR)
    e = env_db(x, win)
    pk = e.max()
    above = np.where(e > pk - 45)[0]
    a = max(0, above[0] - int(0.004 * SR))
    if seg == 'first':
        # the first take ends at the first gap of 0.12 s under -40 dB below the peak
        quiet = e < pk - 40
        gap = int(0.12 * SR)
        i = above[0] + int(0.08 * SR)
        run = 0
        b = len(x)
        while i < len(x):
            run = run + 1 if quiet[i] else 0
            if run >= gap:
                b = i - gap + int(0.03 * SR)
                break
            i += 1
        x = x[a:b]
    else:
        tail = np.where(e > pk - 50)[0][-1]
        x = x[a:min(len(x), tail + int(0.02 * SR))]
    return x

def fade(x, fin=0.002, fout=0.01):
    n = len(x)
    i, o = min(n, int(fin * SR)), min(n, int(fout * SR))
    if i: x[:i] *= np.linspace(0, 1, i)[:, None]
    if o: x[-o:] *= np.linspace(1, 0, o)[:, None]
    return x

def loudness(x):
    # integrated loudness by loudnorm's first pass; short clips padded with silence to 0.5 s (the gate drops the padding's blocks)
    y = x
    if len(y) < int(0.5 * SR):
        y = np.vstack([y, np.zeros((int(0.5 * SR) - len(y), x.shape[1]), dtype=np.float32)])
    cmd = [FF, '-v', 'info', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-',
           '-af', 'loudnorm=print_format=json', '-f', 'null', '-']
    r = subprocess.run(cmd, input=y.astype(np.float32).tobytes(), capture_output=True)
    m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr.decode('utf8', 'replace'))
    v = float(json.loads(m.group(0))['input_i'])
    return v

def encode(x, path):
    cmd = [FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-',
           '-af', 'alimiter=limit=0.891:attack=2:release=40:level=0:latency=1', '-c:a', 'libvorbis', '-q:a', '5', '-ar', str(SR), path]
    subprocess.run(cmd, input=x.astype(np.float32).tobytes(), check=True)

def make_loop(x, n):
    xf = int(XF * SR)
    body = x[:n].copy()
    t = np.linspace(0, np.pi / 2, xf)[:, None]
    body[:xf] = x[:xf] * np.sin(t) + x[n:n + xf] * np.cos(t)
    return body

def build():
    os.makedirs(OUT, exist_ok=True)
    counts, rows = {}, []
    for section, event, use, src, kind, opts, vary in PICKS:
        counts[event] = counts.get(event, 0) + 1
        name = f'{event}-{counts[event]}.ogg'
        path = ROOT + src
        if kind == 'one':
            x = decode(path, 1, opts.get('start'), opts.get('dur'))
            if 'at_peak' in opts:  # start just before the loudest 50 ms (a crack late in a long take)
                w = int(0.05 * SR)
                n = len(x) // w
                rms = np.sqrt((x[:n * w, 0].reshape(n, w) ** 2).mean(1))
                first = np.where(rms > rms.max() * 0.5)[0][0]
                x = x[max(0, first * w - int(opts['at_peak'] * SR)):]
            x = trim_one(x, opts.get('seg'))
            cap = opts.get('cap')
            if cap and len(x) > cap * SR:
                x = x[:int(cap * SR)]
                x = fade(x, 0.002, min(0.4, cap * 0.3))
            else:
                x = fade(x)
            target = -16.0
        else:
            ln = opts['len']
            if opts.get('tile'):
                one = decode(path, 2)
                x = np.vstack([one] * opts['tile'])
                x = x[:int((ln + XF) * SR)]
            else:
                x = decode(path, 2, opts.get('start', 0), ln + XF)
            x = make_loop(x, int(ln * SR))
            target = -24.0
        li = loudness(x)
        peak = 20 * np.log10(np.abs(x).max() + 1e-9)
        gain = target - li
        # a limiter at -1 dBFS takes up to 4 dB off the peaks (one-shots) or 2 dB (loops); past that the gain is held back
        room = 3.0 if kind == 'one' else 1.0
        held = ''
        if peak + gain > room:
            gain = room - peak
            held = 'peak'
        x = x * (10 ** (gain / 20))
        encode(x, OUT + name)
        out_i = loudness(decode(OUT + name, 1 if kind == 'one' else 2))
        secs = round(float(len(x)) / SR, 2)
        rows.append({
            'section': section, 'event': event, 'file': name, 'source': path, 'license': lic(src), 'seconds': secs,
            'use': use, 'loop': kind == 'amb',
            'vary': {'pitch': [vary[0], vary[1]], 'volume': [vary[2], vary[3]]},
            **({'candidate': opts['cand'], 'new_in': 'round 4 (D-1103 point 296)' if opts.get('r4') else 'round 2 (D-1103 point 294)'} if 'cand' in opts else {}),
            'lufs_in': round(float(li), 1), 'gain_db': round(float(gain), 1), 'lufs_out': round(float(out_i), 1), **({'held_by_peak': True} if held else {}),
        })
        print(f'{name:28s} {secs:6.2f}s  in {li:6.1f} LUFS  gain {gain:+5.1f} dB  out {out_i:6.1f} {held}')
    with open(os.path.join(HERE, 'sounds.json'), 'w') as f:
        json.dump(rows, f, indent=1)
    print(len(rows), 'files,', len(counts), 'events')

if __name__ == '__main__':
    build()
