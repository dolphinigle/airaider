# E-0553 phase 1 (D-1103 points 1750, 1754, 1755): the event table, written from scratch, a category at a time.
#   python3 table.py write [cat ...]   Opus medium writes each category's slots -> table/pilot/<cat>.jsonl
#   python3 table.py check             code checks + statistics -> table/pilot/stats.json
#   python3 table.py read              a zero-context Opus (low) reads every card -> table/pilot/reads.json
#   python3 table.py dupes             a reader sees each category's general lines at once and names the events that retell an earlier one -> dupes.json
#   python3 table.py fix               up to three passes of mend + check + read on the failing events; the best version stays (point 1770)
#   python3 table.py mend              once: events with faults, failed cards or one incident told four ways go back to the writer with the reasons
#   python3 table.py brief CAT         prints the rendered prompt
import json, re, sys, os, collections, concurrent.futures as cf
here = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(here + '/../..'); OUT = here + '/table/' + os.environ.get('TABLE_RUN', 'pilot')
sys.path.insert(0, here); C = collections.Counter
# The pilot's categories (point 1762's lesson: a few from each first). A map of where events come from, not a quota.
CATS = {
    'none': ('No trigger: it fits any company in any week (the people it names are any merc or thrall)', '1g 1b 2g'),
    'job': ('Somebody works a Job at a building (a workplace trigger, alone or with one trait of the worker)', '1g 2b 3g'),
    'quest': ("One of the squad on this week's quest: the quest's region, biome, weather, faction or outcome", '1g 2g 3b'),
    'trait': ("A unit's own data: a personality trait, a body trait, a mood trait, a background, a level", '1g 1b 2g'),
    'people': ("One of the nine peoples with a season, the fort's biome or a building, told as only that people would live it", '1g 1g 2b'),
    'need': ('A need item served this week or a building toggle on: an ordinary day with it, never its arrival', '1g 1g 1b'),
    'pair': ('A relationship or kin between two of the company (friends, rivals, lovers, married, exes, parent and child, siblings)', '1g 1b 2g'),
    'mercthrall': ("A merc and a thrall together (each one's trait, background or disposition)", '1b 2g 2b'),
    'thrall': ("A thrall's own disposition or Terror, or the thralls as a group", '1b 1g 2b'),
    'company': ('The company: the calendar or season, the stock, gold, a Prestige standing, a building standing', '2g 3b 4g'),
    'captives': ("The Broker's Hall and the captives in training (reward row 34 at 1-2★ only; row 40 at 2-3★ only)", '1g 2b 3g'),
    'factions': ("A faction's favour with the company, or two factions' relation (war, alliances, cold war)", '2g 3b 4g'),
    'rare': ('The big rare events: any trigger that suits a huge event', '4b 5g 5b'),
}
def section(path, head, drop=()):  # a heading's text, down to the next heading of its level or higher
    L = open(path).read().split('\n'); i = next(n for n, l in enumerate(L) if l.startswith(head)); lev = len(L[i].split()[0]); out = [L[i]]
    for l in L[i + 1:]:
        if l.startswith('#') and len(l.split()[0]) <= lev: break
        out.append(l)
    return '\n'.join(l for l in out if not any(l.startswith(d) for d in drop)).strip()
def brief():
    ev, pr = ROOT + '/docs/design/events.md', ROOT + '/docs/design/prompts.md'
    many = [l for l in section(ev, '### How many events').split('\n') if l.startswith(('- **A reward comes', '- **Many events may', '- **How the list is written', '- **Repeats'))]
    E = '## The events: values, rewards and triggers (from the game\'s design document)\n\n' + '\n\n'.join(
        [section(ev, h) for h in ('### Good and bad sides', '### Many small 1★ events', '### Growing and flat effects')] + ['### Notes\n' + '\n'.join(many)] +
        [section(ev, '### Every reward and penalty'), section(ev, '### Every trigger')])
    R = ('## The writing rules (from the game\'s prompt document)\n\nNothing is dealt to you: the idea is yours, and its tone follows from it (rule 5 of "Writing events" below). '
         'Rule 9 (the picture) is for a later step: write no picture.\n\n' + '\n\n'.join(
        [section(pr, '### The core tenet'), section(pr, '### What good writing is'), section(pr, '### Writing events', drop=('9. **The picture', 'The event writers\' rules, moved'))]))
    builds = sorted({json.loads(l)['group'] for l in open(here + '/places.jsonl') if json.loads(l)['where'] == 'fort'} - {'The fort'})
    E += ('\n\n### The game\'s names\n- **Buildings** (a workplace or building trigger names one): ' + ', '.join(builds) + '. Every company has the Dormitory, the Work Yard and the War Room from the start.'
          '\n- **Biomes** (the fort\'s, or the quest\'s): plains, forest, jungle, riverlands, savanna, hills, mountains, waterside, marsh, taiga, tundra, desert, volcanic.'
          '\n- **Factions:** the Northern Jarldom, the Western Kingdom, the Eastern Empire, the Southern Isles, the Wolfkin Tribes, the Catfolk Bazaar, the Elven Woods, the Dragon Throne, the Orc Horde. '
          'A faction trigger names which one by a slot, {faction} (and {other} for the second of two); the text may use the slots.')
    return open(here + '/BRIEF-TABLE.md').read().replace('{EVENTS}', E).replace('{RULES}', R)
