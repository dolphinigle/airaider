"""The epilogue's two lists. jobs.txt and homes.txt are the source; this checks them, writes the two sections of docs/design/epilogue.md
and the page's data. python3 build.py [check]"""
import json, os, re, sys
from collections import Counter, defaultdict
X = os.path.dirname(os.path.abspath(__file__)); DOC = X + '/../../docs/design/epilogue.md'
Z = dict(J='Northern Jarldom', T='Wolfkin Tribes', K='Western Kingdom', W='Elven Woods', D='Dragon Throne', E='Eastern Empire', H='Orc Horde', I='Southern Isles', B='Catfolk Bazaar')
SK = 'Melee Ranged Magic Spirit Leadership Negotiation Intimidation Roguery Lore Doctor Alchemy Athletics Survival Nature|Animal Handling|Cooking Mining Smithing Crafting Tailoring Artistry'
SK = [y for x in SK.split('|') for y in ([x] if x == 'Animal Handling' else x.split())]
LV = {'low': 'under 15', 'high': '15+', 'both': 'any level'}
def read(f, n):
    out, g = [], None
    for l in open(f'{X}/{f}'):
        l = l.strip()
        if not l or l[0] == '#': continue
        if l[0] == '=': g = l[2:]; continue
        p = [x.strip() for x in l.split('|')]; assert len(p) == n, l; out.append([g] + p)
    return out
JOBS = [dict(group=g, job=j, homes=h.split(', '), skills=s.split(', '), level=l) for g, j, h, s, l in read('jobs.txt', 4)]
HOMES = [dict(group=g, home=h, look=k, zones=''.join(Z) if z == '*' else z) for g, h, k, z in read('homes.txt', 3)]
assert len(SK) == 21 and len({x['job'] for x in JOBS}) == len(JOBS) and len({x['home'] for x in HOMES}) == len(HOMES)
names = {h['home'] for h in HOMES}; at = defaultdict(list)
for x in JOBS:
    assert x['level'] in LV and set(x['homes']) <= names and set(x['skills']) <= set(SK) | {'any'}, x
    for h in x['homes']: at[h].append(x['job'])
assert not names - set(at), names - set(at)
cell = {(s, b): [x for x in JOBS if s in x['skills'] and x['level'] in (b, 'both')] for s in SK for b in ('low', 'high')}
few = min(cell, key=lambda k: len(cell[k])); zn = {Z[z]: sum(z in h['zones'] for h in HOMES) for z in Z}
print(len(JOBS), 'jobs,', len(HOMES), 'homes; fewest jobs for a skill:', few, len(cell[few]), '; fewest homes in a zone:', min(zn.items(), key=lambda x: x[1]), '; homes with one job:', [h for h in names if len(at[h]) < 2])
print({k: round(sum(1 / len(x['homes']) / len(cell[c]) for c in cell for x in cell[c] if k in x['homes']) / 42 * 100, 1) for k in sorted(names)})
def where(z): return 'anywhere' if len(z) == 9 else ', '.join(Z[a] for a in z) if len(z) < 5 else 'not in ' + ', '.join(Z[a] for a in Z if a not in z)
# where the jobs come from: the 269 game jobs of the unit table, the 3,066 job names of the background stories
import glob
G = json.load(open(glob.glob(X + '/../E-0646*/repeats/rpg-jobs.json')[0])); T269 = {x['job'].lower(): x['kind'] for x in G}; ST = set()
for f in glob.glob(X + '/../E-0761*/table/jobs/*'):
    t = open(f).read()
    try: L = json.loads(t)
    except ValueError: L = [json.loads(l) for l in t.split('\n') if l.strip()]
    for x in (list(L.values()) if isinstance(L, dict) else L):
        for q in ('mw', 'mm', 'cw', 'cm'): ST |= {y.lower() for y in x.get(q, [])}
