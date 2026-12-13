# E-0516 step 6: compiles each concept's effects ({row, text}) into the gives the engine reads. compile.py imports it and writes `give`
# (and `ungiven`, the effects left) into compiled/events.jsonl; `python3 compile_effects.py [n]` prints the coverage alone.
# Rows are event-design.md "Every reward and penalty, and its value". Every name resolves against names.json (made by names.mts).
#
# Every give: {row, who, ...the row's own fields}. A penalty is the same row with its amount negative (a loss, a −x%, a drain).
#   who: 'A' | 'B' | 'both' (A and B, or "each") | 'everyone' | 'company' (the company's stores, buildings, needs, quests, chest)
#        | 'squad' (the week's squad) | 'mercs' | 'thralls' (every thrall) | 'oneThrall' (one thrall the engine picks) | 'half' (a random
#        half of the company)
#        | 'group' with group:{race|background|trait|mood: [names]} or {peopleOf:['{faction}','{other}'] | 'that'} or {newcomer:true}
#        | 'crew' with b: building (everyone at it)
#   Amounts that grow with the company are given at Lv 9 (the list's reading point) with grows:true; the engine scales them by its band.
#   weeks: how long (1 = this week / a week); week:'next' where the list says next week's quest.
# Row fields:
#   1  goods      goods:[names] | 'biggestPile' | 'any', share?: x (of the company's week) | qty9?: [n per good], grows   (loss: negative)
#   2  gold       share?: x | gold9?: n, grows                                                                            (loss: negative)
#   3  output     b: building | 'workplaceOfA' (the building {A} works at), pct: x, weeks
#   4  Effect.    b: building, points: n, weeks
#   5  unit work  pct: x, weeks (who A/B/both)
#   6  group work pct: x, weeks (who everyone/half/group)
#   7  need free  need, weeks                     (a dread's need: ThrallFood, Discipline, Wellbeing; the list's "Food dread" is ThrallFood)
#   8  need ×m    need, mult: m, weeks            (m > 1 drains, m < 1 eases)
#   9  good use   need, item: the need's item label (names.json needItems), pct: x, weeks
#   10 quest gold pct: x, week: 'this'|'next'
#   11 quest loot pct: x, week: 'this'|'next'
#   12 foes+loot  foes: x, rewards: x, week
#   14 potion     star: 'tier' | 'tier-1' | 'tier-2' | 'top', count: ±1 (−1: one the company holds, lost, up to that star)
#   15 Skill XP   form: 'Specific'|'Random'|'Generic'|'Uncommon', skill?: name|'weaponOfA', band?: star | share?: x, xp9?: n, count: ±1
#   16 item       item: 'raise'|'addSkill'|'annul'|'rerollAttack'|'attrTrade' (inventory/index.ts kinds), skill?: name|'bestOfA'|'any'|
#                 'craft'|'martial', band?: star, direct?: true (applied straight to who), count: ±1
#   17 skill XP   skill: name | 'battle' (the unit's own battle skill) | 'battleOfA' | 'bestOfA' | 'bestWeaponOfA' | 'capOfA' | 'lesson', xp9, grows
#   18 merc XP    xp9, grows, split?: true (shared evenly by who), each?: true
#   19 lesson     weeks: ±n (progress), lesson: 'any'|'trainee'|'conversion'
#   20 Unknown    ticket: 'recruit'|'relic'|'captive', star, count
#   22 lootbox    gold9?: n (the rung worth nearest it), band?: star, grows
#   23 recruit    count, band: star, kin?: 'siblingOfA'
#   24 favour     faction: id|'{faction}'|'{other}'|'peopleOfA'|'warSide'|'newcomerFoes', also?: second faction, size: 'small'|'medium'|
#                 'large'|'very large' (sign in `sign`: ±1) | favour: n, star?: n   (row 24 has no WP method yet: size words kept as written)
#   31 stock loss goods:[names]|'biggestPile'|'any', share?: −x | qty9?: [−n], grows (never more than the stores hold)
#   32 gold loss  gold9: −n, grows (never more than the chest holds)
#   33 escape     (who: the captive; a quest card to catch it back)
#   34 Obedience  xp9?: ±n | share?: x, grows
#   36 Morale     morale: ±n, weeks
#   37 Terror     terror: ±n, weeks
#   38 relation   step: +1|-1, from?: status, to: status  (statuses: Friend, Good friend, Best friend, Rival, Nemesis, lovers, engaged,
#                 exes, 'good terms', 'bad terms', 'neutral': relations/index.ts statusWord and blurb bands)
import json, os, re, glob, collections, sys
here = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(os.path.join(here, 'names.json')))
low = lambda xs: {x.lower(): x for x in xs}
GOODS = sorted(N['goods'], key=len, reverse=True)
GOOD_RE = re.compile(r'(?<![\w-])(' + '|'.join(re.escape(g) for g in GOODS) + r')(?![\w-])', re.I)
BLD, NEED, SKILL, RACE, BG, TRAIT, MOOD = (low(N[k]) for k in ('buildings', 'needs', 'skills', 'races', 'backgrounds', 'personality', 'moods'))
RACE |= {'elves': 'elf', 'orcs': 'orc'}
NEED_ITEMS = {need: low(items) for need, items in N['needItems'].items()}
FAC = {('the ' + f['name']).lower(): f['id'] for f in N['factions']}
DREAD = {'food': 'ThrallFood', 'discipline': 'Discipline', 'wellbeing': 'Wellbeing'}  # "the Food dread": the thralls' Food (D-1063)
NUMW = {'a': 1, 'an': 1, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'six': 6}
STATUS = {'friends': 'Friend', 'good friends': 'Good friend', 'best friends': 'Best friend', 'rivals': 'Rival', 'nemesis': 'Nemesis',
          'lovers': 'lovers', 'engaged': 'engaged', 'exes': 'exes', 'on good terms': 'good terms', 'on bad terms': 'bad terms', 'neutral': 'neutral'}

