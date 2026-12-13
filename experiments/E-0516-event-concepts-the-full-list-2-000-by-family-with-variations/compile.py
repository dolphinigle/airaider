# E-0516 step 6: compiles each concept's triggers into the conditions the engine reads (names from names.json, the game's own data).
# python3 compile.py [n]  -> compiled/triggers.json (phrase -> condition), compiled/events.jsonl (per event: when, unparsed, give, ungiven),
#                            compiled/REPORT.md, and a coverage report on stdout (n: how many unparsed phrases to list)
# names.json is made by names.mts (run from v5: npx tsx ../experiments/E-0516-*/names.mts > names.json).
#
# A trigger is one condition (event-design.md "Every trigger": at most three an event). Every name resolves against names.json.
# `role` on a condition: 'A' | 'B' | 'AB' (a pair or two units: A the first, B the second) | null (a company condition). Kinds:
#   unit  {k:unit, role, unit:merc|thrall|captive|unit, has:[atom...], count?:{min:N}}   ("two Defiant thralls": count {min:2})
#     atoms: {trait|body|bodyType|mark|mood|race|background|archetype|temperament: [names]}  one of these names
#            {any:[atom...]}            one of mixed kinds ("a dragonkin or Short unit": {any:[{race:[dragonkin]},{body:[Short]}]})
#            {works:[buildings]} {worksCategory:[categories]} (names.json buildingCategory: "a production building" = Gatherers, Workshops)
#            {job:name} {newcomer} (under 4 weeks) {weeksIn:n} (n or more weeks in the company) {idle} {loan:'away'|'back'}
#            {lesson:'any'|'trainee'|'trainer'|'conversion', at?:building, trainerUnit?:'thrall'} {levelledUp} {firstKill} (this week)
#            {moodlet:label} (names.json moodlets) {room:building} {roomStyleMatch} (its room's Style matches its race) {squad} (on the week's quest)
#            {skillCap:'weapon'|'any'|[skills]} (a skill at its cap) {skill:{name:[skills], minStar:n}} {onlyRace} (the only one of its race)
#            {factionAt:[shapes]} (its people's faction in one of these relations) {peopleOf:'{faction}'|'{other}'|'warFoe'} (of that faction's
#            race; warFoe: of the people on the other side of the war the condition before names)
#            {level:{min:n}} (the unit's level) {stars:{min?,max?}} (its star) {morale:'cap'} {terror:'cap'} {held} (a captive/thrall held)
#            {quest:'down'|'standout'} (went down / made the standout hit on the week's quest) {distinct} ("another ...": not the unit before)
#   group {k:group, role, units:[unit...], same?:'race'|'background'}   two units together ("a merc and a thrall of one background")
#   pair  {k:pair, role, rel:[Friend|Good friend|Best friend|Rival|Nemesis|lovers|engaged|married|exes]}
#   kin   {k:kin, role, tie:parent|sibling|grandparent|cousin|uncle|offscreen}   (relations/kin.ts KinTie: A is B's tie; offscreen: family back home)
#   life  {k:life, is:'wedding'}            a wedding this week (D-1123's milestone)
#   season {k:season, is:[...]} · calendar {k:calendar, is:firstWinter|newYear|holyDay} · biome {k:biome, any:[...]}
#   building {k:building, b | any:[b...], tier?, exact?} (stands; tier n or higher, or exactly n) · toggle {k:toggle, b, toggle} (names.json toggles)
#   gold {k:gold, is:rich|broke} · need {k:need, need, is:short|met} · stock {k:stock, good:name|'any', is:pile|low|out}
#   prestige {k:prestige, min?:standing, reached?:true} (reached: a standing reached this week; with min: that standing first reached)
#   quest {k:quest, is:won|lost|down|noDown|standout|any, diff?:[easy|medium|hard|nightmare]} (names.json questDifficulties)
#   held {k:held, what:captive|thrall|<item>, min, star?:{min}} · factions {k:factions, shape, a?, b?} (a/b a faction id or a slot)
#   favour {k:favour, faction:id|'{faction}'|'{other}'|'any'|'both'|'warSide', min?|under?} (min: n or more; under: below n)
#   companyLevel {k:companyLevel, min}   the company's level (only where the event gives a row-16 item: those open at Lv 11 / 16)
#   morale {k:morale, is:'low'}          the company's Morale low · region {k:region, is:'danger'} a region's danger this week
#   milestone {k:milestone, is:firstThrall|firstYear|firstQuestWon|mercCount, diff?, n?}   a first in the company's chronicle
# {faction} / {other} are slots the engine fills (a faction picked for the event) and stay slots.
#
# Shapes added in this pass (event-design.md "Every trigger" names each kind): unit atoms any, worksCategory, lesson at/trainerUnit,
# firstKill, roomStyleMatch, skillCap any/list, skill, onlyRace, peopleOf, level, stars, morale, terror, quest, distinct; unit count;
# group; kin tie; life; toggle; stock; building exact; prestige reached; held star; favour under/any/both/warSide; companyLevel;
# morale; region; milestone.
#
# Binding (each event's `when`): a phrase starting {A}/{B} binds that role. A state with no subject of its own ("works at the Mine",
# "Lv 10 or higher", "Diligent (the same unit)") binds the role of the unit condition before it. A unit condition binds the unbound cast
# role whose cast text names it best (its trait, background, race, building, job, merc/thrall/captive; an unbound role first, else a
# bound one: the same unit named twice, as "the captive is Violent"), else the first unbound role, else (when the cast is that one unit
# alone) that role, else none. A pair, kin or two-unit condition binds 'AB' when the cast has
# both. A company condition binds a role only when the role's cast text names what it reads (a captive held, the merc who went down).
import json, os, re, glob, collections, sys
here = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(os.path.join(here, 'names.json')))
low = lambda xs: {x.lower(): x for x in xs}

