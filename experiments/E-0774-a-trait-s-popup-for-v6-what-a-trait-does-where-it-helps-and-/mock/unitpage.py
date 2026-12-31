"""The person's popup is the accepted unit page itself (E-0732; point 4128): its own code packed for everybody, with a few switches for the popup -> raw/page/unit/. It runs E-0732's page.py with another list of people and another folder. Usage: python3 -B mock/unitpage.py [only the html: html]"""
import glob, os, re, sys, json
E = os.path.abspath(glob.glob('../E-0732-*')[0]); O = os.path.abspath('raw/page/unit'); os.makedirs(O, exist_ok=True)
s = open(E + '/page.py').read(); s = s[:s.index("T = [('a',")]
def sub(t, a, b): assert t.count(a) == 1, (t.count(a), a[:70]); return t.replace(a, b)
s = sub(s, "O = '/mnt/work/airaider/airaider-splash/pages/unit-bio'", f'O = {O!r}'); s = sub(s, "in KEEP]", "and p.get('kind') != 'captive']")
s = sub(s, "    if q in allp: return q in pids\n", "    if q in allp: return q in pids and not re.search(r'-f\\d', f)\n")   # no faces with other moods: the popup has no picture gallery
s = sub(s, "quality=84", "quality=78")
if 'html' in sys.argv:   # the pictures are packed already
    a = s.index("# first only what every page needs"); b = s.index("js = lambda d"); s = s[:a] + s[b:]
    s = re.sub(r"^open\(O \+ '/art.js'.*?; PK", "PK", s, flags=re.M); s = re.sub(r"^for f, p in zip\(PK, P\):.*\n", '', s, flags=re.M)
exec(compile(s, E + '/page.py', 'exec'), {'__file__': E + '/page.py', '__name__': 'x'})
u = open(O + '/unit.html').read()
# in the popup: no faces of the others, no buttons, no way back (the popup has its own cross), no list of what makes the Morale (point 4128)
u = sub(u, "if (!rest.on) { rest.on = 1; setTimeout(rest, 800); }", "")
W = {w['n']: w for w in json.load(open('raw/work.json'))}   # the workplaces of the mock's company (build.py), with v6's names
Q = json.JSONDecoder().raw_decode((t := open(O + '/people.js').read())[t.index('['):])[0]
for p in Q: w = W[p['n'].split()[0]]; p['work'] = w['work']; p['wn'] = w['wn']
Q[4]['traits'] = [t for t in Q[4]['traits'] if t[1] != 'Avatar'] + [['mark', 'Avatar']]; open(O + '/people.js', 'w').write('const PEOPLE = ' + json.dumps(Q, ensure_ascii=False) + ';')
import base64; J = json.load(open(glob.glob('../E-0670-*')[0] + '/where.json')); av = 'data:image/webp;base64,' + base64.b64encode(open(glob.glob('../E-0670-*')[0] + f"/raw/cut/{J['Peoples, bodies, marks / Avatar']}.webp", 'rb').read()).decode()
u = sub(u, 'title="${p.work}" aria-label="Works at the ${p.work}"', 'title="${p.wn}" aria-label="Works at the ${p.wn}"'); u = sub(u, '`<div class="bt">' if '`<div class="bt">' in u else '<div class="bt">', '<div class="bt"><button class="go">Open page</button>')
u = sub(u, '${im(`rim-tr-${k}-${slug(n)}.webp`)}${n}</span>', '${im(`rim-tr-${k}-${slug(n)}.webp`)}${({ Bandit: "Outlaw", Wanderer: "Traveler", Thug: "Outlaw" })[n] ?? n}</span>'); from PIL import Image; import io
def pic(k):   # the finished icon of a building, as small as the page shows it
    b = io.BytesIO(); m = Image.open(glob.glob('../E-0670-*')[0] + f'/raw/cut/{J[k]}.webp').convert('RGBA'); m.thumbnail((128, 128), Image.LANCZOS); m.save(b, 'WEBP', quality=88); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
