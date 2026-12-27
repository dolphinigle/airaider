"""Measure every candidate: length, embedded licence tags, loudness, and how hard the first 20 s hit against the whole.
python3 measure.py [names]: writes raw/measure.json. Two files at a time (4 cores)."""
import concurrent.futures as cf, json, re, subprocess, sys
from pathlib import Path
SRC = Path(__file__).parent / 'raw/src'
def run(*a): return subprocess.run(a, capture_output=True, text=True, errors='ignore')
def lufs(f, *cut):
    e = run('ffmpeg', '-hide_banner', '-nostats', *cut, '-i', str(f), '-map', '0:a:0', '-af', 'ebur128', '-f', 'null', '-').stderr
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', e); r = re.findall(r'LRA:\s+([\d.]+) LU', e); d = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e)
    m = [float(x) for x in re.findall(r' M:\s*(-?[\d.]+)', e)]
    return dict(lufs=float(i[-1]) if i else None, lra=float(r[-1]) if r else None, sec=round(int(d[1])*3600+int(d[2])*60+float(d[3])) if d else None, m=m)
def one(f):
    t = run('ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', str(f), '-f', 'ffmetadata', '-').stdout
    tags = [l for l in t.splitlines() if re.search(r'licen|copyright|cc[ -]by|creativecommons|noncommercial|comment|artist|title', l, re.I)][:6]
    a = lufs(f); b = lufs(f, '-t', '20'); m = a.pop('m'); b.pop('m')
    # the first moment the short loudness reaches the whole piece's level: where the fight is already on
    on = next((round(i / 10, 1) for i, x in enumerate(m) if a['lufs'] is not None and x >= a['lufs']), None)
    return dict(file=f.name, **a, first20=b['lufs'], on=on, tags=tags)
if __name__ == '__main__':
    fs = [f for f in sorted(SRC.iterdir()) if f.suffix in ('.mp3', '.ogg', '.wav', '.flac') and (not sys.argv[1:] or any(f.stem.startswith(a) for a in sys.argv[1:]))]
    with cf.ThreadPoolExecutor(2) as p: R = list(p.map(one, fs))
    out = SRC.parent / 'measure.json'
    old = {r['file']: r for r in json.loads(out.read_text())} if out.exists() else {}
    old.update({r['file']: r for r in R}); out.write_text(json.dumps(list(old.values()), indent=1))
    for r in R: print(r['file'][:34].ljust(34), r['sec'], 's', r['lufs'], 'LRA', r['lra'], 'first20', r['first20'], 'on', r['on'], '|', '; '.join(r['tags'])[:150])