# ---- aliases: the list's words for names the game spells differently (each maps to the game's own name) ----
# Body types: the list uses the names the game SHOWS; data/content.ts BODY_SHOWN maps the stored names to them
# ({ Bara: 'Muscular', Musclegut: 'Beefy', Bear: 'Burly' }), so these are exact, not nearest guesses.
BODYTYPE_ALIAS = {'muscular': 'Bara', 'beefy': 'Musclegut', 'burly': 'Bear'}
# Races: plurals and spellings in the list.
RACE_ALIAS = {'catkin': 'catfolk', 'cat-folk': 'catfolk', 'elves': 'elf', 'orcs': 'orc', 'northerners': 'northerner', 'westerners': 'westerner',
              'easterners': 'easterner', 'southerners': 'southerner', 'dragonkins': 'dragonkin'}

TRAIT, BODY, MARK, MOOD = low(N['personality']), low(N['body']), low(N['marks']), low(N['moods'])
BTYPE = low(N['bodyTypes']) | BODYTYPE_ALIAS
RACE = low(N['races']) | RACE_ALIAS
BG, ARCH, TEMP = low(N['backgrounds']), low(N['archetypes']), low(N['temperaments'])
BLD, STAND, SKILL, NEED = low(N['buildings']), low(N['standings']), low(N['skills']), low(N['needs'])
DIFF = low(N['questDifficulties'])
GOOD = low(N['goods'])
MOODLET = low(N['moodlets'])
JOBS = {j.lower(): j for js in N['jobs'].values() for j in js}
TOGGLE = {b.lower(): low(ts) for b, ts in N['toggles'].items()}
CATEGORY = N['buildingCategory']
FAC = {f['name'].lower(): f['id'] for f in N['factions']} | {('the ' + f['name']).lower(): f['id'] for f in N['factions']}
FAC_RACE = {f['id']: f['race'] for f in N['factions']}
WEAPON_SKILLS = ['Melee', 'Ranged', 'Magic']
SHAPES = {'war': 'War', 'military alliance': 'Military alliance', 'trade war': 'Trade war', 'trade alliance': 'Trade alliance', 'cold war': 'Cold war', 'intelligence alliance': 'Intelligence alliance'}
REL = {'friends': 'Friend', 'friend': 'Friend', 'good friends': 'Good friend', 'best friends': 'Best friend', 'rivals': 'Rival', 'rival': 'Rival', 'nemesis': 'Nemesis',
       'nemeses': 'Nemesis', 'lovers': 'lovers', 'engaged': 'engaged', 'married': 'married', 'exes': 'exes'}
KIN = {'siblings': 'sibling', 'a parent and their child': 'parent', 'a grandparent and grandchild': 'grandparent', 'cousins': 'cousin',
       'an uncle or aunt and a nephew or niece': 'uncle'}
NUM = {'a': 1, 'an': 1, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'twelve': 12}
num = lambda s: int(s) if s.isdigit() else NUM.get(s.lower())
# Favour words with no number (the list's "friendly or better", "high", "low"): mapped to the favour ladder's value steps (params.ts
# factions.decayCurve: 20 the decay floor, 40 "the first real gift"). Claude's reading, flagged in the report.
FAVOUR_WORD = {'friendly or better': {'min': 40}, 'high': {'min': 40}, 'low': {'under': 20}, 'below 0': {'under': 0}}

ATTR_TABLES = (('trait', TRAIT), ('body', BODY), ('bodyType', BTYPE), ('mark', MARK), ('mood', MOOD), ('race', RACE),
               ('background', BG), ('temperament', TEMP), ('archetype', ARCH))
EXACT = {k: {v: v for v in t.values()} for k, t in ATTR_TABLES}

def alts(s):  # "a, b or c" / "a or b" -> [a, b, c]
    return [x.strip() for x in re.split(r',\s*(?:or\s+|and\s+)?|\s+or\s+|\s+and\s+', s) if x.strip()]
def strip_art(x):
    return re.sub(r'^(the|a|an)\s+', '', x.strip(), flags=re.I)
def names(s, table):
    out = []
    for x in alts(s):
        x = x.strip().lower()
        if x not in table: x = strip_art(x)
        if x not in table: return None
        out.append(table[x])
    return out

def one_name(x, hint=None):  # one attribute word -> (kind, name); exact case first (temperament "Schemer" vs archetype "schemer")
    x = strip_art(x)
    tables = [(k, t) for k, t in ATTR_TABLES if not hint or k == hint]
    for k, t in tables:
        if x in EXACT[k]: return k, x
    for k, t in tables:
        if x.lower() in t: return k, t[x.lower()]
    return None

def attr(w, hint=None):  # "Kind", "Hunk or Muscular", "an elf", "a Soldier", "dragonkin or Short" -> one atom
    w = w.strip()
    m = re.search(r'\s*\((background|archetype)\)$|\s+by background$', w)
    if m:
        hint = 'background' if 'background' in m.group(0) else 'archetype'
        w = w[:m.start()]
    got = [one_name(x, hint) for x in alts(w)]
    if not got or None in got: return None
    kinds = list(dict.fromkeys(k for k, _ in got))
    if len(kinds) == 1: return {kinds[0]: [n for _, n in got]}
    return {'any': [{k: [n for kk, n in got if kk == k]} for k in kinds]}

def favour_of(name):
    n = name.strip().lower()
    if n in ('{faction}', '{other}'): return n
    return FAC.get(n)

def skills_of(s):  # "Smithing, Crafting or Tailoring" -> [skills]; "weapon" -> 'weapon'
    s = re.sub(r'\s+skill$', '', s.strip())
    if s in ('a weapon', 'weapon'): return 'weapon'
    if s in ("a skill's", 'a skill'): return 'any'
    return names(s, SKILL)

UNITW = r'(units?|mercs?|thralls?|captives?|newcomers?)'
def unit_kind(w):
    w = w.lower().rstrip('s')
    return 'unit' if w in ('unit', 'newcomer') else w

