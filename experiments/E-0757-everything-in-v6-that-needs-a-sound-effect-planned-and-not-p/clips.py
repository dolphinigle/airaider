"""Every sound file we have (not the 230 location backgrounds) as small mp3s -> raw/clips.json {name: [base64, ...]}.  python3 clips.py"""
import json, pathlib, subprocess, base64
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; G = H.parents[1] / 'v6/apps/game/sound'
S = json.loads((G / 'sounds.json').read_text()); S = S.get('sounds', S)
def mp3(k, f):
    loop = k.startswith(('wx:', 'room-', 'amb:')); src = next(p for p in (G / 'audio' / f, G / f) if p.exists())
    return base64.b64encode(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(src), *(['-t', '6'] if loop else []), '-ac', '1', '-b:a', '64k', '-f', 'mp3', '-'], capture_output=True, check=True).stdout).decode()
J = [(k, f) for k, v in S.items() if not k.startswith('amb:') for f in v['files'][:2]]
with ThreadPoolExecutor(3) as ex: R = list(ex.map(lambda x: mp3(*x), J))
D = {}
for (k, f), b in zip(J, R): D.setdefault(k, []).append(b)
(H / 'raw/clips.json').write_text(json.dumps(D)); print(len(D), 'sounds', len(J), 'files', (H / 'raw/clips.json').stat().st_size // 1024, 'KB')
