"""The gallery of what two Haiku looks call a real mistake, worst first, with the spot ringed and enlarged; tap to mark for a redraw, copy the list. python3 deform_page.py OUTDIR"""
import collections, html, json, os, re, statistics as S, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from final_pic import final
out = sys.argv[1]; os.makedirs(out + '/img', exist_ok=True); h = html.escape; B = '/mnt/work/airaider-events/'
V = collections.defaultdict(list)
for l in open('raw/deform/v3.jsonl'): a = json.loads(l); V[a['id']].append(a)
for l in open('raw/deform/v1.jsonl'): a = json.loads(l); a['verdict'] = 'wrong' if a.get('real_mistake') is True else 'old no'; V[a['id']].append(a)  # the first, too forgiving look: only its yes counts
total = len({json.loads(l)['id'] for r in ('p1', 'p2') if os.path.exists(f'raw/deform/{r}.jsonl') for l in open(f'raw/deform/{r}.jsonl')})
def row(i, v):
    y = [a for a in v if a.get('verdict') == 'wrong']; u = sum(a.get('verdict') == 'unclear' for a in v)
    if not y and u < 2: return None  # wrong once, or unclear twice
    y = y or v
    b = max(y, key=lambda a: a.get('how_obvious_to_a_player') or 0); box = b.get('where') or []; ok = len(box) == 4 and all(isinstance(x, (int, float)) for x in box) and 0 < box[2] and 0 < box[3] and max(box) <= 1
    return dict(id=i, votes=sum(a.get('verdict') == 'wrong' for a in v), of=len(v), score=round(S.mean((a.get('how_obvious_to_a_player') or 0) if a in y else 0 for a in v), 1), why=b['why'], box=box if ok else None, title=re.search(r'The event: "(.*?)"', open(f'{B}prompts/{i}.txt').read())[1] if os.path.exists(f'{B}prompts/{i}.txt') else i)
L = sorted(filter(None, (row(i, v) for i, v in V.items())), key=lambda r: (-r['votes'], -r['score']))
def pic(r):
    im = Image.open(final(r["id"])).convert('RGB'); s = im.copy(); s.thumbnail((1200, 800)); s.save(f'{out}/img/{r["id"]}.webp', quality=80)
    if r['box']:
        x, y, w, k = r['box']; W, H = im.size; c = max(w*W, k*H, 260)*1.5; cx, cy = (x+w/2)*W, (y+k/2)*H; c = min(c, W, H); l, t = min(max(cx-c/2, 0), W-c), min(max(cy-c/2, 0), H-c)
        im.crop(tuple(map(int, (l, t, l+c, t+c)))).resize((480, 480), Image.LANCZOS).save(f'{out}/img/{r["id"]}-z.webp', quality=82)
with ThreadPoolExecutor(3) as ex: list(ex.map(pic, L))
def card(r):
    x = r['box']; ring = f'<i style="left:{x[0]*100-1:.1f}%;top:{x[1]*100-1.5:.1f}%;width:{x[2]*100+2:.1f}%;height:{x[3]*100+3:.1f}%"></i>' if x else ''
    z = f'<img class="z" src="img/{r["id"]}-z.webp" alt="The spot, enlarged" loading="lazy">' if x else ''
    return f'<article data-id="{r["id"]}"><button class="p" aria-label="Open {h(r["title"])} large"><img src="img/{r["id"]}.webp" alt="{h(r["title"])}" loading="lazy">{ring}</button><div class="d">{z}<div><h3>{h(r["title"])}</h3><p>{h(r["why"])}</p><small>{r["id"]} · {r["votes"]} of {r["of"]} looks say wrong</small></div></div><button class="m" aria-pressed="false" id="m-{r["id"]}">Redraw this one</button></article>'