# Clauses a unit phrase may end with, stripped one by one (each gives one atom; None = the clause names something unknown).
TAILS = [
    (r'\s*\(the same unit\)$', lambda m: {'_same': True}),
    (r'(?:^|\s+)(a|one|two|three) years?(?: or more)? in the company$', lambda m: {'weeksIn': 52 * num(m.group(1))}),
    (r'(?:^|\s+)down(?:ed)? on the week\'s quest$', lambda m: {'quest': 'down'}),
    (r'\s+in the company(?: \(12\+ weeks\))?$', lambda m: {'onlyRace': True, '_12': True} if '12+' in m.group(0) else {}),
    (r'\s+(?:in|on) the week\'s (?:squad|quest)$', lambda m: {'squad': True}),
    (r'(?:^|\s+)(?:who\s+)?works at (?:a )?production buildings?$', lambda m: {'worksCategory': ['Gatherers', 'Workshops']}),
    (r'(?:^|\s+)(?:who\s+)?(?:works|working) at (.*)$', lambda m: (b := names(m.group(1), BLD)) and {'works': b}),
    (r'\s+at (the .*)$', lambda m: (b := names(m.group(1), BLD)) and {'works': b}),
    (r'\s+held$', lambda m: {'held': True}),
    (r'\s+in (?:a|its) conversion lesson$', lambda m: {'lesson': 'conversion'}),
    (r'\s+in a lesson$', lambda m: {'lesson': 'any'}),
    (r'\s+with the (.*) background$', lambda m: (b := names(m.group(1), BG)) and {'background': b}),
    (r'\s+with Terror held at its cap$', lambda m: {'terror': 'cap'}),
    (r'\s+with (.*?) at its cap$', lambda m: (s := skills_of(m.group(1))) and {'skillCap': s}),
    (r'\s+whose people\'s faction is (?:at |in an? )(.*)$', lambda m: (s := SHAPES.get(m.group(1).lower())) and {'factionAt': [s]}),
    (r'\s+(?:new to the company )?\((?:under (?:4|four) weeks)\)$', lambda m: {'newcomer': True}),
    (r'(?:^|\s+)of (\{faction\}|\{other\})\'s people$', lambda m: {'peopleOf': m.group(1)}),
    (r'(?:^|\s+)of the people on the other side of that war$', lambda m: {'peopleOf': 'warFoe'}),
]

def unit_core(t, has):  # what is left after the tails: "a Kind merc", "an elf", "two Defiant thralls", "a 1★ merc"
    t = t.strip()
    count = None
    m = re.match(r'^(two|three|four|\d+)(?: or more)?\s+(.*)$', t)
    if m and re.search(UNITW + r'$', m.group(2)):
        count, t = num(m.group(1)), m.group(2)
    m = re.match(r'^(?:(?:a|an|one|the)\s+)?(.*?)\s*\b' + UNITW + r'$', t)
    unit = 'unit'
    if m:
        unit, t = unit_kind(m.group(2)), m.group(1).strip()
        if m.group(2).lower().startswith('newcomer'): has.insert(0, {'newcomer': True})
    t = re.sub(r'^(?:a|an|the)\s+', '', t)
    m = re.match(r'^(.*?)\s*newcomer$', t)
    if m: has.insert(0, {'newcomer': True}); t = m.group(1)
    m = re.match(r'^(?:of )?(\d)★(?: or (higher|lower))?$', t)
    if m:
        s = int(m.group(1)); has.insert(0, {'stars': {'min': s} if m.group(2) == 'higher' else {'max': s} if m.group(2) == 'lower' else {'min': s, 'max': s}})
        t = ''
    if t:
        a = attr(t)
        if not a: return None
        has.insert(0, a)
    if not has: return None
    c = {'k': 'unit', 'role': None, 'unit': unit, 'has': has}
    if count: c['count'] = {'min': count}
    return c

def unit_phrase(t):
    t = t.strip()
    role = None
    m = re.match(r'^\{([AB])\}(?:\'s)?\s+(?:is\s+|has\s+)?(.*)$', t)
    if m: role, t = m.group(1), m.group(2)
    has, flags = [], {}
    m = re.match(r'^the (newcomer|captive|thrall)(?:\'s)?\s+(?:is\s+|has\s+)?(.*)$', t)  # "the captive is Defiant", "the newcomer works at the Mine"
    subj = None
    if m:
        subj, t = m.group(1), m.group(2)
        if subj == 'newcomer': has.append({'newcomer': True})
        t = re.sub(r'\s+background$', '', t) if re.match(r'^the .* background$', t) else t
        t = re.sub(r'^the\s+', '', t) if subj else t
    changed = True
    while changed and t:
        changed = False
        for pat, f in TAILS:
            m = re.search(pat, t)
            if m:
                v = f(m)
                if v is None or any(x is None for x in v.values()): return None
                for k in [k for k in v if k.startswith('_')]: flags[k] = v.pop(k)
                if v: has.insert(0, v)
                t = t[:m.start()].strip(); changed = True
                break
    if not t:
        if not has: return None
        c = {'k': 'unit', 'role': role, 'unit': 'unit', 'has': has}
    else:
        st = state(t)
        m = None if st else re.match(r'^((?:(?:a|an|the)\s+)?.*?\b' + UNITW + r')\s+(.*)$', t)
        if m and (st2 := state(m.group(3))):
            has.extend(st2['has']); t = m.group(1)
        if st:
            c = st; c['has'] = c['has'] + has
        else:
            c = unit_core(t, has)
            if not c: return None
        if c.get('role') is None: c['role'] = role
    if subj in ('captive', 'thrall'): c['unit'] = subj
    seen = []  # one atom once ("a wolfkin newcomer (under 4 weeks)")
    for a in c['has']:
        if a not in seen: seen.append(a)
    c['has'] = seen
    if flags.get('_same'): c['_same'] = True
    if flags.get('_12'): c['has'].append({'weeksIn': 12})
    if subj is None and not t or (c.get('_subjectless')): c['_subjectless'] = True
    return c

