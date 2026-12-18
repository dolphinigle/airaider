"""E-0564 Stage 3: one full race and gender table, text only (D-1103 pts 1749, 1757, 1758). The AI makes it; code only counts. TABLE = e.g. wolfkin-man.
  python3 unit_table.py draft TABLE        -> tables/TABLE/draft-merc.txt, draft-thrall.txt  (one Opus medium call each: a line a look, the whole table planned side by side; then one fix call on the code's report)
  python3 unit_table.py tune TABLE         -> tune.json {id: what to change}: chosen draft lines made new, before the write-out
  python3 unit_table.py write TABLE [KEY.. | all] [LANES] -> tables/TABLE/rows/<group>.json  (one Opus medium call a group, from its draft lines, seeing the whole draft; skips what is written)
  python3 unit_table.py audit TABLE        -> audit.json: the same guy or outfit again (Opus low reads, Opus medium rewrites the lesser one)
  python3 unit_table.py redo TABLE ID..    -> chosen looks made new as other people, beside the finished rows (draft, code report, one fix, write-out)
  python3 unit_table.py mend TABLE         -> mend.json {id: what it repeats}: new outfits for the same people
  python3 unit_table.py marks TABLE        -> bold scars and marks on a finished table (pt 1772)
  python3 unit_table.py recolour TABLE     -> fixes schemes under 35 apart (one Opus medium call)
  python3 unit_table.py pics TABLE ID..    -> tables/TABLE/pics/  (pose, place, faces and the prompts for a few chosen rows)
  python3 unit_table.py plain TABLE ID..   -> the descriptions made plain (pt 1761)
  python3 unit_table.py lean TABLE FOLDER ID.. -> tables/TABLE/FOLDER/prompts/  (the lean picture prompts, pts 1764-1768)
  python3 unit_table.py hair TABLE         -> hair variety of a women's table: the spread, two alike in a job (check runs it too)
  python3 unit_table.py rehair TABLE ID..  -> new hair for chosen women
  python3 unit_table.py check TABLE        -> counts against the guide
DRY=FILE before any command writes the next prompt to FILE and stops, with no call made. Women: every prompt goes through fem() (unit-art section 3, "Women").
The slots are E-0563 build.py jobs() (a plain list, no dealing), a fighting style at 4 looks (pt 1758)."""
import csv, glob, importlib.util, json, os, re, sys, time, concurrent.futures as cf
from collections import Counter, defaultdict
for m in ('pilot', 'pilot2'): sys.modules.pop(m, None)
H0 = os.path.dirname(os.path.abspath(__file__)); _p = list(sys.path); sys.path[:] = [p for p in sys.path if os.path.abspath(p or '.') != H0]  # E-0563 imports E-0562's own pilot.py
_s = importlib.util.spec_from_file_location('b563', glob.glob(H0 + '/../E-0563-*')[0] + '/build.py'); B = importlib.util.module_from_spec(_s); _s.loader.exec_module(B)
for m in ('pilot', 'pilot2'): sys.modules.pop(m, None)
sys.path[:] = [H0] + _p
import pilot as P
from pilot import HERE, ROOT, X, WORLD, MIX, Q, WHAT, counts, dist, say, section, tries
RAW = lambda t: f'\x01{t}\x02'  # text fem() leaves as it is: the rules page, the men's tables
FEM = {'he': 'she', 'him': 'her', 'his': 'her', 'himself': 'herself', 'man': 'woman', 'men': 'women', 'guy': 'woman'}
def fem(t):
    """a prompt written for men, for a women's table"""
    if GEN == 'woman':
        for a, b in ((', bulge, ', ', '), ('bulge, ', ''), (' "lowerGarment" only with a large bulge: the lower garment\'s words exactly as they stand in "clothes".', ''), ('one is a stoic warrior, one a golden himbo, one a bad boy', 'one is a stoic warrior, one an ojou-sama, one a delinquent')): t = t.replace(a, b)
        t = re.sub(r'(\x01.*?\x02)|\b(he|him|his|himself|man|men|guy)\b', lambda m: m.group(1) or (FEM[m.group(2).lower()].capitalize() if m.group(2)[0].isupper() else FEM[m.group(2)]), t, flags=re.S | re.I)
    return re.sub('[\x01\x02]', '', t)
class Dry(BaseException): pass
def ask(sysm, msg, effort):
    sysm, msg = fem(sysm), fem(msg)
    if os.environ.get('DRY'): open(os.environ['DRY'], 'w').write('SYSTEM\n' + sysm + '\n\nUSER\n' + msg); raise Dry
    return P.ask(sysm, msg, effort=effort)
KEEP = {('wolfkin-man', 'melee-natural-or-beast'): 'the designer likes him, keep this very person, outfit and colours: ' + json.dumps(next(x for x in json.load(open(HERE + '/pilot/table.json')) if x['id'] == 'wolfkin-man-natural-weapons'), ensure_ascii=False),
        ('wolfkin-man', 'thrall-mining'): 'the designer: "wolfkin fallen tollmaster coal hauler is great". Keep this person, his look, clothes and restraints (the collar sits snug, not hanging low), as a heavy quiet grudge (Resentful): ' + json.dumps({k: v for k, v in next(x for x in json.load(open(glob.glob(X + 'E-0562-*/rows2/wolfkin-man-thrall-mining.json')[0]))['rows'] if 'tollmaster' in x['name']).items() if k in ('name', 'twist', 'personality', 'face', 'bodyText', 'heightCm', 'clothes', 'kit', 'palette', 'before', 'keepsake', 'restraint')}, ensure_ascii=False)}
NOTE = {('wolfkin-man', 'two-handed-heavy'): ' [a fifth look already exists: a steady charcoal-black greatsword medic, hunk, gold-edged harness; do not repeat him]'}
KINW = {'wolfkin': 'a furry anthro wolf', 'catkin': 'a furry anthro cat', 'dragonkin': 'a fully scaled anthro dragon'}
COL = {'merc': ['id', 'who', 'family', 'body', 'bulge', 'clothing', 'colours', 'variant', 'fur', 'trade', 'mark'],
       'thrall': ['id', 'who', 'family', 'disposition', 'body', 'bulge', 'clothing', 'colours', 'restraint', 'keepsake', 'fur', 'jobPiece', 'mark']}
if len(sys.argv) > 2: T = sys.argv[2]; RACE, GEN = T.split('-'); D = f'{HERE}/tables/{T}'; os.makedirs(D + '/rows', exist_ok=True)
MARK = {'eye': ('a damaged eye: scarred shut, half-closed, clouded or under a patch', 6), 'face scar': ('a big scar over the face: claw marks, a long slash, a burn', 5), 'body scar': ('a big scar on skin or fur his clothes leave bare', 4), 'tattoo': ('tattoos or tribal markings, seen on the face or bare body', 4), 'fang or ear': ('a broken or gold fang, or half an ear gone', 1)}  # looks per table of 305 (pt 1772)
WMARK = {'merc': ('eye', 'body scar', 'tattoo'), 'thrall': ('face scar', 'fang or ear')}  # women: one of each kind in a whole table, split between the two drafts (pt 1774)
def marks_guide(n, kind=None):
    if GEN == 'woman': return 'Bold marks, seen at a glance: ' + ', '.join(f'{k} 1 ({MARK[k][0].replace("his ", "her ")})' for k in (WMARK[kind] if kind else MARK)) + ', each on another woman, and no more. Every other woman has a clean face, with no thin scars and no nicked ears. Earrings are fine.'
    return 'Bold marks, seen at a glance, at most one a person: ' + ', '.join(f'{k} {max(round(v * n / 305), 1)} ({w})' for k, (w, v) in MARK.items()) + f'. Every other look has a clean face or one small detail, rarely a thin scar. Nicked and pierced ears together: about {round(50 * n / 305)}, not more.'
YOUNG = r'child|\bkid|student|class president|kouhai|sukeban|magical girl|cheer captain|cheerleader|gremlin|hikikomori|bunny|pure idol|innocent|transfer|girlfriend|pervy|\bcop\b|CEO|tokusatsu|holiday'  # source ideas that read young or modern; the core doc says who these women are
def others():
    """the finished tables of other races and of the other gender, job by job, so nobody here is their twin"""
    out = []
    for d in sorted(glob.glob(HERE + '/tables/*-*')):
        t = os.path.basename(d); R = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(d + '/rows/*.json')}
        if t != T and len(R) > 60: out.append((t, R))
    return out
def twins(key, full=False):
    L = [f'- {key + ", " if not full else ""}{t.replace("-", " ")}: {x["archetypeFamily"]}; {x["twist"]} {x["variant"]}; {x["clothes"] if full else x["clothingSubtype"] or "rags"}' for t, R in others() for x in R.get(key, [])]
    return '\n'.join(L)
def groups(kind=None):
    return [(k, key, what, 4 if lean == 'style' else n, lean) for k, key, what, n, lean in B.jobs(RACE, GEN) if kind in (None, k)]