# The ~100-event pilot (pilot3): eight slots a category, 104 in all, the good side ~62% of the value. Written four slots a call, in order, each call seeing the category's events so far.
PLAN8 = {'none': '1g 1b 1g 1b 2g 2b 2g 3g', 'job': '1g 1b 2g 2b 2g 3g 3b 3g', 'quest': '1g 2g 2b 2g 3b 3g 3g 1b', 'trait': '1g 1b 1g 2g 2b 2g 3g 1g', 'people': '1g 1g 1b 2g 2b 2g 1g 3g',
         'need': '1g 1g 1b 1g 1b 2g 1g 2b', 'pair': '1g 1b 2g 2b 2g 1g 3g 3b', 'mercthrall': '1b 2g 2b 1g 2g 3g 1b 3b', 'thrall': '1b 1g 2b 1g 2g 1b 2g 3g', 'company': '2g 3b 4g 2b 3g 4b 3g 2g',
         'captives': '1g 2b 3g 1b 2g 3g 1g 2b', 'factions': '2g 3b 4g 3g 4b 2b 3g 4g', 'rare': '4b 5g 5b 5g 4g 5g 4b 5b'}
# TABLE_PLAN=six: one 1★ good slot in six categories, the first draft of the light-slice-of-life rule.
# TABLE_PLAN=slice: four 1★ slots a category, the pilot of the slice-of-life rule (point 1782).
# The full table (TABLE_PLAN=full): 2,000 / 1,000 / 500 / 300 / 200 at 1-5★ (events.md, "What the list holds"), split by category; each (category, star) cell is 60% good, 40% bad,
# so the good side is 60% of the value. The slots are interleaved by a fixed shuffle, so every call gets a mix of stars and sides.
FULL = {'none': (490, 180, 80, 30, 10), 'job': (200, 110, 70, 25, 5), 'quest': (120, 110, 80, 40, 10), 'trait': (250, 120, 55, 20, 5), 'people': (100, 40, 10, 0, 0), 'need': (200, 50, 0, 0, 0),
        'pair': (180, 80, 30, 10, 0), 'mercthrall': (140, 70, 30, 10, 0), 'thrall': (150, 70, 25, 5, 0), 'company': (80, 70, 50, 35, 15), 'captives': (60, 60, 30, 0, 0), 'factions': (30, 40, 40, 25, 15), 'rare': (0, 0, 0, 100, 140)}
def full_plan(cat):
    import random; r = random.Random('E-0553 ' + cat); out = []
    for st, n in enumerate(FULL[cat], 1):
        g = round(n * .6); out += [f'{st}g'] * g + [f'{st}b'] * (n - g)
    r.shuffle(out); return ' '.join(out)
PLAN = {c: ('1g' if c in ('none', 'need', 'people', 'pair', 'trait', 'job') else '') for c in CATS} if os.environ.get('TABLE_PLAN') == 'six' else {c: '1g 1g 1b 1g' for c in CATS} if os.environ.get('TABLE_PLAN') == 'slice' else PLAN8 if os.environ.get('TABLE_PLAN') == '8' else {c: full_plan(c) for c in CATS} if os.environ.get('TABLE_PLAN') == 'full' else {c: v[1] for c, v in CATS.items()}
import threading; GATE = threading.Semaphore(int(os.environ.get('TABLE_CALLS', '4')))  # calls at once, over every category
def gated(*a, **k):
    from llm import ask
    with GATE:
        import time
        for t in range(4):
            try: return ask(*a, **k)
            except Exception as x: err = x; print('retry', t + 1, str(x)[:200], flush=True); time.sleep(120 * (t + 1))
        raise err