X = {'rim-tr-mark-avatar.webp': av} | {'bd-' + re.sub(r'[^a-z]+', '-', n.lower().replace("'", '')) + '.webp': pic('Buildings / ' + n) for n in {w['work'] for w in W.values()}}
u = u.replace('<script src="art.js"></script>', '<script src="art.js"></script><script>Object.assign(ART, ' + json.dumps(X) + ')</script>', 1); assert 'mark-avatar.webp": "data' in u
u = u.replace('</style></head>', """#strip,#bk,.bt .rb,.ls,.ls+.ln,.pen{display:none!important}#sp,#un{pointer-events:none}.bt .go{height:54px;padding:0 24px;border-radius:9px;border:2px solid #2f2015;background:#fffaf0;color:#2f2015;font:800 23px Mw,Georgia,serif;cursor:pointer;box-shadow:0 3px 5px #0005}#g #id{bottom:36px}#g #top.top-a{bottom:30px}.rl{pointer-events:none}.at div,.s,.tg span,.chip.ico{cursor:pointer}.at div:hover,.s:hover,.tg span:hover{outline:3px solid #e0a53a;outline-offset:1px}</style></head>""", 1)
a = "addEventListener('message', e => { if (e.data?.pat)"; u = sub(u, a, """\n// a press on an attribute, a skill or a trait opens its popup in this one's place; every icon says its name (point 4121)
{ const A5 = ['Strength', 'Dexterity', 'Intelligence', 'Charisma', 'Constitution'], REN = { Bandit: 'Outlaw', Wanderer: 'Traveler', Thug: 'Outlaw' }, RA = { northerner: 'Northern human', westerner: 'Western human', easterner: 'Eastern human', southerner: 'Southern human', catkin: 'Catfolk' }, up = s => s[0].toUpperCase() + s.slice(1);
  const what = t => { const p = PEOPLE[cur], a = t.closest('.at div'), s = t.closest('.s'), i = t.closest('.tg .ic img'), g = t.closest('.tg span:not(.ic)'), ix = e => [...e.parentNode.children].indexOf(e); if (a) return ['a', A5[ix(a)]]; if (s) return ['s', p.sk[ix(s)][0]]; if (i) return ix(i) ? ['', up(p.gender)] : ['t', RA[p.race] ?? up(p.race)]; if (g) { const n = g.textContent.trim(); return ['t', REN[n] ?? n]; } };
  addEventListener('click', e => { if (e.target.closest('.go')) return tell({ page: 1 }); const w = what(e.target); if (w?.[0]) { e.stopPropagation(); tell({ open: w[0] + ':' + w[1] }); } }, true);
  addEventListener('mouseover', e => { const w = what(e.target); if (w) (e.target.closest('.at div, .s>img, .tg .ic img') ?? e.target).title = w[1]; else { const m = e.target.closest('.up .vi, .up svg'), k = e.target.closest('.lk>*'), c = e.target.closest('.chip:not(.ico)'); if (m) (m.parentNode.title = [...m.parentNode.children].indexOf(m) ? (PEOPLE[cur].kind ? 'Terror' : 'Morale') : 'Experience'); if (k) k.title = [...k.parentNode.children].indexOf(k) ? 'Level' : PEOPLE[cur].kind ? 'Thrall' : 'Merc'; if (c && !c.classList.contains('bad')) c.title = [...c.parentNode.children].indexOf(c) ? 'Wage' : 'HP'; } });
  addEventListener('keydown', e => { if (e.key === 'Escape') tell({ close: 1 }); }); }
""" + a)   # inside the page's own block of code, which hides its names
assert "tell({ open" in u
open(O + '/unit.html', 'w').write(u); os.remove(O + '/mwi.woff2') if os.path.exists(O + '/mwi.woff2') and 'mwi.woff2' not in u else None
print(len(glob.glob(O + '/p*.js')), 'packs', sum(os.path.getsize(f) for f in glob.glob(O + '/*')) // 2**20, 'MB')