def ids(g): return [f'{g[1]}-{i + 1}' for i in range(g[3])]
def shares(n, kind):
    q = Q[T]; out = [f'Bodies: {say(counts(q["body"], n))}.' + (' Lean and chubby: one or two in the table each. Never mature.' if T in ('wolfkin-man', 'catkin-man') else '') + (' Thick: one or two.' if GEN == 'woman' and not q['body']['thick'] else '')]
    nc = n if kind == 'merc' else round(n / 2); out.append(f'Clothing families{" of the worn-out half" if kind == "thrall" else ""}: {say(counts({k: v for k, v in q["clothing"].items() if v}, nc))}.')
    if GEN == 'man': out.append(f'Bulge large: about {round(n * q["bulge"]["large"] / 45)} of the bara, musclegut, bear and chubby, and {round(n * q["bulge"].get("large_hunk", 0) / 45)} hunks; the rest none.')
    if GEN == 'woman': k = 2.2 * n / 100; out.append(f'Lusty women: about {round(k)}, always flushed' + (', one of them a lusty sadist.' if kind == 'merc' else '.'))
    if GEN == 'woman': out.append('Hair: varied in length, cut, texture and colour, no cut or colour on more than a quarter of the table, and inside one job every woman another cut and colour; nearly every woman has plenty of it. Bald or cropped to the scalp: ' + ('at most one in this table.' if kind == 'merc' else 'none here.') + f' Mohawks and shaved sides: about {round(2 * n / 100)}.')
    if RACE in B.HAIR and GEN == 'man': out.append(f'Head hair in its own style and colour: about {round(n * B.HAIR[RACE])}; the rest only short fur over the crown. Every one a furry anthro.' if RACE != 'dragonkin' else f'Head hair: about {round(n * B.HAIR[RACE])}.')
    tw = {x['family']: x['twists'] for x in csv.DictReader(open(glob.glob(X + 'E-0048-*/samples/ideal-archetypes.csv')[0])) if x['gender'] == GEN}; tw = {k: ' · '.join(y for y in v.split(' · ') if not re.search(YOUNG, y)) for k, v in tw.items()}; fam = sorted(MIX['archetypes'][GEN]['families'], key=lambda x: -x['proposed'])
    if kind == 'thrall':
        t = MIX['thralls'][GEN]; w = {'none': 20, 'very light': 18, 'light': 22, 'middle': 24, 'heavy': 20 if GEN == 'man' else 12}
        out += [f'Clothes: half rags, half worn-out. Rags by cut: {say(counts(t["rags"], n - nc))}.', f'Restraint weights: {say(counts(w, n))}.', 'A keepsake on about a third.',
                'Dispositions (with the archetype families that usually live them): ' + '; '.join(f'{d["name"]} {round(d["share"] * n / 100) or 1}' + (f' ({", ".join(d["from"])})' if d['from'] else '') for d in t['dispositions']) + '.']
    out.append(marks_guide(n, kind))
    out.append('Archetype families, the pool, with about how many looks, and each one\'s meaning or twist ideas:\n' + '\n'.join(f'- {x["family"]} {max(round(x["proposed"] * n / 100, 1), .5):g}: {tw.get(x["family"]) or WHAT.get(x["family"], "")}' for x in fam))
    return '\n'.join(out)
def system(kind):
    ua = open(ROOT + '/docs/design/unit-art.md').read()
    return (f'You write the unit character table for {WORLD}. Each row is one character: who they are, their body, outfit and colours. Players collect these characters and should LIKE them at first sight. '
            'You make the table: you choose each character\'s archetype, body, clothing and the rest yourself, to the distribution you are given. The distribution is a guide: come close to it, not necessarily exact; the right person for the slot comes first. The rules follow; they are the designer\'s.\n\n'
            + RAW(section(ua, '### One row', '### Who runs each step') + section(ua, '## 3. Who is drawn', '## 5. Thralls' if kind == 'merc' else '## 6. The splash') + section(ua, '## 9. Variety: the core rule', '### Who checks')))
def parse(txt, kind, want):
    out = {}
    for l in txt.splitlines():
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) == len(COL[kind]) - 1: c.append('-')  # drafts made before the marks (pt 1772)
        if len(c) == len(COL[kind]) and c[0] in want: out[c[0]] = dict(zip(COL[kind], c))
    return out
def pal(s): return [[m.group(1).strip(' ,;'), m.group(2)] for m in re.finditer(r'([^#]+?)\s*(#[0-9a-fA-F]{6})', s)]
def near(d, lim=35):
    k = [(i, pal(x['colours'])) for i, x in d.items()]; return sorted((round(dist(a[1], b[1])), a[0], b[0]) for n, a in enumerate(k) for b in k[:n] if len(a[1]) == len(b[1]) == 3 and dist(a[1], b[1]) < lim)
def famof(s): return re.split(r'[:,(]', s)[0].strip()
def mercfam():
    """the families of the merc options of each group, from the rows where written, else the draft"""
    d = defaultdict(dict); dr = drafts('merc') if os.path.exists(f'{D}/draft-merc.txt') else {}
    for i, x in dr.items(): d[i.rsplit('-', 1)[0]][i] = x['family']
    for x in rows('merc'): d[x['group']][x['id']] = x['archetypeFamily']
    return d
def clash(d):
    """a thrall never shares a family with a merc option of the same skill (pt 1769)"""
    M = mercfam(); return [f'{i}: "{x["family"]}" is already the archetype of the merc {m} of the same skill; a thrall of a skill is another kind of person than all its mercs' for i, x in d.items() for m, v in M.get(i.rsplit('-', 1)[0].removeprefix('thrall-'), {}).items() if v == x['family']]
RULE = ('A thrall of a work skill also differs from every mercenary of that same skill: another archetype family than all of them, so the skill\'s mercs and thralls are ten different kinds of people, in another kind of outfit and with another manner. Two rags of the same cut are still two different garments, never the same one in other colours. ')
def report(d, kind):
    """what code sees in a draft; empty = nothing to fix"""
    G = groups(kind); bad = []; pool = {x['family'] for x in MIX['archetypes'][GEN]['families']}; n = len(d)
    for g in G:
        r = [d[i] for i in ids(g)]
        for f, what in (('family', 'the same archetype family twice'),) + ((('disposition', 'the same disposition twice'),) if kind == 'thrall' else (('variant', 'the same variant twice'),)):
            for v, c in Counter(x[f].lower() for x in r).items():
                if c > 1: bad.append(f'{g[1]}: {what} ({v})')
        for v, c in Counter(x['body'] for x in r).items():
            if c > 3: bad.append(f'{g[1]}: {c} x {v}')
        for v, c in Counter(famof(x['clothing']) if kind == 'merc' else x['clothing'].split(':')[0].lower() for x in r).items():
            if c > 2: bad.append(f'{g[1]}: {c} looks in {v} clothing')
        if kind == 'thrall' and len({famof(x['restraint']) for x in r}) < 3: bad.append(f'{g[1]}: fewer than three restraint weights')
    if kind == 'thrall': bad += clash(d)
    if GEN == 'woman': bad += hairbad(d)
    for x in d.values():
        if x['family'] not in pool: bad.append(f'{x["id"]}: "{x["family"]}" is not a family of the pool (name one exactly)')
        if x['body'] not in B.BODY_TYPES[GEN] or x['body'] == 'mature' and T in ('wolfkin-man', 'catkin-man'): bad.append(f'{x["id"]}: body "{x["body"]}"')
        if len(pal(x['colours'])) != 3: bad.append(f'{x["id"]}: needs three colours with hex')
    if kind == 'merc': bad += [f'colour schemes too near ({a}, floor 35): {b} and {c}' for a, b, c in near(d)]
    for f in ('family',) + (('trade',) if kind == 'merc' else ()):
        for v, c in Counter(x[f] for x in d.values() if f != 'trade' or not any(x['id'].startswith(g[1] + '-') for g in G if g[4] == 'work')).items():
            lim = .13 * n if f == 'family' else .13 * sum(g[3] for g in G if g[4] == 'style')
            if c > lim: bad.append(f'{f} {v}: {c} looks, over the cap of {int(lim)}')
    return bad
COLS = {'merc': 'id | who: one simple, warm sentence of 9 to 18 words: his main trait, race, what he does or fights with, his manner ("A cheerful wolfkin who fights with a greatsword as big as himself with a smile."); no incident, quirk, odd detail, pet name or joke | archetype family, exactly as in the pool | body | bulge: none or large | clothing family: the outfit idea in 5 to 12 words | three colours, each "name #rrggbb" | weapon, tool or magic variant, a few words | fur colours; hairstyle or "no hair" | camp trade (one of the 17 work skills; a worker\'s is his own) | bold mark, "<kind>: a few words", or -',
        'thrall': 'id | who he is: one simple, warm sentence of 9 to 18 words: his main trait, race, his work or old job, his manner ("A brave wolfkin miner who always stands up for his fellow workers."); no incident, quirk, odd detail, pet name or joke | archetype family, exactly as in the pool | disposition, exactly as listed | body | bulge: none or large | "rags, <cut>: idea" or "worn-out, <clothing family>: idea", 5 to 14 words | the three colours, each "name #rrggbb" | restraint weight: the pieces in a few words (weight alone for none) | keepsake or - | fur colours; hairstyle or "no hair" | job piece in hand | bold mark, "<kind>: a few words", or -'}
def cols(kind):
    c = COLS[kind]
    if GEN == 'woman': c = c.replace('bulge: none or large', '-')
    if not (RACE in KINW and GEN == 'man'): c = c.replace('fur colours; hairstyle or "no hair"', 'skin; hair colour, cut and style; eyes')
    return c
