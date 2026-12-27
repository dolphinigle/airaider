"""E-0707: the combat thralls missing for 2 looks a fighting style (D-1103 pt 3142), written with the chain of E-0564 (its rules page, writer, checks and helpers: unit_table.py is imported as U). TABLE = e.g. wolfkin-man.
  python3 combat.py places                  -> the free places of every table
  python3 combat.py draft TABLE [ID..]      -> tables/TABLE/draft.txt: a line a missing look, the table planned side by side (one Opus medium call, one fix on the code's report)
  python3 combat.py review TABLE            -> the side by side read of the draft (Opus medium) -> tune.json, those lines made new
  python3 combat.py write TABLE             -> tables/TABLE/rows/thrall-<style>.json, five or six looks a call (Opus medium)
  python3 combat.py outfits TABLE           -> the side by side read of the written outfits -> mend.json, new ones for repeats
  python3 combat.py trim TABLE              -> rows longer than the old ones said in fewer words
  python3 combat.py redo TABLE              -> redo-notes.json {id: why}: those looks made new as other people
  python3 combat.py mend TABLE              -> mend.json {id: note}: new outfits for the same people
  python3 combat.py check [TABLE]           -> counts of a table against the guide, the thralls as a whole
Every step skips what is done. DRY=FILE writes the next prompt to FILE and stops. At most three claude calls run at once, whatever is started (slot files)."""
import fcntl, glob, json, os, re, sys, time, concurrent.futures as cf
from collections import Counter, defaultdict
ME = os.path.dirname(os.path.abspath(__file__)); E = os.path.abspath(glob.glob(ME + '/../E-0564-*')[0]); sys.path.insert(0, ME); import sort as SORT
ARG = sys.argv[1:]; TAB = ARG[1] if len(ARG) > 1 else 'elf-man'; sys.path.insert(0, E); sys.argv = ['unit_table.py', '', TAB]; import unit_table as U; sys.argv = ['combat.py'] + ARG
P, T, RACE, GEN, RW, HUM, D = U.P, U.T, U.RACE, U.GEN, U.RW, U.HUM, f'{ME}/tables/{U.T}'; os.makedirs(D + '/rows', exist_ok=True); os.makedirs(ME + '/raw', exist_ok=True)
STY = json.load(open(ME + '/styles.json')); CLS = SORT.CLASS; CLASSOF = {s: c for c, L in CLS.items() for s in L}; TABLES = [f'{r}-{g}' for r in U.B.RACES for g in ('man', 'woman')]
NAME = {g[1]: g[2].split(' (')[0] for t in ('elf', 'wolfkin') for g in U.B.jobs(t, 'man') if g[4] == 'style'}; NAME['melee-natural-or-beast'] = 'Natural weapons'
SLUG = lambda s: 'thrall-' + {'melee-natural-or-beast': 'natural-weapons'}.get(s, s)
STYLES = [s for L in CLS.values() for s in L]; BACK = {SLUG(s): s for s in STYLES}; KIN = ('wolfkin', 'catkin', 'dragonkin')
WORK = {'magic': 'Mage: the job in the Mage Tower', 'spirit': 'Priest: the job in the Shrine', 'melee': 'Gladiator: the job in the Colosseum', 'ranged': 'Marksman: the job at the Tournament Grounds'}  # unit-art section 4, "Work"
HOW = {**SORT.SAY, 'melee-natural-or-beast': "their own claws, fangs, horns or tail, or an innate ability such as dragon breath; no weapon in hand", 'animal-companion': 'a living, real, grown animal at their side, no bigger than a tiger, that fights for them (here the animal is the weapon, so it is allowed); never a ghost or a glowing spirit, never a weapon alone',
       'blood': 'blood magic as crimson light, needles, threads or shields off an open palm; no cuts, wounds or bandages', 'spirit-nature': 'a druid or shaman: a glowing animal, tree, plant or river spirit', 'elemental': 'wind, water, steam, sand, stone, weather or several elements at once', 'fae': "pacts with the fair folk, fairies, glamour, will-o'-the-wisps", 'faith': 'devotion, prayer, relics, incense, vows (not radiant light)',
       'polearm': 'spear, halberd, pike, trident, staff, bardiche, bill, war fork; no taller than about their own head', 'unarmed': 'fists, wraps, knuckles, wrestling, kicks, throws', 'dark': 'shadow, darkness, curses; never blood', 'draconic': 'a grown dragon spirit no bigger than a tiger, a pact or dragon fire as magic; open to every race', 'holy': 'radiant light: healing, shields, a shining weapon, halos, a sun disc'}
def load(d, only=None): return [x for f in sorted(glob.glob(d + '/rows/*.json')) for x in json.load(open(f)) if only is None or only(x)]
def slot():
    while True:
        for i in range(3):
            f = open(f'{ME}/raw/slot-{i}', 'w')
            try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); return f
            except OSError: f.close()
        time.sleep(2)
_ask = P.ask
def limited(*a, **k):
    f = slot()
    try: return _ask(*a, **k)
    finally: f.close()
P.ask = limited; ask = U.ask
def old(t): return [x for x in load(f'{E}/tables/{t}') if x['kind'] == 'merc' or 'natural-or-beast' not in x['group']]  # the 24 Beast form thralls (E-0705) came in after this table was drafted and are not its business
def new(t): return load(f'{ME}/tables/{t}')
def style(t, x): return BACK.get(x['group']) or STY.get(f'{t}/{x["id"]}')
def places(t):
    """{style: [ids still to be written]}; a thrall that exists fills a place, Beast form is left to the designer's session"""
    n = Counter(s for k, s in STY.items() if k.split('/')[0] == t); return {s: [f'{SLUG(s)}-{i}' for i in range(n[s] + 1, 3)] for s in STYLES if not (s == 'melee-natural-or-beast' and t.split('-')[0] not in KIN) and n[s] < 2}
OLD = old(T); ID = [i for v in places(T).values() for i in v]; ST = {i: s for s, v in places(T).items() for i in v}
C1 = ['id', 'who', 'family', 'disposition', 'body', 'bulge', 'clothing', 'colours', 'restraint', 'keepsake', 'fur', 'jobPiece', 'mark', 'before']; LINE = lambda x, c=C1: ' | '.join(str(x[k]) for k in c)
def cols():
    c = U.cols('thrall'); a = 'bold mark, "<kind>: a few words", or -'; assert c.endswith(a); b = c.index(' | job piece in hand'); return c[:b] + ' | the weapon, tool of magic, spirit or animal, a few words | ' + a + ' | before: ' + ('her' if GEN == 'woman' else 'his') + ' old life in 4 to 10 plain words, opening with A or An ("A coal miner who led a strike")'
