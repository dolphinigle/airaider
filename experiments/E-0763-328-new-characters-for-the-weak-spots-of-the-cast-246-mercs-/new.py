"""E-0763: the concept table of the new characters, one line a person, made the way of E-0564 and E-0707 (unit-art.md quoted whole, Opus at medium writes a table side by side, code only counts, readers look for repeats).
  python3 -B new.py draft TABLE     tables/TABLE.json: mercs, then thralls; two mending rounds on what code finds
  python3 -B new.py review TABLE    the side by side read against the whole table (Opus medium); those lines made new
  python3 -B new.py cross man|woman [2]   all nine races, by job and by archetype (Opus low); those lines made new, table by table. 2: only pairs that touch a line changed since
  python3 -B new.py grade [TABLE..] does the new one suit whom it was made for, and is the group better off? (the grader of tools/look-likes) -> grades.json
  python3 -B new.py weak            grades.json: who is not at least a 3 for their own archetype is made new
  python3 -B new.py check           code's rules over all 18 tables, bodies and clothes against the plan
DRY=FILE writes the next prompt to FILE and stops. At most three calls at once (combat.py's slots)."""
import collections as C_, concurrent.futures as cf, glob, json, os, re, sys, time
ME = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1:]; TAB = next((a for a in A[1:] if '-' in a), 'elf-man')
if len(A) > 1 and A[0] == 'cross': TAB = 'elf-' + A[1]
ROOT = os.path.abspath(ME + '/../..'); sys.path[:0] = [ROOT + '/tools/look-likes', glob.glob(ME + '/../E-0707-*')[0]]
sys.argv = ['combat.py', 'x', TAB]; import combat as K; U = K.U; import likes as L
RACES = 'northerner westerner easterner southerner elf orc wolfkin catkin dragonkin'.split(); PLACES = json.load(open(ME + '/places.json')); BODY = json.load(open(ME + '/bodies.json')); CLOTH = json.load(open(ME + '/clothing.json')); G = L.groups()
WHO = {'merc': {a['name']: a['who'] for a in L.ARCH}, 'thrall': {d['name']: d['who'] for d in L.DISP}}
COL = {'merc': ['id', 'for', 'who', 'family', 'nature', 'face', 'body', 'clothing', 'colours', 'variant', 'look', 'mark'], 'thrall': ['id', 'for', 'who', 'family', 'nature', 'face', 'body', 'clothing', 'colours', 'restraint', 'keepsake', 'look', 'variant', 'before']}
def at(t):
    """everything below works on one table at a time"""
    global T, RACE, GEN; T = t; RACE, GEN = t.split('-'); U.T = K.T = t; U.RACE = K.RACE = RACE; U.GEN = K.GEN = GEN; U.HUM = K.HUM = RACE in U.B.HUMAN; U.RW = K.RW = U.RN.get(RACE, RACE)
fileof = lambda t: f'{ME}/tables/{t}.json'
def drafts(t): return json.load(open(fileof(t))) if os.path.exists(fileof(t)) else {}
def keep(t, d): json.dump(d, open(fileof(t), 'w'), indent=0, ensure_ascii=False)
def slots(t, kind):
    """[(id, place)]: the next free number of each group"""
    out = []
    for p in PLACES:
        if p['group'].split('/')[0] != t or p['kind'] != kind: continue
        g = p['group'].split('/')[1]; base = {'thrall-melee-natural-or-beast': 'thrall-natural-weapons'}.get(g, g); n = max([len(G[p['group']])] + [int(i.rsplit('-', 1)[1]) for i, _ in G[p['group']] if i.split('/')[1].rsplit('-', 1)[0] == base]) + 1; out.append((f'{base}-{n}', p))
    return out
PL = {f'{t}/{i}': p for r in RACES for t in (f'{r}-man', f'{r}-woman') for k in COL for i, p in slots(t, k)}
TABLES = [f'{r}-{g}' for g in ('man', 'woman') for r in RACES]
def bodies(t, kind):
    """the table's body plan split between its mercs and thralls"""
    import plan; b = BODY[t]; nt = len(slots(t, 'thrall')); th = dict(zip(b, map(int, plan.largest(list(b.values()), nt)))) if nt else {}; return {k: v for k, v in ((x, (th.get(x, 0) if kind == 'thrall' else n - th.get(x, 0))) for x, n in b.items()) if v}
sys.path.insert(0, ME)
def nobulge(s):
    """the brief without the bulge: it is not mine to write (unit-art.md section 3); those men are listed for the designer"""
    return '\n'.join(l if not re.search('bulge', l, re.I) else ' '.join(p for p in re.split(r'(?<=[.;:)])\s', l) if not re.search('bulge', p, re.I)) for l in s.split('\n') if not re.match(r'(- |\| )\*\*(Bulge|When a session)', l))
def system(kind):
    s = nobulge(U.system(kind)); return re.sub(r'\| \*\*Bodies\*\* \|.*', '', s) + '\n\nWHAT EACH BODY LOOKS LIKE (the locked definitions; the numbers you are given come from the locked shares):\n' + re.sub(r'(?s)^.*?(?=## Women)', '', nobulge(open(ROOT + '/docs/design/body-types.md').read()))