def draft():
    for kind in ('merc', 'thrall'):
        f = f'{D}/draft-{kind}.txt'
        if os.path.exists(f): continue
        G = groups(kind); want = [i for g in G for i in ids(g)]; n = len(want)
        slots = '\n'.join(f'- {g[1]} ({g[2]}): {g[3]} looks, ids {g[1]}-1 to {g[1]}-{g[3]}' + NOTE.get((T, g[1]), '') + (f'\n  {g[1]}-1 is taken: {KEEP[(T, g[1])]}' if (T, g[1]) in KEEP else '') for g in G)
        msg = (f'THE TABLE TO DRAFT: {RACE} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}, {n} looks in {len(G)} jobs.\n\n{slots}\n\nTHE DISTRIBUTION, a guide for these {n}: come close, not exact\n\n{shares(n, kind)}\n\n'
               + (('THE MERCENARIES ALREADY DRAFTED for this race and gender; the thralls are other people:\n' + '\n'.join(f'- {x["who"]} ({x["family"]}, {x["clothing"]})' for x in parse(open(f'{D}/draft-merc.txt').read(), 'merc', {i for g in groups('merc') for i in ids(g)}).values()) + '\n\n') if kind == 'thrall' else '')
               + ('THE FINISHED TABLES of others, job by job, whom players meet beside these. Nobody here is their twin: where an archetype comes back in the same job, the idea, the weapon or tool and the outfit are others.\n' + RAW('\n'.join(twins(g[1]) for g in G)) + '\n\n' if others() else '')
               + (RULE + '\n\n' if kind == 'thrall' else '') + 'This is the draft of the whole table: one short line per look. Think of the person first, then what that person would really wear and carry for this job. '
               f'Inside one job every look is a DIFFERENT archetype family: that is what makes the options of a job worth having. For {RACE} men with a greatsword one is a stoic warrior, one a golden himbo, one a bad boy, and so on; four or five different people, with different bodies, outfits and weapons. '
               'Across the table nobody is the same guy again: within one archetype family every man has another job, build, face, outfit and manner. Use the whole range of colours and hairstyles. Plan it, read the lines against each other and against the counts, fix what is off, then write the final table and nothing after it.\n\n'
               f'One line per look, in the order of the slots, {len(COL[kind])} fields split by " | ", no header, no table rules, no bold:\n{cols(kind)}')
        def go():
            txt, tok = ask(system(kind), msg, effort='medium'); open(f + '.raw', 'w').write(txt); d = parse(txt, kind, set(want)); miss = [i for i in want if i not in d]
            print(kind, len(d), 'of', n, tok, 'tokens out', flush=True)
            if miss: raise ValueError(f'missing {len(miss)}: {miss[:8]}')
            return d
        d = tries(go, 'draft ' + kind); bad = report(d, kind); print(len(bad), 'to fix:', *bad[:60], sep='\n  ', flush=True)
        show = lambda: '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in want)
        if bad:
            fix = (msg + '\n\nTHE DRAFT YOU WROTE:\n' + show() + '\n\nTHE COUNT CHECK FOUND:\n' + '\n'.join('- ' + b for b in bad) + '\n\nFix these, changing as few looks as you can and keeping every person a real person, never a swapped label: a new family means a new person. '
                   'For two schemes too near, change one of them to a clearly different scheme that still suits him. Reply with only the changed lines, whole, in the same form.')
            def again():
                txt, tok = ask(system(kind), fix, effort='medium'); c = parse(txt, kind, set(want)); assert c, 'nothing parsed'; return c
            c = tries(again, 'fix ' + kind); keep = {k + '-1' for t, k in KEEP if t == T}; d.update({k: v for k, v in c.items() if k not in keep}); b2 = report(d, kind); print(len(c), 'lines changed;', len(b2), 'left:', *b2, sep='\n  ', flush=True)
        open(f, 'w').write(show() + '\n')
def tune():
    """tables/TABLE/tune.json {id: what to change} -> those draft lines made new before the write-out (one Opus medium call a kind, one fix); their written groups are removed so `write` makes them again"""
    N = json.load(open(D + '/tune.json'))
    def one(kind):
        d = drafts(kind); ii = [i for i in d if i in N]; show = lambda k: '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in k)
        if not ii: return
        msg = (f'THE DRAFT of a table ({RACE} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}), one line a look:\n{show(d)}\n\nRead side by side, these looks repeat others. Write their lines new, as each note asks:\n' + '\n'.join(f'- {i}: {N[i]}' for i in ii)
               + '\n\nUnless a note says so, keep the person, archetype family, body, clothing family or rags cut, colours, hair and mark. A new outfit has another main garment, cut and silhouette than everyone in the table, and suits the person and the job; read the new ones against each other too. A new person keeps the archetype family, with another idea, job history and outfit. '
               f'Reply with only these {len(ii)} lines, whole, {len(COL[kind])} fields split by " | ", no header, no bold:\n{cols(kind)}')
        def go():
            txt, tok = ask(system(kind), msg, effort='medium'); c = parse(txt, kind, set(ii)); assert set(c) == set(ii), set(ii) - set(c); return c
        c = tries(go, f'tune {len(ii)} {kind}'); [print(i, '|', d[i]['who'], '|', d[i]['clothing'], '\n   ->', c[i]['who'], '|', c[i]['clothing']) for i in ii]; d.update(c); print(kind, 'left:', *report(d, kind), sep='\n  ', flush=True)
        open(f'{D}/draft-{kind}.txt', 'w').write(show(d) + '\n')
        for i in ii:
            p = f'{D}/rows/{i.rsplit("-", 1)[0]}.json'
            if os.path.exists(p): os.remove(p); print('  to write again', i.rsplit('-', 1)[0])
    with cf.ThreadPoolExecutor(2) as ex: list(ex.map(one, ('merc', 'thrall')))
def drafts(kind): return parse(open(f'{D}/draft-{kind}.txt').read(), kind, {i for g in groups(kind) for i in ids(g)})
def write(only, lanes):
    DR = {k: drafts(k) for k in ('merc', 'thrall') if os.path.exists(f'{D}/draft-{k}.txt')}
    todo = [g for g in groups() if g[0] in DR and (not only or g[1] in only) and not os.path.exists(f'{D}/rows/{g[1]}.json')]; SYS = {k: system(k) for k in DR}
    def one(g):
        kind, key, what, n, lean = g; d = DR[kind]; me = ids(g)
        msg = (f'THE WHOLE DRAFT of this table ({RACE} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}), so you see who stands beside your looks:\n' + '\n'.join(' | '.join(x[c] for c in COL[kind]) for x in d.values())
               + f'\n\nYOUR JOB: write out these {n} looks of "{what}" in full:\n' + '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in me)
               + (f'\n\n{key}-1: {KEEP[(T, key)]}' if (T, key) in KEEP else '')
               + ('\n\nTHE SAME JOB IN THE FINISHED TABLES of others (be nobody\'s twin):\n' + RAW(twins(key, True)) if others() else '')
               + '\n\nKeep each person, archetype family, body, bulge, clothing family and scheme of the draft' + (', the disposition, clothes kind and restraint weight too' if kind == 'thrall' else '') + '. Make each one a real, attractive person a player would want. First sketch each look in a few words and read them against each other: '
               f'{n} clearly different people, faces, silhouettes and outfits, none close to another look of the draft. Then write one JSON object per look, each on ONE line:\n'
               '{"id", "name", "archetypeFamily", "twist": the draft\'s plain sentence, "personality": three to five plain traits, "expression": a few words, "face": the face as drawn, "body": the body type, "bodyText", "mark": the draft\'s bold mark, or "" (a mark also stands in "face" or "bodyText"), "heightCm", '
               + ('"bulge": "none" or "large", ' if GEN == 'man' else '') + '"clothingFamily": "" for rags, "clothingSubtype", "clothes": one line, concrete garments with their colours, fit and what shows, "palette": [["name", "#rrggbb"], x3], "kit": one line, what is carried, "variant": two or three words, "work": the skill and its job'
               + (', "heritage", "skin", "dress"' if RACE in B.HUMAN else '') + (', "transform"' if key == 'melee-natural-or-beast' and RACE not in B.KIN else '')
               + (', "disposition", "before", "clothesKind": "rags" or "worn-out", "ragsCut", "restraintWeight", "restraint": one sentence or "none", "jobPiece", "keepsake": or ""' if kind == 'thrall' else '')
               + (' [, a large bulge: "lowerGarment": the lower garment\'s words exactly as they stand in "clothes"]' if GEN == 'man' else '') + '}. No pose, no place, no scenery.')
        def go():
            txt, tok = ask(SYS[kind], msg, effort='medium'); rows = P.lastjson(txt, n); [x.update(id=x['id'].split('/')[-1]) for x in rows]; assert [x['id'] for x in rows] == me, [x['id'] for x in rows]
            for x in rows: x['clothingFamily'] = x['clothingFamily'].replace('armoured', 'armored'); assert len(x['palette']) == 3 and x['name'] and x['clothes'] and ':' in x['work'], x['id']
            return rows
        try: rows = tries(go, key)
        except SystemExit as e: print(e, flush=True); return
        json.dump([norm({'kind': kind, 'group': key, 'job': what} | x) for x in rows], open(f'{D}/rows/{key}.json', 'w'), indent=1, ensure_ascii=False)
    print(len(todo), 'groups to write', flush=True); t = time.time()
    with cf.ThreadPoolExecutor(lanes) as ex: list(ex.map(one, todo))
    print('done', round(time.time() - t), 's;', len(glob.glob(D + '/rows/*.json')), 'of', len(groups()), 'written')