BATCH = int(os.environ.get('TABLE_BATCH', '4'))
def slots(cat):  # TABLE_SHARE=0.025: only each category's first slots (the plan is shuffled, so they are a fair sample): a pilot of the real run that the rest resumes from
    S = [{'slot': n, 'star': int(s[0]), 'side': {'g': 'good', 'b': 'bad'}[s[1]]} for n, s in enumerate(PLAN[cat].split(), 1)]
    import math; return S[:math.ceil(len(S) * float(os.environ.get('TABLE_SHARE', '1')))]
def done_list(E, skip=None):  # the events written so far, one line each, so the next call writes other incidents
    return '\n'.join(f'- {e["id"]}: ' + '; '.join(f'{t.get("kind")} {t.get("value")}' for t in e.get('triggers') or []) + f' | {e.get("general")}' for e in E if e.get('id') != skip)
FREE = os.environ.get('TABLE_FREE') == '1'  # point 1933: the idea first; star, side, triggers, effects and atmosphere follow from it; the mix (mix.py) is shown as a guide
def guide(cat):
    from mix import MIX, EVENTS
    A = [json.loads(l) for c in CATS if os.path.exists(f'{OUT}/{c}.jsonl') for l in open(f'{OUT}/{c}.jsonl') if l.strip()]
    tags = json.load(open(f'{OUT}/atmosphere.json')) if os.path.exists(f'{OUT}/atmosphere.json') else {}
    want = C(s['star'] for s in slots(cat)); have = C(e['star'] for e in A if e['cat'] == cat); room = {s: want[s] - have[s] for s in want if want[s] > have[s]}
    at = C(e.get('atmosphere') or tags.get(e['id']) for e in A); n = sum(at[k] for k in MIX) or 1; aim = {k: sum(EVENTS[i] * MIX[k][2][i] for i in range(5)) / 4e5 for k in MIX}
    return ('The guide.\nRoom left in this category: ' + ', '.join(f'{s}★ {k}' for s, k in sorted(room.items())) + '.\nSides so far: ' + (f'{round(100 * sum(e["side"] == "good" for e in A) / len(A))}% good' if A else 'none written') + ' (the table wants about 60%).\nAtmospheres, with the share the table has so far and would like:\n'
            + '\n'.join(f'- {k} ({v[1]}): {round(100 * at[k] / n)}%, likes {round(100 * aim[k])}%' for k, v in MIX.items()))
def user(cat, part=None, prior=()):
    extra = ''
    if cat == 'need': extra = '\n\nThe need items and toggles (a trigger is one of them: kind "need item" or "toggle", value as written here):\n' + '\n'.join(json.loads(l)['trigger'] for l in open(here + '/deals-upkeep.jsonl'))
    if prior: extra += ('\n\nAlready written in this category (triggers | general line). Write other incidents with other people and, where you can, other triggers: '
                        'nothing below may be retold with new props.\n' + done_list(prior))
    if FREE: return f'Category: {CATS[cat][0]}.{extra}\n\n{guide(cat)}\n\nWrite {len(part)} events, slots ' + ', '.join(str(s["slot"]) for s in part) + ': one JSON line each, and nothing else.'
    return f'Category: {CATS[cat][0]}.{extra}\n\nSlots:\n' + '\n'.join(f'{s["slot"]}. {s["star"]}★ {s["side"]}' for s in (part or slots(cat))) + '\n\nWrite one JSON line for each slot, in order, and nothing else.'
WIDTH = int(os.environ.get('TABLE_WIDTH', '1'))  # calls side by side in one category; each sees every event written before its wave
def write(cat):
    from llm import lines
    S = slots(cat); P = f'{OUT}/{cat}.jsonl'; os.makedirs(OUT, exist_ok=True)
    E = [json.loads(l) for l in open(P) if l.strip()] if os.path.exists(P) else []; have = {e.get('slot') for e in E}; ks = 0  # resumes where it stopped
    todo = [x for x in S if x['slot'] not in have]; parts = [todo[i:i + BATCH] for i in range(0, len(todo), BATCH)]
    for w in range(0, len(parts), WIDTH):
        wave = parts[w:w + WIDTH]
        with cf.ThreadPoolExecutor(len(wave)) as ex: R = list(ex.map(lambda p: gated(brief(), user(cat, p, E), effort='medium'), wave))
        new = []
        for (text, k), p in zip(R, wave):
            ks += k; want = {x['slot']: x for x in p}
            for e in lines(text):
                if e.get('slot') not in want: continue
                x = want.pop(e['slot'])
                if not FREE or e.get('star') not in (1, 2, 3, 4, 5) or e.get('side') not in ('good', 'bad'): e['star'], e['side'] = x['star'], x['side']
                e['id'] = f'{cat}-{e["slot"]}'; e['cat'] = cat; new.append(e)
        E += new; open(P, 'a').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in new))
        print(cat, len(E), 'of', len(S), flush=True)
    return cat, len(E), ks