STATES = [  # a unit's state with no subject of its own (the role optional in front)
    (r'^(?:works|working) at (?:a )?production buildings?$', lambda m: {'worksCategory': ['Gatherers', 'Workshops']}),
    (r'^(?:works|working) at (.*)$', lambda m: (b := names(m.group(1), BLD)) and {'works': b}),
    (r'^(?:a |works as a )?(Trainer)(?: at (.*))?$', lambda m: {'job': 'Trainer', **({'works': b} if m.group(2) and (b := names(m.group(2), BLD)) else {})}
        if not m.group(2) or names(m.group(2), BLD) else None),
    (r'^(?:a newcomer|the newcomer)(?: \(under (?:4|four) weeks\))?$', lambda m: {'newcomer': True}),
    (r'^(a|one|two|three|four|five) years?(?: or more)? in the company$', lambda m: {'weeksIn': 52 * num(m.group(1))}),
    (r'^(\d+|\w+) weeks(?: or more)? in(?: the company)?$', lambda m: (n := num(m.group(1))) and {'weeksIn': n}),
    (r'^no Job this week$|^idle this week$|^idle$', lambda m: {'idle': True}),
    (r'^(?:away )?on a Merc loan$', lambda m: {'loan': 'away'}),
    (r'^back from a Merc loan(?: this week)?$', lambda m: {'loan': 'back'}),
    (r'^in a lesson whose Trainer is a thrall$', lambda m: {'lesson': 'trainee', 'trainerUnit': 'thrall'}),
    (r'^in a lesson at (.*)$', lambda m: (b := names(m.group(1), BLD)) and {'lesson': 'any', 'at': b[0]}),
    (r'^in a lesson$', lambda m: {'lesson': 'any'}),
    (r'^in a conversion lesson$', lambda m: {'lesson': 'conversion'}),
    (r'^(?:levelled up this week|a level-up this week)$', lambda m: {'levelledUp': True}),
    (r'^a first kill this week$', lambda m: {'firstKill': True}),
    (r'^holds the (.*) moodlet$', lambda m: (x := MOODLET.get(m.group(1).lower())) and {'moodlet': x}),
    (r'^under \d+ weeks married \(a moodlet held: (.*)\)$', lambda m: (x := MOODLET.get(m.group(1).lower())) and {'moodlet': x}),
    (r'^lives in the (.*)$', lambda m: (b := names(m.group(1), BLD)) and {'room': b[0]}),
    (r'^lives in a room whose Style matches its race$', lambda m: {'roomStyleMatch': True}),
    (r'^in the week\'s squad$|^on the week\'s quest$', lambda m: {'squad': True}),
    (r'^Lv (\d+) or higher$', lambda m: {'level': {'min': int(m.group(1))}}),
    (r'^Morale held at its cap$', lambda m: {'morale': 'cap'}),
    (r"^at a skill's cap$", lambda m: {'skillCap': 'any'}),
    (r'^(?:at|has) (.*?) at its cap$|^(.*?) at its cap$', lambda m: (s := skills_of(m.group(1) or m.group(2))) and {'skillCap': s}),
    (r'^(?:a )?(.*?) skill at (\d)★ or more$', lambda m: (s := names(m.group(1), SKILL)) and {'skill': {'name': s, 'minStar': int(m.group(2))}}),
    (r'^(the newcomer\'s |its )?people\'s faction (?:at |in an? )(.*?)(?: with another)?$', lambda m: (s := SHAPES.get(m.group(2).lower()))
        and {'factionAt': [s], **({'newcomer': True} if m.group(1) and 'newcomer' in m.group(1) else {})}),
    (r'^the only one of their people$', lambda m: {'onlyRace': True}),
    (r'^a standout hit on the week\'s quest by that merc$', lambda m: {'quest': 'standout'}),
]
def state(t):
    role = None
    m = re.match(r'^\{([AB])\}(?:\'s)?\s+(.*)$', t)
    if m: role, t = m.group(1), m.group(2)
    for pat, f in STATES:
        m = re.match(pat, t)
        if m:
            v = f(m)
            return v and {'k': 'unit', 'role': role, 'unit': 'unit', 'has': [v], '_subjectless': True}
    return None

def special(t):  # phrases naming two units or a unit's relation
    m = re.match(r'^(?:\{([AB])\} )?(?:has a lover|engaged to another)$', t)
    if m: return {'k': 'pair', 'role': m.group(1), 'rel': ['lovers' if 'lover' in t else 'engaged']}
    if t in ('a pair married this week', 'a wedding this week'): return {'k': 'life', 'is': 'wedding'}
    if t == 'an engaged pair': return {'k': 'pair', 'rel': ['engaged']}
    m = re.match(r'^(?:two units who are )?(rivals|nemeses|friends|lovers)$', t, re.I)
    if m: return {'k': 'pair', 'rel': [REL[m.group(1).lower()]]}
    m = re.match(r'^off-screen kin: (.*)$', t)
    if m: return {'k': 'kin', 'tie': 'offscreen'}
    m = re.match(r'^the only (\w+) in the company$', t)
    if m and m.group(1).lower() in RACE: return {'k': 'unit', 'role': None, 'unit': 'unit', 'has': [{'race': [RACE[m.group(1).lower()]]}, {'onlyRace': True}]}
    m = re.match(r'^another (.*)$', t)
    if m and (u := unit_core(m.group(1), [])): u['has'].append({'distinct': True}); return u
    # "a merc and a thrall with the Artisan background", "a merc and a captive held of one race", "a merc and a thrall whose peoples' factions are at War"
    m = re.match(r'^a (merc|thrall|captive) and a (merc|thrall|captive)(?: (held|in a conversion lesson))?(?: (?:with the (.*) background|of one (race|background)|whose peoples\' factions are (?:at |in an? )(.*)))?$', t)
    if m:
        u = [{'k': 'unit', 'role': None, 'unit': m.group(1), 'has': []}, {'k': 'unit', 'role': None, 'unit': m.group(2), 'has': []}]
        if m.group(3) == 'held': u[1]['has'].append({'held': True})
        if m.group(3) == 'in a conversion lesson': u[1]['has'].append({'lesson': 'conversion'})
        c = {'k': 'group', 'role': None, 'units': u}
        if m.group(4):
            b = names(m.group(4), BG)
            if not b: return None
            for x in u: x['has'].append({'background': b})
        if m.group(5): c['same'] = m.group(5)
        if m.group(6):
            s = SHAPES.get(m.group(6).lower())
            if not s: return None
            for x in u: x['has'].append({'factionAt': [s]})
        return c
    if t == 'a unit of each of those two peoples in the company':
        return {'k': 'group', 'role': None, 'units': [{'k': 'unit', 'role': None, 'unit': 'unit', 'has': [{'peopleOf': p}]} for p in ('{faction}', '{other}')]}
    m = re.match(r'^(\w+) or more level-ups this week$', t)
    if m: return {'k': 'unit', 'role': None, 'unit': 'unit', 'has': [{'levelledUp': True}], 'count': {'min': num(m.group(1))}}
    return None