def rows(kind=None): return [x for g in groups(kind) if os.path.exists(f'{D}/rows/{g[1]}.json') for x in json.load(open(f'{D}/rows/{g[1]}.json'))]
def save(R):
    by = defaultdict(list); [by[x['group']].append(x) for x in R]
    for k, v in by.items(): json.dump(v, open(f'{D}/rows/{k}.json', 'w'), indent=1, ensure_ascii=False)
def tooNear(R, lim=35): return sorted((round(dist(a['palette'], b['palette'])), a['id'], b['id']) for i, a in enumerate(R) for b in R[:i] if dist(a['palette'], b['palette']) < lim)
def recolour():
    R = rows('merc'); by = {x['id']: x for x in R}; N = tooNear(R); print(len(N), 'pairs under 35')
    if not N: return
    hit = Counter(i for _, a, b in N for i in (a, b)); keep = {k + '-1' for t, k in KEEP if t == T}; fix = []; left = [(a, b) for _, a, b in N]
    while left:  # the look in the most near pairs is the one recoloured
        c = Counter(i for p in left for i in p if i not in keep); i = c.most_common(1)[0][0]; fix.append(i); left = [p for p in left if i not in p]
    msg = ('These looks have a colour scheme too close to another look\'s in the same table (mean RGB distance after the best matching, floor 35). Give each a clearly different scheme that still suits the person, his colouring and his outfit, and reuse no other scheme of the table. Change only colour words in "clothes" (and in "lowerGarment" and "kit" where they name a colour); keep every garment.\n\nALL SCHEMES OF THE TABLE:\n'
           + '\n'.join(f'{x["id"]}: ' + ', '.join(f'{a} {b}' for a, b in x['palette']) for x in R) + '\n\nRECOLOUR THESE:\n' + '\n'.join(json.dumps({k: by[i][k] for k in ('id', 'name', 'face', 'clothes', 'lowerGarment', 'kit', 'palette') if k in by[i]} | {'tooNear': [b if a == i else a for _, a, b in N if i in (a, b)]}, ensure_ascii=False) for i in fix)
           + '\n\nReply with one JSON object per look, each on ONE line: {"id", "clothes", "kit", "palette", and "lowerGarment" where it was given}.')
    for x in tries(lambda: P.lastjson(ask(system('merc'), msg, effort='medium')[0], len(fix)), f'recolour {len(fix)}'): by[x['id']].update({k: v for k, v in x.items() if k in ('clothes', 'kit', 'palette', 'lowerGarment')})
    save(R); print('left:', tooNear(R))
HAIR = (('cropped, shaved or mohawk', r'mohawk|shaved|undercut|ridge|very short|close-cropped|cropped close|bald'), ('twin tails, braids or buns', r'\btwin|\b(two|many|double)\b[^,;]{0,30}(tails|braids|buns|plaits|loops)|side tails'), ('bun or updo', r'\bbuns?\b|updo|chignon|\bknot\b|twist\b|coil|pinned|topknot|crown braid'), ('braid', r'braid|plait|tight rows|locks tied'), ('ponytail', r'\btail\b|ponytail|tied'),
        ('bob', r'\bbob\b|chin-length|jaw|shoulder'), ('short', r'short|crop|hacked'), ('long curls or waves', r'curl|ringlet|wav|cascade'), ('long and loose', r'.'))
TONE = (('black', r'black|raven|ebony|\bjet\b|charcoal|ink'), ('white or silver', r'white|silver|platinum|grey|ash-?white|pearl|snow|frost|cream'), ('blonde', r'blond|gold|honey|wheat|sand|lemon|yellow|amber|caramel|flax'), ('brown', r'brown|chestnut|mahogany|walnut|chocolate|caramel|toffee|tawny|hazel'), ('red or orange', r'red|copper|auburn|ginger|orange|scarlet|crimson|flame|rust|tangerine|wine|burgundy|cherry|maroon|fox'),
        ('pink', r'pink|rose|magenta|raspberry|peach|fuchsia'), ('purple', r'purple|violet|lilac|lavender|plum|amethyst|indigo'), ('blue', r'blue|navy|azure|aqua|turquoise|teal|cyan'), ('green', r'green|mint|emerald|lime|moss'))
def hair(x):
    """(cut, colour) of a draft line's "skin; hair; eyes" """
    h = (x['fur'].split(';') + ['', ''])[1].lower(); t = re.split(r'\bhair\b', h)[0] if 'hair' in h else h
    return next(k for k, p in HAIR if re.search(p, h)), min(((m.start(), k) for k, p in TONE if (m := re.search(p, t))), default=(0, 'other'))[1], h.strip()
def hairbad(d):
    """two women of one job with the same hair, or one cut or colour over a quarter of the table"""
    H = {i: hair(x) for i, x in d.items()}; n = len(H); bad = []
    for j, what in ((0, 'cut'), (1, 'colour')):
        c = Counter(h[j] for h in H.values()); bad += [f'{what} "{k}" on {v} of {n}, over a quarter' for k, v in c.items() if v > n / 4]
    job = defaultdict(list); [job[i.rsplit('-', 1)[0]].append(i) for i in H]
    for g, ii in job.items():
        bad += [f'{a} and {b} (one job): {H[a][2]} / {H[b][2]}' for m, a in enumerate(ii) for b in ii[:m] if H[a][:2] == H[b][:2]]
        bad += [f'{g}: {c} women with the cut "{k}"' for k, c in Counter(H[i][0] for i in ii).items() if c > 2]
    return bad
def hairs():
    """hair variety of a women's table (pt 1777)"""
    d = {i: x for k in ('merc', 'thrall') for i, x in drafts(k).items()}; H = {i: hair(x) for i, x in d.items()}; bad = hairbad(d); tw = defaultdict(list); [tw[h[:2]].append(i) for i, h in H.items()]
    for j, what in ((0, 'cut'), (1, 'colour')): print(f'hair {what}:', ', '.join(f'{k} {v}' for k, v in Counter(h[j] for h in H.values()).most_common()))
    print('most common pairs of cut and colour:', ', '.join(f'{a}, {b} {len(v)}' for (a, b), v in sorted(tw.items(), key=lambda x: -len(x[1]))[:8])); print(len(bad), 'hair repeats:', *bad, sep='\n  ')
def rehair(want):
    """new hair for chosen women, the rest of the face kept (one Opus medium call)"""
    R = rows(); by = {x['id']: x for x in R}; DR = {k: drafts(k) for k in ('merc', 'thrall')}; d = DR['merc'] | DR['thrall']
    msg = ('THE HAIR OF THE WHOLE TABLE:\n' + '\n'.join(f'{i}: {hair(x)[2]}' for i, x in d.items()) + '\n\nTHE CHECK FOUND THESE REPEATS:\n' + '\n'.join(hairbad(d)) + f'\n\nGive new hair to {", ".join(want)}, so that inside each job every cut and colour differs. It suits the person, her work and her colours, and her cut and colour are unlike anyone\'s in her job. Nobody bald, cropped to the scalp or shaved.\n'
           + '\n'.join(json.dumps({k: by[i][k] for k in ('id', 'twist', 'face', 'clothes')}, ensure_ascii=False) for i in want) + '\n\nReply with one JSON object per woman, each on ONE line: {"id", "hair": colour, length and cut in 5 to 12 words, with the word "hair", "face": her face text with only the hair (and brows, where their colour follows it) changed}.')
    def go(): r = P.lastjson(ask(system('merc'), msg, effort='medium')[0], len(want)); assert {x['id'] for x in r} == set(want) and all(';' not in x['hair'] for x in r); return r
    for x in tries(go, f'rehair {len(want)}'):
        o = by[x['id']]; k = o['kind']; f = DR[k][x['id']]['fur'].split(';'); print(x['id'], '|', f[1].strip(), '->', x['hair'], '\n   ', x['face']); f[1] = ' ' + x['hair']; DR[k][x['id']]['fur'] = ';'.join(f); o['face'] = x['face']
    for k, dd in DR.items(): open(f'{D}/draft-{k}.txt', 'w').write('\n'.join(' | '.join(x[c] for c in COL[k]) for x in dd.values()) + '\n')
    save(R); hairs()