# ---- checks
def known():
    ev = open(ROOT + '/docs/design/events.md').read()
    bg = re.search(r'\*\*Background\*\* \(28\) \| ([^|]+)\|', ev).group(1); pers = re.search(r'\*\*Personality\*\* \(12 pairs, 24 traits\) \| ([^|]+)\|', ev).group(1)
    builds = {json.loads(l)['group'] for l in open(here + '/places.jsonl') if json.loads(l)['where'] == 'fort'}
    return {'background': {x.strip() for x in bg.split(',')}, 'personality': set(re.findall(r'[A-Z][a-z]+', pers)),
            'race': {'northerner', 'westerner', 'easterner', 'southerner', 'wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc'},
            'mood trait': {'Depressive', 'Pessimist', 'Optimist', 'Sanguine'}, 'workplace': builds}
KINDS = {'background', 'personality', 'body', 'mood trait', 'race', 'archetype', 'disposition', 'level', 'morale or terror', 'time in the company', 'level-up or first kill', 'workplace', 'on the quest', 'away', 'idle', 'living',
         'relationship', 'kin', 'same background or race', 'traits together', 'merc and thrall', 'group', 'buildings', 'stock', 'needs', 'need item', 'toggle', 'prestige', 'gold', 'calendar', 'region and world', 'factions', 'captives and thralls', 'chains'}
ROWS = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 28, 31, 32, 33, 34, 36, 37, 38, 40}
PER = {3: .0757, 5: .0863, 11: .325}  # % of the company's week for 1% for a week (events.md's row values, the four tier middles averaged)
BAND = {1: (0, 4.5), 2: (4, 8.5), 3: (8.5, 17), 4: (17, 35), 5: (35, 70)}
WHO = {'nobody named': ['all men', 'all women', 'mixed', 'mixed'], 'A': ['all men', 'all women', '{A} a man, the rest mixed', '{A} a woman, the rest mixed'],
       'A+B': ['all men', 'all women', '{A} a man, {B} a woman, the rest mixed', '{A} a woman, {B} a man, the rest mixed'], 'nobody in the picture': ['plain'] * 4}
def value(x):  # the code's own estimate where the row has a formula, else the writer's
    r, p, w = x.get('row'), x.get('x'), x.get('weeks') or 1
    try:
        if r in PER and p is not None: return abs(p) * PER[r] * w
        if r == 6 and p is not None: return abs(p) * .0863 * (x.get('units') or 1) * w
        if r == 7: return 9.96 * w
        if r == 8 and x.get('m'): return abs(x['m'] - 1) * 9.96 * w
        if r == 19: return 8.63 * w
        if r in (36, 37, 38): return 0
    except TypeError: pass
    return abs(float(x.get('pct') or 0))
