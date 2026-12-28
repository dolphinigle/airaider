"""The listening page as a private artifact: python3 artifact.py <staging folder> <ffmpeg>. Every piece an mp3 at -14 LUFS, at most 150 s, starting where the game starts it."""
import html, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import page as P
S, FF = Path(sys.argv[1]), sys.argv[2]; H = P.H; M = 150
WHO = {'bandits': 'Highwaymen after your gold', 'slavers': 'They come for people', 'soldiers': 'A drilled army', 'tribesmen': 'Warriors of the wild', 'beasts': 'A hungry pack', 'greenskins': 'The loudest, messiest army there is',
 'northern-jarldom': 'Settle every quarrel with steel', 'western-kingdom': 'Castles and fine manners', 'eastern-empire': 'Nothing happens without a letter', 'southern-isles': 'Seafarers famous for their feasts', 'wolfkin-tribes': 'Hunters led by the best hunter',
 'catfolk-bazaar': 'The biggest market in the world', 'elven-woods': 'They live in the trees', 'dragon-throne': 'A mountain full of forges', 'orc-horde': 'They fight for pay and tribute'}
jobs, secs = {}, []; n = 0
def lufs(f):
    e = subprocess.run([FF, '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
def make(k):
    src, start = jobs[k]; out = S / 'a' / f'{k}.mp3'
    if not out.exists():
        g = -14 - lufs(str(src))
        subprocess.run([FF, '-v', 'error', '-y', '-ss', str(start), '-i', str(src), '-t', str(M), '-map', '0:a', '-map_metadata', '-1', '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:level=disabled,aresample=44100', '-ac', '2', '-b:a', '112k', str(out)], check=True)
    d = subprocess.run([FF, '-hide_banner', '-i', str(out)], capture_output=True, text=True).stderr
    return k, re.search(r'Duration: 0?0:(\d\d:\d\d)', d)[1], lufs(str(out))
def row(src, t, a, start, game):
    global n; n += 1; k = re.sub(r'[^a-z0-9]+', '-', src.stem.lower()); jobs[k] = (src, start)
    t = t.replace('Excution', 'Execution'); e = html.escape
    return f'<div class="r{" g" if game else ""}"><b>{n}</b><p>{e(t)}<small>{e(a)}{" · <i>in the game</i>" if game else ""}</small></p><audio controls preload="none" src="a/{k}.mp3" aria-label="{n}. {e(t)}"></audio></div>'
def block(k):
    t = P.L[k]
    return f'<section><h3>{k.replace("-", " ").title()}</h3><p class="w">{WHO[k]}</p>' + row(H / f'raw/masters/{t["id"]}.ogg', t['title'], t['artist'], t['entry_seconds'], 1) + ''.join(row(H / 'raw/src' / f, x, a, 0, 0) for f, x, a in P.ALT[k]) + '</section>'
A = ''.join(map(block, P.FIRST)); B = ''.join(block(k) for k in P.L if k not in P.FIRST)
(S / 'index.html').write_text('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Raid music by raider</title><meta name="claude:search" content="A listening page for a fantasy game's raid battle music: fifteen kinds of raider, each with the piece now in the game and numbered alternatives. Play them and name a number to swap. Red and parchment, a list of audio players.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#1a1210);--ink:light-dark(#1d1412,#f6ece4);--dim:light-dark(#6b564f,#bda79c);--red:light-dark(#9c1f16,#ff8a72);--g:light-dark(#fbe6dc,#38201a);--line:light-dark(#e2d3cb,#46342d)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.4 Literata,Georgia,serif}
header{background:#8f1d14;color:#fff;padding:28px 16px}header>*,main{max-width:1240px;margin-inline:auto}h1{font-size:40px;line-height:1.05;margin-block:0 8px}header p{margin-block:0}
main{padding:8px 16px 60px}h2{font-size:28px;margin:32px 0 4px}.c{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:8px 40px}
h3{font-size:22px;margin:20px 0 0;color:var(--red)}.w{margin:0 0 8px;color:var(--dim);font-size:15px}
.r{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;padding:8px;border-top:1px solid var(--line)}.g{background:var(--g)}.r b{width:30px;font-size:22px;color:var(--red)}.r p{flex:1 1 150px;margin:0}small{display:block;font-size:14px;color:var(--dim)}i{font-style:normal;font-weight:700;color:var(--red)}audio{flex:1 1 240px;height:44px}
</style></head><body><header><h1>Raid music by raider</h1><p>The coloured row is in the game now. To swap one, tell me its number.</p></header><main><h2>Raiders at the gates</h2><div class="c">''' + A + '</div><h2>A faction collecting its debt</h2><div class="c">' + B + '''</div></main><script>document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>a!==e.target&&a.pause()),true)</script></body></html>''')
with ThreadPoolExecutor(3) as x:
    for r in x.map(make, jobs): print(*r)
print(n, 'players', len(jobs), 'files', sum(f.stat().st_size for f in S.rglob('*') if f.is_file()) / 2**20, 'MiB')