short = lambda i, r: f'{i} | {r["archetypeFamily"]} | {r["twist"]} | {r["body"]} | {r["clothingFamily"] or "rags"}: {r["clothes"][:170]} | {r["variant"]} | {r["face"][:110]}'
line = lambda x: ' | '.join(str(x[c]) for c in COL['merc' if 'mark' in x else 'thrall'])
kindof = lambda x: 'merc' if 'mark' in x else 'thrall'
famof = lambda x: x['clothing'].split(':')[0].strip().lower().replace('armoured', 'armored')
def job(p): g = p['group'].split('/')[1].removeprefix('thrall-'); return U.RAW({**K.HOW}.get(g, '') and f'{K.NAME.get(g, g)}: {K.HOW[g]}' or g)
def sibs(p, kind):
    """the finished looks of the same job on the other side (thralls for a merc, mercs for a thrall)"""
    t, g = p['group'].split('/'); o = f'{t}/thrall-{g}' if kind == 'merc' else f'{t}/{g.removeprefix("thrall-")}'; return G.get(o, [])
def twins(t, p):
    """the same job in the other races of this gender: finished and new"""
    g = p['group'].split('/')[1]; out = []
    for r in RACES:
        u = f'{r}-{t.split("-")[1]}'
        if u == t: continue
        out += [f'    {r}: {x["archetypeFamily"]}; {x["twist"]} {x["clothes"][:90]}; {x["variant"]}' for _, x in G.get(f'{u}/{g}', [])] + [f'    {r}, new: {x["family"]}; {x["who"]} {x["clothing"]}; {x["variant"]}' for i, x in drafts(u).items() if PL[f'{u}/{i}']['group'].split('/')[1] == g]
    return out
def scene(t, ids):
    """who is there already, and the empty places"""
    R = [x for k, v in G.items() if k.startswith(t + '/') for x in v]; d = drafts(t); out = ['THE FINISHED MERCENARIES of this table, who all stay:'] + [short(i.split('/')[1], r) for i, r in R if r['kind'] == 'merc'] + ['\nTHE FINISHED THRALLS of this table, who all stay:'] + [short(i.split('/')[1], r) for i, r in R if r['kind'] == 'thrall']
    if any(i not in ids for i in d): out += ['\nNEW PEOPLE ALREADY ADDED to this table, who stay:'] + [line(x) for i, x in d.items() if i not in ids]
    out.append('\nTHE EMPTY PLACES. Each new person is made FOR one personality that nobody in the group suits:')
    for i in ids:
        p = PL[f'{t}/{i}']; k = p['kind']; W = WHO[k]; w = L.SHARES.get(p['add']) if k == 'thrall' else None
        out.append(f'- {i} ({job(p)}). FOR: {p["add"]} ("{W[p["add"]]}"). Only if no believable, attractive person of this race can be that, one of these instead: ' + '; '.join(f'{o} ("{W[o]}")' for o in p['or_']) + f'. Others nobody here suits, who may see themselves in this person too: {", ".join([h for h in p["helps"] if h != p["add"]][:8])}.'
                   + (f' Restraints of this disposition, in 100: none {w[0]}, light {w[1]}, middle {w[2]}, heavy {w[3]}.' if w else '') + '\n  In this group already, whose archetype families, weapons and outfits are taken: ' + '; '.join(f'{r["archetypeFamily"]}, {r["body"]}, {r["variant"]}, {r["clothingFamily"] or "rags"}' + (f', {r["disposition"]}, {r["restraintWeight"]} restraint' if k == 'thrall' else '') for _, r in G[p['group']]) + '.'
                   + (f' Families taken by the {"thralls" if k == "merc" else "mercenaries"} of the same job: {", ".join(r["archetypeFamily"] for _, r in sibs(p, k))}.' if sibs(p, k) else '') + '\n  The same job in the other races (be nobody\'s twin):\n' + U.RAW('\n'.join(twins(t, p))))
    return '\n'.join(out)
def cols(kind):
    c = [x.strip() for x in U.cols('merc').split(' | ')]; look = c[8]; who = re.sub(r' \("[^"]*"\)', '', c[1]).split('; no incident')[0].replace('one simple, warm sentence', 'one simple sentence')
    o = ['id', 'for: the archetype this person is for, exactly as given' if kind == 'merc' else 'for: the disposition this person is for, exactly as given', re.sub(r'^who.*?:', 'who:', who) + '; the personality shows in it; no incident, quirk, odd detail, pet name or joke', 'archetype family, exactly as in the pool, the one nearest to this person', 'nature: three to five plain traits, the personality this person is for first', 'face: the usual expression, in 3 to 8 words, that shows that personality', 'body']
    if kind == 'merc': o += ['clothing family, exactly as listed: the outfit idea in 8 to 16 words, a garment, its cut, one accent', 'three colours, each "name #rrggbb"', 'weapon, tool or magic variant, a few words', look, 'bold mark, "<kind>: a few words", or -']
    else: o += ['"rags, <cut>: idea" or "worn-out, <clothing family>: idea", 8 to 16 words', 'three colours, each "name #rrggbb"', 'restraint weight (none, very light, light, middle, heavy): the pieces in a few words (weight alone for none)', 'keepsake or -', look.replace('; dress culture', ''), 'the weapon, tool of magic, spirit or animal, a few words', 'before: the old life in 4 to 10 plain words, opening with A or An']
    return ' | '.join(o)