def faults(e, K):
    bad = []; V = e.get('variations') or []; T = e.get('triggers') or []; cast = e.get('cast')
    if len(V) != 4: return [f'{len(V)} variations, not 4']
    if len(T) > 3: bad.append(f'{len(T)} triggers, at most 3')
    for t in T:
        k, v = str(t.get('kind', '')).lower(), t.get('value')
        if k not in KINDS: bad.append(f'trigger kind "{k}" is not on the list')
        elif k in K and v not in K[k]: bad.append(f'trigger {k} "{v}" is not one of the game\'s')
    if cast not in WHO: bad.append(f'cast "{cast}" is not one of the four'); return bad
    rows = [x.get('row') for x in e.get('effects') or []]
    if not rows or any(r not in ROWS for r in rows): bad.append(f'effect rows {rows} not on the reward list')
    if len(rows) > 2: bad.append(f'{len(rows)} effect rows, one or two wanted')
    tot = sum(value(x) for x in e.get('effects') or []); lo, hi = BAND.get(e.get('star'), (0, 0)); e['_value'] = round(tot, 1)
    if not lo <= tot <= hi: bad.append(f'the effects are worth {tot:.1f}% of the week, {e.get("star")}★ wants {lo}-{hi}%')
    for x in e.get('effects') or []:
        if x.get('row') in PER and x.get('pct') is not None and abs(abs(float(x['pct'])) - value(x)) > max(1, .3 * value(x)): bad.append(f'row {x["row"]}: pct {x["pct"]} but the row values give {value(x):.1f}')
        if x.get('row') == 34 and e.get('star') not in (1, 2): bad.append('row 34 is 1-2★ only')
        if x.get('row') == 40 and e.get('star') not in (2, 3): bad.append('row 40 is 2-3★ only')
    if not 6 <= len((e.get('general') or '').split()) <= 20: bad.append('the general line is not 6-18 words')
    for n, v in enumerate(V, 1):
        ti, tx = v.get('title') or '', v.get('text') or ''; w = len(tx.split())
        if not 2 <= len(ti.split()) <= 5: bad.append(f'variation {n}: the title has {len(ti.split())} words, 2-5 wanted')
        if not 15 <= w <= 40: bad.append(f'variation {n}: the text has {w} words, 15-40 wanted')
        if cast in ('A', 'A+B') and '{A}' not in tx: bad.append(f'variation {n}: the text never names {{A}}')
        if cast == 'A+B' and '{B}' not in tx: bad.append(f'variation {n}: the text never names {{B}}')
        if cast in ('nobody named', 'nobody in the picture') and re.search(r'\{[AB]\}', tx): bad.append(f'variation {n}: {{A}} or {{B}} in an event with nobody named')
        if cast == 'A' and '{B}' in tx: bad.append(f'variation {n}: {{B}} in a one-person event')
        if re.search(r'\d', tx): bad.append(f'variation {n}: a number in figures')
        if re.search(r'\b(Morale|Terror|XP|Effectiveness|WP|Obedience)\b', ti + ' ' + tx): bad.append(f'variation {n}: a game term in the text')
        if re.search(r'\b(child|children|kids?|boys?|girls?|baby|babies)\b', tx, re.I): bad.append(f'variation {n}: a child in the text (the pictures are adults only)')
        low = ' ' + tx.lower() + ' '
        if n == 1 and cast != 'nobody in the picture' and re.search(r"\b(she|her|hers|herself|woman|women|girl)\b", low): bad.append('variation 1 (all men) has a woman in it')
        if n == 2 and cast != 'nobody in the picture' and re.search(r"\b(he|him|his|himself|man|men|boy)\b", low): bad.append('variation 2 (all women) has a man in it')
        if cast == 'A' and n in (3, 4):  # {A}'s gender: flagged only when the text has none of {A}'s pronouns at all
            he, she = re.search(r'\b(he|him|his|himself)\b', low), re.search(r'\b(she|her|hers|herself)\b', low)
            if (n == 3 and she and not he) or (n == 4 and he and not she): bad.append(f'variation {n}: {{A}} should be a {"man" if n == 3 else "woman"}')
    ts = [v.get('title', '').lower() for v in V]
    if len(set(ts)) < 4: bad.append('two variations share a title')
    return bad
def load():
    E = []
    for c in CATS:
        if os.path.exists(f'{OUT}/{c}.jsonl'): E += [json.loads(l) for l in open(f'{OUT}/{c}.jsonl') if l.strip()]
    return E
def check(quiet=False):
    K = known(); E = load(); S = {}
    for e in E: e['_faults'] = faults(e, K)
    seen = C(v.get('title', '').lower() for e in E for v in e.get('variations') or [])  # a title once in the whole table
    for e in E: e['_faults'] += [f'the title "{v.get("title")}" is used elsewhere in the table' for v in e.get('variations') or [] if seen[v.get('title', '').lower()] > 1]
    n = len(E); V = [v for e in E for v in e.get('variations') or []]
    S['events'] = n; S['variations'] = len(V); S['with faults'] = sum(bool(e['_faults']) for e in E)
    S['stars'] = dict(sorted(C(e.get('star') for e in E).items())); S['good'] = sum(e.get('side') == 'good' for e in E)
    gv = sum(e['_value'] for e in E if e.get('side') == 'good'); bv = sum(e['_value'] for e in E if e.get('side') == 'bad'); S['good share of value %'] = round(100 * gv / max(1e-9, gv + bv))
    S['triggers per event'] = dict(sorted(C(len(e.get('triggers') or []) for e in E).items())); S['trigger kinds'] = dict(C(str(t.get('kind')).lower() for e in E for t in e.get('triggers') or []).most_common())
    S['cast'] = dict(C(e.get('cast') for e in E).most_common()); S['effect rows'] = dict(C(x.get('row') for e in E for x in e.get('effects') or []).most_common())
    S['morale-only'] = sum(all(x.get('row') in (36, 37, 38) for x in e.get('effects') or [{}]) for e in E)
    w = [len(v.get('text', '').split()) for v in V]; S['text words min/avg/max'] = [min(w), round(sum(w) / len(w)), max(w)] if w else []
    stop = set('that this with from they them their have been were when what into onto over then than only everyone company week while after before until there every other nobody somebody about could would because'.split())
    S['title words used 3+'] = [k for k, c in C(x for v in V for x in set(re.findall(r"[a-z']{4,}", v.get('title', '').lower()))).most_common() if c >= 3]
    S['story words in 15%+'] = [k for k, c in C(x for v in V for x in set(re.findall(r"[a-z]{4,}", v.get('text', '').lower())) - stop).most_common() if c >= .15 * len(V)]
    S['openings used 3+'] = [k for k, c in C(' '.join(v.get('text', '').split()[:2]).lower() for v in V).most_common() if c >= 3]
    json.dump({'stats': S, 'faults': {e['id']: e['_faults'] for e in E if e['_faults']}, 'values': {e['id']: e['_value'] for e in E}}, open(f'{OUT}/stats.json', 'w'), indent=1, ensure_ascii=False)
    if quiet: return S
    for k, v in S.items(): print(f'{k}: {v}')
    for e in E:
        for b in e['_faults']: print(f'  {e["id"]}: {b}')