def parse(txt, want):
    out = {}
    for l in txt.replace('\\|', '|').splitlines():
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) == len(C1) and c[0] in want: c[-1] = re.sub(r'^before:\s*', '', c[-1]); out[c[0]] = dict(zip(C1, c))
    return out
def drafts(t=None):
    f = f'{ME}/tables/{t or T}/draft.txt'; return parse(open(f).read(), set(open(f).read().split()) | {l.split(' | ')[0] for l in open(f)}) if os.path.exists(f) else {}
def keep(d): order = {i: n for n, i in enumerate(ID)}; open(D + '/draft.txt', 'w').write('\n'.join(LINE(d[i]) for i in sorted(d, key=order.get)) + '\n')
def asline(x): return U.asdraft(x) | {'before': x.get('before', ''), 'jobPiece': x['variant']}
fam = U.famof; kindof = lambda x: x['clothing'].split(':')[0].strip().lower().replace('armoured', 'armored')
def need(n):
    """what the new looks should bring so that all thralls of the table end near the guide of section 9 (the guide for all, less what is there)"""
    R = [x for x in OLD if x['kind'] == 'thrall']; N = len(R) + n; q = U.Q[T]; M = U.MIX['thralls'][GEN]; out = {}
    def gap(shares, have, total, k):
        g = {a: max(v * total / sum(shares.values()) - have.get(a, 0), 0) for a, v in shares.items()}; return U.counts({a: v for a, v in g.items() if v > 0}, k)
    out['Bodies'] = gap({k: v for k, v in q['body'].items() if v}, Counter(x['body'] for x in R), N, n); w = N / 2 - sum(x['clothesKind'] == 'worn-out' for x in R); w = min(max(round(w), round(.4 * n)), round(.6 * n))
    out['Clothes'] = {'rags': n - w, 'worn-out': w}; out['Rags by cut'] = gap(M['rags'], Counter(x['ragsCut'] for x in R if x['clothesKind'] == 'rags'), N / 2, n - w)
    f = {'man': 1.55, 'woman': 1.52}[GEN]; c = {k: v for k, v in q['clothing'].items() if v}; s = sum(c.values()); a = c.pop('armored', 0) / s * f; r = sum(c.values()); c = {k: v / r * (1 - a) for k, v in c.items()} | ({'armored, heavy': a * 2 / 3, 'armored, light': a / 3} if a else {})
    out['Clothing families of the worn-out half'] = gap(c, Counter(x['clothingFamily'] for x in R if x['clothesKind'] == 'worn-out'), N / 2, w)
    out['Restraint weights'] = gap({'none': 20, 'very light': 18, 'light': 22, 'middle': 24, 'heavy': 20 if GEN == 'man' else 12}, Counter(x['restraintWeight'] for x in R), N, n)
    if GEN == 'man': out['Bulge'] = (lambda b: {'large': b, 'none': n - b})(round(n * (q['bulge']['large'] + q['bulge'].get('large_hunk', 0)) / 45))
    if HUM: out['Heritage'] = gap(U.B.HERITAGE[RACE], Counter(next((h for h in U.B.HERITAGE[RACE] if h.lower() in (x.get('heritage') or '').lower()), '') for x in R), N, n)
    out['Dispositions'] = gap({d['name']: d['share'] for d in M['dispositions']}, Counter(x['disposition'] for x in R), N, n); return out
SIG = {'shoulder loops, a chain round each shoulder and through each armpit to a ring between the blades': 20, 'collar chained to the wrists': 12, 'collar-high, the wrists chained up close to the collar': 10, 'cross-chain, one chain over a shoulder and under the other arm': 10, 'harness': 10, 'torso chain wound round, pinning the upper arms': 8, 'wrist stock or neck-and-wrist stock, the weapon hanging at the hip': 8, 'wrist bar': 5, 'heavy iron bracers joined by a chain': 5} | ({'rope wrap round a bare chest': 5} if GEN == 'man' else {})  # the restraint variety table of section 5; "chained to the work" is not for fighters
def signature(r): return next((k for k, p in (('shoulder loops', r'loop|armpit|each shoulder'), ('cross-chain', r'cross-?chain|over (one|the|his|her|a)\b.{0,12}shoulder'), ('harness', r'harness'), ('stock', r'stock|plank'), ('wrist bar', r'\bbar\b'), ('bracers', r'bracer'), ('torso chain', r'torso|ribs|round (his|her) (chest|upper arms)|pinning'), ('rope wrap', r'rope wrap|rope.{0,20}(wound|round)'), ('collar-high', r'collar-high|close to|high')) if re.search(p, r, re.I)), 'collar to wrists')
def guide(n):
    g = need(n); fams = {d['name']: d['from'] for d in U.MIX['thralls'][GEN]['dispositions']}; out = [f'{k}: {U.say(v)}.' for k, v in g.items() if k != 'Dispositions']
    out.append('Dispositions still wanted (with the archetype families that usually live them; any of the 30 may be used): ' + '; '.join(f'{k} {v}' + (f' ({", ".join(fams[k])})' if fams[k] else '') for k, v in g['Dispositions'].items()) + '.'); h = g['Restraint weights'].get('heavy', 0); h and out.append(f'Signature pieces of the {h} heavy looks, each another one: {"; ".join(U.counts(SIG, h))}.'); out.append('A keepsake on about a third.')
    keepln = r'^(Bodies|Clothes|Clothing families|Bulge|Heritage|Restraint weights|Signature|Dispositions|A keepsake|Bold marks|Dress culture|Archetype families)'; out += [l for l in U.shares(n, 'thrall').split('\nArchetype families')[0].splitlines() if not re.match(keepln, l)]
    if GEN == 'man': out.append(U.marks_guide(n))
    else: out.append('Bold marks: the table already has its one scarred and one tattooed woman, so nobody new has a scar, a nick, a tattoo or another mark: write -. Earrings are fine.')
    if RACE == 'dragonkin' and GEN == 'man': out.append('Nobody new is mature.')
    s = U.shares(n, 'thrall'); out.append('Archetype families' + s.split('\nArchetype families')[1]); return '\n'.join(out)
STYLESET = lambda s: ([x for x in OLD if x['kind'] == 'merc' and x['group'] == s], [x for x in OLD if x['kind'] == 'thrall' and STY.get(f'{T}/{x["id"]}') == s])
def twins(s):
    """who already fights this way among the thralls of the other tables of this gender, and this race's other gender"""
    out = []
    for t in TABLES:
        rc, gn = t.split('-')
        if t == T or not (gn == GEN or rc == RACE): continue
        L = [asline(x) for x in old_combat(t) if STY.get(f'{t}/{x["id"]}') == s] + [x for i, x in drafts(t).items() if BACK[i.rsplit('-', 1)[0]] == s]
        out += [f'- {U.RN.get(rc, rc)} {gn}: {x["family"]}; {x["who"]} {x["clothing"][:130]}; {x["jobPiece"]}' for x in L]
    return out