def check():
    out = {}
    for kind in ('merc', 'thrall'):
        R = rows(kind); n = len(R); d = drafts(kind); q = Q[T]; tab = lambda f, want: print(f'{kind} {f}:', ', '.join(f'{k} {c[k]} ({want.get(k, 0)})' for k in dict.fromkeys(list(want) + list(c))))
        if not R: continue
        c = Counter(x['body'] for x in R); tab('body', counts(q['body'], n)); c = Counter(x['clothingFamily'] or 'rags' for x in R); tab('clothing', counts({k: v for k, v in q['clothing'].items() if v}, sum(1 for x in R if x['clothingFamily'])))
        c = Counter(x['archetypeFamily'] for x in R); tab('family', {x['family']: round(x['proposed'] * n / 100) for x in MIX['archetypes'][GEN]['families']}); print(kind, 'marks', dict(Counter(x['mark'].split(':')[0] for x in R if x.get('mark')))); print(kind, 'bulge', dict(Counter(x.get('bulge') for x in R)))
        if kind == 'thrall':
            c = Counter(x['disposition'] for x in R); tab('disposition', {x['name']: round(x['share'] * n / 100) for x in MIX['thralls'][GEN]['dispositions']}); print('weights', dict(Counter(x['restraintWeight'] for x in R)), '| clothes', dict(Counter(x['clothesKind'] for x in R)), '| cuts', dict(Counter(x['ragsCut'] for x in R if x['clothesKind'] == 'rags')), '| keepsakes', sum(bool(x.get('keepsake')) for x in R))
        by = defaultdict(list); [by[x['group']].append(x) for x in R]
        for k, v in by.items():
            if len({x['archetypeFamily'] for x in v}) < len(v): print('  SAME FAMILY TWICE', k, [x['archetypeFamily'] for x in v])
            if len(v) != dict((g[1], g[3]) for g in groups())[k]: print('  COUNT', k, len(v))
        if kind == 'thrall': [print('  CLASH', b) for b in clash({x['id']: {'family': x['archetypeFamily']} for x in R})]
        for x in R:
            for f, df in (('archetypeFamily', 'family'), ('body', 'body')):
                if x[f] != d[x['id']][df]: print('  moved from the draft', x['id'], f, d[x['id']][df], '->', x[f])
            t = json.dumps(x, ensure_ascii=False); bad = re.findall(r'\b(petite|child\w*|teen\w*|kid|kids|boyish|slave|latex|denim|zipper\w*|tank top' + (r'|girl\w*|lass|school\w*|student|doll\w*|tiny|little one' if GEN == 'woman' else '') + r')\b', ' '.join(str(x.get(k, '')) for k in ('name', 'face', 'bodyText', 'clothes', 'kit', 'expression', 'twist')), re.I)
            if bad: print('  word', x['id'], bad)
            if GEN == 'woman' and not x.get('mark') and re.search(r'\b(scar(?:s|red)?|nick\w*|notch\w*|tattoo\w*)\b', x['face'] + x['bodyText']): print('  a mark not counted', x['id'], x['face'], '|', x['bodyText'])
            if RACE == 'elf' and not re.search(r'\bears?\b|eared', x['face']): print('  no ears', x['id'])
            if GEN == 'man' and x.get('bulge') == 'large' and (x.get('lowerGarment') or '#') not in x['clothes']: print('  lowerGarment not in clothes', x['id'])
            if x.get('bulge') == 'large' and x['body'] in ('lean', 'slender', 'mature'): print('  bulge on', x['body'], x['id'])
        for f in ('name', 'twist'):
            for v, k in Counter(x[f] for x in R).items():
                if k > 1: print('  twice', f, v)
    print('schemes under 35:', tooNear(rows('merc')))
    if GEN == 'woman': hairs(); print('bald or cropped to the scalp (at most 1):', [x['id'] for x in rows() if re.search(r'\bbald\b|shaven head|buzz|cropped very short|close-cropped', x['face'])])
def asdraft(x):
    """a finished row as a draft line, its real clothes in full"""
    th = x['kind'] == 'thrall'; r = x.get('restraint') or ''
    return {'id': x['id'], 'who': x['twist'], 'family': x['archetypeFamily'], 'disposition': x.get('disposition', ''), 'body': x['body'], 'bulge': x.get('bulge', '-'), 'colours': ', '.join(f'{a} {b}' for a, b in x['palette']),
            'clothing': ((f'rags, {x["ragsCut"]}: ' if x['clothesKind'] == 'rags' else f'worn-out, {x["clothingFamily"]}: ') if th else x['clothingFamily'].replace(', ', ' ') + ': ') + x['clothes'], 'variant': x['variant'], 'restraint': x['restraintWeight'] + (': ' + r if r and r != 'none' else '') if th else '',
            'keepsake': x.get('keepsake') or '-', 'fur': x['face'], 'jobPiece': x.get('jobPiece', ''), 'trade': x['work'].split(':')[0], 'mark': x.get('mark') or '-'}
def redo(want):
    """chosen looks made new, as other people, beside the finished rows (mercs first, so the thralls see them): one Opus medium draft call a kind and one fix call on the code's report, then one Opus medium call a group writes them out"""
    why = json.load(open(D + '/redo-notes.json')) if os.path.exists(D + '/redo-notes.json') else {}
    for kind in ('merc', 'thrall'):
        R = rows(); by = {x['id']: x for x in R}; new = [i for i in want if by[i]['kind'] == kind]
        if not new: continue
        f = f'{D}/redo-{kind}.txt'; kept = {x['id']: asdraft(x) for x in R if x['kind'] == kind and x['id'] not in new}; n = len(kept) + len(new); G = {g[1]: g for g in groups(kind)}; gk = list(dict.fromkeys(by[i]['group'] for i in new)); M = mercfam()
        L = lambda x, c: ' | '.join(x[k] for k in c); c1 = {'merc': ['id', 'who', 'family', 'body', 'clothing', 'variant', 'colours'], 'thrall': ['id', 'who', 'family', 'disposition', 'body', 'clothing', 'restraint', 'jobPiece', 'colours']}[kind]
        slots = []
        for k in gk:
            st = [kept[i] for i in ids(G[k]) if i in kept]; slots.append(f'- {k} ({G[k][2]}): write {", ".join(i for i in new if by[i]["group"] == k)}.' + (' Staying in this job: ' + '; '.join(f'{x["family"]}{", " + x["disposition"] if kind == "thrall" else ""}, {x["body"]}, {x["clothing"].split(":")[0]}{", " + famof(x["restraint"]) if kind == "thrall" else ""}' for x in st) + '.' if st else '')
                         + (f' Taken by the mercenaries of this skill: {", ".join(M[k[7:]].values())}.' if kind == 'thrall' and k[7:] in M else '') + (f' Taken by the thralls of this skill: {", ".join(x["archetypeFamily"] for x in R if x["group"] == "thrall-" + k)}.' if kind == 'merc' and G[k][4] == 'work' else ''))
        have = lambda fn: ', '.join(f'{a} {b}' for a, b in Counter(fn(x) for x in kept.values()).most_common())
        left = (f'The {len(kept)} looks that stay already hold: families: {have(lambda x: x["family"])}. Bodies: {have(lambda x: x["body"])}. ' + (f'Large bulges: {sum(x["bulge"] == "large" for x in kept.values())}. ' if GEN == 'man' else '') + f'Clothing: {have(lambda x: x["clothing"].split(":")[0])}.' + (f' Dispositions: {have(lambda x: x["disposition"])}. Restraint weights: {have(lambda x: famof(x["restraint"]))}. Keepsakes: {sum(x["keepsake"] != "-" for x in kept.values())}.' if kind == 'thrall' else ''))
        msg = (f'A FINISHED TABLE WITH GAPS: {RACE} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}. {len(new)} of its {n} looks were taken out because they repeated somebody. You fill the gaps with NEW people.\n\nTHE MERCENARIES{", who stay" if kind == "thrall" else " that stay"}:\n'
               + '\n'.join(L(asdraft(x), ['id', 'who', 'family', 'body', 'clothing'] if kind == 'thrall' else c1) for x in R if x['kind'] == 'merc' and x['id'] not in new) + '\n\nTHE THRALLS THAT STAY:\n' + '\n'.join(L(asdraft(x), c1 if kind == 'thrall' else ['id', 'who', 'family', 'body', 'clothing']) for x in R if x['kind'] == 'thrall' and x['id'] not in want)
               + '\n\nTAKEN OUT, not to be written again in other words:\n' + '\n'.join(f'{i}: {by[i]["twist"]} ({by[i]["archetypeFamily"]})' + (f' Why: {why[i]}.' if i in why else '') for i in new) + f'\n\nTHE GAPS:\n' + '\n'.join(slots) + f'\n\nTHE DISTRIBUTION, a guide for the whole {n}: come close, not exact\n\n{shares(n, kind)}\n\n{left}\n\nPick the new looks so the whole table ends near the guide.\n\n'
               + (RULE if kind == 'thrall' else '') + 'Inside one job every look is a DIFFERENT archetype family' + (' and disposition, with at least three restraint weights' if kind == 'thrall' else '') + '. Think of the person first: who would plausibly end up doing this work here, with which old job behind him, and what would he really wear and carry? Then give each a build, face, hair, outfit and manner that nobody else in the table has: read every new line against the same job, against the same family anywhere in the table, and against the outfits of both lists. '
               'Attractive men a player would like at first sight, their outfits each with its own main garment, cut and accent. Plan it, fix what is off, then write the final lines and nothing after them.\n\n'
               f'One line per new look, in the order of the gaps, {len(COL[kind])} fields split by " | ", no header, no table rules, no bold:\n{cols(kind)}')
        def go(m, need):
            txt, tok = ask(system(kind), m, effort='medium'); open(f + '.raw', 'w').write(txt); d = parse(txt, kind, set(new)); miss = [i for i in need if i not in d]; print(kind, len(d), tok, 'tokens out', flush=True); assert d and not miss, miss; return d
        order = [i for g in groups(kind) for i in ids(g)]; whole = lambda d: {i: (d | kept)[i] for i in order}
        if os.path.exists(f): d = parse(open(f).read(), kind, set(new))
        else:
            d = tries(lambda: go(msg, new), 'redo ' + kind); bad = report(whole(d), kind); print(len(bad), 'to fix:', *bad, sep='\n  ', flush=True); show = lambda: '\n'.join(L(d[i], COL[kind]) for i in new)
            if bad: d.update(tries(lambda: go(msg + '\n\nTHE LINES YOU WROTE:\n' + show() + '\n\nTHE COUNT CHECK FOUND (only your new lines can change):\n' + '\n'.join('- ' + b for b in bad) + '\n\nFix these, changing as few lines as you can: a new family means a new person. Reply with only the changed lines, whole, in the same form.', []), 'fix ' + kind)); print('left:', *report(whole(d), kind), sep='\n  ', flush=True)
            open(f, 'w').write(show() + '\n')
        fill(kind, gk, new, d, kept)