# ---- the reader (point 1690): a player who sees only the card; and whether the four are four incidents
RSYS = 'You are a player of a fantasy mercenary-company game. Each week an event card shows why it came (its "needs"), a title, a short text and the effect. {A} and {B} stand for the names of the company\'s people (its mercs and thralls).'
READ_CHUNK = 8  # events a reader call
def read_cat(cat, ids=None):
    E = [e for e in (json.loads(l) for l in open(f'{OUT}/{cat}.jsonl') if l.strip()) if ids is None or e['id'] in ids]; out = {'cards': {}, 'events': {}}; ks = 0
    with cf.ThreadPoolExecutor(4) as ex:
        for o, k in ex.map(read_chunk, [E[i:i + READ_CHUNK] for i in range(0, len(E), READ_CHUNK)]):
            out['cards'].update(o['cards']); out['events'].update(o['events']); ks += k
    return cat, out, ks
def read_chunk(E):
    from llm import lines
    cards = []
    for e in E:
        chips = '; '.join(x.get('what', '') for x in e.get('effects') or [])
        cards.append(f'== Event {e["id"]} | needs: {e.get("needs") or "nothing"} | effect: {chips}\n' + '\n'.join(f'[{e["id"]} {n}] {v.get("title")}: {v.get("text")}' for n, v in enumerate(e.get('variations') or [], 1)))
    q = ('Each event below has four variations; a player sees only one of them. Read each variation as a player who sees only that card, and be strict: a player shrugs at a card that needs explaining. '
         'A card fails if what happened, or why it led to the effect, is not plain from the card; if the "needs" is not plainly why it happened (a player must see from the words why this card came); if it brings in a thing from nowhere or rests on a custom, saying, omen or sign the card does not explain; '
         'if a step has no cause a player can see (a gift with no reason; somebody does a strange thing nobody would do); if it is absurd rather than funny or uncanny; if its interest is an odd place, prop or twist rather than who the people are; if a sentence is clumsy so that a player would read it twice; '
         'or if the effect does not follow plainly from the story (the size and kind of the chip fit what happened). Then, for each event, say whether its four variations are four different incidents (not one incident retold with other props).\n'
         'Answer with JSON lines only: one {"card":"<id> <number>","ok":true or false,"why":"a few words when false"} for every card, in order, and after each event\'s four one {"event":"<id>","distinct":true or false,"why":"a few words when false"}.\n\n' + '\n\n'.join(cards))
    text, k = gated(RSYS, q, effort='low', writes=False); out = {'cards': {}, 'events': {}}
    for x in lines(text):
        if 'card' in x: out['cards'][x['card']] = x
        elif 'event' in x: out['events'][x['event']] = x
    return out, k
# ---- the fix-once pass: an event with code faults, failed cards or four tellings of one incident goes back to the writer once, with the reasons (text only)
DUP = json.load(open(f'{OUT}/dupes.json')) if os.path.exists(f'{OUT}/dupes.json') else {}
def dupes(cat):  # the whole category's general lines at once: which event retells an earlier one (calls side by side never saw each other)
    from llm import lines
    E = [json.loads(l) for l in open(f'{OUT}/{cat}.jsonl') if l.strip()]
    q = ('Below are the events of one category of a game\'s event table, one line each: id, triggers, and the general line (the gist and the effect). '
         'Find every event that is the same event as one above it: the same cause and the same kind of incident, only with other props, names or wording. Two events that share a trigger but tell different incidents are fine. '
         'Answer with JSON lines only, one {"id":"<the later id>","of":"<the earlier id>","why":"a few words"} for each, and nothing when there are none.\n\n' + done_list(E))
    text, k = gated(RSYS, q, effort='low', writes=False); return cat, {x['id']: x for x in lines(text) if x.get('id')}
