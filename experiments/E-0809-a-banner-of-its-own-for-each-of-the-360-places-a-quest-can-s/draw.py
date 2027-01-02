"""draw.py [ID ...]: draws each place's sheet, raw/pics/<id>.png, by Codex on the ChatGPT subscription (draw.sh, which takes every key away), 4 at a time, one sheet a place; then cuts it (cut.py).
First the gate: tools/art-gate.mjs lets only the pilot through until the designer has said yes to the whole table. Without ids: every place of the table.
Skips what exists, so it goes on where it stopped; ends with exit 3 when Codex refuses for quota, 1 when sheets are missing. As a unit, for the long run:
systemd-run --user --unit=airaider-banners --collect -p Nice=19 -p IOSchedulingClass=best-effort -p IOSchedulingPriority=7 --setenv=PATH="$PATH" --working-directory="$PWD" bash -c 'python3 -u draw.py >> raw/draw.log 2>&1' """
import glob, json, os, pathlib, re, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
import prompts
here = pathlib.Path(__file__).resolve().parent; repo = here.parent.parent; stop = threading.Event(); two = threading.Semaphore(2); R = {r['id']: r for r in json.load(open(here / 'places.json'))}; took = []
ENV = {**os.environ, 'SHAPE': 'Landscape 3:2, 1536x1024.', 'TR': 'Set transparent_background true.'}
def draw(id):
    png = here / f'raw/pics/{id}.png'
    if stop.is_set() or png.exists(): return
    gate = subprocess.run(['node', str(repo / 'tools/art-gate.mjs'), str(here), id], capture_output=True, text=True)
    if gate.returncode: print(gate.stderr.strip(), flush=True); return
    (here / f'prompts/{id}.txt').write_text(prompts.text(R[id])); t0 = time.time()
    out = subprocess.run(['nice', '-n', '19', 'bash', str(here / 'draw.sh'), id, 'raw/refs/failed.png'], capture_output=True, text=True, env=ENV).stdout.strip(); print(out[-600:], flush=True)
    if png.exists():  # Codex keeps a second copy of each picture: take it away
        took.append(time.time() - t0); data = png.read_bytes(); logs = ''.join((here / f'raw/logs/{id}.{x}').read_text(errors='replace') for x in ('out', 'err') if (here / f'raw/logs/{id}.{x}').exists())
        for f in set(re.findall(r'/home/[^\s\'"\\)]*/\.codex/generated_images/[^\s\'"\\)]+\.png', logs)):  # its path stands in the log: to search the whole store takes minutes
            if os.path.exists(f) and pathlib.Path(f).read_bytes() == data: os.unlink(f)
        with two: print(subprocess.run([sys.executable, str(here / 'cut.py'), id], capture_output=True, text=True).stdout.strip(), flush=True)
    else:
        said = ''.join((here / f'raw/logs/{id}.{x}').read_text(errors='replace')[-3000:] for x in ('out', 'err') if (here / f'raw/logs/{id}.{x}').exists())
        if re.search(r'usage limit|hit your limit|rate limit|quota|too many requests|\b429\b', said, re.I): print('QUOTA: Codex refuses, the run stops', flush=True); stop.set()
if __name__ == '__main__':
    todo = sys.argv[1:] or list(R); print('to draw', sum(not (here / f'raw/pics/{i}.png').exists() for i in todo), flush=True)
    with ThreadPoolExecutor(4) as pool: list(pool.map(draw, todo))
    left = [i for i in todo if not (here / f'raw/pics/{i}.png').exists()]; print('END left', len(left), left[:20], 'seconds a sheet', [round(t) for t in took], flush=True); sys.exit(3 if stop.is_set() else 1 if left else 0)
