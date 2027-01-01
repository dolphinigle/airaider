"""Classic RPG event ideas that the list lacks (rpg_gaps.py, rpg_gaps2.py, rpg_find.py looked), ideas only: table/rpg/ideas3.txt (new), ideas2.txt and ideas.txt (rounds one and two, those not picked) -> raw/rpg/page/index.html"""
import html, re
h = html.escape; S = {}; k = None
PICK = {r.split(' | ')[0].strip('| ') for f in ('PICKS', 'PICKS2') for r in open(f'table/rpg/{f}.md') if r.startswith('| ')}  # the 64 picked are written: off the page
for l in list(open('table/rpg/ideas3.txt')) + [x.replace('# ', '# old ') if x.startswith('# ') else x for f in ('ideas2', 'ideas') for x in open(f'table/rpg/{f}.txt')]:
    if l.startswith('# '): k = l[2:].strip(); S.setdefault(k, [])
    elif l.strip(): t, idea, star, out = [x.strip() for x in l.split(' | ')]; (t in PICK and k.startswith('old')) or S[k].append((t, idea, star, out))
def card(n, r):
    t, idea, star, out = r; i = re.sub(r'[^a-z]+', '-', t.lower()).strip('-')
    return f'<li><input type=checkbox id="{i}" data-t="{h(t)}"><label for="{i}"><h3>{h(t)}</h3><p>{h(idea)}</p><p class=o><b>{h(star)}</b> {h(out)}</p></label></li>'
sec = lambda k, c, t, lead, pic, alt: f'<section class={c} id={c}><img src="{pic}" alt="{alt}" width=1536 height=1024><div class=in><h2>{t}</h2><p class=lead>{lead}</p><ul>{"".join(card(n, r) for n, r in enumerate(S[k]))}</ul></div></section>'
new = len(S['hot']) + len(S['classic']); old = S['old hot'] + S['old classic']; n = new + len(old)
open('raw/rpg/page/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Missing RPG classics</title>
<meta name="claude:search" content="A list of {n} ideas for events in a fantasy mercenary game: classic role-playing moments that its event list does not have yet, such as a treasure chest that bites, a talking sword or a kiss that breaks a curse. One half is hotter, one half ordinary. Each card says what happens, how big it is and what comes of it; a person ticks the ones to keep and copies their names.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Almendra:wght@700&family=Alegreya+Sans:wght@400;700&display=swap"><style>
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#3b0d1f;color:#fff3e6;font:17px/1.5 "Alegreya Sans",sans-serif;color-scheme:dark;overflow-x:clip}}
h1,h2,h3{{font-family:Almendra,Georgia,serif;line-height:1.1;margin:0;text-wrap:balance}}h1{{font-size:clamp(34px,6vw,52px)}}h2{{font-size:clamp(30px,5vw,44px)}}h3{{font-size:23px}}
.in{{max-width:1240px;margin:auto;padding:0 max(5vw,16px)}}header{{background:#f2c14e;color:#2b0a16;padding:40px 0 34px}}header p{{max-width:66ch;margin:12px 0 0}}header a{{color:inherit;font-weight:700;margin-right:22px;display:inline-block;padding:10px 0}}
section{{padding-bottom:64px}}section>img{{display:block;width:100%;height:clamp(240px,42vw,520px);object-fit:cover;object-position:50% 28%}}section h2{{margin-top:36px}}.lead{{max-width:66ch;margin:10px 0 26px}}
summary{{cursor:pointer;padding:14px 0;font-weight:700;font-size:20px}}details ul{{margin-top:16px}}.old{{padding-top:30px}}.classic{{background:#0d3a3f}}ul{{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:30px 40px}}li{{display:grid;grid-template-columns:28px 1fr;gap:12px;align-items:start}}label{{cursor:pointer}}label p{{margin:7px 0 0}}.o{{color:#ffd98a;font-size:16px}}
input{{width:24px;height:24px;margin:1px 0 0;accent-color:#f2c14e}}input:focus-visible,button:focus-visible,a:focus-visible{{outline:3px solid #fff;outline-offset:3px}}input:checked+label h3{{color:#f2c14e}}
#bar{{position:sticky;bottom:0;background:#2b0a16;padding:10px 0}}#bar .in{{display:flex;gap:18px;align-items:center;flex-wrap:wrap}}button{{font:700 17px "Alegreya Sans",sans-serif;min-height:44px;padding:0 20px;border:0;border-radius:4px;background:#f2c14e;color:#2b0a16;cursor:pointer}}
</style></head><body><header><div class=in><h1>Missing RPG classics</h1><p>{new} new event ideas, {len(S['hot'])} hotter and {len(S['classic'])} ordinary, from a third search through RPG quests, fairy tales and anime clichés. Each theme was looked up in our list of about 9,600 events, and none of these is the same story. Only ideas: no finished texts, and the stars and effects are first guesses. Nearly all work with men or women.</p><p>Tick what you like, then copy the names and send them to me.</p><a href="#hotter">Hotter</a><a href="#classic">Ordinary</a></div></header>
{sec('hot', 'hotter', 'Hotter', 'Little clothing, a lot of blushing, still safe for work. Everybody in them is a grown adult.', 'hot.webp', 'Two bare-chested mercs wash at a well while women watch')}
{sec('classic', 'classic', 'Ordinary', 'The dungeon jokes and fairy tales that everybody who plays RPGs knows.', 'classic.webp', 'A furious chieftess points at a huge red dragon below a mountain trail')}
<section class=old><div class=in><details><summary>{len(old)} from the first two rounds that you didn't pick</summary><ul>{"".join(card(0, r) for r in old)}</ul></details></div></section>
<div id=bar><div class=in><button id=copy type=button>Copy my picks</button><span id=say role=status></span></div></div>
<script>{{const B=[...document.querySelectorAll('input')],say=document.getElementById('say'),K='rpg-picks';let s=[];try{{s=JSON.parse(localStorage.getItem(K)||'[]')}}catch(e){{}}
const P=()=>B.filter(b=>b.checked),show=()=>say.textContent=P().length+' of '+B.length+' ticked';B.forEach(b=>{{b.checked=s.includes(b.id);b.addEventListener('change',()=>{{try{{localStorage.setItem(K,JSON.stringify(P().map(x=>x.id)))}}catch(e){{}}show()}})}});show();
document.getElementById('copy').addEventListener('click',async()=>{{const t=P().map(b=>b.dataset.t).join('\\n');if(!t){{say.textContent='Nothing is ticked yet';return}}try{{await navigator.clipboard.writeText(t);say.textContent='Copied '+P().length}}catch(e){{say.textContent=P().map(b=>b.dataset.t).join(', ')}}}})}}</script></body></html>''')
print(n, {k: len(v) for k, v in S.items()})