_oc = {}
def old_combat(t):
    if t not in _oc: _oc[t] = [x for c in CLS for x in json.load(open(f'{E}/tables/{t}/rows/thrall-{c}.json'))]
    return _oc[t]
def report(d):
    """what code sees in the draft lines; empty = nothing to fix"""
    bad = []; pool = {x['family'] for x in U.MIX['archetypes'][GEN]['families']}; disp = {x['name'] for x in U.MIX['thralls'][GEN]['dispositions']}; n = len(d); by = defaultdict(list); [by[ST[i]].append(x) for i, x in d.items()]
    for s, L in by.items():
        M, O = STYLESET(s); O = [asline(x) for x in O]; mf = {x['archetypeFamily'] for x in M}; mv = {x['variant'].lower() for x in M}
        for i, x in enumerate(L):
            if x['family'] in mf: bad.append(f'{x["id"]}: "{x["family"]}" is already the archetype of a mercenary of this style')
            if x['jobPiece'].lower() in mv: bad.append(f'{x["id"]}: "{x["jobPiece"]}" is already the weapon of a mercenary of this style')
            for y in O + L[:i]:
                for f, w in (('family', 'archetype family'), ('disposition', 'disposition'), ('body', 'body')):
                    if x[f] == y[f]: bad.append(f'{x["id"]}: the same {w} ({x[f]}) as {y["id"]}, the other thrall of this style')
                if fam(x['restraint']) == fam(y['restraint']): bad.append(f'{x["id"]}: the same restraint weight ({fam(x["restraint"])}) as {y["id"]}, the other thrall of this style')
                if kindof(x) == kindof(y): bad.append(f'{x["id"]}: the same clothes kind ({kindof(x)}) as {y["id"]}, the other thrall of this style')
    for c, L in CLS.items():
        A = [x for i, x in d.items() if ST[i] in L] + [asline(x) for x in old_combat(T) if x['group'] == 'thrall-' + c]
        for f, lim in (('family', 2), ('disposition', 3)):
            for v, k in Counter(x[f] for x in A).items():
                if k > lim and any(x[f] == v for x in d.values() if CLASSOF[ST[x['id']]] == c): bad.append(f'{c}: {k} thralls with the {f} {v} ({", ".join(x["id"] for x in A if x[f] == v)}), {lim} at most')
    for x in d.values():
        i = x['id']; k = kindof(x)
        if x['family'] not in pool: bad.append(f'{i}: "{x["family"]}" is not a family of the pool (name one exactly)')
        if x['disposition'] not in disp: bad.append(f'{i}: "{x["disposition"]}" is not a disposition of the list')
        if x['body'] not in U.B.BODY_TYPES[GEN] or x['body'] == 'mature' and RACE in KIN: bad.append(f'{i}: body "{x["body"]}"')
        if len(U.pal(x['colours'])) != 3: bad.append(f'{i}: needs three colours with hex')
        if not re.match(r'(rags|worn-out), ', k) or k.startswith('rags') and k[6:] not in ('bare', 'open', 'fitted', 'covered') or k.startswith('worn-out') and k[10:] not in WF: bad.append(f'{i}: clothes "{k}"')
        if fam(x['restraint']) not in ('none', 'very light', 'light', 'middle', 'heavy'): bad.append(f'{i}: restraint weight "{fam(x["restraint"])}"')
        if x['bulge'] == 'large' and x['body'] in ('lean', 'slender', 'mature'): bad.append(f'{i}: a large bulge on a {x["body"]} man')
        if (m := re.search(BADW, LINE(x), re.I)): bad.append(f'{i}: the word "{m.group(0)}"')
        if not re.match(r'(A|An|The) ', x['before']): bad.append(f'{i}: "before" opens with A or An')
        if not 9 <= len(x['who'].split()) <= 20: bad.append(f'{i}: the sentence has {len(x["who"].split())} words')
        if not 4 <= len(x['before'].split()) <= 12: bad.append(f'{i}: "before" has {len(x["before"].split())} words')
        if GEN == 'woman' and x['mark'] not in ('-', ''): bad.append(f'{i}: a mark; the new women have none')
    for f in ('who', 'before', 'jobPiece'):
        A = Counter(x[f].lower() for x in list(d.values()) + [asline(x) for x in old_combat(T)]); bad += [f'{f} twice: {v}' for v, k in A.items() if k > 1]
    for v, k in Counter(signature(x['restraint']) for x in d.values() if fam(x['restraint']) == 'heavy').items():
        if k > (2 if v in ('shoulder loops', 'collar to wrists') else 1) + (sum(fam(x['restraint']) == 'heavy' for x in d.values()) > 8): bad.append(f'{k} heavy looks with the same signature piece ({v}): ' + ', '.join(x['id'] for x in d.values() if fam(x['restraint']) == 'heavy' and signature(x['restraint']) == v))
    if n == len(ID):
        g = need(n); have = {'Bodies': Counter(x['body'] for x in d.values()), 'Rags by cut': Counter(kindof(x)[6:] for x in d.values() if kindof(x).startswith('rags')), 'Clothing families of the worn-out half': Counter(kindof(x)[10:] for x in d.values() if kindof(x).startswith('worn')), 'Restraint weights': Counter(fam(x['restraint']) for x in d.values()), 'Clothes': Counter(kindof(x).split(',')[0] for x in d.values()), 'Bulge': Counter(x['bulge'] for x in d.values())}
        for k, h in have.items():
            off = [f'{a} {h[a]} (guide {g[k].get(a, 0)})' for a in set(g.get(k, {})) | set(h) if k in g and abs(h[a] - g[k].get(a, 0)) > 2]; off and bad.append(f'{k} off the guide: ' + ', '.join(off))
    return bad