def guide(t, kind, n):
    q = U.shares(max(n, 10), kind) if n < 10 else U.shares(n, kind)  # a few people cannot hold every people of a race
    if n < 10: q = re.sub(r'(?m)^(Heritage|Skin|Body hair): .*', lambda m: m.group(0) + f' (that is for ten; you make {n}: choose among them, no two alike where it can be)', q)
    fam = q[q.index('Archetype families, the pool'):]; fam = re.sub(r'(?m)^(- [^:\n]+?) [\d.]+:', r'\1:', fam).replace(', with about how many looks,', ' (popular ones may come often, none more than twice here),'); out = ['Bodies, exactly these: ' + U.say(bodies(t, kind)) + '. Give each to the place and person it suits best.', 'Clothes, close to these: ' + '; '.join(f'{k} {v}' for k, v in CLOTH[t][kind].items()) + '.']
    out += [l for l in q.split('\nArchetype families')[0].splitlines() if re.match(r'(Heritage|Skin|Body hair|Hair:|Head hair)', l)]
    if U.HUM and kind == 'merc': out.append(f'Dress culture: {U.B.OWN[RACE]} on about {round(.55 * n)} of the {n}; the others each in another culture\'s dress, as a traveller, an exile or a fashion, the face still of their own people.')
    if RACE in K.KIN and GEN == 'man': out.append('Kinds of animal, colours, heads and tails: from the agreed mix of section 3, each new man another one than his neighbours. ' + ('Horned dragons here, no crocodile and no T-rex. ' if RACE == 'dragonkin' else 'All furry anthros. ') + 'Nobody new is mature.')
    if kind == 'merc': out.append('Bold marks: none, write -. The new women have no scar, nick or tattoo; earrings are fine.' if GEN == 'woman' else f'Bold marks: at most {max(1, round(n * .066))} of these men has one (a damaged eye, a big face scar, a big body scar, tattoos), healed and striking; the rest -.')
    else: out.append('A keepsake on about a third; - for the others.')
    return '\n'.join(out + [fam])
RULES = ('WHO THEY ARE. The personality named for the place comes first: somebody who sees this person for one second, the face, the way of dressing, the plain sentence, says "that is a {x}". It is a personality, never a costume or a job, and never softened until it could be anybody. A dark, cowardly, greedy, vain or weak one is still somebody players love to have: attractive, with style, a villain with charm or a coward one wants to hug. '
         'Then ask how such a person came to this work, and what they would really wear and carry for it. The job shows at a glance. Each race has its own take on a job. Inside a group everybody is another archetype family, silhouette, outfit and weapon or tool variant.\n'
         'Everyone is a grown, attractive adult, hot but safe for work. Plain, concrete words, never clever or cheesy. Nobody changes shape into an animal, nobody rides, no children and no young animals in any word, no real religion. Nothing that draws a second person or writing: no portrait, mirror, puppet of life size, playing cards, clock or sign.')
BAD = K.BADW + r'|\b(leather)\b(?=.*restraint)'
def parse(txt, kind, want):
    out = {}
    for l in txt.replace('\\|', '|').splitlines():
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) == len(COL[kind]) and c[0] in want: x = dict(zip(COL[kind], c)); x = {k: re.sub(rf'^{k}:\s*', '', v, flags=re.I) for k, v in x.items()}; x['for'] = x['for'].strip('"'); 'before' in x and x.update(before=re.sub(r'^before:\s*', '', x['before'])); out[c[0]] = x
    return out
MERCS = {}
def pals(t):
    if t not in MERCS: MERCS[t] = [(i, r['palette'], r['group']) for k, v in G.items() if k.startswith(t + '/') for i, r in v if r['kind'] == 'merc']
    return MERCS[t]
