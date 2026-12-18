"""E-0564 Stage 3: one full race and gender table, text only (D-1103 pts 1749, 1757, 1758). The AI makes it; code only counts. TABLE = e.g. wolfkin-man.
  python3 unit_table.py draft TABLE        -> tables/TABLE/draft-merc.txt, draft-thrall.txt  (one Opus medium call each: a line a look, the whole table planned side by side; then one fix call on the code's report)
  python3 unit_table.py write TABLE [KEY.. | all] [LANES] -> tables/TABLE/rows/<group>.json  (one Opus medium call a group, from its draft lines, seeing the whole draft; skips what is written)
  python3 unit_table.py audit TABLE        -> audit.json: the same guy or outfit again (Opus low reads, Opus medium rewrites the lesser one)
  python3 unit_table.py recolour TABLE     -> fixes schemes under 35 apart (one Opus medium call)
  python3 unit_table.py pics TABLE ID..    -> tables/TABLE/pics/  (pose, place, faces and the prompts for a few chosen rows)
  python3 unit_table.py plain TABLE ID..   -> the descriptions made plain (pt 1761)
  python3 unit_table.py lean TABLE FOLDER ID.. -> tables/TABLE/FOLDER/prompts/  (the lean picture prompts, pts 1764-1768)
  python3 unit_table.py check TABLE        -> counts against the guide
The slots are E-0563 build.py jobs() (a plain list, no dealing), a fighting style at 4 looks (pt 1758)."""
import csv, glob, importlib.util, json, os, re, sys, time, concurrent.futures as cf
from collections import Counter, defaultdict
for m in ('pilot', 'pilot2'): sys.modules.pop(m, None)
H0 = os.path.dirname(os.path.abspath(__file__)); _p = list(sys.path); sys.path[:] = [p for p in sys.path if os.path.abspath(p or '.') != H0]  # E-0563 imports E-0562's own pilot.py
_s = importlib.util.spec_from_file_location('b563', glob.glob(H0 + '/../E-0563-*')[0] + '/build.py'); B = importlib.util.module_from_spec(_s); _s.loader.exec_module(B)
for m in ('pilot', 'pilot2'): sys.modules.pop(m, None)
sys.path[:] = [H0] + _p
import pilot as P
from pilot import HERE, ROOT, X, WORLD, MIX, Q, WHAT, ask, counts, dist, say, section, tries
KEEP = {('wolfkin-man', 'melee-natural-or-beast'): 'the designer likes him, keep this very person, outfit and colours: ' + json.dumps(next(x for x in json.load(open(HERE + '/pilot/table.json')) if x['id'] == 'wolfkin-man-natural-weapons'), ensure_ascii=False),
        ('wolfkin-man', 'thrall-mining'): 'the designer: "wolfkin fallen tollmaster coal hauler is great". Keep this person, his look, clothes and restraints (the collar sits snug, not hanging low), as a heavy quiet grudge (Resentful): ' + json.dumps({k: v for k, v in next(x for x in json.load(open(glob.glob(X + 'E-0562-*/rows2/wolfkin-man-thrall-mining.json')[0]))['rows'] if 'tollmaster' in x['name']).items() if k in ('name', 'twist', 'personality', 'face', 'bodyText', 'heightCm', 'clothes', 'kit', 'palette', 'before', 'keepsake', 'restraint')}, ensure_ascii=False)}
NOTE = {('wolfkin-man', 'two-handed-heavy'): ' [a fifth look already exists: a steady charcoal-black greatsword medic, hunk, gold-edged harness; do not repeat him]'}
COL = {'merc': ['id', 'who', 'family', 'body', 'bulge', 'clothing', 'colours', 'variant', 'fur', 'trade'],
       'thrall': ['id', 'who', 'family', 'disposition', 'body', 'bulge', 'clothing', 'colours', 'restraint', 'keepsake', 'fur', 'jobPiece']}
if len(sys.argv) > 2: T = sys.argv[2]; RACE, GEN = T.split('-'); D = f'{HERE}/tables/{T}'; os.makedirs(D + '/rows', exist_ok=True)
def groups(kind=None):
    return [(k, key, what, 4 if lean == 'style' else n, lean) for k, key, what, n, lean in B.jobs(RACE, GEN) if kind in (None, k)]
