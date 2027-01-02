"""draw.py [id ...]: paints prompts/<id>.txt -> raw/pics/<id>.png on the Codex subscription, 2 at a time, nice 19, through E-0725's draw.sh way (an empty work folder). The logo is attached except for the Empire (point 3554).
Skips what exists. Asks the art gate first. Stops at a quota refusal (exit 3). A picture drawn again: move the old one to raw/old/ first (again.py does it). Every call is a line in raw/calls.txt."""
import glob, os, pathlib, re, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from table import EDIT, NOLOGO
here = pathlib.Path(__file__).resolve().parent; ref = next(here.parent.glob('E-0725*')) / 'raw/ref'; stop = threading.Event()
def draw(i):
    png = here / f'raw/pics/{i}.png'
    if stop.is_set() or png.exists(): return
    if subprocess.run(['node', str(here.parent.parent / 'tools/art-gate.mjs'), str(here), i]).returncode: return
    k = i.split('-')[0]; cmd = ['nice', '-n', '19', 'bash', str(here / 'draw.sh'), i, '1536x1024'] + ([str(next(p for p in (here / f'raw/pics/{EDIT[i][0]}.png', here / f'raw/old/{EDIT[i][0]}-a.png') if p.exists()))] if i in EDIT else [] if k == 'empire' or i in NOLOGO else [str(ref / f'logo-{k}.png')])
    with open(here / 'raw/calls.txt', 'a') as f: f.write(f'{time.strftime("%H:%M:%S")} {i}\n')
    print(subprocess.run(cmd, capture_output=True, text=True).stdout.strip()[-700:], flush=True)
    if png.exists():   # Codex keeps a second copy of each picture: take away only the copy of this one
        data = png.read_bytes(); new = png.stat().st_mtime - 1200
        for f in glob.glob(str(pathlib.Path.home() / '.codex/generated_images/*/*.png')):
            try:
                if os.path.getsize(f) == len(data) and os.path.getmtime(f) > new and pathlib.Path(f).read_bytes() == data: os.unlink(f)
            except FileNotFoundError: pass
    else:
        said = ''.join((here / f'raw/logs/{i}.{x}').read_text(errors='replace')[-3000:] for x in ('out', 'err') if (here / f'raw/logs/{i}.{x}').exists())
        if re.search(r'usage limit|hit your limit|rate limit|quota|too many requests|\b429\b', said, re.I): print('QUOTA: Codex refuses, the run stops', flush=True); stop.set()
if __name__ == '__main__':
    (here / 'raw').mkdir(exist_ok=True); todo = sys.argv[1:] or sorted(p.stem for p in (here / 'prompts').glob('*.txt'))
    with ThreadPoolExecutor(2) as pool: list(pool.map(draw, todo))
    left = [i for i in todo if not (here / f'raw/pics/{i}.png').exists()]; print('END left', len(left), left, flush=True); sys.exit(3 if stop.is_set() else 1 if left else 0)
