# E-0516 step 6: compiles each concept's triggers into the conditions the engine reads (names from names.json, the game's own data).
# python3 compile.py            -> compiled/triggers.json (phrase -> condition) and a coverage report; unparsed phrases listed
# A trigger is one condition (event-design.md "Every trigger": at most three an event). Kinds:
#   unit  {k:unit, role:A|B|null, unit:merc|thrall|captive|unit, has:[{trait|body|bodyType|mark|mood|race|background|archetype|temperament: [names]},
#          {works:[buildings]}, {job:name}, {newcomer}, {weeksIn:n}, {idle}, {loan:'away'|'back'}, {lesson:'any'|'trainee'|'trainer'|'conversion'},
#          {levelledUp}, {moodlet:name}, {room:name}, {squad}, {skillCap:'weapon'|skill}, {onlyRace}, {factionAt:shape}]}
#   pair  {k:pair, rel:[...]} · kin {k:kin, kin:...} · same {k:same, what:race|background|...}
#   season {k:season, is:[...]} · calendar {k:calendar, is:firstWinter|newYear|holyDay} · biome {k:biome, any:[...]}
#   building {k:building, b, tier?} · gold {k:gold, is:rich|broke} · need {k:need, need, is:short|met} · prestige {k:prestige, min:standing}
#   quest {k:quest, is:won|lost|down|noDown|standout|any, diff?:[...]} · held {k:held, what, min, has?} · factions {k:factions, shape, a?, b?}
#   favour {k:favour, faction, min?|max?}
import json, os, re, glob, collections, sys
here = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(os.path.join(here, 'names.json')))
low = lambda xs: {x.lower(): x for x in xs}
TRAIT, BODY, BTYPE, MARK, MOOD = low(N['personality']), low(N['body']), low(N['bodyTypes']), low(N['marks']), low(N['moods'])
RACE, BG, ARCH, TEMP = low(N['races']), low(N['backgrounds']), low(N['archetypes']), low(N['temperaments'])
BLD, STAND, SKILL, NEED = low(N['buildings']), low(N['standings']), low(N['skills']), low(N['needs'])
FAC = {f['name'].lower(): f['id'] for f in N['factions']} | {('the ' + f['name']).lower(): f['id'] for f in N['factions']}
RACE |= {'catkin': 'catfolk', 'cat-folk': 'catfolk', 'elves': 'elf', 'orcs': 'orc', 'northerners': 'northerner', 'westerners': 'westerner', 'easterners': 'easterner', 'southerners': 'southerner', 'dragonkins': 'dragonkin'}
SEASONS = ['spring', 'summer', 'autumn', 'winter']
SHAPES = {'war': 'War', 'military alliance': 'Military alliance', 'trade war': 'Trade war', 'trade alliance': 'Trade alliance', 'cold war': 'Cold war', 'intelligence alliance': 'Intelligence alliance'}
REL = {'friends': 'Friend', 'friend': 'Friend', 'good friends': 'Good friend', 'best friends': 'Best friend', 'rivals': 'Rival', 'nemesis': 'Nemesis', 'nemeses': 'Nemesis',
       'lovers': 'lovers', 'engaged': 'engaged', 'married': 'married', 'exes': 'exes'}
NUM = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'ten': 10}
DIFF = {'easy': 'easy', 'medium': 'medium', 'normal': 'medium', 'hard': 'hard', 'nightmare': 'nightmare'}

def alts(s):  # "a, b or c" / "a or b" -> [a, b, c]
    return [x.strip() for x in re.split(r',\s*|\s+or\s+|\s+and\s+', s) if x.strip()]
def names(s, table):
    out = []
    for x in alts(s):
        x = re.sub(r'^(the|a|an)\s+', '', x.strip().lower())
        if x not in table: return None
        out.append(table[x])
    return out

def attr(w):  # one unit attribute phrase, e.g. "Kind", "Hunk or Bara", "an elf", "a Soldier", "Depressive"
    w = re.sub(r'^(a|an)\s+', '', w.strip(), flags=re.I)
    w = re.sub(r'\s*\((background|archetype)\)$', '', w)
    w = re.sub(r'\s+by background$', '', w)
    for key, table in (('trait', TRAIT), ('body', BODY), ('bodyType', BTYPE), ('mark', MARK), ('mood', MOOD), ('race', RACE), ('background', BG), ('archetype', ARCH), ('temperament', TEMP)):
        v = names(w, table)
        if v: return {key: v}
    return None