def report(t, d, full=True):
    """what code sees in the new lines of a table: [(id or '', text)]"""
    at(t); bad = []; add = lambda i, s: bad.append((i, f'{i}: {s}' if i else s)); pool = {x['family'] for x in U.MIX['archetypes'][GEN]['families']}; new = {k: [x for x in d.values() if kindof(x) == k] for k in COL}
    for i, x in d.items():
        p = PL[f'{t}/{i}']; k = p['kind']; S = G[p['group']]; O = sibs(p, k)
        if x['for'] not in [p['add']] + p['or_']: add(i, f'"for" is "{x["for"]}", not one of the archetypes given')
        if x['family'] not in pool: add(i, f'"{x["family"]}" is not a family of the pool (name one exactly)')
        for (j, r), w in [(s, 'a look of the same group') for s in S] + [(s, 'the other side of the same job') for s in O]:
            if x['family'] == r['archetypeFamily']: add(i, f'the archetype family {x["family"]} is taken by {j}, {w}')
            if x['variant'].lower() == r['variant'].lower(): add(i, f'the weapon or tool "{x["variant"]}" is taken by {j}')
        c = sum(any(r['archetypeFamily'] == x['family'] for _, r in G.get(f'{r_}-{GEN}/{p["group"].split("/")[1]}', [])) for r_ in RACES if r_ != RACE)
        if k == 'merc' and c >= 3: add(i, f'{c} other races already have a {x["family"]} in this job, three is the most')
        if (n := sum(r['body'] == x['body'] for _, r in S)) > (2 if k == 'merc' else 1) : add(i, f'{n} looks of the group are {x["body"]} already: swap the body with another new person of the table')
        if k == 'merc' and sum(r['clothingFamily'] == famof(x) for _, r in S) > 1: add(i, f'two looks of the group already wear {famof(x)}: swap the clothing family with another new person')
        P = U.pal(x['colours'])
        if len(P) != 3: add(i, 'needs three colours, each a name and a hex')
        elif k == 'merc':
            near = [(round(U.dist(P, q)), j) for j, q, _ in pals(t) if U.dist(P, q) < 35] + [(round(U.dist(P, U.pal(y['colours']))), y['id']) for y in new['merc'] if y['id'] != i and len(U.pal(y['colours'])) == 3 and U.dist(P, U.pal(y['colours'])) < 35]
            for r_ in RACES:
                if r_ != RACE: near += [(round(U.dist(P, q)), j) for j, q, g in pals(f'{r_}-{GEN}') if g == p['group'].split('/')[1] and U.dist(P, q) < 30]
            if near: add(i, f'the colour scheme is too near {", ".join(j for _, j in sorted(near)[:3])}: another scheme')
        if k == 'thrall':
            w = U.famof(x['restraint']); sh = L.SHARES.get(x['for'], (25,) * 4)
            if w not in L.WEIGHT: add(i, f'restraint weight "{w}"')
            elif not sh[L.WEIGHT[w]]: add(i, f'a {x["for"]} thrall never has {w} restraint')
            if not re.match('(A|An|The) ', x['before']): add(i, '"before" opens with A or An')
            if re.search('leather', x['restraint'], re.I): add(i, 'no "leather" in a restraint: rawhide or rough hide')
        if famof(x) not in U_CLOTH[k]: add(i, f'clothing family "{famof(x)}" is not on the list')
        if (m := re.search(K.BADW, line(x), re.I)): add(i, f'the word "{m.group(0)}"')
        if re.search('bulge|crotch', line(x), re.I): add(i, 'no word about the bulge')
        if not 8 <= len(x['who'].split()) <= 21: add(i, f'the sentence has {len(x["who"].split())} words, 9 to 18 wanted')
        if GEN == 'woman' and x.get('mark', '-') not in ('-', ''): add(i, 'a mark; the new women have none')
        if x['body'] == 'slender' and GEN == 'man' and RACE not in ('elf', 'northerner', 'westerner', 'easterner', 'southerner'): add(i, 'a slender man is an elf or a human')
    for k in COL:
        L_ = new[k]
        if not full or not L_: continue
        want = bodies(t, k); have = C_.Counter(x['body'] for x in L_)
        if (o := [f'{b} {have[b]} (must be {want.get(b, 0)})' for b in sorted(set(want) | set(have)) if have[b] != want.get(b, 0)]): add('', f'{k} bodies: ' + ', '.join(o))
        want = CLOTH[t][k]; have = C_.Counter(map(famof, L_))
        if (o := [f'{b} {have[b]} (guide {want.get(b, 0)})' for b in sorted(set(want) | set(have)) if abs(have[b] - want.get(b, 0)) > 1]): add('', f'{k} clothes off the guide: ' + ', '.join(o))
    for f, c in C_.Counter(x['family'] for x in d.values()).items():
        if c > 2: add('', f'{c} new people with the family {f}: ' + ', '.join(i for i, x in d.items() if x['family'] == f) + '; two at most')
    old = {r['twist'].lower() for v in G.values() for _, r in v}
    for f in ('who', 'before', 'variant'):
        c = C_.Counter(x[f].lower() for x in d.values() if f in x); [add(i, f'the same {f} as another new person') for i, x in d.items() if f in x and c[x[f].lower()] > 1]
    [add(i, 'the sentence stands in the finished table already') for i, x in d.items() if x['who'].lower() in old]
    return bad
U_CLOTH = {k: set().union(*(CLOTH[t][k] for t in CLOTH)) | {famof({'clothing': r['clothingFamily']}) if k == 'merc' else ('worn-out, ' + r['clothingFamily'] if r['clothingFamily'] else 'rags, ' + (r.get('ragsCut') or 'open')) for v in G.values() for _, r in v if r['kind'] == k} for k in COL}
def call(kind, msg, want, all_=True):
    txt, tok = U.ask(system(kind), msg, effort='medium'); c = parse(txt, kind, set(want)); miss = [i for i in want if i not in c]; open(f'{ME}/raw/{T}-{kind}-{int(time.time())}.txt', 'w').write(txt); assert c and not (all_ and miss), (miss[:5], txt[-300:]); return c