WF = ('revealing', 'skimpy', 'skintight', 'non-revealing, body-hugging', 'non-revealing, plain', 'armored, heavy', 'armored, light', 'military', 'uniform, plain', 'uniform, body-hugging', 'costume')
BADW = r'\b(petite|child\w*|teen\w*|kids?|boyish|girlish|cubs?|kittens?|pupp(?:y|ies)|hatchlings?|fledglings?|foals?|lambs?|baby|slaves?|latex|denim|zipper\w*|tank top|gag\w*|bondage' + (r'|girl\w*|lass|school\w*|student|doll\w*|tiny|little one' if GEN == 'woman' else '') + r')\b'
def scene(new_ids, d=None):
    """the message part every drafter and reader gets: who is there already, the empty places"""
    d = d or {}; M = [x for x in OLD if x['kind'] == 'merc' and 'fighting style' in x['job']]; W = [x for x in OLD if x['kind'] == 'thrall' and x['id'] not in {y['id'] for y in old_combat(T)}]; sl = []
    for s, ii in places(T).items():
        ii = [i for i in ii if i in new_ids]
        if not ii: continue
        m, o = STYLESET(s); o = [asline(x) for x in o] + [x for i, x in d.items() if ST[i] == s and i not in ii]
        sl.append(f'- {NAME[s]} ({CLASSOF[s]}: {HOW[s]}): {", ".join(ii)}. Mercenaries of this style, whose archetypes and weapons are taken: ' + '; '.join(f'{x["archetypeFamily"]}, {x["variant"]}' for x in m) + '.' + (' The other thrall of this style: ' + '; '.join(f'{x["who"]} ({x["family"]}, {x["disposition"]}, {x["body"]}, {x["clothing"][:110]}, {fam(x["restraint"])} restraint, {x["jobPiece"]})' for x in o) + '.' if o else '')
                  + ''.join('\n    ' + y for y in twins(s)))
    return ('THE MERCENARIES WHO FIGHT, for this race and gender; the thralls are other people:\n' + '\n'.join(f'- {x["twist"]} ({x["archetypeFamily"]}, {x["clothes"][:120]})' for x in M) + '\n\nTHE WORK THRALLS of the table, who stay:\n' + '\n'.join(f'- {x["twist"]} ({x["archetypeFamily"]}, before: {x["before"]}; {(x["ragsCut"] and "rags") or x["clothingFamily"]}: {x["clothes"][:120]})' for x in W)
            + '\n\nTHE COMBAT THRALLS of the table, who stay:\n' + '\n'.join(LINE(asline(x) | {'fur': x['face'][:170]}, ['id', 'who', 'family', 'disposition', 'body', 'clothing', 'restraint', 'fur', 'jobPiece', 'before']) for x in old_combat(T)) + ('\n' + '\n'.join(LINE(x) for i, x in d.items() if i not in new_ids) if any(i not in new_ids for i in d) else '')
            + '\n\nTHE EMPTY PLACES, style by style; under a style stand the thralls who fight that way in the other tables, whom players meet beside these (be nobody\'s twin: another idea, weapon and outfit):\n' + U.RAW('\n'.join(sl)))
RULES = ('WHAT A COMBAT THRALL IS: a captive who fights for the crowd in the arena. The style shows in the weapon or the power. "before" is the old life, a plain, believable one that explains how this person came to fight or cast this way, or simply who he was: soldiers and pit fighters, but as often a farmer, a sailor, a court mage, a hunter, a shrine keeper, a thief, a nobleman, a wandering entertainer. No old life comes back in the table. '
         'Two thralls of one style are two different people: another archetype family, disposition, body, clothes, restraint weight and weapon variant, and none of the mercenaries of that style either. Each race has its own take on a style: its own garment, weapon and spirit. '
         'The words are plain, warm and simple, never clever or cheesy: no invented incident, quirky habit, odd detail or joke. Everyone is a grown, attractive adult, safe for work, and nobody is called young, younger or little. Nobody changes shape into an animal (another table has those). No gags or hoods over a face, no children and no young animals in any word.')
def draft(only=()):
    d = drafts(); want = [i for i in ID if i not in d and (not only or i in only)]
    if not want: return
    n = len(want); left = len(ID) - len(d)
    msg = (f'A TABLE WITH EMPTY PLACES: {RW} {"men" if GEN == "man" else "women"}, combat thralls. {n} new looks are to be made.\n\n' + scene(want, d) + f'\n\nTHE DISTRIBUTION for the {left} new looks this table still needs' + (f' (you make {n} of them now)' if n < left else '') + ': a guide, come close, not exact. With them all the thralls of the table end near the approved mix.\n\n' + guide(left)
           + '\n\n' + RULES + '\n\nThis is the draft: one short line per look. Think of the person first: who is this, why would a player love to have him, and what would he really wear and carry? Then give him a build, face, hair, outfit and manner that nobody else in the lists has. The sentence says who somebody is, as one would of a friend: his nature or how he takes this life first, with the weapon, the arena or the old trade only where it belongs, and its shape changes from line to line (at most one in eight is "who fights with ...", few end on "every" or "never"). Use the whole range of colours, garments and hairstyles; rags of one cut are still different garments (a smock, a wrapped blanket, a sleeveless tunic, a sackcloth robe, a loincloth). '
           'Plan it, read the lines against each other, against both lists and against the counts, fix what is off, then write the final lines and nothing after them.\n\n'
           f'One line per look, in the order of the places, {len(C1)} fields split by " | ", no header, no table rules, no bold:\n{cols()}')
    def go(m, all_=True):
        txt, tok = ask(U.system('thrall'), m, effort='medium'); c = parse(txt, set(want)); open(f'{ME}/raw/draft-{T}{"" if c else "-unread"}.txt', 'w').write(txt); miss = [i for i in want if i not in c]; print(len(c), 'of', n, tok, 'tokens out', flush=True); assert c and not (all_ and miss), (miss[:4], txt[-400:]); return c
    c = U.tries(lambda: go(msg), 'draft ' + T)
    mine = lambda L: [b for b in L if any(re.search(re.escape(i) + r'\b', b) for i in want) or not re.search(r'thrall-[a-z-]+-\d', b)]
    for r in range(2):
        keep(d | c); bad = mine(report(d | c)); print(len(bad), 'to fix:', *bad, sep='\n  ', flush=True)
        if not bad: break
        c.update(U.tries(lambda: go(msg + '\n\nTHE LINES YOU WROTE:\n' + '\n'.join(LINE(c[i]) for i in want) + '\n\nTHE COUNT CHECK FOUND (only your new lines can change):\n' + '\n'.join('- ' + b for b in bad) + '\n\nFix these, changing as few lines as you can and keeping every person a real person, never a swapped label: a new family means a new person. Reply with only the changed lines, whole, in the same form.', False), 'fix ' + T))
    print('left:', *report(d | c), sep='\n  ', flush=True); keep(d | c)