N = lambda a, b: [r for r in L if a <= r['votes'] <= b]
G = [('Most looks say wrong', N(4, 6)), ('Two or three looks say wrong', N(2, 3)), ('One look says wrong', N(1, 1)), ('Nobody is sure', N(0, 0))]
data = lambda f: 'data:image/webp;base64,'+__import__('base64').b64encode(open(f'{out}/{f}', 'rb').read()).decode()
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Event picture faults</title><meta name="claude:search" content="A gallery of fantasy event illustrations that may hold a drawing mistake, such as a third hand or a stray arm, each with the spot ringed and enlarged. Mark the ones to redraw and copy the list."><style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#120d0b);--ink:light-dark(#111,#f5efec);--soft:light-dark(#555,#b9aca6);--c:light-dark(#f3f1f0,#211915);--a:#ff4a1c}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Instrument Sans",system-ui,sans-serif;overflow-x:clip}}
header,section{{max-width:1400px;margin:auto;padding:28px 16px 8px}}h1{{font-size:clamp(30px,5vw,48px);line-height:1.05;margin:0 0 10px}}h2{{font-size:26px;margin:0 0 14px}}h3{{margin:0 0 4px;font-size:18px}}p{{margin:0 0 6px;max-width:70ch}}small{{color:var(--soft);font-size:14px}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:18px}}article{{background:var(--c);border-radius:10px;overflow:hidden;display:flex;flex-direction:column}}
button{{font:inherit;color:inherit;cursor:pointer;border:0}}button:focus-visible{{outline:3px solid var(--a);outline-offset:-3px}}.p{{position:relative;padding:0;background:none;display:block}}.p img{{width:100%;aspect-ratio:3/2;display:block}}.p i{{position:absolute;border:3px solid var(--a);border-radius:8px;box-shadow:0 0 0 1px #000a}}
.d{{display:flex;gap:12px;padding:12px;flex:1}}.z{{width:150px;height:150px;border-radius:6px;flex:none}}.m{{min-height:46px;margin:0 12px 12px;border-radius:6px;background:var(--bg);border:2px solid var(--ink);font-weight:600}}.m[aria-pressed=true]{{background:var(--a);border-color:var(--a);color:#111}}
#bar{{position:sticky;top:0;z-index:2;background:var(--ink);color:var(--bg);padding:8px 16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}}#bar button{{min-height:44px;padding:0 16px;border-radius:6px;background:var(--a);color:#111;font-weight:600}}#t{{width:100%;font:16px monospace;height:80px}}
dialog{{width:100vw;height:100dvh;max-width:none;max-height:none;border:0;padding:0;background:#000d}}dialog img{{width:100%;height:100%;object-fit:contain}}</style></head><body>
<header><h1>{len(L)} of {total:,} event pictures may have a drawing mistake</h1><p>Haiku looked at every picture twice, then six more times at each one it flagged. The surest come first. The ring marks the spot. Mark the ones to redraw, then copy the list and paste it to me.</p></header>
<div id="bar"><b id="n">None marked</b><button id="copy">Copy the list</button><span id="s" role="status"></span></div>
{''.join(f'<section><h2>{t} ({len(v)})</h2><div class="g">{"".join(map(card, v))}</div></section>' for t, v in G if v)}
<dialog id="big" aria-label="The picture, large"><img alt=""></dialog><script>{{
const K='event-faults-3',$=i=>document.getElementById(i);let S;try{{S=new Set(JSON.parse(localStorage[K]||'[]'))}}catch{{S=new Set}}
const all=[...document.querySelectorAll('article')];const draw=()=>{{for(const a of all){{const m=a.querySelector('.m'),o=S.has(a.dataset.id);m.setAttribute('aria-pressed',o);m.textContent=o?'Marked for a redraw':'Redraw this one'}}$('n').textContent=S.size?S.size+' marked':'None marked';try{{localStorage[K]=JSON.stringify([...S])}}catch{{}}}};
const list=()=>'Redraw: '+all.map(a=>a.dataset.id).filter(i=>S.has(i)).join(' ');
document.addEventListener('click',async e=>{{const a=e.target.closest('article'),d=$('big');if(e.target.closest('dialog'))return d.close();if(e.target.closest('.m')){{const i=a.dataset.id;S.has(i)?S.delete(i):S.add(i);draw()}}else if(e.target.closest('.p')){{d.firstChild.src=a.querySelector('img').src;d.showModal()}}else if(e.target.id=='copy'){{try{{await navigator.clipboard.writeText(list());$('s').textContent='Copied'}}catch{{$('s').textContent=list()}}}}}});draw()}}</script></body></html>'''
open(out + '/index.html', 'w').write(page); names = [m for r in L for m in (f'{r["id"]}.webp', f'{r["id"]}-z.webp') if os.path.exists(f'{out}/img/{m}')]; k = 60; sets = [names[j:j+k] for j in range(0, len(names), k)]
for j, S0 in enumerate(sets): json.dump([dict(n=m, d=data('img/'+m)) for m in S0], open(f'{out}/pics-{j}.json', 'w'), separators=(',', ':'))
one = re.sub(r'src="img/([^"]+)"', r'data-n="\1"', page).replace(' loading="lazy"', '').replace('</body>', f'<script>{{const n={len(sets)};(async()=>{{for(let j=0;j<n;j++)for(const p of await(await fetch("pics-"+j+".json")).json())for(const e of document.querySelectorAll(`img[data-n="${{p.n}}"]`))e.src=p.d}})()}}</script></body>')
os.makedirs(out + '/pub', exist_ok=True); open(out + '/pub/index.html', 'w').write(one)
for j in range(len(sets)): os.replace(f'{out}/pics-{j}.json', f'{out}/pub/pics-{j}.json')
print(len(L), 'on the page:', [(t, len(v)) for t, v in G], 'of', total)
