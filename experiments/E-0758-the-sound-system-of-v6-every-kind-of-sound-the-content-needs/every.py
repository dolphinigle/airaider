"""The tab "The sounds" of the page "Every sound in the game": every sound of the closed lists, how many things use it, who, and whether we own it (by file name).  tab(), CSS, JS; python3 -B every.py prints the sums"""
import collections, html, json, random, sys; A0 = sys.argv; sys.argv = ['x', 'count']
import importlib; p = importlib.import_module('pass'); import final, categories as K; sys.argv = A0; e = html.escape; H = p.w.H
F = final.load(); T = p.things(); PEOPLE = json.load(open(__import__('glob').glob(H + '/../E-0737-*/raw/people.json')[0])); G = json.load(open(H + '/grown.json'))
OWN = {}; [OWN.__setitem__(k.split('/')[0] + '/' + k.split('/', 1)[1].replace(k.split('/')[0] + ': ', '', 1), v) for k, v in json.load(open(H + '/raw/own.json')).items()]
KIND = {'people': 'merc or thrall', 'envoys': 'envoy', 'enemies': 'enemy', 'curios': 'curio', 'quest rooms': 'quest room', 'fort rooms': 'fort room', 'places': 'quest place', 'lands': 'land', 'decorations': 'decoration'}; txt = {k: dict(T[k][2]) for k in T}
def name(k, i):
    d = txt[k].get(i, ''); return {'people': lambda: PEOPLE[i]['name'], 'curios': lambda: d.split('. ')[0], 'quest rooms': lambda: d.split(': ', 1)[1].split(' (')[0], 'places': lambda: d.split(', held')[0], 'fort rooms': lambda: d.split(', tier')[0], 'decorations': lambda: d.split(':')[0], 'envoys': lambda: d.split(',')[0], 'lands': lambda: i.replace('/', ', ')}[k]()
U = collections.defaultdict(list); W = collections.defaultdict(collections.Counter); LOUD = collections.Counter()
def see(x, k, i, sk=None):
    for f, v in x.items():
        if f == 'skills': [see(y, k, i, n) for n, y in enumerate(v)]
        elif isinstance(v, dict): see(v, k, i)
        elif f in final.EFF | final.AMBS:
            for y in (v if isinstance(v, list) else [v]):
                if y: U['effect/' + y if f in final.EFF else 'ambience/' + y].append((k, i))
        elif f in ('loud', 'work loud') and v: LOUD[v] += 1
        else:
            for y in (v if isinstance(v, list) else [v]):
                if y: W[{'touches': 'mat', 'along': 'mat', 'struck': 'mat', 'under': 'mat', 'of': 'mat'}.get(f, f)][y] += 1
for k in F:
    for i, x in F[k].items(): see(x, k, i)
def ex(key):
    R = random.Random(key); by = collections.defaultdict(list); [by[k].append(i) for k, i in dict.fromkeys(U[key])]; K = sorted(by, key=lambda k: -len(by[k])); o = []
    while len(o) < 3 and any(by.values()):
        for k in K:
            if by[k] and len(o) < 3: n = name(k, by[k].pop(R.randrange(len(by[k])))); n in [a for a, _ in o] or o.append((n, KIND[k]))
    return '; '.join(f'{e(a)} <i>{b}</i>' for a, b in o)
POOLS = [('effect', 'Effects', {c: v[0] for c, v in K.CAT.items()}, 'sounds'), ('ambience', 'Ambience', {c: v[1] for c, v in K.CAT.items()}, 'ambience')]; ST = {'have': 'we have it', 'find': 'to find', 'make': 'to make'}
def rows():
    for pool, _, L_, g in POOLS:
        new = {y for v in G[g].values() for y in v}
        for grp, v in L_.items():
            for y in sorted((y for y in v if U[f'{pool}/{y}']), key=lambda y: -len(U[f'{pool}/{y}'])): o = OWN.get(f'{pool}/{y}', {'files': [], 'else': 'find'}); yield pool, grp, y, len(U[f'{pool}/{y}']), 'have' if o['files'] else o['else'], y in new