def norm(t):
    return t.replace('’', "'").replace('−', '-').replace('–', '-').replace('½', '.5').strip()
def f(x): return float(x) if '.' in x else int(x)
def pct(s): return round(f(s) / 100, 4)
def weeks(t):
    m = re.search(r'for (\d+|two|three|four|six) weeks|(\d+|two|three) weeks\b', t)
    if m: g = m.group(1) or m.group(2); return int(g) if g.isdigit() else NUMW[g]
    return 1
def grows(t): return 'grows' in t
def who(t):
    if re.search(r"\{A\} and \{B\}|\bboth\b|\beach\b", t): return {'who': 'both'}
    if re.search(r"\{A\}'s best|\{A\}'s battle|\{A\} has at its cap|\{A\}'s weapon|\{A\}'s people|\{A\}'s sibling", t) and '{B}' not in t and not re.match(r"^\{A\}", t):
        return None
    if '{B}' in t: return {'who': 'B'}
    if '{A}' in t: return {'who': 'A'}
    if re.search(r'\beveryone at the (.*?),', t):
        b = BLD.get(re.search(r'\beveryone at the (.*?),', t).group(1).lower()); return b and {'who': 'crew', 'b': b}
    if re.search(r"^everyone|, everyone,|everyone's", t): return {'who': 'everyone'}
    if re.search(r'random half|the half who|winning half', t): return {'who': 'half'}
    if 'one thrall' in t: return {'who': 'oneThrall'}
    if 'every thrall' in t: return {'who': 'thralls'}
    if 'the squad' in t: return {'who': 'squad'}
    if 'the mercs' in t: return {'who': 'mercs'}
    m = re.search(r'\bevery (.*?)(?::|,| [-+]\d| work)', t)
    if m: return group(m.group(1))
    return None