UNIT = r'(unit|merc|thrall|captive|mercs|thralls|captives|units)'
def unit_phrase(t, role=None):
    t = t.strip()
    m = re.match(r'^\{([AB])\}(?:\'s)?\s+(.*)$', t)
    if m: role, t = m.group(1), m.group(2)
    m = re.match(r'^the newcomer (?:is|has the|has)\s+(.*?)(?:\s+background)?$', t)
    if m:
        a = attr(m.group(1)); return a and {'k': 'unit', 'role': role, 'unit': 'unit', 'has': [{'newcomer': True}, a]}
    unit, has = 'unit', []
    # trailing place / state clauses
    tail = [
        (r'\s+(?:who\s+)?works at (.*)$', lambda g: {'works': names(g, BLD)}),
        (r'\s+at (the .*)$', lambda g: {'works': names(g, BLD)}),
        (r'\s+in the week\'s squad$', lambda g: {'squad': True}),
        (r'\s+in a conversion lesson$', lambda g: {'lesson': 'conversion'}),
        (r'\s+in a lesson$', lambda g: {'lesson': 'any'}),
        (r'\s+in the company$', lambda g: {}),
        (r'\s+held$', lambda g: {'held': True}),
    ]
    for pat, f in tail:
        m = re.search(pat, t.replace('’', "'"))
        if m:
            v = f(m.group(1) if m.groups() else None)
            if any(x is None for x in v.values()): return None
            if v: has.append(v)
            t = t[:m.start()]
            break
    m = re.match(r'^(?:a|an)\s+(.*?)\s+' + UNIT + r'(?:\s+with the (.*) background)?$', t, re.I)
    if m:
        unit = m.group(2).rstrip('s')
        a = attr(m.group(1)) if m.group(1) else None
        if not a: return None
        has.insert(0, a)
        if m.group(3):
            b = names(m.group(3), BG)
            if not b: return None
            has.append({'background': b})
        return {'k': 'unit', 'role': role, 'unit': unit, 'has': has}
    m = re.match(r'^(?:a|an|one)\s+' + UNIT + r'$', t)  # "a thrall works at the Kitchen"
    if m and has: return {'k': 'unit', 'role': role, 'unit': m.group(1).rstrip('s'), 'has': has}
    m = re.match(r'^(?:a|an)\s+' + UNIT + r'\s+with the (.*) background$', t)
    if m:
        b = names(m.group(2), BG); return b and {'k': 'unit', 'role': role, 'unit': m.group(1).rstrip('s'), 'has': [{'background': b}] + has}
    a = attr(t)
    if a: return {'k': 'unit', 'role': role, 'unit': 'unit', 'has': [a] + has}
    if not t and has: return {'k': 'unit', 'role': role, 'unit': 'unit', 'has': has}
    return None

STATES = [  # a unit's state, the role optional in front
    (r'^(?:works|working) at (.*)$', lambda m: (b := names(m.group(1), BLD)) and {'works': b}),
    (r'^a Trainer at the Training Ground$', lambda m: {'job': 'Trainer'}),
    (r'^(?:a newcomer|the newcomer) \(under 4 weeks\)$|^a newcomer$|^a newcomer \(under four weeks\)$', lambda m: {'newcomer': True}),
    (r'^(a|one|two|three|four|five) years? in the company$', lambda m: {'weeksIn': 52 * NUM.get(m.group(1), 1)}),
    (r'^(\d+|\w+) weeks in the company$', lambda m: {'weeksIn': int(m.group(1)) if m.group(1).isdigit() else NUM.get(m.group(1))}),
    (r'^no Job this week$|^idle this week$|^idle$', lambda m: {'idle': True}),
    (r'^(?:away )?on a Merc loan$|^away on a Merc loan$', lambda m: {'loan': 'away'}),
    (r'^back from a Merc loan this week$', lambda m: {'loan': 'back'}),
    (r'^in a lesson at the Training Ground$|^in a lesson$', lambda m: {'lesson': 'any'}),
    (r'^in a conversion lesson$|^a captive in a conversion lesson$|^a captive in its conversion lesson$', lambda m: {'lesson': 'conversion'}),
    (r'^levelled up this week$|^a level-up this week$', lambda m: {'levelledUp': True}),
    (r'^holds the (\w+) moodlet$', lambda m: {'moodlet': m.group(1)}),
    (r'^lives in the (.*)$', lambda m: {'room': m.group(1)}),
    (r'^in the week\'s squad$|^on the week\'s quest$', lambda m: {'squad': True}),
]
def state(t):
    role = None
    m = re.match(r'^\{([AB])\}\s+(.*)$', t)
    if m: role, t = m.group(1), m.group(2)
    for pat, f in STATES:
        m = re.match(pat, t)
        if m:
            v = f(m)
            return v and {'k': 'unit', 'role': role, 'unit': 'unit', 'has': [v]}
    return None

