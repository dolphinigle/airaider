"""E-0809: sounds.py [SOUND ...]: cuts a banner's sound, raw/sound/b-<sound>.ogg, out of the game's own recordings (assets/v6/sound/ambience) as E-0793 place_sounds.py does, but finds the place by itself:
a thing that sounds once begins at its first loud moment; what lies under it all is the 3.4 s in which it is most itself (the loudest). Without names: every sound the drawn places need."""
import glob, json, os, subprocess, sys; import numpy as np; from moves import ONCE, here
A = '/mnt/work/airaider/assets/v6/sound/ambience/'; O = here + '/raw/sound/'; os.makedirs(O, exist_ok=True)
def cut(name):
    best = None
    for f in sorted(glob.glob(f'{A}{name}-[0-9]*.ogg')):
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-t', '40', '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2); n = len(x) // 1200
        if n < 5: continue
        e = np.sqrt((x[:n * 1200] ** 2).mean(1).reshape(n, -1).mean(1)); once = name in ONCE; L = 100 if once else 136  # steps of a fortieth of a second
        if once: i = max(0, int(np.argmax(e > .3 * e.max())) - 1)
        else: k = np.convolve(e, np.ones(min(L, n)), 'valid'); i = int(k.argmax())
        have = min(L, n - i); score = have / L + .2 * float(e[i:i + have].mean() / (e.max() + 1e-9))
        if best is None or score > best[0] + .05: best = score, f, x[i * 1200:(i + have) * 1200].copy(), i / 40
    _, f, x, at = best; w = max(1, len(x) - 4799); e = max(np.sqrt((x[i:i + 4800] ** 2).mean()) for i in range(0, w, 1200)); x *= min(10 ** ((-18 if name in ONCE else -20) / 20) / e, .89 / np.abs(x).max())
    k = min(len(x), int(48000 * min(.9, len(x) / 48000 * .35))); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; x[:1200] *= np.linspace(0, 1, 1200)[:, None]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', '48000', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', f'{O}b-{name}.ogg'], input=x.tobytes(), check=True); done[name] = os.path.basename(f); print(name, os.path.basename(f), 'from', at, 's, long', round(len(x) / 48000, 2), f'peak {np.abs(x).max():.2f}')
if __name__ == '__main__':
    want = sys.argv[1:] or sorted({r['sound'] for r in json.load(open(here + '/places.json')) if os.path.exists(f"{here}/raw/cut/{r['id']}-1.webp")})
    L = O + 'from.json'; done = json.load(open(L)) if os.path.exists(L) else {}
    for n in want:
        if sys.argv[1:] or not os.path.exists(f'{O}b-{n}.ogg') or n not in done: cut(n)
    json.dump(done, open(L, 'w'), indent=1, sort_keys=True); print(len(done), 'sounds cut')