def ids(g): return [f'{g[1]}-{i + 1}' for i in range(g[3])]
def shares(n, kind):
    q = Q[T]; out = [f'Bodies: {say(counts(q["body"], n))}.' + (' Lean and chubby: one or two in the table each. Never mature.' if T in ('wolfkin-man', 'catkin-man') else '')]
    nc = n if kind == 'merc' else round(n / 2); out.append(f'Clothing families{" of the worn-out half" if kind == "thrall" else ""}: {say(counts({k: v for k, v in q["clothing"].items() if v}, nc))}.')
    if GEN == 'man': out.append(f'Bulge large: about {round(n * q["bulge"]["large"] / 45)} of the bara, musclegut, bear and chubby, and {round(n * q["bulge"].get("large_hunk", 0) / 45)} hunks; the rest none.')
    if RACE in B.HAIR and GEN == 'man': out.append(f'Head hair in its own style and colour: about {round(n * B.HAIR[RACE])}; the rest only short fur over the crown. Every one a furry anthro.' if RACE != 'dragonkin' else f'Head hair: about {round(n * B.HAIR[RACE])}.')
    tw = {x['family']: x['twists'] for x in csv.DictReader(open(glob.glob(X + 'E-0048-*/samples/ideal-archetypes.csv')[0])) if x['gender'] == GEN}; fam = sorted(MIX['archetypes'][GEN]['families'], key=lambda x: -x['proposed'])
    if kind == 'thrall':
        t = MIX['thralls'][GEN]; w = {'none': 20, 'very light': 18, 'light': 22, 'middle': 24, 'heavy': 20 if GEN == 'man' else 12}
        out += [f'Clothes: half rags, half worn-out. Rags by cut: {say(counts(t["rags"], n - nc))}.', f'Restraint weights: {say(counts(w, n))}.', 'A keepsake on about a third.',
                'Dispositions (with the archetype families that usually live them): ' + '; '.join(f'{d["name"]} {round(d["share"] * n / 100) or 1}' + (f' ({", ".join(d["from"])})' if d['from'] else '') for d in t['dispositions']) + '.']
    out.append('Archetype families, the pool, with about how many looks, and each one\'s meaning or twist ideas:\n' + '\n'.join(f'- {x["family"]} {max(round(x["proposed"] * n / 100, 1), .5):g}: {tw.get(x["family"]) or WHAT.get(x["family"], "")}' for x in fam))
    return '\n'.join(out)
def system(kind):
    ua = open(ROOT + '/docs/design/unit-art.md').read()
    return (f'You write the unit character table for {WORLD}. Each row is one character: who they are, their body, outfit and colours. Players collect these characters and should LIKE them at first sight. '
            'You make the table: you choose each character\'s archetype, body, clothing and the rest yourself, to the distribution you are given. The distribution is a guide: come close to it, not necessarily exact; the right person for the slot comes first. The rules follow; they are the designer\'s.\n\n'
            + section(ua, '### One row', '### Who runs each step') + section(ua, '## 3. Who is drawn', '## 5. Thralls' if kind == 'merc' else '## 6. The splash') + section(ua, '## 9. Variety: the core rule', '### Who checks'))
def parse(txt, kind, want):
    out = {}
    for l in txt.splitlines():
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) == len(COL[kind]) and c[0] in want: out[c[0]] = dict(zip(COL[kind], c))
    return out
def pal(s): return [[m.group(1).strip(' ,;'), m.group(2)] for m in re.finditer(r'([^#]+?)\s*(#[0-9a-fA-F]{6})', s)]
def near(d, lim=35):
    k = [(i, pal(x['colours'])) for i, x in d.items()]; return sorted((round(dist(a[1], b[1])), a[0], b[0]) for n, a in enumerate(k) for b in k[:n] if len(a[1]) == len(b[1]) == 3 and dist(a[1], b[1]) < lim)