def favour(t):
    t = t.replace('’', "'")
    F = r'(\{faction\}|\{other\}|the [A-Z][\w ]+?)'
    m = re.match(r'^' + F + r"'s? favour (-?\d+) or (more|less)$", t)
    if m and (f := favour_of(m.group(1))): return {'k': 'favour', 'faction': f, ('min' if m.group(3) == 'more' else 'max'): int(m.group(2))}
    m = re.match(r'^' + F + r"'s? favour under (-?\d+)(?: \(in debt\))?$", t)
    if m and (f := favour_of(m.group(1))): return {'k': 'favour', 'faction': f, 'under': int(m.group(2))}
    m = re.match(r'^favour (\d+) or more with (both|' + F[1:-1] + r')$', t)
    if m and (f := 'both' if m.group(2) == 'both' else favour_of(m.group(2))): return {'k': 'favour', 'faction': f, 'min': int(m.group(1))}
    m = re.match(r"^a faction's favour: " + F + r' (friendly or better|high|low|below 0)$', t)
    if m and (f := favour_of(m.group(1))): return {'k': 'favour', 'faction': f, **FAVOUR_WORD[m.group(2)]}
    m = re.match(r'^' + F + r"'s favour with the company(?: is)? (high|low)$", t)
    if m and (f := favour_of(m.group(1))): return {'k': 'favour', 'faction': f, **FAVOUR_WORD[m.group(2)]}
    if t == "a faction's favour with the company high": return {'k': 'favour', 'faction': 'any', **FAVOUR_WORD['high']}
    if t == "the company's favour high with one side of that war": return {'k': 'favour', 'faction': 'warSide', **FAVOUR_WORD['high']}
    return None

def factions(t):
    m = re.match(r'^two factions (?:at |in an? )(.*)$', t)
    if m: return (s := SHAPES.get(m.group(1).lower())) and {'k': 'factions', 'shape': s}
    F = r'(\{faction\}|\{other\}|the [A-Z][\w ]+?)'
    m = re.match(r'^' + F + r'(?: and ' + F + r')? (?:at |in an? )(war|' + '|'.join(SHAPES) + r')(?: with ' + F + r')?$', t, re.I)
    if m:
        a, b = favour_of(m.group(1)), favour_of(m.group(2) or m.group(4) or '')
        s = SHAPES.get(m.group(3).lower())
        if a and s and (b or not (m.group(2) or m.group(4))): return {'k': 'factions', 'shape': s, 'a': a, **({'b': b} if b else {})}
    return None