def group(s):  # "elf", "Thief and Bandit by background", "Zealous unit", "unit of those two peoples", "newcomer"
    s = re.sub(r'\s+unit$', '', s.strip())
    if s == 'newcomer': return {'who': 'group', 'group': {'newcomer': True}}
    if s == 'unit of those two peoples': return {'who': 'group', 'group': {'peopleOf': ['{faction}', '{other}']}}
    if s == 'unit of that people': return {'who': 'group', 'group': {'peopleOf': 'that'}}
    hint = 'background' if s.endswith('by background') else None
    s = re.sub(r'\s+by background$', '', s)
    parts = [x.strip() for x in re.split(r'\s+and\s+|\s+or\s+|,\s*', s)]
    for key, table in (('race', RACE), ('background', BG), ('trait', TRAIT), ('mood', MOOD)):
        if hint and key != hint: continue
        if all(p.lower() in table for p in parts): return {'who': 'group', 'group': {key: [table[p.lower()] for p in parts]}}
    return None
def sign_amount(t):  # the leading or first signed number: "+30%", "-2 Morale"
    m = re.search(r'([+-])(\d+(?:\.\d+)?)', t)
    return (-1 if m.group(1) == '-' else 1) * f(m.group(2)) if m else None
def goods_in(t):
    out = []
    for m in GOOD_RE.finditer(t):
        g = next(x for x in N['goods'] if x.lower() == m.group(1).lower())
        if g not in out: out.append(g)
    return out

def r_goods(t, row):
    lost = row == 31 or bool(re.search(r'^-|\blost\b|from the stores at|taken from|from stock', t))
    s = -1 if lost else 1
    head = re.split(r'\s*\(', t, 1)[0] if not t.startswith('the biggest') else t
    if 'biggest pile' in t: gs = 'biggestPile'
    elif 'one good the cart carried' in t: gs = 'any'
    else:
        gs = goods_in(head)
        if not gs: return None
        # every word before the amount clause names a good ("Winterwear" is not one of the game's goods: left unparsed)
        rest = GOOD_RE.sub('', re.split(r' worth | at Lv| taken| lost| from| eaten| spoiled', head)[0])
        if re.search(r'[A-Z][a-z]', rest): return None
    out = {'goods': gs, 'grows': True if row == 1 else grows(t) or 'up to' in t}
    m = re.search(r'worth (\d+(?:\.\d+)?)% of the company', t) or re.search(r'(\d+(?:\.\d+)?)% of the company', t)
    if m: out['share'] = s * pct(m.group(1)); return out
    qs = [f(x) for x in re.findall(r'(?:about |up to |[+-]|and )(\d+(?:\.\d+)?) (?!WP|XP|gold)', head)]
    if not qs: return None
    out['qty9'] = [s * q for q in qs]
    return out