def famof(s): return re.split(r'[:,(]', s)[0].strip()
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
        for v, c in Counter(famof(x['clothing']) if kind == 'merc' else x['clothing'].lower() for x in r).items():
            if c > 2: bad.append(f'{g[1]}: {c} looks in {v} clothing')
        if kind == 'thrall' and len({famof(x['restraint']) for x in r}) < 3: bad.append(f'{g[1]}: fewer than three restraint weights')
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
def draft():
    for kind in ('merc', 'thrall'):
        f = f'{D}/draft-{kind}.txt'
        if os.path.exists(f): continue
        G = groups(kind); want = [i for g in G for i in ids(g)]; n = len(want)
        slots = '\n'.join(f'- {g[1]} ({g[2]}): {g[3]} looks, ids {g[1]}-1 to {g[1]}-{g[3]}' + NOTE.get((T, g[1]), '') + (f'\n  {g[1]}-1 is taken: {KEEP[(T, g[1])]}' if (T, g[1]) in KEEP else '') for g in G)
        cols = {'merc': 'id | who: one simple, warm sentence of 9 to 18 words: his main trait, race, what he does or fights with, his manner ("A cheerful wolfkin who fights with a greatsword as big as himself with a smile."); no incident, quirk, odd detail, pet name or joke | archetype family, exactly as in the pool | body | bulge: none or large | clothing family: the outfit idea in 5 to 12 words | three colours, each "name #rrggbb" | weapon, tool or magic variant, a few words | fur colours; hairstyle or "no hair" | camp trade (one of the 17 work skills; a worker\'s is his own)',
                'thrall': 'id | who he is: one simple, warm sentence of 9 to 18 words: his main trait, race, his work or old job, his manner ("A brave wolfkin miner who always stands up for his fellow workers."); no incident, quirk, odd detail, pet name or joke | archetype family, exactly as in the pool | disposition, exactly as listed | body | bulge: none or large | "rags, <cut>: idea" or "worn-out, <clothing family>: idea", 5 to 14 words | the three colours, each "name #rrggbb" | restraint weight: the pieces in a few words (weight alone for none) | keepsake or - | fur colours; hairstyle or "no hair" | job piece in hand'}[kind]
        if GEN == 'woman': cols = cols.replace(' | bulge: none or large', ' | -').replace('have him', 'have her').replace('who he is', 'who she is').replace('his main trait', 'her main trait').replace('his manner', 'her manner').replace('his work', 'her work').replace('a worker\'s is his own', 'a worker\'s is her own')
        msg = (f'THE TABLE TO DRAFT: {RACE} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}, {n} looks in {len(G)} jobs.\n\n{slots}\n\nTHE DISTRIBUTION, a guide for these {n}: come close, not exact\n\n{shares(n, kind)}\n\n'
               + (('THE MERCENARIES ALREADY DRAFTED for this race and gender; the thralls are other people:\n' + '\n'.join(f'- {x["who"]} ({x["family"]}, {x["clothing"]})' for x in parse(open(f'{D}/draft-merc.txt').read(), 'merc', {i for g in groups('merc') for i in ids(g)}).values()) + '\n\n') if kind == 'thrall' else '')
               + 'This is the draft of the whole table: one short line per look. Think of the person first, then what that person would really wear and carry for this job. '
               'Inside one job every look is a DIFFERENT archetype family: that is what makes the options of a job worth having. For wolfkin men with a greatsword one is a stoic warrior, one a golden himbo, one a bad boy, and so on; four or five different people, with different bodies, outfits and weapons. '
               'Across the table nobody is the same guy again: within one archetype family every man has another job, build, face, outfit and manner. Use the whole range of colours, fur colours and hairstyles. Plan it, read the lines against each other and against the counts, fix what is off, then write the final table and nothing after it.\n\n'
               f'One line per look, in the order of the slots, {len(COL[kind])} fields split by " | ", no header, no table rules, no bold:\n{cols}')
        if GEN == 'woman': msg = msg.replace('the same guy again', 'the same woman again').replace('every man has', 'every woman has')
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
def drafts(kind): return parse(open(f'{D}/draft-{kind}.txt').read(), kind, {i for g in groups(kind) for i in ids(g)})
def write(only, lanes):
    DR = {k: drafts(k) for k in ('merc', 'thrall') if os.path.exists(f'{D}/draft-{k}.txt')}
    todo = [g for g in groups() if g[0] in DR and (not only or g[1] in only) and not os.path.exists(f'{D}/rows/{g[1]}.json')]; SYS = {k: system(k) for k in DR}
    def one(g):
        kind, key, what, n, lean = g; d = DR[kind]; me = ids(g)
        msg = (f'THE WHOLE DRAFT of this table ({RACE} {"men" if GEN == "man" else "women"}, {"mercenaries" if kind == "merc" else "thralls"}), so you see who stands beside your looks:\n' + '\n'.join(' | '.join(x[c] for c in COL[kind]) for x in d.values())
               + f'\n\nYOUR JOB: write out these {n} looks of "{what}" in full:\n' + '\n'.join(' | '.join(d[i][c] for c in COL[kind]) for i in me)
               + (f'\n\n{key}-1: {KEEP[(T, key)]}' if (T, key) in KEEP else '')
               + '\n\nKeep each person, archetype family, body, bulge, clothing family and scheme of the draft' + (', the disposition, clothes kind and restraint weight too' if kind == 'thrall' else '') + '. Make each one a real, attractive person a player would want. First sketch each look in a few words and read them against each other: '
               f'{n} clearly different people, faces, silhouettes and outfits, none close to another look of the draft. Then write one JSON object per look, each on ONE line:\n'
               '{"id", "name", "archetypeFamily", "twist": the draft\'s plain sentence, "personality": three to five plain traits, "expression": a few words, "face": the face as drawn, "body": the body type, "bodyText", "heightCm", '
               + ('"bulge": "none" or "large", ' if GEN == 'man' else '') + '"clothingFamily": "" for rags, "clothingSubtype", "clothes": one line, concrete garments with their colours, fit and what shows, "palette": [["name", "#rrggbb"], x3], "kit": one line, what is carried, "variant": two or three words, "work": the skill and its job'
               + (', "heritage", "skin", "dress"' if RACE in B.HUMAN else '') + (', "transform"' if key == 'melee-natural-or-beast' and RACE not in B.KIN else '')
               + (', "disposition", "before", "clothesKind": "rags" or "worn-out", "ragsCut", "restraintWeight", "restraint": one sentence or "none", "jobPiece", "keepsake": or ""' if kind == 'thrall' else '')
               + (' [, a large bulge: "lowerGarment": the lower garment\'s words exactly as they stand in "clothes"]' if GEN == 'man' else '') + '}. No pose, no place, no scenery.')
        def go():
            txt, tok = ask(SYS[kind], msg, effort='medium'); rows = P.lastjson(txt, n); [x.update(id=x['id'].split('/')[-1]) for x in rows]; assert [x['id'] for x in rows] == me, [x['id'] for x in rows]
            for x in rows: x['clothingFamily'] = x['clothingFamily'].replace('armoured', 'armored'); assert len(x['palette']) == 3 and x['name'] and x['clothes'], x['id']
            return rows
        try: rows = tries(go, key)
        except SystemExit as e: print(e, flush=True); return
        json.dump([{'kind': kind, 'group': key, 'job': what} | x for x in rows], open(f'{D}/rows/{key}.json', 'w'), indent=1, ensure_ascii=False)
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
    msg = ('These looks have a colour scheme too close to another look\'s in the same table (mean RGB distance after the best matching, floor 35). Give each a clearly different scheme that still suits the person, his fur and his outfit, and reuse no other scheme of the table. Change only colour words in "clothes" (and in "lowerGarment" and "kit" where they name a colour); keep every garment.\n\nALL SCHEMES OF THE TABLE:\n'
           + '\n'.join(f'{x["id"]}: ' + ', '.join(f'{a} {b}' for a, b in x['palette']) for x in R) + '\n\nRECOLOUR THESE:\n' + '\n'.join(json.dumps({k: by[i][k] for k in ('id', 'name', 'face', 'clothes', 'lowerGarment', 'kit', 'palette') if k in by[i]} | {'tooNear': [b if a == i else a for _, a, b in N if i in (a, b)]}, ensure_ascii=False) for i in fix)
           + '\n\nReply with one JSON object per look, each on ONE line: {"id", "clothes", "kit", "palette", and "lowerGarment" where it was given}.')
    for x in tries(lambda: P.lastjson(ask(system('merc'), msg, effort='medium')[0], len(fix)), f'recolour {len(fix)}'): by[x['id']].update({k: v for k, v in x.items() if k in ('clothes', 'kit', 'palette', 'lowerGarment')})
    save(R); print('left:', tooNear(R))