def company(t):
    m = re.match(r'^(spring|summer|autumn|winter)(?:\s+or\s+(spring|summer|autumn|winter))?$', t)
    if m: return {'k': 'season', 'is': [x for x in m.groups() if x]}
    if t in ('the first week of winter',): return {'k': 'calendar', 'is': 'firstWinter'}
    if t in ('the new year', 'the first week of the year', "the new year's week"): return {'k': 'calendar', 'is': 'newYear'}
    if re.match(r'^(?:the|a) (?:holy day|Holy Day|holiday)(?: of a people in the company)?$', t): return {'k': 'calendar', 'is': 'holyDay'}
    m = re.match(r"^the fort's biome: (.*)$", t)
    if m: return (b := names(m.group(1), low(N['biomes']))) and {'k': 'biome', 'any': b}
    m = re.match(r"^the (.*) toggle on$", t)
    if m:  # "the Hunter's Lodge's Snares": try each "'s" split for a building that has the toggle
        for i in [x.start() for x in re.finditer(r"'s ", m.group(1))]:
            b = BLD.get(m.group(1)[:i].lower())
            tg = b and TOGGLE.get(b.lower(), {}).get(m.group(1)[i + 3:].lower())
            if tg: return {'k': 'toggle', 'b': b, 'toggle': tg}
        return None
    m = re.match(r'^the (.*) (?:stands|stand|built)$', t)
    if m: return (b := names(m.group(1), BLD)) and ({'k': 'building', 'b': b[0]} if len(b) == 1 else {'k': 'building', 'any': b})
    m = re.match(r'^the (.*?)(?: stands)? at tier (\d)( or higher)?$', t)
    if m: return (b := names(m.group(1), BLD)) and {'k': 'building', 'b': b[0], 'tier': int(m.group(2)), **({} if m.group(3) else {'exact': True})}
    m = re.match(r'^gold:? (rich|broke)$', t)
    if m: return {'k': 'gold', 'is': m.group(1)}
    m = re.match(r'^relation: (.*)$', t)
    if m:
        r = [REL.get(x.lower()) for x in alts(m.group(1))]
        return None if None in r else {'k': 'pair', 'rel': r}
    m = re.match(r'^kin: (.*)$', t)
    if m: return (k := KIN.get(m.group(1))) and {'k': 'kin', 'tie': k}
    m = re.match(r"^the week's quest (won|lost)(?: at (.*))?$", t)
    if m:
        d = names(m.group(2), DIFF) if m.group(2) else None
        return {'k': 'quest', 'is': m.group(1), **({'diff': d} if d else {})} if (d or not m.group(2)) else None
    m = re.match(r'^at (.*)$', t)
    if m and (d := names(m.group(1), DIFF)): return {'k': 'quest', 'is': 'any', 'diff': d}
    if re.match(r"^(?:a merc|a) down on the week's quest$", t): return {'k': 'quest', 'is': 'down'}
    if re.match(r"^no one down on the week's quest$", t): return {'k': 'quest', 'is': 'noDown'}
    if re.match(r"^a standout hit on the week's quest$", t): return {'k': 'quest', 'is': 'standout'}
    m = re.match(r'^(?:(\d+|\w+) or more )?(captives|thralls) held$|^(captives|thralls) held: (\d+) or more$', t)
    if m:
        w, n = (m.group(2), m.group(1)) if m.group(2) else (m.group(3), m.group(4))
        return {'k': 'held', 'what': w[:-1], 'min': num(n) if n else 1}
    m = re.match(r'^a captive of (\d)★( or higher)? held$', t)
    if m: return {'k': 'held', 'what': 'captive', 'min': 1, 'star': {'min': int(m.group(1))} if m.group(2) else {'min': int(m.group(1)), 'max': int(m.group(1))}}
    m = re.match(r'^(?:a|an) (Healing potion|unopened relic Unknown|unopened recruit Unknown|unopened captive Unknown|Skill XP item|relic Unknown|Raise a skill item) held$', t)
    if m: return {'k': 'held', 'what': m.group(1).replace(' item', '') if m.group(1).startswith('Raise') else m.group(1), 'min': 1}
    if t == 'a conversion running': return {'k': 'unit', 'role': None, 'unit': 'captive', 'has': [{'lesson': 'conversion'}]}
    m = re.match(r'^(?:the )?(\w+) need (short|met)(?: this week)?$|^(\w+) (short|met) this week$', t)
    if m:
        n, s = (m.group(1), m.group(2)) if m.group(1) else (m.group(3), m.group(4))
        return (x := names(n, NEED)) and {'k': 'need', 'need': x[0], 'is': s}
    m = re.match(r'^(?:a )?Prestige(?: standing)?(?: of|:)? (.*) or higher$', t)
    if m: return (s := names(m.group(1), STAND)) and {'k': 'prestige', 'min': s[0]}
    if t == 'a Prestige standing reached this week': return {'k': 'prestige', 'reached': True}
    m = re.match(r'^Prestige standing (.*) first reached$', t)
    if m: return (s := names(m.group(1), STAND)) and {'k': 'prestige', 'min': s[0], 'reached': True}
    m = re.match(r'^a big pile of (.*?)(?: in the stores)?$', t)
    if m:
        if m.group(1) == 'one good': return {'k': 'stock', 'good': 'any', 'is': 'pile'}
        return (g := names(m.group(1), GOOD)) and {'k': 'stock', 'good': g[0], 'is': 'pile'}
    m = re.match(r'^(.*) (running low|out of stock)$', t)
    if m: return (g := names(m.group(1), GOOD)) and {'k': 'stock', 'good': g[0], 'is': 'low' if 'low' in m.group(2) else 'out'}
    if t == "the region's danger high": return {'k': 'region', 'is': 'danger'}
    if t == "the company's Morale low": return {'k': 'morale', 'is': 'low'}
    # milestones: a first in the company's chronicle
    if re.match(r"^the company's first thrall", t): return {'k': 'milestone', 'is': 'firstThrall'}
    if re.match(r"^the company's first year", t): return {'k': 'milestone', 'is': 'firstYear'}
    m = re.match(r"^the company's first (\w+) quest won$", t)
    if m: return (d := names(m.group(1), DIFF)) and {'k': 'milestone', 'is': 'firstQuestWon', 'diff': d[0]}
    m = re.match(r'^the company first holds (\w+) mercs$', t)
    if m: return {'k': 'milestone', 'is': 'mercCount', 'n': num(m.group(1))}
    return favour(t) or factions(t)

def compile_trigger(t):
    t = t.strip().replace('’', "'").replace('‘', "'")
    return company(t) or special(t) or state(t) or unit_phrase(t)

# ---------------------------------------------------------------- binding to the cast
def cast_roles(cast):  # "{A}: the Cook · {B}: the Kitchen thrall" -> {'A': 'the cook', 'B': 'the kitchen thrall'}, alone?
    roles, parts = {}, [p.strip() for p in str(cast).replace('’', "'").split('·')]
    for p in parts:
        for m in re.finditer(r'\{([AB])\}(?::\s*([^{]*))?', p):
            roles.setdefault(m.group(1), (m.group(2) or '').strip().lower())
    return roles, len(parts) == 1 and len(roles) == 1 and parts[0].startswith('{')

def words_of(c):  # the words a condition names, for matching it to a cast role's text
    ws = []
    def walk(x):
        if isinstance(x, dict):
            for k, v in x.items():
                if k == 'unit' and v != 'unit': ws.append(v)
                elif k in ('quest',): ws.extend(['standout'] if v == 'standout' else ['down'])
                elif k == 'job': ws.append(v)
                elif k in ('newcomer',): ws.append('newcomer')
                elif k == 'lesson': ws.extend(['lesson', 'trainer'] if v == 'trainer' else ['lesson'])
                elif k == 'works':
                    for b in v: ws.append(b); ws.extend(j for j in N['jobs'].get(b, []))
                else: walk(v)
        elif isinstance(x, list):
            for v in x: walk(v)
        elif isinstance(x, str) and not x.startswith('{'): ws.append(x)
    walk(c.get('has', []) if c['k'] == 'unit' else c)
    if c['k'] == 'unit' and c['unit'] != 'unit': ws.append(c['unit'])
    if c['k'] == 'held': ws.append(c['what'])
    if c['k'] == 'quest' and c['is'] in ('down', 'standout'): ws.append(c['is'])
    return [w.lower() for w in ws if isinstance(w, str)]

def score(c, text):
    return sum(1 for w in set(words_of(c)) if re.search(r'\b' + re.escape(w) + r's?\b', text))