def remake(N, what):
    """{id: note}: those draft lines made new"""
    d = drafts(); ii = [i for i in d if i in N]
    msg = (scene(ii, d) + '\n\nTHE DRAFT LINES TO MAKE NEW, each with what is wrong:\n' + '\n'.join(LINE(d[i]) + '\n  note: ' + N[i] for i in ii) + '\n\n' + RULES + '\n\nWrite these lines new, as each note asks. Where only the outfit repeats, keep the person and everything else. A new person keeps the archetype family, disposition, body, clothes kind and restraint weight unless the note says otherwise, with another idea, old life, face, weapon and outfit. A new outfit has another main garment, cut and silhouette than everyone in the lists. Read the new lines against each other too. '
           f'Reply with only these {len(ii)} lines, whole, {len(C1)} fields split by " | ", no header, no bold:\n{cols()}')
    def go(m, all_): txt, tok = ask(U.system('thrall'), m, effort='medium'); c = parse(txt, set(ii)); assert c and (not all_ or set(c) == set(ii)), set(ii) - set(c); return c
    was = set(report(d)); c = U.tries(lambda: go(msg, True), f'{what} {len(ii)}'); bad = [b for b in report(d | c) if b not in was]; print(len(bad), 'new points', *bad, sep='\n  ')
    if bad: c.update(U.tries(lambda: go(msg + '\n\nTHE LINES YOU WROTE:\n' + '\n'.join(LINE(c[i]) for i in ii) + '\n\nTHE COUNT CHECK FOUND:\n' + '\n'.join('- ' + b for b in bad) + '\n\nFix these with as few changes as you can. Reply with only the changed lines, whole.', False), 'fix'))
    for i in ii: print(i, '|', d[i]['who'], '|', d[i]['clothing'], '\n   ->', c[i]['who'], '|', c[i]['clothing'], '|', c[i]['before'])
    keep(d | c); print('left:', *report(d | c), sep='\n  ', flush=True); return ii
def notes(txt, ok): return {y['id']: y['note'] for y in U.P_lines(txt) if y.get('id') in ok and y.get('note')}
def review():
    d = drafts(); assert len(d) == len(ID), (len(d), len(ID))
    if not os.path.exists(D + '/tune.json'):
        kept = {x['id'] for x in new(T)}; ok = [i for i in d if i not in kept]
        msg = (scene(ok, {i: x for i, x in d.items() if i not in ok}) + '\n\nTHE DRAFT of the new combat thralls, one line a look:\n' + '\n'.join(LINE(d[i], [c for c in C1 if c != 'colours']) for i in ok) + '\n\nYou are the last reader before these lines are written out in full; a repeat costs one line now and a whole character later. Read the new lines against each other and against everyone who stays. ' + U.SAME
               + '- OLD LIFE: two people with the same old job, or an old life that is odd, clever or does not make sense for the way they fight.\n- STYLE: a weapon or power that does not show the style at once, or that another thrall of the same style in the lists has too.\n- PLAIN WORDS: anything cheesy, over-specified or sexual.\n\n' + RULES
               + '\n\nChange the fewest of the new looks that make the table free of repeats, usually 4 to 12; a shared theme is no repeat, and popular archetypes come often on purpose. Reply with one JSON object per look to change, each on ONE line: {"id", "note": what it repeats (the other ids) and what it becomes instead, in 10 to 40 words, concrete; say "same person" when only the outfit changes}. Then one last line: END')
        def go(): txt, _ = ask(U.system('thrall'), msg, effort='medium'); assert 'END' in txt[-200:], 'no END'; return notes(txt, ok)
        N = U.tries(go, 'review ' + T); json.dump(N, open(D + '/tune.json', 'w'), indent=1, ensure_ascii=False); [print(' ', i, '|', x) for i, x in N.items()]
    if not os.path.exists(D + '/tune.done'):
        N = json.load(open(D + '/tune.json')); N and remake(N, 'tune'); open(D + '/tune.done', 'w').write('')
JOB = lambda s: f'{NAME[s]} ({CLASSOF[s].capitalize()} fighting style of a combat thrall: a gladiator)'
def norm(x):
    s = x['work'].split(':', 1)[1].strip(); w = x['work'] = WORK[CLASSOF[ST[x['id']]]].split(':')[0] + ': ' + s.rstrip('.')
    x['clothingFamily'] = re.sub(r'^(non-revealing|uniform) (?=body|plain)', r'\1, ', x['clothingFamily'].replace('armoured', 'armored')); x['clothingFamily'] = re.sub(r'^armored (?=heavy|light)', 'armored, ', x['clothingFamily'])
    if isinstance(x['personality'], list): x['personality'] = ', '.join(x['personality'])
    for f in ('heritage', 'dress'):
        if x.get(f): x[f] = x[f].split(': ')[-1].lower().replace('catkin', 'catfolk')
    x['mark'] = '' if x.get('mark') in (None, '-') else re.sub(r'^(fang|ear):', 'fang or ear:', x['mark']); x['keepsake'] = '' if x.get('keepsake') in (None, '-') else x['keepsake']; return x
