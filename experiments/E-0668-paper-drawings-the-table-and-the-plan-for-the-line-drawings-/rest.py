"""The other drawings of the table, job by job, all 18 races and genders at once. HOWTO.md has the steps.
  python3 rest.py left                     what is not drawn yet (a master in v6/paper-drawings = drawn), and what it costs
  python3 rest.py draw api|codex JOB..     prompts, drawings, then the checks: code (size, ink, edges) and Haiku -> raw/look/report.txt; drawn ones are skipped
  python3 rest.py check ID..               the checks alone, for redrawn ones
  python3 rest.py redo api|codex ID..      draws these again, saved or not: the old picture moves to raw/pics/ID-old-N.png
  python3 rest.py page                     the last batch as a page with big pictures -> /mnt/work/airaider/airaider-splash/pages/paper-batch/
  python3 rest.py save [ID..]              the masters: raw/pics/pd-*.png -> v6/paper-drawings/RACE-GENDER/JOB.webp (one ink, lossless); without ids: those of the last batch
Extra --dry: draws nothing, prints what it would do; page --beside: each new one next to the accepted drawing of the same race and gender"""
import glob, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); import prompts, table as Q
M = '../../v6/paper-drawings'; USD = .1083; ids = lambda: open('jobs-pd.txt').read().split(); cut = lambda i: i[3:].split('--')
JOBS = [x['job'] for x in Q.J('table/wolfkin-man.json')]; made = lambda t, k: os.path.exists(f'{M}/{t}/{k}.webp')
def left():
    assert os.path.isdir(M), 'v6/paper-drawings is not linked: node tools/rec.mjs links'
    n = 0
    for k in JOBS:
        l = [t for t in Q.TABLES if not made(t, k)]; n += len(l); print(f'{k:24}', 'done' if not l else 'all 18' if len(l) == 18 else ' '.join(l))
    print(f'{810 - n} drawn, {n} left, ${n * USD:.0f} on the API')
def report(i):
    """What code and Haiku found in one drawing, as a paragraph"""
    from PIL import Image; import numpy as np
    im = Image.open(f'raw/pics/{i}.png'); a = np.asarray(im.convert('L')); ink = 100 * np.clip((232 - a.astype(float)) / 190, 0, 1).mean(); e = [bool((a[s] < 128).any()) for s in (np.s_[:40], np.s_[-40:], np.s_[:, :40], np.s_[:, -40:])]
    bad = (['size %dx%d' % im.size] if im.size[0] != im.size[1] or im.size[0] < 1254 else []) + ([f'ink {ink:.1f}%, the accepted ones have 8.5 to 13.1'] if not 7 <= ink <= 15 else []) + ([] if all(e) else ['does not reach every edge']); r = open(f'raw/look/v-{i}.txt').read().strip(); bad += [] if r else ['Haiku gave no answer: rest.py check ' + i]
    t, k = cut(i); p = next(x for x in Q.J(f'table/{t}.json') if x['job'] == k); return (f'== {i}  {"LOOK: " + "; ".join(bad) if bad else "code ok"}\nasked: {p["picture"]}\nHaiku: {r}\n')
def check(L):
    with ThreadPoolExecutor(4) as x: list(x.map(lambda i: subprocess.run(['bash', 'look.sh', i]), L))
    for i in L:
        if not open(f'raw/look/v-{i}.txt').read().strip(): subprocess.run(['bash', 'look.sh', i])   # Haiku gave nothing: once more
    out = [report(i) for i in L]
    open('raw/look/report.txt', 'w').write('\n'.join(out)); print('raw/look/report.txt:', len(L), 'drawings,', sum('LOOK' in o for o in out), 'marked by code')
def draw(how, jobs):
    bad = [k for k in jobs if k not in JOBS]; assert not bad, bad
    W = [(t, k) for k in jobs for t in Q.TABLES if not made(t, k)]; new = [w for w in W if not os.path.exists('raw/pics/pd-%s--%s.png' % w)]; print(len(W), 'not saved yet,', len(new), 'of them to draw', f'${len(new) * USD:.2f}' if how == 'api' else 'on the Codex subscription')
    if DRY or not W: return
    go(how, W)
def redo(how, L):
    print(len(L), 'to draw again', f'${len(L) * USD:.2f}' if how == 'api' else 'on the Codex subscription')
    if DRY: return
    for i in L:
        if os.path.exists(f'raw/pics/{i}.png'): os.rename(f'raw/pics/{i}.png', f'raw/pics/{i}-old-{len(glob.glob(f"raw/pics/{i}-old-*")) + 1}.png')
    go(how, [cut(i) for i in L])