def problems(cat):
    st = json.load(open(f'{OUT}/stats.json'))['faults']; R = json.load(open(f'{OUT}/reads.json')).get(cat, {'cards': {}, 'events': {}}); P = {}
    for l in open(f'{OUT}/{cat}.jsonl'):
        e = json.loads(l); why = list(st.get(e['id'], []))
        why += [f'variation {k.split()[-1]}: a player reading only this card found: {x.get("why")}' for k, x in R['cards'].items() if k.split()[0] == e['id'] and not x.get('ok')]
        ev = R['events'].get(e['id'])
        if ev and not ev.get('distinct'): why.append(f'the four variations are not four incidents: {ev.get("why")}')
        d = DUP.get(e['id'])
        if d: why.append(f'it retells {d.get("of")} of this category ({d.get("why")}): write another incident')
        if why: P[e['id']] = why
    return P
def mend(cat, P=None):
    from llm import ask, lines
    E = [json.loads(l) for l in open(f'{OUT}/{cat}.jsonl') if l.strip()]; P = problems(cat) if P is None else P; log = []
    for i, e in enumerate(E):
        if e['id'] not in P: continue
        clean = {k: v for k, v in e.items() if not k.startswith('_') and k not in ('id', 'cat')}
        q = (f'Category: {CATS[cat][0]}.\n\nThis event from the table came back with these faults:\n' + '\n'.join('- ' + w for w in P[e['id']]) +
             '\n\nThe event:\n' + json.dumps(clean, ensure_ascii=False) + '\n\nThe other events in this category (triggers | general line), which it must not retell:\n' + done_list(E, e['id']) +
             '\n\nWrite the event again as one JSON line, nothing else: the same slot, star and side; fix every fault, by rewriting a card or by changing the event where the fault is in the event itself; keep what was fine.')
        text, k = gated(brief(), q, effort='medium'); new = lines(text)
        if not new: log.append({'id': e['id'], 'why': P[e['id']], 'error': text[-300:]}); continue
        n = new[0]; n['id'] = e['id']; n['cat'] = cat; n['slot'] = e.get('slot'); n['_mended'] = True; E[i] = n
        log.append({'id': e['id'], 'why': P[e['id']], 'before': clean, 'after': {k: v for k, v in n.items() if not k.startswith('_')}})
    open(f'{OUT}/{cat}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
    return cat, log
def fix(cats, passes=3):  # point 1770: up to three passes; an event still failing after the third keeps its best version (the fewest problems)
    import shutil
    if not os.path.exists(f'{OUT}/first'):
        os.makedirs(f'{OUT}/first')
        for f in os.listdir(OUT):
            if f.endswith(('.jsonl', '.json')): shutil.copy(f'{OUT}/{f}', f'{OUT}/first/{f}')
    H = collections.defaultdict(list); M = {}  # every version an event had, with its problems and its read
    done = json.load(open(f'{OUT}/fixes.json')).get('best kept', {}) if os.path.exists(f'{OUT}/fixes.json') else {}  # had their three passes in an earlier run: never again
    def keep(P):
        R = json.load(open(f'{OUT}/reads.json'))
        for cat in cats:
            E = {json.loads(l)['id']: json.loads(l) for l in open(f'{OUT}/{cat}.jsonl') if l.strip()}
            for i, why in P[cat].items():
                H[i].append({'event': E[i], 'why': why, 'cards': {k: v for k, v in R[cat]['cards'].items() if k.split()[0] == i}, 'ev': R[cat]['events'].get(i)})
    for p in range(1, passes + 1):
        check(quiet=True); P = {c: {i: w for i, w in problems(c).items() if i not in done} for c in cats}; n = sum(len(v) for v in P.values()); print(f'pass {p}: {n} events to fix', flush=True)
        if not n: break
        keep(P)
        with cf.ThreadPoolExecutor(4) as ex: M[p] = dict(ex.map(lambda c: mend(c, P[c]), cats))
        for c in cats:
            for i in P[c]: DUP.pop(i, None)  # a mended event was told to write another incident
        json.dump(DUP, open(f'{OUT}/dupes.json', 'w'), indent=1, ensure_ascii=False)
        check(quiet=True); R = json.load(open(f'{OUT}/reads.json'))
        with cf.ThreadPoolExecutor(4) as ex:
            for cat, out, k in ex.map(lambda c: read_cat(c, set(P[c])), [c for c in cats if P[c]]):
                R[cat]['cards'].update(out['cards']); R[cat]['events'].update(out['events'])
        json.dump(R, open(f'{OUT}/reads.json', 'w'), indent=1, ensure_ascii=False)
    check(quiet=True); P = {c: {i: w for i, w in problems(c).items() if i not in done} for c in cats}; left = {i for v in P.values() for i in v}
    keep({c: {i: w for i, w in P[c].items()} for c in cats})
    R = json.load(open(f'{OUT}/reads.json')); chosen = {}
    for cat in cats:  # still failing: the version with the fewest problems stays (the latest on a tie)
        E = [json.loads(l) for l in open(f'{OUT}/{cat}.jsonl') if l.strip()]
        for j, e in enumerate(E):
            if e['id'] not in left: continue
            b = min(reversed(H[e['id']]), key=lambda v: len(v['why'])); E[j] = b['event']; chosen[e['id']] = len(b['why'])
            R[cat]['cards'] = {k: v for k, v in R[cat]['cards'].items() if k.split()[0] != e['id']} | b['cards']
            if b['ev']: R[cat]['events'][e['id']] = b['ev']
        open(f'{OUT}/{cat}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
    json.dump(R, open(f'{OUT}/reads.json', 'w'), indent=1, ensure_ascii=False)
    if os.path.exists(f'{OUT}/fixes.json'): os.replace(f'{OUT}/fixes.json', f'{OUT}/fixes-{len(os.listdir(OUT))}.json')  # an earlier run's record kept
    json.dump({'passes': M, 'versions': H, 'best kept': done | chosen}, open(f'{OUT}/fixes.json', 'w'), indent=1, ensure_ascii=False)
    check(quiet=True); print('still failing after', passes, 'passes:', len(chosen), 'events, best kept:', chosen)
if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'brief': print(brief()); print('\n---- user\n' + user(args[0] if args else 'none')); print(len(brief().split()), 'words')
    elif cmd == 'write':
        with cf.ThreadPoolExecutor(4) as ex:
            for r in ex.map(write, args or list(CATS)): print(*r, flush=True)
    elif cmd == 'check': check()
    elif cmd == 'dupes':
        D = dict(DUP)
        with cf.ThreadPoolExecutor(4) as ex:
            for cat, d in ex.map(dupes, args or [c for c in CATS if os.path.exists(f'{OUT}/{c}.jsonl')]):
                D = {k: v for k, v in D.items() if not k.startswith(cat + '-')} | d; print(cat, len(d), 'retell an earlier one', flush=True)
        json.dump(D, open(f'{OUT}/dupes.json', 'w'), indent=1, ensure_ascii=False)
    elif cmd == 'fix': fix(args or [c for c in CATS if os.path.exists(f'{OUT}/{c}.jsonl')])
    elif cmd == 'mend':  # once: keeps the first texts in first/ and the reasons in mends.json
        import shutil; os.makedirs(f'{OUT}/first', exist_ok=True); M = {}
        for f in os.listdir(OUT):
            if f.endswith(('.jsonl', '.json')): shutil.copy(f'{OUT}/{f}', f'{OUT}/first/{f}')
        with cf.ThreadPoolExecutor(4) as ex:
            for cat, log in ex.map(mend, args or [c for c in CATS if os.path.exists(f'{OUT}/{c}.jsonl')]): M[cat] = log; print(cat, len(log), 'mended', flush=True)
        json.dump(M, open(f'{OUT}/mends.json', 'w'), indent=1, ensure_ascii=False)
    elif cmd == 'read':
        R = json.load(open(f'{OUT}/reads.json')) if os.path.exists(f'{OUT}/reads.json') else {}
        with cf.ThreadPoolExecutor(4) as ex:
            def unread(c):  # only events with no read yet (a resumed run reads its new events)
                got = {k.split()[0] for k in R.get(c, {}).get('cards', {})}
                return read_cat(c, {json.loads(l)['id'] for l in open(f'{OUT}/{c}.jsonl') if l.strip()} - got)
            for cat, out, k in ex.map(unread, args or [c for c in CATS if os.path.exists(f'{OUT}/{c}.jsonl')]):
                old = R.get(cat, {'cards': {}, 'events': {}}); out = {'cards': old['cards'] | out['cards'], 'events': old['events'] | out['events']}; R[cat] = out; print(cat, sum(not x.get('ok') for x in out['cards'].values()), 'cards failed,', sum(not x.get('distinct') for x in out['events'].values()), 'events not distinct', flush=True)
        json.dump(R, open(f'{OUT}/reads.json', 'w'), indent=1, ensure_ascii=False)
