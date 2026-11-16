# E-0359 deal: the fixed fields of the 378 thrall rows (D-0861), dealt from the E-0354 merc tables' own quotas and
# archetype mix, so each thrall table keeps its race's leanings. Writers fill the people; they may swap a whole body
# bundle or a whole temperament bundle between two rows of one table (counts stay), nothing else.
#   python3 deal.py  ->  deal.json
import json, glob, os, random, collections
here = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(here)
E54 = glob.glob(os.path.join(X, 'E-0354-*'))[0]; E58 = glob.glob(os.path.join(X, 'E-0358-*'))[0]
Q = json.load(open(os.path.join(E54, 'quotas-v4.json')))
TEMP = {k: v for k, v in json.load(open(os.path.join(E58, 'temperaments.json'))).items() if not k.startswith('_')}
rnd = random.Random(359)
N = 21
RACES = ['northerner', 'westerner', 'easterner', 'southerner', 'elf', 'catkin', 'wolfkin', 'orc', 'dragonkin']
COMBAT = [('melee', 'Melee'), ('ranged', 'Ranged'), ('magic', 'Magic'), ('spirit', 'Spirit')]
WORK = [(k['key'], k['skill']) for k in Q['keys'] if k['class'] == 'Work']
A2T = {a: t for t, v in TEMP.items() for a in v['archetypes']}
# merc archetype families that are not one of the 134 archetypes, read by meaning
A2T.update({'stoic warrior': 'Enduring', 'earnest hard worker': 'Earnest worker', 'golden himbo': 'Docile', 'jaded cynic': 'Resigned',
            'bishop cynic': 'Resigned', 'strict disciplinarian': 'Earnest worker', 'gruff grump': 'Resentful', 'hot-blooded hero': 'Defiant',
            'smiling schemer': 'Schemer', 'lazy / laid-back': 'Unruffled', 'innocent sweetheart': 'Devoted', 'sly rogue': 'Schemer',
            'holy saint': 'Serene', 'sadistic villain': 'Menacing', 'genius scientist': 'Earnest worker', 'strict perfectionist': 'Earnest worker',
            'idol / diva': 'Dramatic', 'craftsman': 'Earnest worker', 'ancient sage': 'Serene', 'lazy slacker': 'Unruffled',
            'divine entity': 'Captured noble', 'hero otaku': 'Earnest worker'})
CUT = {'revealing': 'open', 'skimpy': 'bare', 'skintight': 'fitted', 'non-revealing, body-hugging': 'fitted', 'uniform, body-hugging': 'fitted'}

def scale(counts, n=N):
    """largest remainder: counts (of 45) -> counts of n, same total n"""
    tot = sum(counts.values()); raw = {k: v * n / tot for k, v in counts.items()}
    out = {k: int(v) for k, v in raw.items()}
    for k in sorted(raw, key=lambda k: raw[k] - out[k], reverse=True)[: n - sum(out.values())]: out[k] += 1
    return {k: v for k, v in out.items() if v}

def bag(counts):
    b = [k for k, v in counts.items() for _ in range(v)]; rnd.shuffle(b); return b

rows = {}
for race in RACES:
    for g in ['man', 'woman']:
        t = f'{race}-{g}'; merc = json.load(open(os.path.join(E54, 'table', t + '.json'))); q = Q['tables'][t]
        keys = COMBAT + WORK
        body = bag(scale(q['body']))
        cut = bag(scale(collections.Counter(CUT.get(k, 'covered') for k, v in q['clothing'].items() for _ in range(v))))
        fam = collections.Counter(r['archetype_family'] for r in merc)
        arch = scale(fam)
        # at most 3 rows of one family in a table (E-0208's 6 of 45, scaled)
        while max(arch.values()) > 3:
            k = max(arch, key=arch.get); arch[k] -= 1
            spare = [f for f in fam if arch.get(f, 0) < 3 and f != k]; arch[max(spare, key=lambda f: fam[f] - arch.get(f, 0) * 45 / N)] = arch.get(max(spare, key=lambda f: fam[f] - arch.get(f, 0) * 45 / N), 0) + 1
        arch = bag(arch)
        hmin, hmax = min(r['height_cm'] for r in merc), max(r['height_cm'] for r in merc)
        heavy = [i for i, b in enumerate(body) if b in ('bara', 'musclegut', 'bear')]
        hunks = [i for i, b in enumerate(body) if b == 'hunk']
        bulge = set()
        if g == 'man':
            rnd.shuffle(heavy); rnd.shuffle(hunks)
            bulge = set(heavy[: round(len(heavy) / 3)]) | set(hunks[:1])
        extra = {}
        if race in ('northerner', 'westerner', 'easterner', 'southerner'):
            her = collections.Counter(r['heritage'] for r in merc); extra['heritage'] = bag(scale(her))
        if race == 'southerner':
            # skin follows heritage: Mediterranean rows are the olive ones (E-0354 brief)
            sk = scale(collections.Counter(r['skin'] for r in merc)); nmed = extra['heritage'].count('mediterranean')
            sk['olive'] = nmed; rest = N - nmed; other = scale({k: v for k, v in collections.Counter(r['skin'] for r in merc).items() if k != 'olive'}, rest)
            pool = bag(other); extra['skin'] = [('olive' if h == 'mediterranean' else pool.pop()) for h in extra['heritage']]
        if t == 'northerner-man':
            extra['body_hair'] = bag(scale(q['body_hair']))
        fur = bag(scale(collections.Counter(r['furry'] for r in merc)))
        for i, (k, label) in enumerate(keys):
            a = arch[i]; temp = A2T[a]
            r = dict(id=f'{t}/{k}', race=race, gender=g, key=k, skill=label, cls=label if (k, label) in COMBAT else 'Work',
                     height_range=[hmin, hmax], body=body[i], furry=fur[i], archetype_family=a, temperament=temp,
                     rags_cut=cut[i])
            if g == 'man': r['bulge'] = 'large' if i in bulge else 'none'
            for f, vals in extra.items(): r[f] = vals[i]
            rows[r['id']] = r

