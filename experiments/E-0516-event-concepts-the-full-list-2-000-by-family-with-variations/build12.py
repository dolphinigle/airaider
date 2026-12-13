# E-0516 (point 1505): tab 12 of the events page: a sample of events with their four picture concepts (dealt figures, expressions, poses).
# Usage: python3 build12.py BASE.html OUT.html TAKES.jsonl [PICS_RAW IMG_OUT_DIR]: with the pictures, each event shows its drawn take
# (pics/raw/<id>-t<n>.png; a <id>-t<n>-v2.png beside it is the redraw with the new tone line)
import json, glob, html, sys, re, collections
E = html.escape
base, out, tk = sys.argv[1:4]
raw, imgout = (sys.argv[4], sys.argv[5]) if len(sys.argv) > 5 else (None, None)
import os
from PIL import Image
ev = {json.loads(l)['id']: json.loads(l) for p in glob.glob('list/p*.jsonl') for l in open(p, encoding='utf-8')}
T = [json.loads(l) for l in open(tk, encoding='utf-8') if l.strip()]
SMILE = re.compile(r'smil|grin|laugh|beam|chuckl|giggl|cheer|delight|joyful|happy|gleeful|smirk', re.I)
figs = [f for e in T for t in e['takes'] for f in t['figures']]
sm = sum(bool(SMILE.search(f['expression'])) for f in figs)
peo = collections.Counter(f['people'] for f in figs)
h = ['<section id="s-takes" hidden><h1>Picture concepts: a sample of 12 events</h1>',
     '<p class="lede">Your notes: “i notice a trend, all the image expressions are samey. i think you want to add to the concept table the image concepts too for all 4 of each event. then do check theyre VARIED. not all smiling, etc”; “you can use our current system of archetypes to randomly assign two archetypes”; “same with body types”; “the body type should be from the game ideal distrubtion”; “show as artifact example first”.</p>',
     '<p class="note">One take of each event is drawn through Codex on the ChatGPT plan. <b>This round</b> (your notes: “i think you dont want to deal a specific actor”, “the previous one was way richer etc”, “the new ones feel flat/empty”): no dealt actors; each figure is dealt only its people, a body type in the game’s mix and an archetype, and the writer describes it in a few natural words; every take is a busy, lived-in scene of a lively moment (the build-up, the peak, the twist, the payoff) in vivid light, 70-110 words, which is the whole prompt (E-0517’s form); wolfkin and cat-folk men are furry anthros, dragonkin men scaled dragon anthros. The earlier rounds’ pictures are beside each for comparison. How each take is made: a script deals every figure a <b>people</b> (the nine, orc women at half weight), a <b>body type</b> (the game’s own mix for that people and gender, as a unit’s body is dealt) and an <b>archetype</b> (from the 152, by gender), and every take a <b>beat</b> (the start, the peak, the after, a quiet aside), a <b>framing</b> and a <b>light</b>. The genders follow the cast (point 1500). The writer then gives each figure an expression and a pose in character for that archetype and moment, and picks a different spot of the scene for each take. A trigger that fixes a unit (“the orc”) wins over the deal. The picture prompts are written from these later.</p>',
     f'<div class="stats"><div><b>{len(T)}</b><span>events</span></div><div><b>{4*len(T)}</b><span>takes</span></div><div><b>{len(figs)}</b><span>figures</span></div><div><b>{round(100*sm/max(1,len(figs)))}%</b><span>smiling, grinning or laughing</span></div><div><b>{len(peo)}</b><span>peoples used</span></div></div>']
