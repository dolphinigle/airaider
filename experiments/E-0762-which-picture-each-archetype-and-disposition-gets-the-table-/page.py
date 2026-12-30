"""The page: the new characters for the weak spots (E-0763 newtab.py), and 20 groups by chance, each picture with who gets it.  python3 -B page.py -> raw/page/index.html"""
import base64, collections, html, io, json, os, random, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../tools/look-likes'); import likes as L
G, GR, T = L.groups(), L.load('grades'), L.load('likes'); esc = html.escape
RACE = {'northerner': 'Northern', 'westerner': 'Western', 'easterner': 'Eastern', 'southerner': 'Southern', 'elf': 'Elf', 'orc': 'Orc', 'wolfkin': 'Wolfkin', 'catkin': 'Catkin', 'dragonkin': 'Dragonkin'}
def pic(i):
    t, n = i.split('/')
    for f in (f'/mnt/work/airaider-splash-v6/pics/{i}.png', f'/mnt/work/airaider-splash-v6/pics/{i}.webp', f'{L.E710}/raw/pics/{t}~{n}.png', f'{L.E707}/raw/pics/{t}~{n}.png'):
        if os.path.exists(f): break
    else: raise SystemExit('no picture ' + i)
    m = Image.open(f).convert('RGB'); w, h = m.size; m = m.crop((0, 0, int(w * .73), h)).resize((240, 322), Image.LANCZOS); b = io.BytesIO(); m.save(b, 'WEBP', quality=72); return base64.b64encode(b.getvalue()).decode()
def title(k):
    t, j = k.split('/'); r, g = t.split('-'); th = j.startswith('thrall-'); j = j.removeprefix('thrall-').replace('melee-natural-or-beast', 'claws and beast form').replace('-', ' ').capitalize()
    return f"{RACE[r]} {'men' if g == 'man' else 'women'}{', thralls' if th else ''}: {j}"
WORK = 'alchemy animal-handling artistry athletics cooking crafting doctor intimidation leadership lore mining nature negotiation roguery smithing survival tailoring'.split()
def pick():
    random.seed(762); K = list(G); out = []
    for test, n in ((lambda j: j in WORK, 5), (lambda j: not j.startswith('thrall-') and j not in WORK, 5), (lambda j: j.removeprefix('thrall-') in WORK and j.startswith('thrall-'), 5), (lambda j: j.startswith('thrall-') and j.removeprefix('thrall-') not in WORK, 5)):
        c = [k for k in K if test(k.split('/')[1])]; got = []
        while len(got) < n:
            k = random.choice(c)
            if k.split('/')[0] not in [x.split('/')[0] for x in out + got] or len(out) + len(got) > 17: got.append(k)
        out += got
    return out
def group(k):
    o = ''
    for p, (i, r) in enumerate(G[k]):
        z = sorted(T[k]['likes'][i.split('/')[1]], key=lambda x: (-int(GR[k]['grades'][x][p]), x)); g = collections.defaultdict(list)
        for x in z: v = int(GR[k]['grades'][x][p]); g['a' if v > 2 else 'b' if v == 2 else 'c'].append(esc(x))
        o += f'<figure><img src="data:image/webp;base64,{pic(i)}" alt="" width="240" height="322" loading="lazy"><figcaption><h3>{esc(r["name"])}</h3><p>{esc(r["twist"])}</p>' + ''.join(f'<p class="{c}"><b>{n}</b> {", ".join(g[c])}</p>' for c, n in (('a', 'Suits well:'), ('b', 'Believable:'), ('c', 'Nearest there is:')) if g[c]) + '</figcaption></figure>'
    return f'<section><h2>{esc(title(k))}</h2><div class="g">{o}</div></section>'