def mend(t, kind, msg, ids, c, rounds=2):
    """the lines of `ids` go back to the writer with what code found, twice at most"""
    for _ in range(rounds):
        d = drafts(t) | c; bad = [s for i, s in report(t, d) if not i and (s.startswith(kind) or 'family' in s) or i in ids]
        if not bad: break
        print(t, kind, len(bad), 'to mend:', *bad, sep='\n  ', flush=True)
        c.update(U.tries(lambda: call(kind, msg + '\n\nTHE LINES YOU WROTE:\n' + '\n'.join(line(c[i]) for i in ids) + '\n\nTHE COUNT CHECK FOUND (only your new lines can change):\n' + '\n'.join('- ' + b for b in bad) + '\n\nFix these, changing as few lines as you can and keeping every person a real person, never a swapped label. Bodies and clothing families are swapped between two of your people. Reply with only the changed lines, whole, in the same form.', ids, False), f'{t} {kind} mend'))
    keep(t, drafts(t) | c); left = [s for i, s in report(t, drafts(t)) if not i or i in ids]; print(t, kind, 'left:', *left, sep='\n  ', flush=True)
def draft(t):
    for kind in COL:
        at(t); ids = [i for i, _ in slots(t, kind) if i not in drafts(t)]; n = len(ids)
        if not n: continue
        msg = (f'NEW PEOPLE FOR A FINISHED TABLE: {U.RW} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "combat thralls (captives who fight for the crowd in the arena)"}. {n} are to be made. Nobody finished changes.\n\n' + scene(t, ids) + f'\n\nFOR THE {n} NEW PEOPLE, so that the whole table keeps its approved mix:\n' + guide(t, kind, n) + '\n\n' + RULES.replace('{x}', 'yandere, or a miser' if kind == 'merc' else 'Snitch, or a Violent one')
               + '\n\nThis is the concept table: one short line a person. Think of the person first: who is this, why would a player love to have ' + ('him' if GEN == 'man' else U.RAW('her')) + ', what is seen first? Give each a build, face, hair, outfit, colours and manner that nobody in the lists has: read every new line against its group, against the same job in the other races, against its archetype family anywhere in the table, against the outfits of both lists, and against the other new lines. Then check the bodies and clothes against the numbers, fix what is off, and write the final lines and nothing after them.\n\n'
               + f'One line per person, in the order of the places, {len(COL[kind])} fields split by " | ", no header, no table rules, no bold:\n{cols(kind)}')
        mend(t, kind, msg, ids, U.tries(lambda: call(kind, msg, ids), f'{t} {kind} draft {n}'))
LOCK = json.load(open(ME + '/pilot/lines.json')) if os.path.exists(ME + '/pilot/lines.json') else {}  # the drawn pilot: their lines stay
def remake(t, N, what):
    """{id: note}: those lines made new"""
    for kind in COL:
        at(t); d = drafts(t); ids = [i for i in d if i in N and kindof(d[i]) == kind and f'{t}/{i}' not in LOCK]
        if not ids: continue
        msg = (scene(t, ids) + f'\n\nTHESE NEW LINES ARE MADE AGAIN, each with what is wrong:\n' + '\n'.join(line(d[i]) + '\n  note: ' + N[i] for i in ids) + '\n\n' + RULES.replace('{x}', 'yandere, or a miser' if kind == 'merc' else 'Snitch, or a Violent one') + '\n\n' + re.search(r'Archetype families, the pool.*', guide(t, kind, len(ids)), re.S).group(0)
               + f'\n\nWrite these lines new, as each note asks. Keep the body and the clothing family, so the counts hold. Where only the outfit repeats, keep the person. A new person is still for the same {"archetype" if kind == "merc" else "disposition"}, with another idea, face, outfit and weapon or tool. Read the new lines against each other and the lists.\nReply with only these {len(ids)} lines, whole, {len(COL[kind])} fields split by " | ", no header, no bold:\n{cols(kind)}')
        c = U.tries(lambda: call(kind, msg, ids), f'{t} {what} {len(ids)} {kind}'); [print(' ', t, i, '|', d[i]['who'], '\n     ->', c[i]['who'], '|', c[i]['clothing']) for i in ids]; mend(t, kind, msg, ids, c, 1)