EAR = r"\b(nick\w*|notch\w*|torn|ragged|clipped|missing)\b[^,;.]{0,30}\bears?\b|\bears?\b[^,;.]{0,40}\b(nick\w*|notch\w*|torn|ragged\w*|missing|clipped|rings?|studs?|cuff|hoops?|piercing)\b|\b(rings?|studs?|cuff|hoops?)\b[^,;.]{0,25}\bears?\b|earring"
def marks():
    """bold scars and marks for a finished table (pts 1772, 1773): the writer picks who carries one, clears about half of the thin scars and the surplus nicked and pierced ears, by swapping exact phrases; drawn and kept looks stay (one Opus medium call)"""
    R = rows(); by = {x['id']: x for x in R}; stay = sorted({os.path.basename(f)[:-4] for f in glob.glob(D + '/*/prompts/*.txt')} | {k + '-1' for t, k in KEEP if t == T}); n = len(R); F = ('face', 'bodyText', 'clothes')
    ear = [x['id'] for x in R if re.search(EAR, x['face'] + '; ' + x['clothes'])]; thin = [x['id'] for x in R if re.search(r'\bscar(s|red)?\b', x['face'])]; print(len(ear), 'ears,', len(thin), 'face scars before')
    msg = ('THE FINISHED TABLE:\n' + '\n'.join(' | '.join(str(x.get(k) or '-') for k in ('id', 'archetypeFamily', 'disposition', 'twist', 'body') + F + ('restraintWeight',)) for x in R)
           + f'\n\nThe designer loves the table but misses real scars ("someone with a closed half eye is classic right?"), and finds nicked and pierced ears far too common. Do four things.\n1. BOLD MARKS, a guide: {marks_guide(n)} An existing scar may grow into the bold one, and who already has a bold one counts. '
           'The mark comes from who he is and what he lived through. Mostly veterans, berserkers, bad boys, barbarians, sellswords, scary softies, with one or two surprises; the beauties and the sweet ones stay clean. Both mercenaries and thralls, no two marks alike, never two of one kind in the same job. He stays as attractive as before: a healed, striking mark, never a fresh wound, never a lost limb. A body mark sits where his clothes leave him bare.\n'
           f'2. EARS: code finds {len(ear)} looks with a nicked or pierced ear: {", ".join(ear)}. Bring it to about {round(50 * n / 305)}: keep it where it suits the person best (pirates, performers, fighters) and make the others\' ears whole and plain.\n'
           f'3. THIN SCARS: of the face scars ({", ".join(thin)}) take about half of the thin ones away.\n4. RESTRAINT MARKS: about six thralls with middle or heavy restraints, the defiant or the long-held, show old healed lash marks or rope-worn fur on bare back, shoulders or wrists, kind "restraint". They have no bold mark.\n'
           f'These looks are already drawn or kept and do not change: {", ".join(stay)}.\nWork by swapping phrases: copy the old phrase exactly from "face", "bodyText" or "clothes" and give the new one, so the sentence still reads well; to add a mark, swap a short phrase for itself plus the mark. Touch nothing else.\n\n'
           'Reply with one JSON object per changed look, each on ONE line: {"id", "mark": "<kind>: a few words" or "", "swaps": [["face", "old phrase", "new phrase"], ...]}. For an unchanged look that already carries a bold mark: {"id", "mark", "swaps": []}.')
    def go():
        txt, tok = ask(system('merc'), msg, effort='medium'); r = [x for x in P_lines(txt) if x.get('id') in by]; print(len(r), 'lines', tok, 'tokens'); open(D + '/marks.jsonl', 'w').write('\n'.join(json.dumps(x, ensure_ascii=False) for x in r) + '\n'); assert len(r) > 40, len(r); return r
    L = [json.loads(l) for l in open(D + '/marks.jsonl')] if os.path.exists(D + '/marks.jsonl') else tries(go, 'marks'); [x.setdefault('mark', '') for x in R]
    for x in L:
        o = by[x['id']]; o['mark'] = x['mark']
        for k, a, b in x['swaps'] if x['id'] not in stay else []:
            if k not in F or o[k].count(a) != 1: print('  NOT SWAPPED', x['id'], k, '|', a, '->', b); continue
            o[k] = o[k].replace(a, b); print(x['id'], f'[{o["archetypeFamily"]}]', x['mark'] or '-', '|', a, '->', b)
    for kind in ('merc', 'thrall'):  # the drafts carry the marks too
        d = drafts(kind); [d[i].update(mark=by[i]['mark'] or '-') for i in d]; open(f'{D}/draft-{kind}.txt', 'w').write('\n'.join(' | '.join(x[c] for c in COL[kind]) for x in d.values()) + '\n')
    save(R); print(sum(bool(re.search(EAR, x['face'] + '; ' + x['clothes'])) for x in R), 'ears,', sum(bool(re.search(r'\bscar(s|red)?\b', x['face'])) for x in R), 'face scars after;', dict(Counter(x['mark'].split(':')[0] for x in R if x['mark'])))
def norm(x):
    """one spelling for the fixed words of a row"""
    x['clothingFamily'] = re.sub(r'^(non-revealing|uniform) (?=body|plain)', r'\1, ', x['clothingFamily'].replace('armoured', 'armored')); a, b = x['work'].split(':', 1); g = x['group'].removeprefix('thrall-')
    if x['kind'] == 'thrall': a = {'animal-handling': 'Animal Handling'}.get(g, g.capitalize())
    if isinstance(x['personality'], list): x['personality'] = ', '.join(x['personality'])
    x['work'] = a.replace('Animal handling', 'Animal Handling') + ':' + b; return x
def mend():
    """tables/TABLE/mend.json {id: what its outfit repeats} -> a new outfit for the same person (one Opus medium call)"""
    N = json.load(open(D + '/mend.json')); R = rows(); by = {x['id']: x for x in R}; kind = by[next(iter(N))]['kind']; F = ('clothes', 'clothingSubtype', 'lowerGarment', 'palette', 'restraint', 'keepsake')
    msg = ('EVERY OUTFIT OF THE TABLE:\n' + '\n'.join(f'{x["id"]} | {x["body"]} | {x.get("ragsCut") or x["clothingFamily"]} | {x["clothes"]}' for x in R) + '\n\nTHESE OUTFITS REPEAT ANOTHER. Give each person a new one that suits who he is: another main garment in another cut, a silhouette and accent nobody else in the table has. '
           'Keep the person, body, bulge, clothes kind, rags cut or clothing family, and the colour scheme. Change "restraint" only where its words no longer fit the clothes, and "keepsake" only where the note says so; nothing hangs over the lower garment of a large bulge.\n' + '\n'.join(json.dumps(by[i], ensure_ascii=False) + '\n  repeats: ' + w for i, w in N.items())
           + '\n\nRead the new outfits against each other and the table, then reply with one JSON object per person, each on ONE line: {"id", "clothes", "palette", and "clothingSubtype", "lowerGarment", "restraint", "keepsake" where the person has them}.')
    def go(): r = P.lastjson(ask(system(kind), msg, effort='medium')[0], len(N)); assert {x['id'] for x in r} == set(N); return r
    for x in tries(go, f'mend {len(N)}'): by[x['id']].update({k: x[k] for k in F if k in x and k in by[x['id']]}); print(x['id'], '|', x['clothes'], '|', by[x['id']].get('keepsake'))
    save(R)