def tab():
    R = list(rows()); C = collections.Counter(r[4] for r in R); n = {p_: sum(r[0] == p_ for r in R) for p_ in ('effect', 'ambience')}
    o = f'<p class="lead">All 20,897 things are read. They need <b>{n["effect"]} effects</b> and <b>{n["ambience"]} ambience sounds</b>.</p><p>We seem to have {C["have"]} of them; {C["find"]} are to find and {C["make"]} to make. That comes from file names only: nothing is listened to yet.</p>'
    o += '<p class="mut">The number is how many times a sound is used. “New” came in during the reading.</p>'
    o += '<div class="side" id="evf"><button data-f="" aria-pressed="true">All</button><button data-f="effect" aria-pressed="false">Effects</button><button data-f="ambience" aria-pressed="false">Ambience</button><button data-f="new" aria-pressed="false">New</button><button data-f="find" aria-pressed="false">To find</button><button data-f="make" aria-pressed="false">To make</button></div><p id="evn" class="mut"></p>'
    for pool, title, L_, g in POOLS:
        o += f'<section class="evp"><h2>{title}</h2>'
        for grp in L_:
            X = [r for r in R if r[0] == pool and r[1] == grp]
            if X: o += f'<div class="evg"><h3>{e(grp)}</h3>' + ''.join(f'<div class="ev" data-t="{pool} {s}{" new" if nw else ""}"><b>{e(y)}{" <u>new</u>" if nw else ""}</b><em>{c:,}</em><span>{ex(f"{pool}/{y}")}</span><small class="{s}">{ST[s]}</small></div>' for _, _, y, c, s, nw in X) + '</div>'
        o += '</section>'
    w = lambda c, g=None: ''.join((f'<p class="evh">{e(h)}</p>' if h else '') + '<div class="evw">' + ' '.join(f'<span>{e(a)} <i>{c[a]:,}</i></span>' for a in sorted(v, key=lambda a: -c[a])) + '</div>' for h, v in (g or {'': list(c)}).items()); q = sum(LOUD.values())
    o += '<h2>Words for attacks, bodies and floors</h2><p>These lists did not grow. An attack is put together from the first three.</p>' + ''.join(f'<h3>{t}</h3>' + w(W[k], {'start': K.START, 'blow': K.BLOW, 'mat': K.MATERIAL}.get(k)) for k, t in (('start', 'How an attack starts'), ('blow', 'How it lands'), ('mat', 'What things and bodies are made of'), ('cry', 'Cries of those who are not people'), ('step', 'Footstep in a room')))
    return o + f'<h3>How loud</h3><p>Soft {LOUD["soft"] * 100 // q}%, normal {LOUD["normal"] * 100 // q}%, loud {LOUD["loud"] * 100 // q}%.</p><p class="mut">Checked by a fresh reader on 250 things by chance: 200 good, 43 passable, 7 wrong.</p>'
CSS = '''.evh{margin:8px 0 0;font-weight:700}.evp h2{margin:30px 0 0;font-size:26px}.ev{display:grid;grid-template-columns:minmax(0,250px) 64px minmax(0,1fr) 92px;gap:2px 16px;padding:7px 0;border-top:1px solid var(--line);align-items:baseline}.ev em{font-style:normal;text-align:right;font-variant-numeric:tabular-nums}.ev i,.evw i{font-style:normal;white-space:nowrap;color:var(--mut)}.ev span{font-size:16px}.ev small{font-size:15px;text-align:right}.ev small.find,.ev small.make{font-weight:700}.ev u{text-decoration:none;font-size:13px;border-radius:4px;padding:1px 5px;background:var(--btn);color:var(--bi);margin-left:4px}.evw span{display:inline-block;background:var(--card);border:1px solid var(--line);border-radius:4px;padding:1px 8px;margin:2px 1px}[hidden]{display:none!important}
@media(max-width:760px){.ev{grid-template-columns:minmax(0,1fr) auto}.ev span{grid-column:1;grid-row:2}.ev small{grid-column:2;grid-row:2}}'''
JS = '''{const f=t=>{let n=0;for(const g of document.querySelectorAll('.evg')){let k=0;for(const r of g.querySelectorAll('.ev')){r.hidden=!!t&&!r.dataset.t.split(' ').includes(t);k+=!r.hidden}g.hidden=!k;n+=k}for(const p of document.querySelectorAll('.evp'))p.hidden=![...p.querySelectorAll('.evg')].some(g=>!g.hidden);document.getElementById('evn').textContent=n+' sounds';for(const b of document.querySelectorAll('#evf button'))b.setAttribute('aria-pressed',b.dataset.f===t)};document.getElementById('evf').onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.f)};f('')}'''
if __name__ == '__main__': R = list(rows()); print(collections.Counter((r[0], r[4]) for r in R), sum(r[5] for r in R), 'new'); print([r[2:4] for r in R if r[3] < 10]); print([(r[2], ex(r[0] + '/' + r[2])) for r in R[::40]])