def notes(txt, ok): return {y['id']: y['note'] for y in U.P_lines(txt) if y.get('id') in ok and y.get('note')}
def review(t):
    at(t); f = f'{ME}/tables/{t}.review.json'; d = drafts(t); assert len(d) == len(slots(t, 'merc')) + len(slots(t, 'thrall')), (t, len(d))
    if not os.path.exists(f):
        msg = (scene(t, list(d)) + '\n\nTHE NEW PEOPLE, one line each:\n' + '\n'.join(line(x) for x in d.values()) + '\n\nYou are the last reader before the designer sees these. Read each new line against the finished people and the other new ones. ' + U.SAME
               + f'- PERSONALITY: the line does not show at a glance the archetype or disposition it is for, or shows it softened until it could be anybody.\n- JOB: the weapon, tool or trade does not show, or the person makes no sense in it.\n- APPEAL: somebody a player would not want to have: dull, ugly, a joke.\n- BODY: a build that does not fit the race, the person or the way of fighting.\n\n{RULES.replace("{x}", "yandere")}\n\nName every new line that has one of these faults, and only those; a shared theme is no repeat. Reply with one JSON object per line to change, each on ONE line: {{"id", "note": what is wrong (the other id, if it repeats) and what it becomes instead, in 10 to 40 words, concrete; say "same person" when only the outfit changes}}. Then one last line: END')
        def go(): txt, _ = U.ask(system('merc'), msg, effort='medium'); assert 'END' in txt[-200:], 'no END'; return notes(txt, d)
        N = U.tries(go, f'{t} review'); json.dump(N, open(f, 'w'), indent=1, ensure_ascii=False); print(t, len(N), 'to change of', len(d), *(f'\n  {i} | {n}' for i, n in N.items()), flush=True)
    if not os.path.exists(f + '.done'): remake(t, json.load(open(f)), 'review'); open(f + '.done', 'w').write('')
def cross(gen, rnd=''):
    at('elf-' + gen); f = f'{ME}/raw/cross-{gen}{rnd}.json'; snap = f'{ME}/raw/cross-{gen}-lines.json'; was = json.load(open(snap)) if rnd else {}; TS = [f'{r}-{gen}' for r in RACES]
    R = [{'key': f'{t.split("-")[0]}/{i}', 'g': k.split('/')[1], 'fam': r['archetypeFamily'], 'new': 0, 's': f'{r["archetypeFamily"]} | {r["twist"]} | {r["body"]} | {r["face"][:130]} | {r["clothes"][:150]} | {r["variant"]}'} for t in TS for k, v in G.items() if k.startswith(t + '/') for i, r in ((a.split('/')[1], b) for a, b in v)]
    R += [{'key': f'{t.split("-")[0]}/{i}', 'g': PL[f'{t}/{i}']['group'].split('/')[1], 'fam': x['family'], 'new': 1, 's': f'{x["family"]}, {x["for"]} | {x["who"]} | {x["body"]} | {x["look"]}, {x["face"]} | {x["clothing"]} | {x["variant"]}'} for t in TS for i, x in drafts(t).items()]
    BY = {x['key']: x for x in R}; nw = [x for x in R if x['new']]; W = []
    for field, what in (('g', 'job'), ('fam', 'archetype')):
        keys = sorted({x[field] for x in nw}); g = {k: [x for x in R if x[field] == k] for k in keys}; cur = []
        for k in keys:
            if cur and len(cur) + len(g[k]) > 230: W.append((what, cur)); cur = []
            cur = cur + g[k]
        W.append((what, cur))
    W.append(('new person, all of them side by side', nw)); print(gen, len(nw), 'new,', len(W), 'reads', flush=True)
    SYS = ('You audit the character table of a fantasy mercenary game: nine races, every line a collectible character. The designer wants no two alike.\n- PERSON: a player who met both would say "that is the same one again": the same archetype in the same kind of job with the same idea, build and look, or one signature idea or prop come back.\n- OUTFIT: two of one job or archetype who draw as the same main garment in the same cut, however coloured.\nReport only real repeats that a player would notice, never a shared theme, a shared race or a plain sentence that sounds alike.')
    def read(a):
        msg = f'Sorted by {a[0]}; compare inside each first. Only pairs with at least one line marked NEW count, and only a NEW one can change.\n' + '\n'.join(f'{x["key"]}{" NEW" if x["new"] else ""} | {x["g"]} | {x["s"]}' for x in a[1]) + '\n\nReply with one JSON object per repeat, each on ONE line: {"change": the key of the NEW one, "like": the key it repeats, "what": "person" or "outfit", "why": up to 20 words}. Then one last line: END'
        def go():
            txt, _ = U.ask(SYS, msg, effort='low'); assert 'END' in txt[-200:], 'no END'; c = lambda k: str(k).replace(' NEW', '').strip(); return [x | {'change': c(x.get('change')), 'like': c(x.get('like'))} for x in U.P_lines(txt)]
        return [x for x in U.tries(go, f'{gen} {a[0][:9]} {len(a[1])}') if x['change'] in BY and x['like'] in BY and x['change'] != x['like']]
    if not os.path.exists(f):
        with cf.ThreadPoolExecutor(3) as ex: F = [x for r in ex.map(read, W) for x in r]
        json.dump(F, open(f, 'w'), indent=1, ensure_ascii=False)
    N = C_.defaultdict(dict); seen = set(); ch = {x['key'] for x in nw if was.get(x['key']) != x['s']}
    for x in json.load(open(f)):
        a, b = x['change'], x['like']
        if not BY[a]['new']: a, b = b, a
        if not BY[a]['new'] or frozenset((a, b)) in seen or rnd and not {a, b} & ch: continue
        if rnd and a not in ch and BY[b]['new']: a, b = b, a
        seen.add(frozenset((a, b))); r, i = a.split('/'); s = f'the same {x["what"]} as {b} ({BY[b]["s"][:230]}): {x["why"]}. ' + ('Make another person.' if x['what'] == 'person' else 'The same person in another outfit.'); N[f'{r}-{gen}'][i] = (N[f'{r}-{gen}'].get(i, '') + ' ' + s).strip()
    json.dump({x['key']: x['s'] for x in nw}, open(snap, 'w')); print(gen, 'repeats:', sum(map(len, N.values())), 'lines', {t: list(v) for t, v in N.items()}, flush=True)
    if os.environ.get('READ'): return [print(f'  {r}-{gen}/{i} | {n[:420]}') for r, v in ((t.rsplit('-', 1)[0], v) for t, v in N.items()) for i, n in v.items()]  # READ=1: only the list, nothing is made anew
    for t, v in N.items(): remake(t, v, 'cross')