LONG = {'clothes': 60, 'face': 50, 'kit': 22, 'bodyText': 34, 'restraint': 46}  # the longest a row should be; the rows of E-0564 average 49, 43, 15, 23 and 23 words
def bads(x, l):
    """a written row against its draft line and the rules words can show"""
    e = []; t = ' '.join(str(x.get(k, '')) for k in ('name', 'twist', 'personality', 'expression', 'face', 'bodyText', 'clothes', 'kit', 'variant', 'mark', 'restraint', 'before', 'jobPiece', 'keepsake', 'work')); k = kindof(l)
    if x['archetypeFamily'] != l['family'] or x['body'] != l['body'] or x['disposition'] != l['disposition'] or x['restraintWeight'] != fam(l['restraint']): e.append('family, body, disposition or restraint weight left the draft')
    if x['clothesKind'] + ', ' + (x['ragsCut'] if x['clothesKind'] == 'rags' else x['clothingFamily']) != k: e.append(f'clothes kind {x["clothesKind"]} {x["ragsCut"]} {x["clothingFamily"]}, the draft says {k}')
    if x['clothesKind'] == 'rags' and x['clothingFamily'] or x['clothesKind'] == 'worn-out' and x['ragsCut']: e.append('rags have only ragsCut, worn-out clothes only clothingFamily')
    if (m := re.search(BADW, t, re.I)): e.append(f'the word "{m.group(0)}"')
    e += [f'"{f}" has {k} words, over-specified: {lim} at most; drop the smallest details' for f, lim in LONG.items() if (k := len(x[f].split())) > lim]
    if re.search(r'shape-?shift|transforms?\b|beast form|turns into a', t, re.I): e.append('shapeshifting: that is the Beast form style, which nobody here has')
    if re.search(r'\bleather', x['restraint'], re.I): e.append('"leather" in the restraint; write rawhide or rough hide')
    if not x['name'].endswith('thrall'): e.append('the name ends in "thrall"')
    if GEN == 'man' and x.get('bulge') == 'large' and (not x.get('lowerGarment') or x['clothes'].count(x['lowerGarment']) != 1): e.append('"lowerGarment" does not stand word for word once in "clothes"')
    if GEN == 'man' and x.get('bulge') != ('large' if l['bulge'] == 'large' else 'none'): e.append('bulge left the draft')
    if GEN == 'woman' and re.search(r'\b(scar(?:s|red)?|nick\w*|notch\w*|tattoo\w*)\b', x['face'] + x['bodyText']): e.append('a scar, nick or tattoo in the face or body text')
    lo, hi = {'elf-man': (165, 195), 'elf-woman': (160, 185), 'orc-man': (170, 200), 'orc-woman': (165, 190), 'catkin-man': (165, 195), 'catkin-woman': (155, 180), 'wolfkin-man': (170, 198), 'wolfkin-woman': (155, 180), 'dragonkin-man': (170, 200), 'dragonkin-woman': (165, 185)}.get(T, (165, 190) if GEN == 'man' else (155, 180))
    if not lo <= x['heightCm'] <= hi: e.append(f'height {x["heightCm"]}, the range is {lo} to {hi}')
    if x['clothingFamily'].startswith('armored') and re.search(r'\bopen (over|at the chest|on|to the)|hangs? open|unbuckled|bare (belly|midriff|chest|stomach)', x['clothes'], re.I): e.append('armour that is open or leaves chest or belly bare')
    if HUM:
        hw = '|'.join(list(U.B.HERITAGE[RACE]) + ['Island', 'Polynesian', 'Beach'])
        if not re.match(hw, x['name']) or re.search(r'\b(Western|Latin|Northern|Southern|Eastern)\b', x['name']): e.append('the name opens with the heritage word')
        if not re.match(r'(an? )?[^;.]{0,70}\b(' + hw + r'|Bedouin|Persian|Arab\w*|Greek|desert|islander|tribal)\b', x['face'], re.I): e.append('the face opens with its people')
    if RACE in KIN and GEN == 'woman':
        if not re.search('horn' if RACE == 'dragonkin' else r'\bears?\b', x['face']) or 'tail' not in x['face'] + x['bodyText']: e.append('ears, horns or tail missing in face or bodyText')
        if re.search(r'\bmuzzle|\bfurry|fur all over|snout', x['face'] + x['bodyText']): e.append('she is human-skinned: no muzzle, no fur')
    if RACE == 'elf' and not re.search(r'\bears?\b|eared', x['face']): e.append('pointed ears missing in the face')
    return e
def trim():
    """rows written longer than the ones that exist: the same person and outfit in fewer words (one Opus medium call)"""
    R = new(T); by = {x['id']: x for x in R}; d = drafts(); L = {i: [f for f, lim in LONG.items() if len(x[f].split()) > lim] for i, x in by.items()}; L = {i: f for i, f in L.items() if f}; B = [list(L)[i:i + 12] for i in range(0, len(L), 12)]; print(len(L), 'rows to shorten')
    def one(b):
        msg = ('Finished character rows whose lines grew too long. Say the same in fewer words: keep the person, every garment, every main colour of the palette, the cut and what shows; drop the small things (which seam, which button, how a hem is frayed), at most two or three signs of wear in all. "clothes" 35 to 55 words, "face" 30 to 45, "kit" 8 to 18, "bodyText" 15 to 25, "restraint" at most 40. A mark, the hair and the eyes stay in "face". "lowerGarment" stays word for word inside "clothes".\n\n'
               + '\n'.join(json.dumps({k: by[i][k] for k in ('id', 'name', 'mark', 'palette', 'keepsake', 'lowerGarment', *L[i]) if by[i].get(k)}, ensure_ascii=False) for i in b) + '\n\nReply with one JSON object per row, each on ONE line: {"id", and ' + 'the long fields you were given (face, clothes, kit, bodyText, restraint), each whole}.')
        def go():
            r = P.lastjson(ask('You shorten rows of a character table for a fantasy mercenary game. Everyone is a grown adult. Plain, concrete words.', msg, effort='medium')[0], len(b)); assert {x['id'] for x in r} == set(b)
            for x in r: assert set(x) - {'id'} <= set(LONG), x; e = bads(by[x['id']] | x, d[x['id']]); assert not e, (x['id'], e)
            return r
        return U.tries(go, f'trim {len(b)}')
    with cf.ThreadPoolExecutor(3) as ex: [by[x['id']].update(x) for r in ex.map(one, B) for x in r]
    save(R)
def example(s):
    c = CLASSOF[s]; L = [x for x in old_combat(T) if x['group'] == 'thrall-' + c]; L.sort(key=lambda x: (x.get('bulge') != 'large', x['clothesKind'] != 'worn-out')); a = L[0]; b = next(x for x in L if x['clothesKind'] != a['clothesKind']); return [{k: v for k, v in x.items() if k not in ('kind', 'group', 'job', 'work')} for x in (a, b)]
