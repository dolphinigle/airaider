"""E-0618: one thrall for each of the 28 dispositions in the table, at random. The 16 to draw come first: the 12 dispositions with the biggest shares and four captivity ones, 8 men and 8 women, 16 different tables, all nine races. No job twice until every job is used, no archetype twice. Left out: large-bulge men and looks drawn before. -> pick.json"""
import glob, json, os, random
R = random.Random(20261225); E = glob.glob('../E-0564-*')[0]; T = {}
for f in glob.glob(E + '/tables/*/rows/*.json'):
    t = f.split('/')[-3]; T.setdefault(t, []).extend(x for x in json.load(open(f)) if x['kind'] == 'thrall' and x.get('bulge') != 'large' and not glob.glob(f'{E}/raw/{t}*/{x["id"]}.png'))
DRAW = ['Enduring', 'Resigned', 'Earnest worker', 'Docile', 'Menacing', 'Devoted', 'Defiant', 'Dramatic', 'Captured noble', 'Cheerful survivor', 'Schemer', 'Cold', 'Perfectly trained', 'Content in slavery', 'Violent', 'Broken will']
ALL = sorted({x['disposition'] for v in T.values() for x in v}); REST = [d for d in ALL if d not in DRAW]; assert len(ALL) == 28 and set(DRAW) <= set(ALL), (len(ALL), set(DRAW) - set(ALL))
races = sorted({t.rsplit('-', 1)[0] for t in T})
def go():
    ra = races[:]; R.shuffle(ra); m = [r + '-man' for r in ra]; w = [r + '-woman' for r in ra]; m16, w16 = m[:8], w[1:]; first = m16 + w16; R.shuffle(first); rest = [m[8], w[0]] + R.sample(first, 10); out = []; jobs = []; fam = set()
    if sum(t.endswith('-man') for t in rest) != 6: return None
    for d, t in zip(DRAW + REST, first + rest):
        c = [x for x in T[t] if x['disposition'] == d and x['archetypeFamily'] not in fam and (x['group'] not in jobs if len(set(jobs)) < 21 else jobs.count(x['group']) < 2)]
        if not c: return None
        x = R.choice(c); jobs.append(x['group']); fam.add(x['archetypeFamily']); out.append(dict(table=t, id=x['id'], draw=d in DRAW, row=x))
    return out
for n in range(400000):
    o = go()
    if o: break
else: raise SystemExit('no pick')
json.dump(o, open('pick.json', 'w'), indent=1, ensure_ascii=False); print('try', n)
for x in o: r = x['row']; print('DRAW' if x['draw'] else '    ', r['disposition'], '|', x['table'], x['id'], '|', r['name'], '|', r['body'], '|', r['clothesKind'], r['ragsCut'] or r['clothingFamily'], '|', r['restraintWeight'], '|', r['twist'], '| carries', r['jobPiece'])