def check():
    out = {}
    for kind in ('merc', 'thrall'):
        R = rows(kind); n = len(R); d = drafts(kind); q = Q[T]; tab = lambda f, want: print(f'{kind} {f}:', ', '.join(f'{k} {c[k]} ({want.get(k, 0)})' for k in dict.fromkeys(list(want) + list(c))))
        if not R: continue
        c = Counter(x['body'] for x in R); tab('body', counts(q['body'], n)); c = Counter(x['clothingFamily'] or 'rags' for x in R); tab('clothing', counts({k: v for k, v in q['clothing'].items() if v}, sum(1 for x in R if x['clothingFamily'])))
        c = Counter(x['archetypeFamily'] for x in R); tab('family', {x['family']: round(x['proposed'] * n / 100) for x in MIX['archetypes'][GEN]['families']}); print(kind, 'bulge', dict(Counter(x.get('bulge') for x in R)))
        if kind == 'thrall':
            c = Counter(x['disposition'] for x in R); tab('disposition', {x['name']: round(x['share'] * n / 100) for x in MIX['thralls'][GEN]['dispositions']}); print('weights', dict(Counter(x['restraintWeight'] for x in R)), '| clothes', dict(Counter(x['clothesKind'] for x in R)), '| cuts', dict(Counter(x['ragsCut'] for x in R if x['clothesKind'] == 'rags')), '| keepsakes', sum(bool(x.get('keepsake')) for x in R))
        by = defaultdict(list); [by[x['group']].append(x) for x in R]
        for k, v in by.items():
            if len({x['archetypeFamily'] for x in v}) < len(v): print('  SAME FAMILY TWICE', k, [x['archetypeFamily'] for x in v])
            if len(v) != dict((g[1], g[3]) for g in groups())[k]: print('  COUNT', k, len(v))
        for x in R:
            for f, df in (('archetypeFamily', 'family'), ('body', 'body')):
                if x[f] != d[x['id']][df]: print('  moved from the draft', x['id'], f, d[x['id']][df], '->', x[f])
            t = json.dumps(x, ensure_ascii=False); bad = re.findall(r'\b(petite|child\w*|teen\w*|kid|kids|boyish|slave|latex|denim|zipper\w*|tank top)\b', ' '.join(str(x.get(k, '')) for k in ('name', 'face', 'bodyText', 'clothes', 'kit', 'expression', 'twist')), re.I)
            if bad: print('  word', x['id'], bad)
            if GEN == 'man' and x.get('bulge') == 'large' and (x.get('lowerGarment') or '#') not in x['clothes']: print('  lowerGarment not in clothes', x['id'])
            if x.get('bulge') == 'large' and x['body'] in ('lean', 'slender', 'mature'): print('  bulge on', x['body'], x['id'])
        for f in ('name', 'twist'):
            for v, k in Counter(x[f] for x in R).items():
                if k > 1: print('  twice', f, v)
    print('schemes under 35:', tooNear(rows('merc')))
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
    if GEN == 'woman': sysm = sysm.replace('what kind of person he is and what he does', 'what kind of person she is and what she does').replace('who he is', 'who she is').replace('his old job', 'her old job')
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
KINW = {'wolfkin': 'a furry anthro wolf', 'catkin': 'a furry anthro cat', 'dragonkin': 'a fully scaled anthro dragon'}
def lean(folder, want):
    """the picture prompts for chosen rows, lean (pts 1762, 1764, 1766-1768): one Opus low call writes the short lines from the full rows, code builds the prompt; draw with P=tables/T/FOLDER/prompts O=T-FOLDER ./pilot-draw.sh ID. Men only so far."""
    R = {x['id']: x for x in rows()}; pick = [R[i] for i in want]; O = f'{D}/{folder}'; os.makedirs(O + '/prompts', exist_ok=True)
    sysm = (f'You write the short lines of splash-art prompts for finished characters of {WORLD}. An image model draws each from your words alone. Short, plain words draw best: say only what makes this person recognisable and let the model compose the rest.\n'
            '- "out": the outfit in about 20 words, read after "He wears": the main garments with their colours. A bare chest is said as "nothing over his bare chest but ...", or "... over his bare chest". If the bulge is large, the lower garment is a plain fitted one and nothing hangs over it.\n'
            '- "lower": only for a large bulge, the lower garment\'s words exactly as they stand in "out"; else "".\n- "res": the restraints in under 20 words, every piece named, or "".\n- "kit": the weapon, tool or companion in under 10 words, read after "He has".\n'
            '- "look": fur colours, eyes, hair, under 20 words, read after "a furry anthro wolf:". No build: the code adds it.\n'
            '- "pose": ONE sentence, 12 to 22 words. The set leans dynamic: most open with "Dynamic action shot:" and name one big movement and what flies with it, for fighters, workers and thralls alike ("Dynamic action shot: he spins low, the great axe sweeping around him in a wide circle, his cloak and hair flying, eyes cold." / a cook tossing a pan of flames / a smith mid-blow, sparks flying). A quiet person may have a calm moment, with no "Dynamic action shot:". The movement comes from who he is and what he does, uses the kit he has, and no two in the batch move alike. A restrained man can only do what his restraints allow.\n'
            '- "place": the hour, the weather if outdoors, and a PLAIN place in common words, 6 to 14 words ("At dusk, in rain, in a war camp in the woods."). Never its specific look. It fits the moment; no place twice.\n'
            '- "faces": four, each 2 to 5 words: neutral, happy, angry, shocked, in this person\'s own way ("a cold, bored look", "a thin, sure smirk").\nEveryone is a grown adult. No text or numbers in the picture.')
    msg = '\n'.join(json.dumps({k: x[k] for k in ('id', 'name', 'twist', 'personality', 'job', 'disposition', 'face', 'clothes', 'bulge', 'kit', 'restraint', 'keepsake', 'body') if x.get(k)}, ensure_ascii=False) for x in pick) + '\n\nRead the poses and places against each other, then reply with one JSON object per character, each on ONE line: {"id", "out", "lower", "res", "kit", "look", "pose", "place", "faces"}.'
    def go():
        r = P.lastjson(ask(sysm, msg, effort='low')[0], len(want)); assert [x['id'] for x in r] == want
        for x in r: assert len(x['faces']) == 4 and (by(x)['bulge'] != 'large' or x['out'].count(x['lower']) == 1 and x['lower']), x['id']
        return r
    by = lambda x: R[x['id']]; L = tries(go, 'lean'); json.dump(L, open(O + '/lean.json', 'w'), indent=1, ensure_ascii=False)
    style = next(l for l in open(HERE + '/tables/wolfkin-man/pics/prompts-lean/cooking-2.txt') if l.startswith('Style:')).strip(); dot = lambda s: s.strip().rstrip('.') + '.'
    for x in L:
        r = by(x); out = x['out'].strip().rstrip('.')
        if r['bulge'] == 'large': out = out.replace(x['lower'], x['lower'] + P.BULGE); out = re.sub(re.escape(P.BULGE) + r'(?= )', lambda m: m.group(0) + ',', out)
        p = (f'A square 1024 × 1024 anime game splash{", kemono" if RACE in KINW else ""}. A thin vertical cyan (#00FFFF) line at 75% of the width splits it in two.\n'
             f'Left: a full painted scene to every edge, with his whole figure from head to feet. An attractive {r["name"]}, a {RACE} man, {KINW[RACE]}: {x["look"].strip().rstrip(".")}; {BODY[r["body"]]}. He is a grown adult with a mature adult face and adult proportions. He wears {out}.'
             + (f' Restraints: {dot(x["res"])}' if x['res'] else '') + f' He has {dot(x["kit"])} {dot(x["pose"])} {dot(x["place"])}\n'
             'In the right column: four portraits of the same character, stacked top to bottom, each FILLING the entire square it occupies. Close-ups of the head and shoulders. The background behind them is flat magenta (#FF00FF). A thin horizontal cyan line separates each square from the next. Top to bottom: '
             + '; '.join(f.strip().rstrip('.') for f in x['faces']) + f'.\n{style}\n')
        open(f'{O}/prompts/{x["id"]}.txt', 'w').write(p); bad = re.findall(r'\b(petite|child\w*|teen\w*|slave|latex|denim)\b', p, re.I); print(x['id'], len(p.split()), 'words', bad or '', '\n  ', x['pose'], '\n  ', x['place'], '|', x['faces'])
if __name__ == '__main__':
    a = sys.argv[3:]; c = sys.argv[1]
    if c == 'write': lanes = int(a[-1]) if a and a[-1].isdigit() else 3; write([x for x in a if not x.isdigit() and x != 'all'], lanes)
    elif c == 'pics': pics(a)
    elif c == 'lean': lean(a[0], a[1:])
    elif c == 'plain': new = {x['id']: x for x in plain(set(a))}; save([new.get(x['id'], x) for x in rows()])
    else: {'draft': draft, 'audit': audit, 'recolour': recolour, 'check': check}[c]()