def asrow(t, i, x):
    """a concept line as the grader reads a finished row"""
    h = x['clothing'].split(':', 1)[1].strip(); return {'kind': kindof(x), 'name': f'{x["look"]}', 'twist': x['who'], 'personality': x['nature'], 'expression': x['face'], 'clothes': h, 'disposition': x['for'] if kindof(x) == 'thrall' else '', 'restraint': x.get('restraint', '')}
def grade(ts):
    """the new one graded beside the finished looks of the group, with the grader of look-likes; what the group had stays as it was graded"""
    import importlib.util as iu; sp = iu.spec_from_file_location('llm', os.path.dirname(os.path.abspath(L.__file__)) + '/llm.py'); m_ = iu.module_from_spec(sp); sp.loader.exec_module(m_); sys.modules['llm'] = m_  # the grader's own llm.py: the unit table has loaded E-0553's, of the same name
    GR = L.load('grades'); f = ME + '/grades.json'; out = json.load(open(f)) if os.path.exists(f) else {}; H = {}
    for t in ts:
        for i, x in drafts(t).items():
            r = asrow(t, i, x); m = L.mark([(i, r)])
            if out.get(f'{t}/{i}', {}).get('mark') != m: H[PL[f'{t}/{i}']['group']] = (i, r, m)
    by = C_.defaultdict(list); [by[k.split('/')[0], '/thrall-' in k].append(k) for k in H]; jobs = [ks[a:a + (6 if th else 4)] for (_, th), ks in by.items() for a in range(0, len(ks), 6 if th else 4)]; print(len(H), 'to grade,', len(jobs), 'calls', flush=True)
    def one(ks):
        for _ in range(3):
            got = L.grade((ks, L.names(ks[0]), {k: [(H[k][0], H[k][1])] for k in ks}))
            if all(len(got[k]) > .9 * len(L.names(k)) for k in ks): return got
        raise RuntimeError(f'incomplete {ks}')
    with cf.ThreadPoolExecutor(3) as ex:
        for got in ex.map(one, jobs):
            for k, g in got.items():
                i, r, m = H[k]; d = drafts(k.split('/')[0])[i]; o = GR[k]['grades']; nm = L.names(k); w = [1] * len(nm); b = sum(max(o[n]) < '2' for n in nm) / len(nm); a = sum(max(o[n] + g.get(n, '0')) < '2' for n in nm) / len(nm); out[f'{k.split("/")[0]}/{i}'] = {'mark': m, 'for': d['for'], 'own': int(g.get(d['for'], '0')), 'before': round(b, 3), 'after': round(a, 3), 'grades': g}
            json.dump(out, open(f, 'w'), ensure_ascii=False)
    show()
def show():
    out = json.load(open(ME + '/grades.json')); 
    for th in (0, 1):
        V = [v for k, v in out.items() if ('/thrall-' in k) == bool(th)]
        if V: print('thralls' if th else 'mercs', len(V), 'grade for their own:', dict(sorted(C_.Counter(v['own'] for v in V).items())), '| nobody fits: before', round(100 * sum(v['before'] for v in V) / len(V), 1), 'after', round(100 * sum(v['after'] for v in V) / len(V), 1), '| no help at all:', [k for k, v in out.items() if ('/thrall-' in k) == bool(th) and v['before'] - v['after'] < .04])
def weak():
    out = json.load(open(ME + '/grades.json')); N = C_.defaultdict(dict)
    for k, v in out.items():
        t, i = k.split('/'); d = drafts(t)
        if v['own'] < 3 and i in d and d[i]['for'] == v['for']: N[t][i] = f'a reader who saw only the nature, face and clothes gave this person {v["own"]} of 4 as "{v["for"]}" ("{WHO[kindof(d[i])][v["for"]]}"). Make that personality plain in the sentence, nature, face and way of dressing.'
    print({t: list(n) for t, n in N.items()}); [remake(t, n, 'weak') for t, n in N.items()]
def fix(f):
    """{table: {id: note}} from a file: those lines made new"""
    N = json.load(open(f))[TAB]; remake(TAB, N, 'fix')