def go(how, W):
    subprocess.run([sys.executable, 'prompts.py', *(f'{t}/{k}' for t, k in W)], check=True)
    if how == 'api': subprocess.run([sys.executable, 'api.py', 'jobs-pd.txt'])
    else:
        with ThreadPoolExecutor(4) as x: list(x.map(lambda i: subprocess.run(['bash', 'draw-codex.sh', i]), ids()))
    no = [i for i in ids() if not os.path.exists(f'raw/pics/{i}.png')]; print('NOT DRAWN (run the same command once more; twice refused = list it for the designer):', no or 'none'); check([i for i in ids() if i not in no])
def page():
    from PIL import Image; import html
    d = '/mnt/work/airaider/airaider-splash/pages/paper-batch'; os.makedirs(d, exist_ok=True); [os.remove(f) for f in glob.glob(d + '/pd-*.jpg')]; T = {}
    for i in ids():
        if os.path.exists(f'raw/pics/{i}.png'):
            t, k = cut(i); x = next(x for x in Q.J(f'table/{t}.json') if x['job'] == k); Image.open(f'raw/pics/{i}.png').convert('L').resize((1000, 1000), Image.LANCZOS).save(f'{d}/{i}.jpg', quality=78)
            if BESIDE:   # the accepted two-handed heavy of the same race and gender goes on the left
                Image.open(f'raw/pics/pd-{t}--two-handed-heavy.png').convert('L').resize((1000, 1000), Image.LANCZOS).save(f'{d}/pd-{t}--old.jpg', quality=78); T.setdefault(k, []).append(f'<figure><button><img loading=lazy src="pd-{t}--old.jpg" alt="accepted drawing"></button><figcaption><b>{t.replace("-", " ")}, accepted before</b></figcaption></figure>')
            T.setdefault(k, []).append(f'<figure><button><img loading=lazy src="{i}.jpg" alt="{html.escape(x["picture"])}"></button><figcaption><b>{t.replace("-", " ")}{", new" if BESIDE else ""}</b><br>{html.escape(x["picture"])}</figcaption></figure>')
    n = sum(map(len, T.values())) // (2 if BESIDE else 1); css = 'body{margin:0;background:#fff;color:#191412;font:17px/1.45 system-ui,sans-serif}main{max-width:1240px;margin:auto;padding:28px 16px}.g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 20px}figure{margin:0}button{padding:0;border:0;background:none;cursor:zoom-in;width:100%}img{display:block;width:100%;border:1px solid #191412}dialog{border:0;padding:0;background:none;max-width:98vw;max-height:98vh}dialog::backdrop{background:#000c}dialog img{width:auto;max-width:98vw;max-height:98vh}'
    open(d + '/index.html', 'w').write(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Paper drawings: new batch</title><meta name="claude:search" content="New black and white woodcut drawings of animals with the things of a job, for the paper background of a unit\'s page in a fantasy game, grouped by job. A press on a picture enlarges it."><style>{css}</style></head><body><main><h1>{n} new paper drawings</h1><p>{"Left: the drawing you accepted for that race and gender. Right: the new one, drawn on Codex. " if BESIDE else ""}Click a picture to enlarge it.</p>' + ''.join(f'<h2>{k.replace("-", " ").capitalize()}</h2><div class="g">{"".join(v)}</div>' for k, v in T.items()) + '</main><dialog><img alt=""></dialog><script>const D=document.querySelector("dialog");document.querySelectorAll("button").forEach(b=>b.onclick=()=>{D.firstChild.src=b.firstChild.src;D.showModal()});D.onclick=()=>D.close()</script></body></html>'); print(d + '/index.html', n, 'pictures')
def save(L):
    from PIL import Image
    for i in L or ids():
        if not os.path.exists(f'raw/pics/{i}.png'): print('no picture', i); continue
        t, k = cut(i); os.makedirs(f'{M}/{t}', exist_ok=True); im = Image.open(f'raw/pics/{i}.png').convert('L'); f = f'{M}/{t}/{k}.webp'
        if DRY: print('would save', f, im.size); continue
        im.save(f, lossless=True, method=4); print(f)
if __name__ == '__main__':
    DRY = '--dry' in sys.argv; BESIDE = '--beside' in sys.argv; a = [x for x in sys.argv[1:] if x[:2] != '--']
    {'left': left, 'draw': lambda: draw(a[1], a[2:]), 'redo': lambda: redo(a[1], a[2:]), 'page': page, 'check': lambda: check(a[1:]), 'save': lambda: save(a[1:])}[a[0]]()