def compile_effect(x, e=None):
    row, t = x['row'], norm(x['text'])
    t = re.sub(r'\s*\(row \d+\)$', '', t)
    w = who(t) or {}
    if row in (1, 31):
        g = r_goods(t, row); return g and {'row': row, 'who': 'company', **g}
    if row == 2:
        s = -1 if re.search(r'^-|\blost\b|\btaken\b', t) else 1
        m = re.search(r'(\d+(?:\.\d+)?)% of the company', t)
        if m: return {'row': 2, 'who': 'company', 'share': s * pct(m.group(1)), 'grows': True}
        m = re.search(r'(?:about |[+-])(\d+) gold at Lv 9', t)
        return m and {'row': 2, 'who': 'company', 'gold9': s * int(m.group(1)), 'grows': grows(t)}
    if row in (3, 4):
        m = re.search(r"^(?:the )?(.*?)(?:'s)? (?:output|Effectiveness) ([+-]\d+)(%| points)|^the (.*?) ([+-]\d+)% output", t)
        if not m: return None
        b = 'workplaceOfA' if m.group(1) == "{A}'s building" else BLD.get((m.group(1) or m.group(4)).lower())
        n = int(m.group(2) or m.group(5))
        if not b: return None
        return {'row': row, 'who': 'company', 'b': b, **({'pct': n / 100} if row == 3 else {'points': n}), 'weeks': weeks(t)}
    if row in (5, 6):
        m = re.search(r'work ([+-]\d+)%|([+-]\d+)% work', t)
        if not m or not w: return None
        return {'row': row, **w, 'pct': int(m.group(1) or m.group(2)) / 100, 'weeks': weeks(t)}
    if row in (7, 8):
        m = re.search(r'^the (\w+) (need|dread) (met free|drained|eased)(?: x(\d+(?:\.\d+)?))?', t.replace('×', 'x'))
        if not m: return None
        need = NEED.get(m.group(1).lower()) if m.group(2) == 'need' else DREAD.get(m.group(1).lower())
        if not need: return None
        if row == 7: return {'row': 7, 'who': 'company', 'need': need, 'weeks': weeks(t)}
        return m.group(4) and {'row': 8, 'who': 'company', 'need': need, 'mult': f(m.group(4)), 'weeks': weeks(t)}
    if row == 9:
        m = re.search(r"^(.*?)'s use ([+-]\d+)% .*?\(a (\w+) good( of the thralls)?\)", t)
        if not m: return None
        need = NEED.get(m.group(3).lower())
        if m.group(4): need = DREAD.get(m.group(3).lower()) or need
        item = need and NEED_ITEMS.get(need, {}).get(m.group(1).lower())
        if not item and need == 'ThrallFood': item = NEED_ITEMS['Food'].get(m.group(1).lower())
        return item and {'row': 9, 'who': 'company', 'need': need, 'item': item, 'pct': int(m.group(2)) / 100, 'weeks': weeks(t)}
    if row in (10, 11):
        m = re.search(r"^(the|next) week's quest (gold|rewards) ([+-]\d+)%$", t)
        return m and {'row': row, 'who': 'company', 'pct': int(m.group(3)) / 100, 'week': 'this' if m.group(1) == 'the' else 'next'}
    if row == 12:
        m = re.search(r"^(the|next) week's quest foes ([+-]\d+)% with its rewards ([+-]\d+)%$", t)
        return m and {'row': 12, 'who': 'company', 'foes': int(m.group(2)) / 100, 'rewards': int(m.group(3)) / 100, 'week': 'this' if m.group(1) == 'the' else 'next'}
    if row == 14:
        lost = 'holds, lost' in t
        star = ('top' if "tier's top" in t else 'tier-2' if '2 stars below' in t else 'tier-1' if 'a star below' in t
                else 'tier' if "tier's own" in t else None)
        return star and {'row': 14, 'who': 'company', 'star': star, 'count': -1 if lost else 1, **({'grows': True} if not lost else {})}
    if row == 15:
        if 'Uncommon consumable' in t: return {'row': 15, 'who': 'company', 'form': 'Uncommon', 'count': 1}
        m = re.search(r'^one Skill XP item the company holds, (?:gone|lost|ruined) \(up to the (\d)★ band, about (\d+) XP', t)
        if m: return {'row': 15, 'who': 'company', 'form': 'any', 'band': int(m.group(1)), 'xp9': int(m.group(2)), 'count': -1}
        m = re.search(r'^a (Specific|Random|Generic) Skill XP item(?: \((.*?)\))? sized to the band(?:: about (\d+) XP| \(about (\d+)% of)', t)
        if not m: return None
        sk = None
        if m.group(2):
            sk = 'weaponOfA' if m.group(2) == "{A}'s weapon skill" else SKILL.get(m.group(2).lower())
            if not sk: return None
        out = {'row': 15, 'who': 'company', 'form': m.group(1), 'count': 1, 'grows': True}
        if sk: out['skill'] = sk
        if m.group(3): out['xp9'] = int(m.group(3))
        else: out['share'] = pct(m.group(4))
        return out
    if row == 16:
        kinds = {'raise a skill': 'raise', 'add a skill': 'addSkill', 'annul a skill': 'annul', 'reroll an attack': 'rerollAttack', 'attribute trade': 'attrTrade'}
        m = re.search(r'(Raise a skill|Add a skill|Annul a skill|Reroll an attack|Attribute trade)', t)
        if not m: return None
        out = {'row': 16, 'who': 'company', 'item': kinds[m.group(1).lower()], 'count': -1 if 'holds, burnt' in t else 1}
        d = re.match(r'^(Raise a skill|Add a skill): (\w[\w ]*?), (?:one level, )?for \{([AB])\}', t)
        if d:
            sk = SKILL.get(d.group(2).lower())
            if not sk: return None
            out.update({'who': d.group(3), 'skill': sk, 'direct': True})
        elif "{A}'s best skill" in t: out['skill'] = 'bestOfA'
        elif '(any skill)' in t: out['skill'] = 'any'
        elif m2 := re.search(r'\(a (craft|martial) skill\)', t): out['skill'] = m2.group(1)
        b = re.search(r'at the (\d)★ band', t)
        if b: out['band'] = int(b.group(1))
        return out
    if row == 17:
        m = re.search(r'^about (\d+) (.*?) skill XP to \{([AB])\}(\'s trainee)? at Lv 9', t)
        if m:
            sk = 'lesson' if m.group(2) == "the lesson's skill" else SKILL.get(m.group(2).lower())
            return sk and {'row': 17, 'who': m.group(3), **({'trainee': True} if m.group(4) else {}), 'skill': sk, 'xp9': int(m.group(1)), 'grows': True}
        m = re.search(r'^skill XP to (\{[AB]\}|each) in (.*?), about (\d+) XP', t)
        if not m: return None
        s = m.group(2)
        sk = {"{A}'s battle skill": 'battleOfA', "{B}'s battle skill": 'battle', 'their battle skill': 'battle', "{A}'s best skill": 'bestOfA',
              "{A}'s best weapon skill": 'bestWeaponOfA', 'the skill {A} has at its cap': 'capOfA', "the lesson's skill": 'lesson'}.get(s) or SKILL.get(s.lower())
        if s == "{A}'s battle skill" and m.group(1) == '{A}': sk = 'battle'
        wh = 'both' if m.group(1) == 'each' else m.group(1)[1]
        return sk and {'row': 17, 'who': wh, 'skill': sk, 'xp9': int(m.group(3)), 'grows': True}
    if row == 18:
        m = re.search(r'about (\d+) (?:merc )?XP', t)
        if not m or not w: return None
        out = {'row': 18, **w, 'xp9': int(m.group(1)), 'grows': True}
        if 'split evenly' in t: out['split'] = True
        if 'each' in t: out['each'] = True
        return out
    if row == 19:
        m = re.search(r"^\{([AB])\}'s (trainee's |conversion )?lesson ([+-]\d+(?:\.\d+)?) weeks?", t)
        return m and {'row': 19, 'who': m.group(1), 'lesson': {'trainee\'s ': 'trainee', 'conversion ': 'conversion'}.get(m.group(2) or '', 'any'),
                      'weeks': f(m.group(3))}
    if row == 20:
        m = re.search(r'^(a|\d+) (recruit|relic|captive) Unknowns? at (\d)★', t)
        return m and {'row': 20, 'who': 'company', 'ticket': m.group(2), 'star': int(m.group(3)), 'count': 1 if m.group(1) == 'a' else int(m.group(1)), 'grows': True}
    if row == 22:
        m = re.search(r'nearest (\d+) gold at Lv 9', t)
        if m: return {'row': 22, 'who': 'company', 'gold9': int(m.group(1)), 'grows': True}
        m = re.search(r'nearest the (\d)★ band', t)
        return m and {'row': 22, 'who': 'company', 'band': int(m.group(1)), 'grows': True}
    if row == 23:
        m = re.search(r'^(a|two|three) recruits? joins?', t)
        if not m: return None
        out = {'row': 23, 'who': 'company', 'count': NUMW[m.group(1)]}
        b = re.search(r'(\d)★ band', t)
        if b: out['band'] = int(b.group(1))
        if "as {A}'s sibling" in t: out['kin'] = 'siblingOfA'
        return out
    if row == 24:
        m = re.search(r'^favour ([+-])(small|medium|large|very large|\d+) with (.*?)(?: and with (.*?))?(?: \(a (\d)★ amount\)|, the faction|$)', t)
        if not m: return None
        def fac(s):
            s = s.strip()
            if s in ('{faction}', '{other}'): return s
            if s == "{A}'s people's faction": return 'peopleOfA'
            if s == 'one side of that war': return 'warSide'
            if s == "the newcomer's old enemies": return 'newcomerFoes'
            return FAC.get(s.lower())
        a = fac(m.group(3))
        if not a or (m.group(4) and not fac(m.group(4))): return None
        out = {'row': 24, 'who': 'company', 'faction': a}
        if m.group(4): out['also'] = fac(m.group(4))
        if m.group(2).isdigit(): out['favour'] = (1 if m.group(1) == '+' else -1) * int(m.group(2))
        else: out.update({'size': m.group(2), 'sign': 1 if m.group(1) == '+' else -1})
        if m.group(5): out['star'] = int(m.group(5))
        return out
    if row == 32:
        m = re.search(r'^up to (\d+) gold \w+(?: \w+)? at Lv 9', t)
        return m and {'row': 32, 'who': 'company', 'gold9': -int(m.group(1)), 'grows': True}
    if row == 33:
        m = re.match(r'^\{([AB])\} escapes', t)
        return m and {'row': 33, 'who': m.group(1)}
    if row == 34:
        s = -1 if 'loses' in t else 1
        m = re.search(r'about (\d+) Obedience XP', t)
        if m and w: return {'row': 34, **w, 'xp9': s * int(m.group(1)), 'grows': True}
        m = re.search(r'Obedience worth (\d+)% of the company', t)
        return m and w and {'row': 34, **w, 'share': s * pct(m.group(1)), 'grows': True}
    if row in (36, 37):
        m = re.search(r'^([+-]\d+) (Morale|Terror), (.*?), (a week|two weeks|\d+ weeks)$', t)
        if not m: return None
        wh = who(', ' + m.group(3) + ',') or ({'who': 'everyone'} if m.group(3) == 'everyone' else None)
        if not wh: return None
        return {'row': row, **wh, m.group(2).lower(): int(m.group(1)), 'weeks': weeks(m.group(4))}
    if row == 38:
        m = re.search(r'^a relation step( down)?: (?:(.*?) )?(?:to|toward|back to|back toward|further into) (.*)$', t)
        if not m: return None
        to = STATUS.get(m.group(3).lower())
        fr = m.group(2) and STATUS.get(re.sub(r'\s+(back|further)$', '', m.group(2)).lower())
        if not to or (m.group(2) and not fr): return None
        rank = {'Best friend': 3, 'Good friend': 2, 'Friend': 1, 'good terms': 0.5, 'neutral': 0, 'bad terms': -0.5, 'Rival': -1, 'Nemesis': -2}
        if m.group(1): step = -1
        elif fr in rank and to in rank: step = 1 if rank[to] > rank[fr] else -1
        elif fr == 'Nemesis' or to == 'Nemesis': step = -1
        else: step = 1 if to not in ('Rival', 'bad terms') else -1
        out = {'row': 38, 'who': 'both', 'step': step, 'to': to}
        if fr: out['from'] = fr
        return out
    return None

if __name__ == '__main__':
    n, ok, miss = 0, 0, collections.Counter()
    for fn in sorted(glob.glob(os.path.join(here, 'list', 'p*.jsonl'))):
        for l in open(fn, encoding='utf-8'):
            e = json.loads(l)
            for x in e['effects']:
                n += 1
                if compile_effect(x, e): ok += 1
                else: miss[f"row {x['row']}: {x['text']}"] += 1
    print(f'effects: {ok} of {n} compiled ({100 * ok / n:.1f}%)')
    for t, k in miss.most_common(int(sys.argv[1]) if len(sys.argv) > 1 else 60): print(k, t)