for e in T:
    c = ev[e['id']]
    pics = ''
    if raw:
        for t in e['takes']:
            for suf, cap in (('-b', 'this round: rich scenes, no dealt actors'), ('-a', 'second round: dealt actors'), ('', 'first round'), ('-v2', 'first round, redrawn with the tone line')):
                src = f'{raw}/{e["id"]}-t{t["take"]}{suf}.png'
                if os.path.exists(src):
                    Image.open(src).convert('RGB').save(f'{imgout}/{e["id"]}-t{t["take"]}{suf}.jpg', quality=86)
                    pics += f'<figure><img src="e516/{e["id"]}-t{t["take"]}{suf}.jpg" loading="lazy" alt=""><figcaption>Take {t["take"]}, {cap}{" (the old prompt: slice and middle shared one line)" if not suf and c["picture"] != "hot" else ""}</figcaption></figure>'
    h.append(f'<div class="ev"><h3>{E(c["title"])} <span class="st">{"★"*c["star"]}</span> <span class="{"gd" if c["side"]=="good" else "bd"}">{c["side"]}</span> <small>· {E(c["family"])} · picture: {c["picture"]} · cast: {E(c["cast"])}</small></h3><p class="note"><i>{E(c["moment"])}</i></p>' + (f'<div class="pg">{pics}</div>' if pics else '') + '<div class="tg">')
    for t in e['takes']:
        fs = ''.join(f'<li><b>{E(f["role"])}</b>: {E(f["gender"])}, {E(f["people"])}, ' + (f'{E(f.get("body",""))}, <span class="ar">{E(f.get("archetype",""))}</span>' if 'wears' not in f else (f'<span class="ar">{E(f["row"].split("/")[-1])}</span>, ' if f.get("row") else f'{E(f.get("body",""))}, <span class="ar">{E(f.get("archetype",""))}</span>, ') + f'wears {E(f.get("wears",""))}') + f'<br><span class="ex">{E(f["expression"])}</span> · {E(f["pose"])}</li>' for f in t['figures'])
        h.append(f'<div class="tk"><div class="hd">Take {t["take"]} · {E(t["genders"])}</div><div class="meta">{E(t["beat"])}<br>{E(t.get("framing", "") + " · " if t.get("framing") else "")}{E(t["light"])}<br><b>{E(t["place"])}</b></div><p>{E(t["picture"])}</p><ul>{fs}</ul></div>')
    h.append('</div></div>')
h.append('</section>')
CSS = ('<style>#s-takes .stats{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}#s-takes .stats div{border:1px solid var(--line);border-radius:10px;padding:8px 14px;min-width:110px}#s-takes .stats b{display:block;font-size:22px}#s-takes .stats span{color:var(--mut);font-size:13px}'
 '#s-takes .ev{border-top:1px solid var(--line);margin-top:22px}#s-takes h3 small{font:400 14px/1.4 inherit;color:var(--mut)}#s-takes .st{color:#e8c25a}#s-takes .gd{color:#8fd19e;font-size:15px}#s-takes .bd{color:#f08a80;font-size:15px}'
 '#s-takes .tg{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}#s-takes .tk{border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:14px}#s-takes .hd{font-weight:700;margin-bottom:4px}'
 '#s-takes .meta{color:var(--mut);font-size:13px;margin-bottom:6px}#s-takes .meta b{color:inherit}#s-takes ul{padding-left:16px;margin:6px 0 0}#s-takes li{margin:4px 0}#s-takes .ar{color:#c9b6ff}#s-takes .ex{color:#ffd59a}#s-takes .pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:12px;margin:8px 0 14px}#s-takes figure{margin:0}#s-takes figure img{width:100%;border-radius:8px;display:block}#s-takes figcaption{font-size:13px;color:var(--mut);margin-top:4px}</style>')
s = open(base, encoding='utf-8').read()
OLD = "['concepts','frame','list','hot','samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'codex'"
assert OLD in s and 's-takes' not in s
s = s.replace('<nav><a href="#codex"', '<nav><a href="#takes" id="t-takes">12 · Picture concepts (sample)</a><a href="#codex"', 1)
s = s.replace(OLD, "['codex','concepts','frame','list','hot','samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'takes'")
s = s.replace("for(const k of ['codex',", "for(const k of ['takes','codex',", 1)
s = s.replace('<section id="s-codex" hidden>', ''.join(h) + '<section id="s-codex" hidden>', 1)
s = s.replace('</style><script>new MutationObserver', '</style>' + CSS + '<script>new MutationObserver', 1)
assert "x:'takes'" in s
open(out, 'w', encoding='utf-8').write(s); print('ok', len(T), 'smile', sm, '/', len(figs))