def write(only=None):
    d = drafts(); have = {x['id'] for x in new(T)}; todo = [i for i in ID if i in d and i not in have and (only is None or i in only)]
    B = []
    for c in CLS:
        L = [i for i in todo if CLASSOF[ST[i]] == c]; k = max(1, round(len(L) / 5)) if L else 0; B += [L[len(L) * j // k:len(L) * (j + 1) // k] for j in range(k)]
    def one(me):
        styles = list(dict.fromkeys(ST[i] for i in me)); near = [x for s in styles for y in STYLESET(s) for x in y] + [x for x in OLD if x['kind'] == 'thrall' and x['archetypeFamily'] in {d[i]['family'] for i in me}]; near = list({x['id']: x for x in near}.values())
        msg = ('THE WHOLE DRAFT of the new combat thralls of this table (' + RW + (' men' if GEN == 'man' else ' women') + '), so you see who stands beside your looks:\n' + '\n'.join(LINE(x) for x in d.values())
               + '\n\nFINISHED LOOKS of the table nearest to yours (the same style, or the same archetype family):\n' + '\n'.join(f'{x["id"]} | {x["archetypeFamily"]} | {x["twist"]} | {x["body"]} | {x["face"][:200]} | {x["clothes"]} | {x["kit"]}' for x in near)
               + ('\n\nTHE SAME STYLES in the other tables (be nobody\'s twin):\n' + U.RAW('\n'.join(y for s in styles for y in twins(s))) if any(twins(s) for s in styles) else '')
               + f'\n\nYOUR JOB: write out these {len(me)} looks in full:\n' + '\n'.join(f'{LINE(d[i])}\n  style: {NAME[ST[i]]}, {CLASSOF[ST[i]]}: {HOW[ST[i]]}' for i in me)
               + '\n\nKeep each person, archetype family, disposition, body, bulge, clothes kind (rags cut or clothing family), restraint weight, weapon, old life and scheme of the draft. Make each one a real, attractive person a player would want. First sketch each look in a few words and read them against each other: clearly different people, faces, silhouettes and outfits, none close to another look above. '
               'Then write one JSON object per look, each on ONE line, with these fields, in the manner of these two finished rows of the table (their form, length and plain voice, never their content):\n' + U.RAW('\n'.join(json.dumps(x, ensure_ascii=False) for x in example(styles[0])))
               + '\n\n"id". "name": the race or heritage word, who he was or what he fights with in two or three plain words, then "thrall". "twist" is the draft\'s plain sentence, "before" its old life in 4 to 10 plain words. "personality": three to five plain traits. "expression": a few words. "face" (30 to 45 words), "bodyText" (15 to 25 words): as drawn. "mark": the draft\'s bold mark as "<kind>: a few words", or "" (a mark also stands in "face" or "bodyText"). '
               '"clothes": one line of 35 to 55 words, concrete garments with their colours, fit and what shows, two or three telling signs of wear and no more; restraints never stand in it. "clothesKind" is "rags" (then "ragsCut", and clothingFamily and clothingSubtype "") or "worn-out" (then "clothingFamily" exactly as in the draft and "clothingSubtype", and ragsCut ""). "restraint": one sentence or "none", with no word "leather". "kit": 8 to 18 words, what is carried, with a spirit or animal; "variant": two or three words; "jobPiece": the same thing in a few words. '
               '"keepsake" may be "". "work": ' + '; '.join(f'for {c} "{WORK[c].split(":")[0]}: ..."' for c in dict.fromkeys(CLASSOF[ST[i]] for i in me)) + f', the job ({"; ".join(WORK[c].split(": ")[1] for c in dict.fromkeys(CLASSOF[ST[i]] for i in me))}) in 6 to 14 plain words, opening with a verb in the form "throws", "blesses", "lights", done in his own way, each another action. '
               + ('"bulge": "none" or "large"; "lowerGarment" only with a large bulge: the lower garment\'s words exactly as they stand in "clothes". ' if GEN == 'man' else '') + ('"heritage", "skin", "dress"' + (', "bodyHair": "standard", "light" or "none"' if T == 'northerner-man' else '') + ' as section 3 says. ' if HUM else '') + 'No pose, no place, no scenery outside "work".')
        need_ = {k for k in example(styles[0])[0] if k not in ('lowerGarment', 'bodyHair', 'wings', 'tail')} | {'work'} | ({'bodyHair'} if T == 'northerner-man' else set())
        def go(m, ii):
            txt, tok = ask(U.system('thrall'), m, effort='medium'); r = P.lastjson(txt, len(ii)); [x.update(id=x['id'].split('/')[-1]) for x in r]; assert [x['id'] for x in r] == ii, [x['id'] for x in r]
            for x in r: assert not need_ - set(x), (x['id'], need_ - set(x)); assert len(x['palette']) == 3 and ':' in x['work'], x['id']; norm(x)
            return r
        try:
            r = {x['id']: x for x in U.tries(lambda: go(msg, me), f'{T} {me[0]}+{len(me) - 1}')}; e = {i: bads(x, d[i]) for i, x in r.items()}; e = {i: v for i, v in e.items() if v}
            for _ in range(2):
                if not e: break
                print('  mended', e, flush=True); m2 = msg + '\n\nYOU WROTE:\n' + '\n'.join(json.dumps(r[i], ensure_ascii=False) + '\n  wrong: ' + '; '.join(v) for i, v in e.items()) + f'\n\nMend only what is wrong. Reply with only these {len(e)} looks, whole, one JSON object each on ONE line.'
                r.update({x['id']: x for x in U.tries(lambda: go(m2, list(e)), 'mend row')}); e = {i: bads(x, d[i]) for i, x in r.items()}; e = {i: v for i, v in e.items() if v}
        except SystemExit as x: print(x, flush=True); return
        if e: print('  STILL', e, flush=True)
        return [{'kind': 'thrall', 'group': SLUG(ST[i]), 'job': JOB(ST[i])} | r[i] for i in me]
    print(len(todo), 'looks to write in', len(B), 'calls', flush=True); t = time.time()
    with cf.ThreadPoolExecutor(3) as ex:
        for f in cf.as_completed([ex.submit(one, b) for b in B]):
            if f.result(): save(new(T) + f.result())
    print('done', round(time.time() - t), 's;', len(new(T)), 'of', len(ID), flush=True)
def save(R):
    by = defaultdict(dict); [by[x['group']].update({x['id']: x}) for x in R]
    for g, v in by.items(): json.dump([v[i] for i in sorted(v)], open(f'{D}/rows/{g}.json', 'w'), indent=1, ensure_ascii=False)
def outfits():
    if not os.path.exists(D + '/mend.json'):
        N_ = new(T); ok = {x['id'] for x in N_}; f = lambda x: f'{x["id"]} | {x["body"]} | {x["clothingFamily"] or "rags, " + x["ragsCut"]} | {x["clothes"]}'
        msg = (f'EVERY THRALL OUTFIT of a finished table, {RW} {"men" if GEN == "man" else "women"}.\n\nTHOSE THAT STAY:\n' + '\n'.join(f(x) for x in OLD if x['kind'] == 'thrall') + '\n\nTHE OUTFITS OF THE MERCENARIES WHO FIGHT, who stay:\n' + '\n'.join(f'{x["id"]} | {x["clothingFamily"]} | {x["clothes"][:170]}' for x in OLD if x['kind'] == 'merc' and 'fighting style' in x['job']) + '\n\nTHE NEW ONES:\n' + '\n'.join(f(x) for x in sorted(N_, key=lambda x: (x['clothingFamily'] or x['ragsCut'], x['id'])))
               + '\n\nFind the NEW outfits that draw as the same main garment in the same cut as others, new or staying, however coloured, and pick the fewest to change, at most 10, so that no garment idea is on more than about five looks and no two of one class dress alike. Shared accessories and themes are no repeat.\n'
               'Reply with one JSON object per outfit to change, each on ONE line: {"id", "note": which ids it repeats, the garment they share, and another garment that would suit, in 10 to 35 words}. Then one last line: END')
        def go(): t, _ = ask(U.system('thrall'), msg, effort='medium'); assert 'END' in t[-200:], 'no END'; return notes(t, ok)
        N = U.tries(go, 'outfits ' + T); json.dump(N, open(D + '/mend.json', 'w'), indent=1, ensure_ascii=False)
    if not os.path.exists(D + '/mend.done'): mend(); open(D + '/mend.done', 'w').write('')
def mend():
    N = json.load(open(D + '/mend.json')); R = new(T); by = {x['id']: x for x in R}; N = {i: v for i, v in N.items() if i in by}; F = ('clothes', 'clothingSubtype', 'lowerGarment', 'palette', 'bodyText', 'kit', 'restraint', 'keepsake')
    if not N: return
    say = lambda todo, errs: ('EVERY THRALL OUTFIT OF THE TABLE:\n' + '\n'.join(f'{x["id"]} | {x["body"]} | {x.get("ragsCut") or x["clothingFamily"]} | {x["clothes"]}' for x in OLD + R if x['kind'] == 'thrall') + '\n\nTHESE OUTFITS REPEAT ANOTHER. Give each person a new one that suits who he is: another main garment in another cut, a silhouette and accent nobody else in the table has. '
           'Keep the person, body, bulge, clothes kind, rags cut or clothing family, and the colour scheme. Read "bodyText", "kit", "restraint" and "keepsake" again after it and change them only where their words no longer fit the new clothes (a part now covered is not called bare, a belt that is gone holds nothing). "clothes" has 35 to 55 words and "restraint" 40 at most. Restraints never stand in "clothes"; nothing hangs over the lower garment of a large bulge.\n' + '\n'.join(json.dumps(by[i], ensure_ascii=False) + '\n  repeats: ' + w + (f'\n  your last answer broke a rule: {"; ".join(errs[i])}' if i in errs else '') for i, w in todo.items())
           + '\n\nRead the new outfits against each other and the table, then reply with one JSON object per person, each on ONE line: {"id", "clothes", "palette", "bodyText", "kit", "restraint", "keepsake", and "clothingSubtype", "lowerGarment" where the person has them}.')
    d = drafts(); got = {}; errs = {}
    def go(todo):
        r = P.lastjson(ask(U.system('thrall'), say(todo, errs), effort='medium')[0], len(todo)); assert {x['id'] for x in r} == set(todo); return r
    for _ in range(4):
        todo = {i: w for i, w in N.items() if i not in got}
        if not todo: break
        for x in U.tries(lambda: go(todo), f'mend {len(todo)}'):
            e = [y for y in bads(by[x['id']] | {k: x[k] for k in F if k in x and k in by[x['id']]}, d[x['id']]) if 'over-specified' not in y]  # trim runs next and holds the lengths
            if e: errs[x['id']] = e; print('  again', x['id'], e, flush=True)
            else: got[x['id']] = x
    assert set(got) == set(N), errs
    for x in got.values(): print(x['id'], '|', by[x['id']]['clothes'], '\n   ->', x['clothes']); by[x['id']].update({k: x[k] for k in F if k in x and k in by[x['id']]}); d[x['id']]['clothing'] = kindof(d[x['id']]) + ': ' + x['clothes'].replace('|', '/')[:200]
    save(R); keep(d)
def redo():
    N = json.load(open(D + '/redo-notes.json')); N = {i: v for i, v in N.items() if i in ID}; have = {x['id'] for x in new(T)}
    if not N: return
    if not os.path.exists(D + '/redo.done'): remake(N, 'redo'); save([]); R = [x for x in new(T) if x['id'] not in N]; [os.remove(f) for f in glob.glob(D + '/rows/*.json')]; save(R); open(D + '/redo.done', 'w').write('')
    write(set(N))
def check(ts):
    A = []
    for t in ts:
        R = [x for x in old(t) if x['kind'] == 'thrall']; N = new(t); A += [(t, x, 0) for x in R] + [(t, x, 1) for x in N]
    M = {g: U.MIX['thralls'][g] for g in ('man', 'woman')}
    for g in ('man', 'woman'):
        for only in (1, 0):
            L = [x for t, x, n in A if t.endswith('-' + g) and n >= only]; k = len(L)
            if not k: continue
            say = lambda c, w: ', '.join(f'{a} {100 * c[a] / sum(c.values()):.1f}' + (f' ({w[a]})' if a in w else '') for a in dict.fromkeys(list(w) + list(c))); print(f'\n{g}, {"new" if only else "all"} thralls: {k}, in % (guide)')
            print(' disposition:', say(Counter(x['disposition'] for x in L), {d['name']: d['share'] for d in M[g]['dispositions']})); print(' clothes:', say(Counter(x['clothesKind'] for x in L), {'rags': 50, 'worn-out': 50})); print(' cuts:', say(Counter(x['ragsCut'] for x in L if x['clothesKind'] == 'rags'), M[g]['rags']))
            print(' clothing families:', say(Counter(x['clothingFamily'] for x in L if x['clothesKind'] == 'worn-out'), {}), '| armour of all', round(100 * sum(x['clothingFamily'].startswith('armo') for x in L) / k, 1)); print(' restraints:', say(Counter(x['restraintWeight'] for x in L), {'none': 20, 'very light': 18, 'light': 22, 'middle': 24, 'heavy': 20 if g == 'man' else 12}))
            print(' body:', say(Counter(x['body'] for x in L), {b['label']: b['proposed'] for b in U.MIX['bodies'][g]}), '| bulge', dict(Counter(x.get('bulge') for x in L))); print(' marks', dict(Counter((x.get('mark') or '').split(':')[0] for x in L)), '| keepsakes', sum(bool(x.get('keepsake')) for x in L)); print(' families:', dict(Counter(x['archetypeFamily'] for x in L).most_common()))
if __name__ == '__main__':
    sys.excepthook = lambda t, e, b: print('dry run, prompt in', os.environ['DRY']) if t is U.Dry else sys.__excepthook__(t, e, b); c = ARG[0]
    if c == 'places': [print(t, sum(map(len, places(t).values())), {s: len(v) for s, v in places(t).items()}) for t in TABLES]; print(sum(len(v) for t in TABLES for v in places(t).values()), {c: sum(len(v) for t in TABLES for s, v in places(t).items() if CLASSOF[s] == c) for c in CLS})
    elif c == 'draft': draft(ARG[2:])
    elif c == 'check': check(ARG[1:] or TABLES); [print(b) for t in ARG[1:2] for b in report(drafts())]
    else: {'review': review, 'write': write, 'outfits': outfits, 'mend': mend, 'redo': redo, 'trim': trim}[c]()