# every temperament on at least FLOOR rows (Masochistic and Fearful have no merc family behind them): rows move from the
# largest temperaments, one per table per temperament, and take one of the target temperament's own archetypes
FLOOR = 8
cnt = collections.Counter(r['temperament'] for r in rows.values())
for temp in sorted(TEMP, key=lambda t: cnt[t]):
    tabs = sorted({r['id'].split('/')[0] for r in rows.values()}); rnd.shuffle(tabs)
    for t in tabs:
        if cnt[temp] >= FLOOR: break
        if any(r['temperament'] == temp for r in rows.values() if r['id'].startswith(t + '/')): continue
        big = max((x for x in cnt if cnt[x] > 20), key=cnt.get, default=None)
        if not big: break
        cand = [r for r in rows.values() if r['id'].startswith(t + '/') and r['temperament'] == big]
        if not cand: continue
        r = rnd.choice(cand); cnt[big] -= 1; cnt[temp] += 1
        r['temperament'] = temp; r['archetype_family'] = rnd.choice(TEMP[temp]['archetypes']); r['moved_from'] = big

# restraint weight by temperament, the D-0863/D-0864 shares, largest remainder over all rows of a temperament
by_t = collections.defaultdict(list)
for r in rows.values(): by_t[r['temperament']].append(r)
for temp, rs in by_t.items():
    w = bag(scale(TEMP[temp]['restraints'], len(rs)))
    for r, x in zip(rs, w): r['weight'] = x

# restraint pieces (D-0861, D-0863): light = one piece, a collar or cuffs, no chain; middle = chained or roped wrists, a collar half the time;
# heavy = fetters plus one more piece, a collar most of the time. Collars loose and low, iron or hide; chains on a collar only middle/heavy;
# broken chains for the struggling kinds; a front ring as a deliberate pick on about 15% of collars, never on a Charmer, Obsessive or Devoted in bare or open rags.
STRUGGLE = {'Defiant', 'Menacing', 'Resentful'}
for r in rows.values():
    w, temp = r['weight'], r['temperament']; p = []
    collar = None
    if w == 'light':
        if rnd.random() < .5: collar = {}
        else: p.append(rnd.choice(['iron manacles at both wrists, unchained', 'rough hide cuffs at both wrists, unchained', 'one iron cuff at an ankle, unchained']))
    elif w == 'middle':
        p.append(rnd.choice(['iron manacles at the wrists joined by a short chain', 'iron manacles at the wrists joined by a short chain', 'wrists bound in front with rope', 'hide cuffs at the wrists tied together with cord']))
        if rnd.random() < .5: collar = {}
    elif w == 'heavy':
        p.append('iron fetters at both ankles joined by a short chain')
        p.append(rnd.choices(['iron manacles at the wrists joined by a short chain', 'a heavy chain wound once round the waist', 'an iron ball on a chain at one ankle', 'a heavy wooden block locked round one ankle'], [45, 25, 18, 12])[0])
        if rnd.random() < .7: collar = {}
    if collar is not None:
        collar['material'] = rnd.choices(['iron', 'hide'], [65, 35])[0]
        collar['chain'] = 'none'
        if w in ('middle', 'heavy') and collar['material'] == 'iron' and rnd.random() < .3:
            collar['chain'] = 'broken' if temp in STRUGGLE and rnd.random() < .6 else 'hanging'
        ring_ok = not (temp in ('Charmer', 'Obsessive', 'Devoted') and r['rags_cut'] in ('bare', 'open'))
        collar['front'] = 'ring' if ring_ok and collar['material'] == 'iron' and rnd.random() < .2 else 'plain'
    if w in ('middle', 'heavy') and temp in STRUGGLE and any('chain' in x for x in p) and rnd.random() < .3:
        p = [x.replace('joined by a short chain', 'with the chain between them snapped, broken links trailing') if 'manacles' in x else x for x in p]
    r['pieces'] = p; r['collar'] = collar or 'none'
    if temp == 'Masochistic': r['persona_word'] = 'hardy toiler'

json.dump(rows, open(os.path.join(here, 'deal.json'), 'w'), indent=1, ensure_ascii=False)
C = lambda f: collections.Counter(str(r[f]) if not isinstance(r[f], dict) else r[f]['material'] for r in rows.values())
print(len(rows), 'rows'); print('weight', C('weight')); print('temperament', C('temperament').most_common())
print('collars', sum(r['collar'] != 'none' for r in rows.values()), 'rings', sum(r['collar'] != 'none' and r['collar']['front'] == 'ring' for r in rows.values()),
      'collar chains', collections.Counter(r['collar']['chain'] for r in rows.values() if r['collar'] != 'none'))
print('cut', C('rags_cut')); print('bulge', collections.Counter(r.get('bulge') for r in rows.values()))