src = [l.strip() for l in open(X + '/sources.txt') if l.strip() and l[0] != '#']; mine = {x['job'] for x in JOBS}; lo = lambda j: j.replace('’', "'").lower()
WAS = dict(x.split('<') for x in src[0].split(';')); SAME = {a: b for x in src[1].split(';') for a in x.split('>')[0].split(',') for b in [x.split('>')[1]]}
assert set(WAS) <= mine and set(SAME.values()) <= mine and set(SAME) <= set(T269), (set(WAS) - mine, set(SAME.values()) - mine, set(SAME) - set(T269))
bad = [v for v in WAS.values() if v not in T269 and v not in ST]; assert not bad, bad
for x in JOBS: j = lo(x['job']); x['from'] = 'table' if j in T269 else 'stories' if j in ST else 'was ' + WAS[x['job']] if x['job'] in WAS else 'new'
FROM = Counter('plainer name' if x['from'].startswith('was') else x['from'] for x in JOBS); print(dict(FROM), 'new:', [x['job'] for x in JOBS if x['from'] == 'new'])
own = {lo(j) for j in mine}; FATE = []
for k in dict.fromkeys(T269.values()):
    n = [j for j in T269 if T269[j] == k]; FATE.append([k, len(n), sum(j in own for j in n), [f'{j} → {SAME[j]}' for j in n if j not in own and j in SAME], [j for j in n if j not in own and j not in SAME]])
print([(f[0], f[1], f[2], len(f[3]), len(f[4])) for f in FATE])
if 'check' in sys.argv: sys.exit()
def table(rows, head, line):
    t, g, n = '', None, 0
    for r in rows:
        if r['group'] != g: g = r['group']; t += f'\n**{g}**\n\n{head}\n'
        n += 1; t += line(n, r) + '\n'
    return t
s = open(DOC).read(); i, j, k = (s.index(x) for x in ('## The new jobs', '## The home types', '## The plan'))
s = s[:i] + f'''## The new jobs: FINAL (the designer, 4185: "yeah looks great")

*(Claude's.)* **{len(JOBS)} jobs,** from the lists the merc and thrall table was made with (4174): the 269 jobs of about 60 games (E-0646 `repeats/rpg-jobs.json`), the 3,066 job names of the background stories (E-0761 `table/jobs/`) and what the 38 backgrounds cover ([backgrounds.md](backgrounds.md)). Source: `jobs.txt` in {os.path.basename(X)[:6]}, written here by its `build.py`; never edit below by hand.

- **One job for one life:** boar hunter, deer hunter and wolf hunter are all a hunter.
- **Left out:** fighting for pay (they have just stopped), jobs one is born to (king, goddess), work with captives but for the prison, anything with children.
- **Suits** names the skills that can lead to the job; "any" is for everybody. **Level:** the top skill when they leave: under 15 the humble life, 15 and more the grand one.
- Every skill has at least {len(cell[few])} jobs at each level.
{table(JOBS, '| New job | Homes | Suits | Level |' + chr(10) + '|---|---|---|---|', lambda n, r: f"| {r['job']} | {', '.join(r['homes'])} | {', '.join(r['skills'])} | {LV[r['level']]} |")}
## The home types: FINAL (the designer, 4185)

*(Claude's.)* {len(HOMES)} homes. A home is on the list when it looks like no other one, jobs lead there, and a man, a woman and any people could live there. "Where" keeps a home out of zones that have no such land; every zone has at least {min(zn.values())}. Source: `homes.txt`.
{table(HOMES, '| | Home | What it looks like | New jobs there | Where |' + chr(10) + '|---|---|---|---|---|', lambda n, r: f"| {n} | {r['home']} | {r['look']} | {', '.join(at[r['home']])} | {where(r['zones'])} |")}
''' + s[k:]
open(DOC, 'w').write(s)
P = X + '/page/index.html'
if os.path.exists(P):
    d = json.dumps(dict(jobs=[[x['group'], x['job'], x['homes'], x['skills'], x['level'], x['from']] for x in JOBS], fate=FATE, stories=len(ST), homes=[[h['group'], h['home'], h['look'], where(h['zones'])] for h in HOMES], skills=SK), ensure_ascii=False)
    h = open(P).read(); h = re.sub(r'(<script id="data" type="application/json">).*?(</script>)', lambda m: m[1] + d + m[2], h, flags=re.S); open(P, 'w').write(h)