def bind(event, conds):
    roles, alone = cast_roles(event.get('cast', ''))
    bound, out, prev = set(), [], None
    for c in conds:  # explicit roles first
        if c and c.get('role'): bound.update(c['role'] if c['role'] != 'AB' else 'AB')
    # unit conditions that a role's text names: assign before the in-order fallback
    pre = {}
    for i, c in enumerate(conds):
        if c and c['k'] == 'unit' and not c.get('role') and not c.get('_same') and not c.get('_subjectless') and 'count' not in c:
            taken = bound | set(pre.values())
            best = max(((score(c, roles[r]), r) for r in roles if r not in taken), default=(0, None))
            if best[0] <= 0 and not any('distinct' in a for a in c['has']):  # the same unit named again ("the captive is Violent")
                best = max(((score(c, roles[r]), r) for r in roles), default=(0, None))
            if best[0] > 0: pre[i] = best[1]
    bound |= set(pre.values())
    for i, c in enumerate(conds):
        if c is None: out.append(None); continue
        c = dict(c); same = c.pop('_same', False); subjectless = c.pop('_subjectless', False)
        if c.get('role'): pass
        elif c['k'] == 'unit' and (same or subjectless) and prev: c['role'] = prev
        elif c['k'] == 'unit' and 'count' in c:
            if c['count']['min'] == 2 and 'A' in roles and 'B' in roles and not bound & {'A', 'B'}: c['role'] = 'AB'; bound |= {'A', 'B'}
        elif c['k'] == 'unit':
            if i in pre: c['role'] = pre[i]
            else:
                free = [r for r in roles if r not in bound]
                if free: c['role'] = free[0]; bound.add(free[0])
                elif alone and not any(x.get('unit') not in (None, 'unit', c['unit']) and c['unit'] != 'unit' for x in out if x and x.get('role') == next(iter(roles))):
                    c['role'] = next(iter(roles))
        elif c['k'] in ('pair', 'kin', 'group', 'life'):
            c['role'] = 'AB' if 'A' in roles and 'B' in roles else None
            if c['k'] == 'group' and 'A' in roles and 'B' in roles:
                c['units'] = [dict(u, role=r) for u, r in zip(c['units'], 'AB')]
        else:
            hit = [r for r in roles if r not in bound and score(c, roles[r]) > 0] if c['k'] in ('held', 'quest') else []
            c['role'] = hit[0] if hit else None
            if hit: bound.add(hit[0])
        if c['k'] == 'unit' and c.get('role') in ('A', 'B'): prev = c['role']
        out.append(c)
    return out

def level_scope(event, c):  # "Lv 11 or higher" on an event that gives a row-16 item reads the company's level (row 16 opens at Lv 11 / 16)
    if c and c['k'] == 'unit' and len(c['has']) == 1 and 'level' in c['has'][0] and any(x.get('row') == 16 for x in event.get('effects', [])):
        return {'k': 'companyLevel', 'min': c['has'][0]['level']['min']}
    return c

def events():
    for f in sorted(glob.glob(os.path.join(here, 'list', 'p*.jsonl'))):
        for l in open(f, encoding='utf-8'):
            if l.strip(): yield json.loads(l)

REPORT_NOTES = """
## Aliases (the list's word -> the game's name)

| List word | Game name | Why |
|---|---|---|
| Muscular | Bara | data/content.ts BODY_SHOWN shows Bara as "Muscular": the same body type, not a nearest guess |
| Beefy | Musclegut | BODY_SHOWN shows Musclegut as "Beefy" |
| Burly | Bear | BODY_SHOWN shows Bear as "Burly" |
| elves, orcs, catkin ... | elf, orc, catfolk ... | plurals and spellings of the nine races |

## Names added to names.json (names.mts, from the engine)

- `toggles`: each building's toggles (LEDGER buildings' `toggle` upgrades: production toggles and the need buildings' items).
- `needItems`: each need's and dread's items (LEDGER needs and dreads, by label), for row 9.
- `questDifficulties`: quest/board.ts DIFFS (easy, medium, hard, nightmare). The old `difficulties` key is the game's difficulty
  setting (hard, normal, easy), not a quest's: the old compiler resolved "Nightmare" to a name the game data did not list.
- `buildingCategory`: each building's category ("a production building" = Gatherers and Workshops).
- `moodlets`: the moodlets' labels (params.ts moodlets.kinds), so "holds the Homesick moodlet" resolves.

## Shapes added

Triggers (header of compile.py has each in full):
- unit atoms: `any` (alternatives of mixed kinds: "a dragonkin or Short unit"), `worksCategory`, `lesson` with `at` / `trainerUnit`,
  `firstKill`, `roomStyleMatch`, `skillCap` ('weapon' | 'any' | [skills]), `skill` {name, minStar}, `onlyRace`, `peopleOf`
  ('{faction}' | '{other}' | 'warFoe'), `level` {min}, `stars` {min, max}, `morale: 'cap'`, `terror: 'cap'`, `quest` ('down' | 'standout'),
  `distinct` ("another Wrathful merc")
- unit `count` {min} ("two Defiant thralls", "three or more newcomers", "three or more level-ups this week")
- `group` {units, same?}: two units together ("a merc and a thrall of one background", "a unit of each of those two peoples")
- `kin` {tie} (relations/kin.ts ties: sibling, parent, grandparent, cousin, uncle; offscreen) in place of the raw text
- `life` {is: wedding}; `toggle` {b, toggle}; `stock` {good | any, is: pile | low | out}; `building` `any` (either of two) and `exact` tier
- `prestige` `reached` (a standing reached this week; with `min`, that standing first reached)
- `held` `star` (a captive of 4★ or higher); `favour` `under` (below n), faction 'any' | 'both' | 'warSide'
- `companyLevel` {min}, `morale` {is: low}, `region` {is: danger}, `milestone` {is: firstThrall | firstYear | firstQuestWon | mercCount}

Effects: every row's fields are in compile_effects.py's header (rows 1-38 as event-design.md lists them).

## Claude's readings (flag for the designer)

- **"Lv N or higher"**: a unit's level, except on an event that gives a row-16 item (Raise / Add a skill ...): there it is the
  company's level (`companyLevel`), since event-design.md opens row 16 "from Lv 11 / 16". 9 of the 15 events with a level trigger read this way (the IT family); the other 6 read the unit's level.
- **Favour words with no number**: "friendly or better" and "high" -> favour 40 or more; "low" -> under 20; "below 0" -> under 0.
  40 is the favour ladder's first value step ("the first real gift", params.ts factions.decayCurve), 20 its decay floor.
- **"{B} of the people on the other side of that war"** -> `peopleOf: 'warFoe'`: the people at war with the faction the condition before names.
- **Binding**: a state with no subject ("works at the Mine", "Morale held at its cap", "Diligent (the same unit)") binds the role of the
  unit condition before it; when the cast is one unit alone, every unit condition binds it ("a Patient unit" + "a Trainer at the
  Training Ground" + "Lv 10 or higher": all {A}); a unit named again ("the captive is Violent") joins the role its cast text names.
  A company condition binds a role only when the role's text names it ("captives held" -> {B}: a captive; "a merc down" -> the merc who
  went down).
- **Row 24 favour**: the list gives sizes (small, medium, large, very large) and a star, no number: kept as written (`size`, `sign`, `star`);
  event-design.md says the row has no value method yet.
- **Row 38**: `step` +1 toward friendship or romance, -1 toward rivalry; "good terms", "bad terms" and "neutral" are the opinion bands
  relations/index.ts names, not statuses.
"""