def fill(kind, gk, new, d, kept):
    G = {g[1]: g for g in groups(kind)}; SYS = system(kind); R = rows(); wr = {}; old = {x['id']: x for x in R}
    def one(k):
        me = [i for i in ids(G[k]) if i in new]; sk = k.removeprefix('thrall-')
        near_ = [x for x in R if x['id'] not in new and (x['group'] in (k, sk) or x['archetypeFamily'] in {d[i]['family'] for i in me})]
        eg = next(x for x in R if x['kind'] == kind and x['id'] not in new and (x.get('bulge') == 'large' if GEN == 'man' else kind == 'merc' or x['clothesKind'] == 'worn-out' and x.get('keepsake'))); ks = [a for a in eg if a not in ('kind', 'group', 'job')]
        msg = ('THE NEW LOOKS OF THE TABLE, as drafted:\n' + '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in new) + '\n\nTHE LOOKS THAT STAY and stand nearest to yours (the same job, or the same archetype family):\n' + '\n'.join(f'{x["id"]} | {x["archetypeFamily"]} | {x["twist"]} | {x["body"]} | {x["face"]} | {x["clothes"]} | {x["kit"]}' for x in near_)
               + f'\n\nYOUR JOB: write out these {len(me)} looks of "{G[k][2]}" in full:\n' + '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in me)
               + '\n\nKeep each person, archetype family, body, bulge, clothing family and scheme of the draft' + (', the disposition, clothes kind and restraint weight too' if kind == 'thrall' else '') + '. Make each one a real, attractive person a player would want, clearly different in face, silhouette and outfit from the looks above. '
               'Write one JSON object per look, each on ONE line, with exactly these fields, in the manner of this finished row of the table (its form, never its content):\n' + json.dumps({a: eg[a] for a in ks}, ensure_ascii=False)
               + '\n"twist" is the draft\'s plain sentence. "personality": three to five plain traits. "name": the race, then what he is or was, in two or three plain words' + (', then "thrall"' if kind == 'thrall' else '') + '. "clothes": one line, concrete garments with their colours, fit and what shows. "work": the skill, a colon, the job in plain words. '
               + ('"before": his old job in 4 to 10 plain words. "clothesKind" is "rags" (then "ragsCut", and clothingFamily and clothingSubtype "") or "worn-out" (then both clothing fields, ragsCut ""). "restraint": one sentence or "none". "keepsake" may be "". ' if kind == 'thrall' else '') + '"lowerGarment" only with a large bulge: the lower garment\'s words exactly as they stand in "clothes". No pose, no place, no scenery.')
        def go():
            r = P.lastjson(ask(SYS, msg, effort='medium')[0], len(me)); assert [x['id'] for x in r] == me, [x['id'] for x in r]
            for x in r:
                x['clothingFamily'] = x['clothingFamily'].replace('armoured', 'armored'); assert len(x['palette']) == 3 and x['name'] and x['clothes'] and x['archetypeFamily'] == d[x['id']]['family'] and x['body'] == d[x['id']]['body'], x['id']; assert not set(ks) - {'lowerGarment'} - set(x), set(ks) - set(x)
            return r
        for x in tries(go, k): wr[x['id']] = {a: old[x['id']][a] for a in ('kind', 'group', 'job')} | x
        print(k, 'written', flush=True)
    t = time.time()
    with cf.ThreadPoolExecutor(6) as ex: list(ex.map(one, gk))
    assert set(wr) == set(new); save([norm(wr.get(x['id'], x)) for x in R]); f = f'{D}/draft-{kind}.txt'; dr = drafts(kind); by = {x['id']: x for x in rows(kind)}
    for i in dr: dr[i] = (d[i] if i in wr else dr[i]) | {'who': by[i]['twist']}
    open(f, 'w').write('\n'.join(' | '.join(x[c] for c in COL[kind]) for x in dr.values()) + '\n'); print(len(wr), kind, 'rows new', round(time.time() - t), 's', flush=True)
def audit():
    """the audit reader (Opus low, unit-art section 9) lists looks that read as the same man or the same outfit; one Opus medium call rewrites the lesser of each pair"""
    R = rows(); by = {x['id']: x for x in R}; keep = {k + '-1' for t, k in KEEP if t == T} | {os.path.basename(f)[:-4] for f in glob.glob(D + '/*/prompts/*.txt')}  # liked or already drawn looks stay
    sysm = ('You audit the unit character table of a fantasy mercenary game: one race and gender, every look a collectible character. The designer wants no two characters alike.\n'
            '- PERSONA: two looks are the same when a player who met both would say "that\'s the same guy again": the same archetype in the same kind of job with the same build and look. The sentences are plain on purpose, so similar wording alone is no repeat. Compare every pair inside each archetype family first, then across families.\n'
            '- OUTFIT: two outfits are the same when they draw as the same main garments in the same cut, recoloured (two open sleeveless vests over bare abs with tight breeches). Compare every pair of the same job first, then inside each clothing family. Shared garment types are fine; the silhouette, main garment, cut and accents must differ.\nReport only real repeats, the ones a player would notice, never a shared theme.')
    msg = '\n'.join(f'{x["id"]} | {x["name"]} | {x["archetypeFamily"]} | {x["twist"]} | {x["body"]} | {x["clothingFamily"] or "rags"}: {x["clothes"]}' for x in R) + '\n\nReply with one JSON object per repeat, each on ONE line, the look to change first: {"change": id, "like": id, "what": "persona" or "outfit", "why": up to 20 words}. Then one last line: END'
    txt, tok = ask(sysm, msg, effort='low'); F = [x for x in P_lines(txt) if x.get('change') in by and x.get('like') in by]
    for x in F:
        if x['change'] in keep: x['change'], x['like'] = x['like'], x['change']
    F = [x for x in F if x['change'] not in keep]
    json.dump(F, open(D + '/audit.json', 'w'), indent=1, ensure_ascii=False); print(len(F), 'repeats', tok, 'tokens'); [print(' ', x['what'], x['change'], '~', x['like'], '|', x['why']) for x in F]
    ch = defaultdict(list); [ch[x['change']].append(x) for x in F]
    def fix(kind):
        ii = [i for i in ch if by[i]['kind'] == kind]
        if not ii: return
        m = ('THE TABLE:\n' + '\n'.join(f'{x["id"]} | {x["name"]} | {x["archetypeFamily"]} | {x["twist"]} | {x["clothes"]}' for x in R if x['kind'] == kind) + '\n\nTHESE LOOKS READ AS A REPEAT OF ANOTHER. Rewrite each so it is clearly its own: a persona repeat becomes another kind of person (the plain sentence, personality, expression, and the name, kit and work where they follow), an outfit repeat a new outfit (another main garment or cut in the same clothing family). Keep id, archetype family, body, bulge, clothing family, face, fur and the colour scheme'
             + ('; for a thrall also the disposition, clothes kind and restraint weight' if kind == 'thrall' else '') + '. The new person or outfit must repeat nobody else in the table.\n' + '\n'.join(json.dumps(by[i], ensure_ascii=False) + '\n  repeats: ' + '; '.join(f'{x["what"]} of {x["like"]} ({x["why"]})' for x in ch[i]) for i in ii)
             + '\n\nReply with one JSON object per look, whole, the same fields, each on ONE line.')
        for x in tries(lambda: P.lastjson(ask(system(kind), m, effort='medium')[0], len(ii)), f'fix {len(ii)} {kind}'):
            o = by[x['id']]; assert x['archetypeFamily'] == o['archetypeFamily'] and x['body'] == o['body'], x['id']; o.update({k: v for k, v in x.items() if k not in ('kind', 'group', 'job', 'id', 'face')})
    with cf.ThreadPoolExecutor(2) as ex: list(ex.map(fix, ('merc', 'thrall')))
    save(R)
def P_lines(t):
    out = []
    for l in t.splitlines():
        try: out.append(json.loads(l.strip().rstrip(',')))
        except Exception: pass
    return [x for x in out if isinstance(x, dict)]
PLAIN = ('One simple, warm sentence that gives the picture of the person: his main trait, his race, what he does or fights with, and the manner he does it in. The designer\'s own example: "A cheerful wolfkin who fights with a greatsword as big as himself with a smile." '
         'More in that manner: "A cold wolfkin executioner who does any job as long as he is paid." / "A fatherly wolfkin cook who makes sure everyone has eaten." Ordinary words, the kind of thing anyone would say about him at a glance. '
         'No invented incident, no quirky habit, no odd detail or number, no pet name, no joke or punchline, no clever contrast.')
def plain(want=None):
    """the descriptions made plain and generic (the designer: "the descriptions are cheesy", "can you just make them more generic"); the look (face, body, clothes, colours) is not touched"""
    R = [x for x in rows() if not want or x['id'] in want]; F = ('twist', 'personality', 'before', 'work', 'kit')
    sysm = (f'You edit the short descriptions in the unit character table for {WORLD}. The designer finds them cheesy and wants them more generic.\n' + PLAIN
            + '\nFields: "twist": the one sentence, 9 to 18 words, opening in the way that suits him (not always "A <trait> <race> who"). "personality": three to five plain traits, comma separated ("calm, patient, protective"). "before" (thralls only): his old job, plainly, 4 to 10 words ("A coal miner who led a strike"). "work": the skill, a colon, then the job in 4 to 10 plain words. "kit": the same objects with their materials and colours, word for word where you can; drop only pet names and jokes.'
            ' Keep the archetype, the disposition, the job and the basic idea of each person. Two people may sound alike; that is fine.')
    def one(b):
        msg = '\n'.join(json.dumps({k: x[k] for k in ('id', 'name', 'archetypeFamily', 'disposition') + F if x.get(k)}, ensure_ascii=False) for x in b) + '\n\nReply with one JSON object per character, each on ONE line: {"id", "twist", "personality", "work", "kit", and "before" where it was given}.'
        def go():
            r = P.lastjson(ask(sysm, msg, effort='medium')[0], len(b)); assert [y['id'] for y in r] == [x['id'] for x in b]; return r
        for x, y in zip(b, tries(go, f'plain {b[0]["id"]}..')): x.update({k: y[k] for k in F if x.get(k) and y.get(k)})
    bs = [R[i:i + 44] for i in range(0, len(R), 44)]
    with cf.ThreadPoolExecutor(4) as ex: list(ex.map(one, bs))
    return R