JS = '''<script>{const T=[...document.querySelectorAll('[role=tab]')],show=n=>{for(const t of T){const on=t.getAttribute('aria-controls')===n;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on}};
for(const t of T){t.onclick=()=>{location.hash=t.getAttribute('aria-controls')};t.onkeydown=e=>{if(/Arrow(Left|Right)/.test(e.key)){const o=T[(T.indexOf(t)+1)%T.length];o.focus();o.click()}}}
const go=()=>show(T.some(t=>'#'+t.getAttribute('aria-controls')===location.hash)?location.hash.slice(1):T[0].getAttribute('aria-controls'));addEventListener('hashchange',go);go()}</script>'''
sys.path.insert(0, __import__('glob').glob(H + '/../E-0763-*')[0]); import newtab
LEAST = {'merc': .4, 'thrall': .6}  # the list: groups with at least so many badly placed
def weak():
    W = json.load(open(L.OUT + '/weak.json')); o = ''
    for t, name in (('merc', 'Mercs'), ('thrall', 'Thralls')):
        R = [r for r in W['groups'] if ('/thrall-' in r['group']) == (t == 'thrall') and r['before'] >= LEAST[t]]; pc = lambda x: round(100 * x)
        hd = sorted(((n, v) for n, v in W['hard'][t].items()), key=lambda z: -z[1])[:10]; av = lambda k: pc(sum(r[k] for r in R) / len(R)); print(t, len(R), av('before'), av('after'))
        o += f'<section><h2>{name}: {len(R)} new characters</h2><p class="lead">These groups have {pc(LEAST[t])}% or more of their {"archetypes" if t == "merc" else "dispositions"} on a picture that does not suit them. One new character each brings that from {av("before")}% to about {av("after")}% there.</p><p class="hard"><b>Hardest to place in all groups</b> (share of groups with nobody who suits them): ' + ', '.join(f'{esc(n)} {pc(v)}%' for n, v in hd) + '</p>'
        o += '<table class="stack"><thead><tr><th>Group</th><th>Badly placed, now and after</th><th>New character</th><th>Also suits</th></tr></thead><tbody>' + ''.join(f'<tr><td><b>{esc(title(r["group"]))}</b><br><small>{r["looks"]} pictures now</small></td><td><span class="bar"><i style="width:{pc(r["before"])}%"></i><i class="af" style="width:{pc(r["after"])}%"></i></span>{pc(r["before"])}% to {pc(r["after"])}%</td><td><b class="new">{esc(r["add"])}</b><br><small>or {esc(", ".join(r["or_"]))}</small></td><td>{esc(", ".join([x for x in r["helps"] if x != r["add"]][:9]))}</td></tr>' for r in R) + '</tbody></table></section>'
    return o