def write_report(tr, miss, eff_n, eff_ok, eff_miss, rows_out):
    uses = sum(tr.values()); mu = sum(miss.values())
    kinds = collections.Counter(c['k'] for r in rows_out for c in r['when'])
    roles = collections.Counter(str(c.get('role')) for r in rows_out for c in r['when'])
    rows = collections.Counter(g['row'] for r in rows_out for g in r['give'])
    full = sum(1 for r in rows_out if not r['unparsed'] and not r['ungiven'])
    L = ['# E-0516 step 6: the compiled events', '',
         'Made by `python3 compile.py` (compile.py: triggers and binding; compile_effects.py: effects). Output: `compiled/events.jsonl`',
         '(per event: `id`, `when` (conditions, each with its `role`), `unparsed`, `give`, `ungiven`) and `compiled/triggers.json` (phrase -> condition).', '',
         '## Coverage', '',
         f'- **Triggers**: {len(tr) - len(miss)} of {len(tr)} distinct phrases, **{uses - mu} of {uses} uses ({100 * (uses - mu) / uses:.1f}%)**. Before this pass: 840 of 1,169 phrases, 3,926 of 4,378 uses (89.7%).',
         f'- **Effects**: **{eff_ok} of {eff_n} ({100 * eff_ok / eff_n:.1f}%)**.',
         f'- Events fully compiled (every trigger and every effect): {full} of {len(rows_out)}.',
         f'- Conditions by kind: ' + ', '.join(f'{k} {v}' for k, v in kinds.most_common()) + '.',
         f'- Conditions by role: ' + ', '.join(f'{k} {v}' for k, v in roles.most_common()) + '.',
         f'- Gives by row: ' + ', '.join(f'{k}: {v}' for k, v in sorted(rows.items())) + '.', '']
    L += ['## Left unparsed', '', '### Trigger phrases', '']
    L += [f'- {k} x {t}' for t, k in miss.most_common()] or ['- none']
    L += ['', '### Effects', '']
    why = {'Winterwear': 'not one of the game\'s goods (DEFAULT.notMade: winterwear, made only for winter scenarios)',
           'Salt’s use': 'the Hygiene item is "Salt scrub" (it draws salt); the list names the good, not the item'}
    for t, k in eff_miss.most_common():
        L.append(f'- {k} x {t}' + next((f' ({v})' for w, v in why.items() if w in t), ''))
    if not eff_miss: L.append('- none')
    open(os.path.join(here, 'compiled', 'REPORT.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n' + REPORT_NOTES)

if __name__ == '__main__':
    from compile_effects import compile_effect
    os.makedirs(os.path.join(here, 'compiled'), exist_ok=True)
    tr, got, miss = collections.Counter(), {}, collections.Counter()
    eff_n, eff_ok, eff_miss = 0, 0, collections.Counter()
    rows_out = []
    for e in events():
        conds, unparsed = [], []
        for t in e.get('triggers', []):
            tr[t] += 1
            c = level_scope(e, compile_trigger(t))
            if c: got[t] = {k: v for k, v in c.items() if not k.startswith('_')}
            else: miss[t] += 1; unparsed.append(t)
            conds.append(c)
        when = [c for c in bind(e, conds) if c]
        give, ungiven = [], []
        for x in e.get('effects', []):
            eff_n += 1
            g = compile_effect(x, e)
            if g: give.append(g); eff_ok += 1
            else: ungiven.append(x); eff_miss[f"row {x['row']}: {x['text']}"] += 1
        rows_out.append({'id': e['id'], 'when': when, 'unparsed': unparsed, 'give': give, 'ungiven': ungiven})
    with open(os.path.join(here, 'compiled', 'events.jsonl'), 'w', encoding='utf-8') as o:
        for r in rows_out: o.write(json.dumps(r, ensure_ascii=False) + '\n')
    json.dump(got, open(os.path.join(here, 'compiled', 'triggers.json'), 'w'), indent=0, ensure_ascii=False)
    uses = sum(tr.values())
    print(f'triggers: {len(tr) - len(miss)} of {len(tr)} phrases compiled; {uses - sum(miss.values())} of {uses} uses ({100 * (uses - sum(miss.values())) / uses:.1f}%)')
    print(f'effects: {eff_ok} of {eff_n} compiled ({100 * eff_ok / eff_n:.1f}%)')
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 60
    for t, k in miss.most_common(n): print(k, t)
    print('-- effects left')
    for t, k in eff_miss.most_common(n): print(k, t)
    write_report(tr, miss, eff_n, eff_ok, eff_miss, rows_out)