def pics(want):
    """pose, place and faces for chosen rows (Opus low, the designer 2026-12-18: "for poses / sprites can just use opus low correct?"), then prompts; draw with P=tables/T/pics/prompts O=T ./pilot-draw.sh ID"""
    R = {x['id']: x for x in rows()}; P.OUT = D + '/pics'; os.makedirs(P.OUT + '/prompts', exist_ok=True); pick = [R[i] for i in want]
    json.dump(pick, open(P.OUT + '/table.json', 'w'), indent=1, ensure_ascii=False); P.UNITS[:] = [(T, x['kind'], x['job']) for x in pick]
    P.ask = lambda s, u, effort: ask(s, u, effort='low'); P.stage(); P.render()
BODY = {'bara': 'a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs', 'hunk': 'an athletic hunk build: hard muscle, sculpted abs, strong shoulders, a narrow waist',
        'musclegut': 'a heavy musclegut build: big muscles with a big round belly, heavy shoulders, thick forearms', 'bear': 'a huge bear build: a broad barrel chest, thick arms, a heavy soft middle',
        'chubby': 'a chubby build: a big soft belly, full cheeks, little visible muscle', 'lean': 'a lean build: wiry muscle, long limbs', 'slender': "a slender build: long legs, a narrow waist, a dancer's light muscle"}  # never trimmed (pt 1767)
BODY |= {'slender': 'a tall, willowy build: long legs, a narrow waist, light muscle', 'curvy': 'a curvy hourglass build: a full bust, a clear waist, round hips', 'voluptuous': 'a voluptuous build: a very full bust, wide hips, soft strong thighs', 'athletic': 'an athletic build: toned, sporty muscle, firm shoulders, strong thighs', 'thick': 'a heavy-set, soft build: a round belly, broad hips and thighs'} if len(sys.argv) > 2 and GEN == 'woman' else {}  # unit-art section 3, "Women"
LOOKS = {'elf': 'long pointed ears'}  # what the race shows on anyone who is no furry
def lean(folder, want):
    """the picture prompts for chosen rows, lean (pts 1762, 1764, 1766-1768): one Opus low call writes the short lines from the full rows, code builds the prompt; draw with P=tables/T/FOLDER/prompts O=T-FOLDER ./pilot-draw.sh ID."""
    R = {x['id']: x for x in rows()}; pick = [R[i] for i in want]; O = f'{D}/{folder}'; os.makedirs(O + '/prompts', exist_ok=True)
    sysm = (f'You write the short lines of splash-art prompts for finished characters of {WORLD}. An image model draws each from your words alone. Short, plain words draw best: say only what makes this person recognisable and let the model compose the rest.\n'
            '- "out": the outfit in about 20 words, read after "He wears": the main garments with their colours. A bare chest is said as "nothing over his bare chest but ...", or "... over his bare chest". If the bulge is large, the lower garment is a plain fitted one and nothing hangs over it.\n'
            '- "lower": only for a large bulge, the lower garment\'s words exactly as they stand in "out"; else "".\n- "res": the restraints in under 20 words, every piece named, or "".\n- "kit": the weapon, tool or companion in under 10 words, read after "He has".\n'
            '- "look": fur colours, eyes, hair and his bold mark if he has one, under 25 words, read after "a furry anthro wolf:". No build: the code adds it.\n'
            '- "pose": ONE sentence, 12 to 22 words. The set leans dynamic: most open with "Dynamic action shot:" and name one big movement and what flies with it, for fighters, workers and thralls alike ("Dynamic action shot: he spins low, the great axe sweeping around him in a wide circle, his cloak and hair flying, eyes cold." / a cook tossing a pan of flames / a smith mid-blow, sparks flying). A quiet person may have a calm moment, with no "Dynamic action shot:". The movement comes from who he is and what he does, uses the kit he has, and no two in the batch move alike. A restrained man can only do what his restraints allow.\n'
            '- "place": the hour, the weather if outdoors, and a PLAIN place in common words, 6 to 14 words ("At dusk, in rain, in a war camp in the woods."). Never its specific look. It fits the moment; no place twice.\n'
            '- "faces": four, each 2 to 5 words: neutral, happy, angry, shocked, in this person\'s own way ("a cold, bored look", "a thin, sure smirk").\nEveryone is a grown adult. No text or numbers in the picture.')
    anthro = RACE in KINW and GEN == 'man'; kind = KINW[RACE] if anthro else LOOKS.get(RACE, 'human features')
    if not anthro: sysm = sysm.replace('fur colours, eyes, hair', 'skin, hair, eyes').replace('read after "a furry anthro wolf:"', f'read after "{kind};"').replace(' A bare chest is said as "nothing over his bare chest but ...", or "... over his bare chest".' if GEN == 'woman' else '\0', ' Every garment that covers her is named.')
    if GEN == 'woman': sysm = re.sub(r'- "lower":.*?else ""\.\n', '- "lower": always "".\n', sysm, flags=re.S).replace(' If the bulge is large, the lower garment is a plain fitted one and nothing hangs over it.', '')
    msg = '\n'.join(json.dumps({k: x[k] for k in ('id', 'name', 'twist', 'personality', 'job', 'disposition', 'face', 'clothes', 'bulge', 'kit', 'restraint', 'keepsake', 'body', 'mark') if x.get(k)}, ensure_ascii=False) for x in pick) + '\n\nRead the poses and places against each other, then reply with one JSON object per character, each on ONE line: {"id", "out", "lower", "res", "kit", "look", "pose", "place", "faces"}.'
    def go():
        r = P.lastjson(ask(sysm, msg, effort='low')[0], len(want)); assert [x['id'] for x in r] == want
        for x in r: assert len(x['faces']) == 4 and (by(x).get('bulge') != 'large' or x['out'].count(x['lower']) == 1 and x['lower']), x['id']
        return r
    by = lambda x: R[x['id']]; L = tries(go, 'lean'); json.dump(L, open(O + '/lean.json', 'w'), indent=1, ensure_ascii=False)
    style = next(l for l in open(HERE + '/tables/wolfkin-man/pics/prompts-lean/cooking-2.txt') if l.startswith('Style:')).strip(); dot = lambda s: s.strip().rstrip('.') + '.'
    for x in L:
        r = by(x); out = x['out'].strip().rstrip('.')
        if r.get('bulge') == 'large': out = out.replace(x['lower'], x['lower'] + P.BULGE); out = re.sub(re.escape(P.BULGE) + r'(?= )', lambda m: m.group(0) + ',', out)
        p = (f'A square 1024 × 1024 anime game splash{", kemono" if anthro else ""}. A thin vertical cyan (#00FFFF) line at 75% of the width splits it in two.\n'
             f'Left: a full painted scene to every edge, with his whole figure from head to feet. An attractive {r["name"]}, {"an" if RACE[0] in "aeiou" else "a"} {RACE} man, {kind}{":" if anthro else ";"} {x["look"].strip().rstrip(".")}; {BODY[r["body"]]}. He is a grown adult with a mature adult face and adult proportions. He wears {out}.'
             + (f' Restraints: {dot(x["res"])}' if x['res'] else '') + f' He has {dot(x["kit"])} {dot(x["pose"])} {dot(x["place"])}\n'
             'In the right column: four portraits of the same character, stacked top to bottom, each FILLING the entire square it occupies. Close-ups of the head and shoulders. The background behind them is flat magenta (#FF00FF). A thin horizontal cyan line separates each square from the next. Top to bottom: '
             + '; '.join(f.strip().rstrip('.') for f in x['faces']) + '.\n'); p = fem(p) + style + '\n'
        open(f'{O}/prompts/{x["id"]}.txt', 'w').write(p); bad = re.findall(r'\b(petite|child\w*|teen\w*|slave|latex|denim)\b', p, re.I); print(x['id'], len(p.split()), 'words', bad or '', '\n  ', x['pose'], '\n  ', x['place'], '|', x['faces'])
if __name__ == '__main__':
    a = sys.argv[3:]; c = sys.argv[1]; sys.excepthook = lambda t, e, b: print('dry run, prompt in', os.environ['DRY']) if t is Dry else sys.__excepthook__(t, e, b)
    if c == 'write': lanes = int(a[-1]) if a and a[-1].isdigit() else 3; write([x for x in a if not x.isdigit() and x != 'all'], lanes)
    elif c == 'pics': pics(a)
    elif c == 'redo': redo(a)
    elif c == 'rehair': rehair(a)
    elif c == 'lean': lean(a[0], a[1:])
    elif c == 'plain': new = {x['id']: x for x in plain(set(a))}; save([new.get(x['id'], x) for x in rows()])
    else: {'draft': draft, 'hair': hairs, 'tune': tune, 'audit': audit, 'recolour': recolour, 'mend': mend, 'marks': marks, 'check': check}[c]()