if __name__ == '__main__':
    READY = os.path.exists(newtab.ME + '/tables/ready'); IDEAS = os.path.exists(newtab.ME + '/concepts/ready'); TABS = [('ideas', 'Picture ideas')] * IDEAS + [('new', 'New characters')] * READY + [('pilot', 'Pilot splashes')] + [('weak', 'Weak spots'), ('sample', '20 groups by chance')]
    P = pick(); h = collections.Counter(); m = collections.Counter()
    for k in G:
        for p, (i, _) in enumerate(G[k]):
            for x in T[k]['likes'][i.split('/')[1]]: (m if '/thrall-' in k else h)[int(GR[k]['grades'][x][p])] += 1
    print('mercs', {a: round(100 * b / sum(h.values()), 1) for a, b in sorted(h.items())}, 'thralls', {a: round(100 * b / sum(m.values()), 1) for a, b in sorted(m.items())})
    body = '<h1>Who gets which picture</h1><div class="tabs" role="tablist">' + ''.join(f'<button role="tab" id="t-{k}" aria-controls="{k}" aria-selected="{"true" if n == 0 else "false"}">{x}</button>' for n, (k, x) in enumerate(TABS)) + '</div>' + (newtab.ideas(title, RACE) if IDEAS else '') + newtab.pilot() + (f'<div id="new" role="tabpanel" aria-labelledby="t-new" hidden>{newtab.tab(title, RACE, G)}</div>' if READY else '') + '<div id="weak" role="tabpanel" aria-labelledby="t-weak" hidden><p class="lead">Where a new picture helps most. "Badly placed" means that no picture in the group suits a personality better than as a stretch. The new character named is the kind that would help the group, chosen so that the whole list stays varied. The numbers after are worked out from how well such characters suit others elsewhere.</p>' + weak() + '</div><div id="sample" role="tabpanel" aria-labelledby="t-sample" hidden><p class="lead">When the game makes a new person, their personality decides which picture of their group they get. These are 20 of the 1,620 groups by chance: ten of mercs, sorted by archetype, then ten of thralls, sorted by disposition. "Nearest there is" means that no picture in the group really suits them.</p>' + ''.join(group(k) for k in P) + '</div>'
    css = ''':root{color-scheme:light dark;--bg:light-dark(#fbf8f1,#1b1815);--ink:light-dark(#241d16,#efe6d8);--dim:light-dark(#574d42,#c0b4a3);--line:light-dark(#d9cdb9,#40372d);--hot:light-dark(#8c2f1b,#f0a184)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Alegreya Sans",system-ui,sans-serif;overflow-x:clip}main{max-width:1320px;margin:auto;padding:28px 16px 60px}
h1,h2,h3{font-family:Alegreya,Georgia,serif;line-height:1.1;margin:0}h1{font-size:clamp(32px,5vw,46px)}h2{font-size:26px;padding-top:26px;margin-top:34px;border-top:1px solid var(--line)}h3{font-size:18px}
.lead{max-width:68ch;color:var(--dim)}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,215px),1fr));gap:22px 18px;margin-top:16px}figure{margin:0}img{width:100%;height:auto;border-radius:6px;display:block;background:var(--line)}
figcaption p{margin:6px 0 0;font-size:15px}figcaption h3{margin-top:10px}figcaption p:first-of-type{color:var(--dim)}.a b{color:var(--hot)}.c{color:var(--dim)}
.tabs{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0}button{font:700 16px "Alegreya Sans",system-ui,sans-serif;min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:6px;background:none;color:var(--ink);cursor:pointer}button[aria-selected=true]{background:var(--ink);color:var(--bg)}button:focus-visible{outline:3px solid var(--hot);outline-offset:2px}[hidden]{display:none}
table{width:100%;border-collapse:collapse;margin-top:14px}th{text-align:left;font-size:14px;color:var(--dim)}th,td{padding:9px 14px 9px 0;border-bottom:1px solid var(--line);vertical-align:top}small{color:var(--dim);font-size:14px}.new{color:var(--hot);font-size:18px}.hard{max-width:90ch}td:nth-child(2){width:210px}td:nth-child(3){width:230px}
.bar{display:block;position:relative;height:10px;width:180px;max-width:100%;background:var(--line);border-radius:3px;margin:6px 0 4px;overflow:hidden}.bar i{position:absolute;inset:0 auto 0 0;background:var(--hot);opacity:.45}.bar .af{opacity:1}
@media(max-width:700px){.stack thead{display:none}.stack tr{display:block;padding:12px 0;border-bottom:1px solid var(--line)}.stack td,.stack td:nth-child(n){display:block;width:auto;border:0;padding:2px 0}}
@media(max-width:520px){figure{display:grid;grid-template-columns:110px 1fr;gap:12px}figcaption h3{margin-top:0}}''' + newtab.CSS
    t = f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Who gets which picture</title><meta name="claude:search" content="Character art of a fantasy colony game in tabs. The first says what the picture of each new character will show; others hold trial splash pictures, the new characters themselves and the groups that need them. The last shows twenty groups of finished portraits, each with the personalities that get it."><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Alegreya+Sans:wght@400;700&display=swap"><style>{css}</style></head><body><main>{body}</main>{JS}{newtab.JS if READY else ""}{newtab.JS2 if IDEAS else ""}</body></html>'
    os.makedirs(H + '/raw/page', exist_ok=True); open(H + '/raw/page/index.html', 'w').write(t); print(len(P), 'groups', t.count('<figure>'), 'pictures', round(len(t) / 1e6, 2), 'MB')