def company(t):
    m = re.match(r'^(spring|summer|autumn|winter)(?:\s+or\s+(spring|summer|autumn|winter))?$', t)
    if m: return {'k': 'season', 'is': [x for x in m.groups() if x]}
    if t in ('the first week of winter',): return {'k': 'calendar', 'is': 'firstWinter'}
    if t in ('the new year', 'the first week of the year', 'the new year\'s week'): return {'k': 'calendar', 'is': 'newYear'}
    if t in ('the Holy Day', 'a holy day', 'a Holy Day'): return {'k': 'calendar', 'is': 'holyDay'}
    m = re.match(r'^the fort\'s biome: (.*)$', t)
    if m: return (b := names(m.group(1), low(N['biomes']))) and {'k': 'biome', 'any': b}
    m = re.match(r'^the (.*) stands$', t)
    if m: return (b := names(m.group(1), BLD)) and {'k': 'building', 'b': b[0]}
    m = re.match(r'^the (.*) at tier (\d) or higher$', t)
    if m: return (b := names(m.group(1), BLD)) and {'k': 'building', 'b': b[0], 'tier': int(m.group(2))}
    m = re.match(r'^gold: (rich|broke)$', t)
    if m: return {'k': 'gold', 'is': m.group(1)}
    m = re.match(r'^relation: (.*)$', t)
    if m:
        r = [REL.get(x.lower()) for x in alts(m.group(1))]
        return None if None in r else {'k': 'pair', 'rel': r}
    m = re.match(r'^kin: (.*)$', t)
    if m: return {'k': 'kin', 'kin': m.group(1)}
    t2 = t.replace('’', "'")
    m = re.match(r'^the week\'s quest (won|lost)(?: at (.*))?$', t2)
    if m:
        d = names(m.group(2), DIFF) if m.group(2) else None
        return {'k': 'quest', 'is': m.group(1), **({'diff': d} if d else {})} if (d or not m.group(2)) else None
    m = re.match(r'^at (.*)$', t2)
    if m and (d := names(m.group(1), DIFF)): return {'k': 'quest', 'is': 'any', 'diff': d}
    if re.match(r'^a merc down on the week\'s quest$', t2): return {'k': 'quest', 'is': 'down'}
    if re.match(r'^no one down on the week\'s quest$', t2): return {'k': 'quest', 'is': 'noDown'}
    if re.match(r'^a standout hit on the week\'s quest$', t2): return {'k': 'quest', 'is': 'standout'}
    m = re.match(r'^(?:(\d+|\w+) or more )?(captives|thralls) held$', t)
    if m: return {'k': 'held', 'what': m.group(2)[:-1], 'min': (int(m.group(1)) if m.group(1).isdigit() else NUM.get(m.group(1), 1)) if m.group(1) else 1}
    m = re.match(r'^(?:a|an) (Healing potion|unopened relic Unknown|unopened recruit Unknown|unopened captive Unknown|Skill XP item|relic Unknown) held$', t)
    if m: return {'k': 'held', 'what': m.group(1), 'min': 1}
    m = re.match(r'^(?:the )?(\w+) need (short|met) this week$|^(\w+) (short|met) this week$', t)
    if m:
        n, s = (m.group(1), m.group(2)) if m.group(1) else (m.group(3), m.group(4))
        return (x := names(n, NEED)) and {'k': 'need', 'need': x[0], 'is': s}
    m = re.match(r'^(?:Prestige: |a Prestige standing of )(.*) or higher$', t)
    if m: return (s := names(m.group(1), STAND)) and {'k': 'prestige', 'min': s[0]}
    m = re.match(r'^two factions (?:at |in an? )(.*)$', t)
    if m: return (s := SHAPES.get(m.group(1).lower())) and {'k': 'factions', 'shape': s}
    m = re.match(r'^\{faction\} (?:at |in an? )(.*?) with \{other\}$', t)
    if m: return (s := SHAPES.get(m.group(1).lower())) and {'k': 'factions', 'shape': s, 'a': '{faction}', 'b': '{other}'}
    m = re.match(r'^(the .*?)\'s favour (-?\d+) or (more|less)$', t)
    if m and m.group(1).lower() in FAC: return {'k': 'favour', 'faction': FAC[m.group(1).lower()], ('min' if m.group(3) == 'more' else 'max'): int(m.group(2))}
    return None

def compile_trigger(t):
    t = t.strip().replace('’', "'")
    return company(t) or state(t) or unit_phrase(t)

if __name__ == '__main__':
    os.makedirs(os.path.join(here, 'compiled'), exist_ok=True)
    tr = collections.Counter()
    for f in glob.glob(os.path.join(here, 'list', 'p*.jsonl')):
        for l in open(f, encoding='utf-8'):
            for t in json.loads(l).get('triggers', []): tr[t] += 1
    got, miss = {}, collections.Counter()
    for t, k in tr.items():
        c = compile_trigger(t)
        if c: got[t] = c
        else: miss[t] = k
    json.dump(got, open(os.path.join(here, 'compiled', 'triggers.json'), 'w'), indent=0, ensure_ascii=False)
    uses = sum(tr.values())
    print(f'{len(got)} of {len(tr)} phrases compiled; {uses - sum(miss.values())} of {uses} uses')
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 60
    for t, k in miss.most_common(n): print(k, t)