def blind(old='', look=''):
    """the honest test (30 December 2026): the grader above is told a thrall's disposition ("Drawn as ..."), and asks about one name at a time. Here a reader sees sentence, nature, face and clothes, no label, and picks the three likeliest names from the whole list. blind old: as many finished thralls, for comparison; a second word 'look': only face and clothes, what a picture shows"""
    import random; random.seed(763); P_ = []
    if old:
        for k, v in G.items():
            if '/thrall-' in k: P_ += [(i, r['disposition'], ('' if look else f"{r['twist']} Nature: {r['personality']}. ") + f"Face: {r['expression']}. Wears: {r['clothes']} Held by: {r['restraint'] or 'nothing'}") for i, r in v if L.OLD.get(r['disposition'], r['disposition']) in {d['name'] for d in L.DISP}]
        P_ = random.sample(P_, 82)
    else: P_ = [(f'{t}/{i}', x['for'], ('' if look else f"{x['who']} Nature: {x['nature']}. ") + f"Face: {x['face']}. Wears: {x['clothing'].split(':', 1)[1].strip()}" + (f" Held by: {x['restraint']}" if kindof(x) == 'thrall' else '')) for t in TABLES for i, x in drafts(t).items()]
    random.shuffle(P_); J_ = []
    for th in (0, 1): q = [p for p in P_ if ('/thrall-' in p[0]) == bool(th)]; J_ += [(th, q[a:a + 21]) for a in range(0, len(q), 21)]
    def one(j):
        th, q = j; W = L.DISP if th else L.ARCH; low = {d['name'].lower(): d['name'] for d in W}
        s = 'You know anime and game characters well. Each numbered line describes one person of a fantasy game: ' + ('captives who fight in the arena. Each was made to show one disposition' if th else 'mercenaries. Each was made to show one archetype') + ' of this list. Say which one, from how the person is, looks and behaves: your three likeliest, best first, names exactly as in the list.\n\nTHE LIST\n' + '\n'.join(f"- {d['name']}: {d['who']}" for d in W)
        def go():
            txt, _ = U.ask(s, '\n'.join(f'{n + 1}. {p[2]}' for n, p in enumerate(q)) + '\n\nOne line each, nothing else: the number, a colon, three names split by " | ".', effort='low'); o = {}
            for m in re.finditer(r'^\s*(\d+)\s*[:.]\s*(.+)$', txt, re.M): o[int(m[1])] = [low.get(z.strip(' *').lower(), '?' + z.strip()) for z in m[2].split('|')]
            assert set(o) == set(range(1, len(q) + 1)) and all(len(z) == 3 for z in o.values()), len(o); return o
        o = U.tries(go, f'blind {th} {len(q)}'); return {p[0]: {'for': L.OLD.get(p[1], p[1]), 'said': o[n + 1]} for n, p in enumerate(q)}
    with cf.ThreadPoolExecutor(4) as ex: R = {k: v for r in ex.map(one, J_) for k, v in r.items()}
    json.dump(R, open(f'{ME}/blind{"-old" if old else ""}{"-look" if look else ""}.json', 'w'), indent=0, ensure_ascii=False)
    for th in (0, 1):
        V = [v for k, v in R.items() if ('/thrall-' in k) == bool(th)]
        if V: print('finished' if old else 'new', 'thralls' if th else 'mercs', len(V), '| first guess right', sum(v['said'][0] == v['for'] for v in V), '| in the three', sum(v['for'] in v['said'] for v in V))
    if not old: [print('  missed', k, '| for', v['for'], '| read as', v['said']) for k, v in R.items() if v['for'] not in v['said']]
def check():
    tot = {g: C_.Counter() for g in ('man', 'woman')}; n = 0; fam = {g: C_.Counter() for g in tot}; W = C_.Counter()
    for t in TABLES:
        d = drafts(t); b = report(t, d); n += len(d); tot[t.split('-')[1]].update(x['body'] for x in d.values()); fam[t.split('-')[1]].update(x['family'] for x in d.values()); W.update(U.famof(x['restraint']) for x in d.values() if kindof(x) == 'thrall'); miss = len(slots(t, 'merc')) + len(slots(t, 'thrall')) - len(d); print(t, len(d), f'MISSING {miss}' if miss else '', *(f'\n  {s}' for _, s in b))
    print(n, 'people'); [print(g, 'bodies', dict(c.most_common()), '| families', dict(fam[g].most_common(14))) for g, c in tot.items()]; print('restraints', dict(W))
    v = C_.defaultdict(list); [v[x['variant'].lower()].append(f'{t}/{i}') for t in TABLES for i, x in drafts(t).items()]; print('one weapon or tool twice:', {k: x for k, x in v.items() if len(x) > 1})
if __name__ == '__main__':
    os.makedirs(os.path.realpath(ME + '/raw'), exist_ok=True); c = A[0]
    try: {'draft': lambda: draft(TAB), 'review': lambda: review(TAB), 'cross': lambda: cross(A[1], A[2] if len(A) > 2 else ''), 'grade': lambda: grade(A[1:] or TABLES), 'weak': weak, 'fix': lambda: fix(A[2]), 'blind': lambda: blind('old' if 'old' in A else '', 'look' if 'look' in A else ''), 'check': check, 'show': show}[c]()
    except U.Dry: print('dry run, prompt in', os.environ['DRY'])
