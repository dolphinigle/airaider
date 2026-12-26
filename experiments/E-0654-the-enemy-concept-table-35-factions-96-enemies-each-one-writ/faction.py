"""E-0654: the enemy concept table (D-1103 points 2265, 2276), one writer a faction, Opus medium; readers low. RUN=1 waits out usage limits.
  python3 -B faction.py draft ID         one call plans the faction: the four roles left out, then a line for each of the 96 -> draft/ID.json
  python3 -B faction.py readdraft ID     a reader names what makes no sense or repeats; the writer mends those lines
  python3 -B faction.py fill ID [1|2]    the rows, two calls of 48, each seeing the whole draft -> table/ID.json
  python3 -B faction.py readrows ID      the same reading on the full rows, mended
  python3 -B faction.py all N ID...      the four steps, N factions at once; done steps are skipped
  python3 -B faction.py check [ID...]    the code's checks and counts"""
import collections, concurrent.futures as cf, glob, json, os, re, sys, random
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(HERE + '/../E-0653-*')[0]); import enemy as E
P, MIX, ARCH, n = E.P, E.MIX, E.ARCH, E.n; J = E.J; D = {t['id']: t for t in E.DATA}; Z = [x for f in sorted(glob.glob(E.X(652) + '/ideas/spark-*.json')) for x in J(f)]; FS = set(J(HERE + '/fae-sparks.json')) if os.path.exists(HERE + '/fae-sparks.json') else (); [x['types'].append('fae') for x in Z if x['idea'] in FS]; read = lambda f: open(f'{HERE}/{f}').read()
MIXN = {t['name']: t for t in MIX['types']}; RANKS = ['normal', 'elite', 'boss']; ROLES = [a for v in ARCH.values() for a, _ in v]; CLASS = {a: c for c, v in ARCH.items() for a, _ in v}; slug = E.slug
for d in ('draft', 'table', 'notes'): os.makedirs(f'{HERE}/{d}', exist_ok=True)
NOTE = {k: f'\nLIVING MASTERS: only one or two places of the faction (a role at a rank, so two to four of the ninety-six) are held by living {w}. Everyone else, the magic and spirit roles too, is one of the {o}: dead or made things cast, call, bless and command by themselves.' for k, w, o in (('skeletons', 'necromancers', 'skeletons'), ('zombies', 'corpse-callers', 'dead'), ('golems', 'rune-binders', 'golems'), ('constructs', 'artificers', 'machines'))}
NOTE['greenskins'] = '\nBody words are for grown bodies of any size: a goblin woman is curvy, slender, athletic or thick, a goblin man lean, slender, hunk or musclegut; age goes in the look.'
NOTE['fae'] = '\nThe look says the kind first, so the outline alone tells it: the wings of a fae or a pixie and what they are like (butterfly, moth or dragonfly, their colours), the goat legs, hooves and horns of a satyr. Every fae lord, lady and knight has wings; an elf has none. The fae cannot bear iron: their blades and armour are silver, bronze, glass, horn, thorn and bone. Among the bosses are the one fairy queen and the one fairy king. The lured away are happy and willing, in fae finery with flowers in the hair, never in collars or chains, never blank-eyed. Beauty first: fae lords, ladies and knights, satyrs and the lured away are hot, with human faces and skin; skin of no human colour or eyes without whites only on those who are plainly faery at a glance, the tiny pixies. Body words are for grown bodies of any size: a pixie or a redcap has one too; age goes in the look. "people" is "fae", "pixie", "satyr", "redcap", "troll", or for the lured away the people they came from.'
NOTE['ensorcelled-thralls'] = '\nEveryone here is of full human size or larger: no goblins or other small folk.'
KD = ['member', 'sex', 'people', 'body', 'enemy', 'wears', 'colours']; KF = ['who', 'member', 'sex', 'people', 'body', 'look', 'expression', 'clothes', 'weapon', 'colours']; F9 = {k + 'er': k.capitalize() + ' human' for k in ('western', 'eastern', 'northern', 'southern')}
BODY = {'man': 'bara hunk musclegut bear lean mature slender'.split(), 'woman': 'curvy slender voluptuous athletic thick'.split()}
GENDER = re.compile(r"\b(he|she|him|his|hers?|m[ae]n|wom[ae]n|lady|lord|queen|king|emperor|empress|princess?|sister|brother|bride|mistress|priestess|sorceress|huntress|\w+(woman|girl|ess of)|hair(ed)?|beard(ed)?|moustache|goatee|braid(s|ed)?|ponytail|curls|wig|gown|corset|bodice|breast (band|wrap))\b", re.I)   # D-1103 point 2378
def save(o, f): json.dump(o, open(f'{HERE}/{f}', 'w'), indent=1, ensure_ascii=False)
def brief(i):
    d = D[i]; t = MIXN[d['name']]; z = [x['idea'] for x in Z if i in x['types']]; r = random.Random(i); r.shuffle(z)
    o = read('concept.md') + '\nTHE FIGHTING ROLES, five a class; the faction keeps four of each class:\n' + '\n'.join(f'{c}: ' + '; '.join(f'{a} ({w.removeprefix("New. ")})' for a, w in v) for c, v in ARCH.items())
    o += f"\n\nYOUR FACTION: {d['name'].upper()}" + (f" (every one of them {F9.get(d['faction'], d['faction'])})" if d['faction'] else '') + f"\nFeel: {t['feel']}\nWear: {t['wear']}\nMembers: " + '; '.join(f"{m[0]} ({'bosses only' if m[1] == 'bossonly' else 'few' if m[1] == 'minor' else 'some' if m[1] == 'some' else 'most'}): {m[2]}" for m in d['members']) + '\nColours: ' + ', '.join(p[0] for p in d['palette']) + NOTE.get(i, '')
    o += '\n\nSeen in other games, to wake up your own ideas, never to be taken; many will not suit this faction:\n' + '\n'.join('- ' + x for x in z[:24])
    return o + '\n\nTHE OTHER FACTIONS, so that yours stays its own:\n' + '\n'.join(f"- {x['name']}: {', '.join(m[0] for m in D[E.slug(x['name'])]['members'])}" for x in MIX['types'] if x['name'] != d['name']) + '\n'
def ids(roles): return [f'{slug(a)}-{k}-{v}' for a in roles for k in RANKS for v in 'ab']
def flaws(x, i, full):
    s = json.dumps(x, ensure_ascii=False); f = D[i]['faction']; b = [] if x['sex'] in ('man', 'woman', 'monster') else ['sex']
    if x['body'] and x['body'] not in BODY.get(x['sex'], ()): b.append(f"body {x['body']} is not one of the {x['sex']}'s")
    if (x['sex'] == 'monster') != (not x['people']): b.append('people')
    if len(x['colours']) != 3: b.append('colours')
    if E.YOUNG.search(s): b.append('young: ' + E.YOUNG.search(s)[0])
    if (m := re.search(r'\b(missing|lost|lacks?|severed) (an? |his |her |its |left |right |one )*(hand|arm|leg|foot|paw)\b|\b(hand|arm|leg|foot)( is)? missing|peg.?leg|wooden leg|\bone-(armed|legged)|hook for a', s, re.I)): b.append('a limb is missing: ' + m[0])
    if re.search(r'\byouths?\b|youthful|adolescent', s, re.I): b.append('youth: a grown adult')
    if E.BAD.search(s): b.append('word: ' + E.BAD.search(s)[0])
    if full: b += [f'{k} long' for k, m in (('who', 20), ('look', 32), ('clothes', 46 if i == 'slavers' else 28), ('weapon', 14), ('expression', 7)) if n(x[k]) > m] + [f'{k} empty' for k in ('who', 'look', 'expression', 'weapon') if not x[k]]
    if re.search(r'\b(long|short|large|tall)[ -](pointed )?ears', s): b.append('ear length')
    if i == 'ensorcelled-thralls' and re.search(r'goblin|homuncul|kobold|\bimps?\b|fairy|dwarf|gnome', s, re.I): b.append('small folk do not belong in this faction; someone else in this place')
    if (m := re.search(r'\b(cuts?|slash\w*|scratch\w*|slic\w+|prick\w*|slits?|pierc\w+) (his|her|their|its)( own)? (\w+ )?(palms?|skin|wrists?|arms?|hands?|veins?|fingers?)\b|(cuts?|whips?|lash\w*|scourg\w+) (him|her)self', s, re.I)): b.append('hurts themselves: ' + m[0])
    if re.search(r'cherub|childlike|babyish|doll-faced', s, re.I): b.append('childlike')
    if i == 'skeletons' and x['sex'] == 'monster' and (m := GENDER.search(' '.join(str(x.get(k, '')) for k in ('who', 'look', 'expression', 'clothes', 'enemy', 'wears')))): b.append('a skeleton has no gender: ' + m[0])
    if i != 'beasts' and re.search(r'\b(dogs?|hounds?|mastiffs?)\b', s, re.I): b.append('dog')
    return b
def rows(system, msg, want, keys, i, name, full, effort='medium'):
    def go():
        r = P.lastjson(re.sub(r'(?m)^\s*\{"drop".*$', '', P.ask(system, msg, effort=effort, writes=False)[0]), len(want)); assert [x['id'] for x in r] == want, 'ids ' + str([a for a, b in zip([x['id'] for x in r], want) if a != b][:3])
        for x in r:
            if isinstance(x.get('colours'), str): x['colours'] = [c.strip() for c in x['colours'].split(',')]
        bad = [(x['id'], b) for x in r if (b := [k for k in keys if k not in x] or flaws(x, i, full))]; assert len(bad) <= max(1, len(want) * .05), bad[:5]
        if bad: print(name, 'to mend', bad, flush=True)
        return [{'id': x['id'], **{k: x.get(k, '') for k in keys}} for x in r]
    return P.tries(go, name)
def draft(i):
    ask = f'''Plan the whole faction now; the full rows are written later from your lines.
First choose the four roles to leave out, one of each class: the ones that make least sense here. Then, on scratch, note all ninety-six in a few words, read them against each other, and ask of each whether it makes sense; change what does not and what comes twice.
Reply first with one line {{"drop": {{"Melee": [role, why in under 12 words], "Ranged": [...], "Magic": [...], "Spirit": [...]}}}}, then one JSON object per enemy, each on ONE line, role by role in the order of the list above, each role as normal a, normal b, elite a, elite b, boss a, boss b: {{"id": "role-rank-version" in lower case with dashes (e.g. "area-damage-wizard-normal-a"; "Witch / Shaman" is "witch-shaman"), "member", "sex": "man", "woman" or "monster", "people": "" for a monster, else "Western human", "Eastern human", "Northern human", "Southern human", "elf", "orc", "wolfkin", "catfolk", "dragonkin" or the kind of being, "body": as the fields say, "enemy": who they are and how they fight, 10 to 16 words, "wears": 3 to 8 words, "colours": [three colour names]}}. Ninety-six lines in all.'''
    system = brief(i) + '\n' + read('fields.md')
    def go():
        t = P.ask(system, ask, effort='medium', writes=False)[0]; m = re.search(r'(?m)^\s*(\{"drop".*\})\s*$', t); dr = json.loads(m[1])['drop']; out = [v[0] for v in dr.values()]; assert len({CLASS[a] for a in out}) == 4 == len(out), out
        want = ids([a for a in ROLES if a not in out]); r = P.lastjson(t.replace(m[1], ''), 96); got = [x['id'] for x in r]; assert got == want, ('ids', [(a, b) for a, b in zip(got, want) if a != b][:3])
        bad = [(x['id'], b) for x in r if (b := [k for k in KD if k not in x] or flaws(x, i, False))]; assert len(bad) < 24, bad[:6]   # the mend after the reading sets these right
        if bad: print(i, 'draft to mend', bad, flush=True)
        return dict(drop=dr, rows=[{'id': x['id'], **{k: x.get(k, '') for k in KD}} for x in r])
    save(P.tries(go, i + ' draft'), f'draft/{i}.json')
def line(x): return ' | '.join([x['id'], x['people'] or 'monster', x['sex'], x['body'] or '-', x['enemy'], x['wears'], ', '.join(x['colours'])])
def reading(i, text, name):
    t = MIXN[D[i]['name']]; u = f"THE FACTION: {D[i]['name']}. Feel: {t['feel']} Wear: {t['wear']} Members: " + '; '.join(f"{m[0]}: {m[2]}" for m in D[i]['members']) + '\nThe roles: ' + '; '.join(f'{a} ({w.removeprefix("New. ")})' for v in ARCH.values() for a, w in v)
    def go():
        t = P.ask(read('reader.md'), u + '\n\nTHE ENEMIES (id is role-rank-version; versions a and b are two different enemies of one place)\n' + text, effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'(?m)^\s*(\{.*\},?)\s*$', t)]; assert r or 'NONE' in t, t[:200]; return r
    r = P.tries(go, name); save(r, f"notes/{name.replace(' ', '-')}.json"); return r
def mend(i, R, notes, keys, full, name):
    """the writer rewrites what the reader or the code named, seeing all ninety-six"""
    by = {x['id']: x for x in R}; N = collections.OrderedDict((x['id'], []) for x in R)
    for q in notes:
        if q.get('id') in N: N[q['id']].append(q['wrong'] + '. Perhaps: ' + q.get('instead', ''))
    for x in R:
        if (b := flaws(x, i, full)): N[x['id']].append('breaks a rule of the fields: ' + ', '.join(b))
    N = {k: v for k, v in N.items() if v}
    if not N: return R
    msg = 'The faction as it stands:\n' + '\n'.join(json.dumps(x, ensure_ascii=False) for x in R) + '\n\nThese were found wanting. Write each again, keeping what is good; the suggestion is only a suggestion. It must make sense here, and be none of the others:\n' + '\n'.join(f"- {k}: {' / '.join(v)}" for k, v in N.items()) + f'\n\nReply with one JSON object for each of these {len(N)}, in this order, on ONE line each: {{"id", ' + ', '.join(f'"{k}"' for k in keys) + '}. "enemy" is who they are and how they fight in 10 to 16 words, "wears" 3 to 8 words, "colours" a list of three.'
    r = rows(brief(i) + '\n' + read('fields.md'), msg, list(N), keys, i, name, full); return [{x['id']: x for x in r}.get(x['id'], x) for x in R]
def readdraft(i):
    d = J(f'{HERE}/draft/{i}.json'); d['rows'] = mend(i, d['rows'], reading(i, '\n'.join(map(line, d['rows'])), i + ' draft-read'), KD, False, i + ' draft-mend'); d['read'] = True; save(d, f'draft/{i}.json')
def fill(i, half=None):
    d = J(f'{HERE}/draft/{i}.json'); R = d['rows']; f = f'{HERE}/table/{i}.json'; have = {x['id']: x for x in J(f)} if os.path.exists(f) else {}
    for h in ([half] if half else ['1', '2']):
        w = R[:48] if h == '1' else R[48:]
        if all(x['id'] in have for x in w): continue
        msg = 'The plan of the whole faction, all ninety-six, already read and mended:\n' + '\n'.join(map(line, R)) + f'''\n\nNow write out the {"first" if h == '1' else "last"} forty-eight ({w[0]['id']} to {w[-1]['id']}) in full, true to the plan: the same person, creature, weapon and colours. Faces, hair, marks and garments are yours; see that neighbours do not share them. Reply with one JSON object per enemy, in this order, each on ONE line: {{"id", ''' + ', '.join(f'"{k}"' for k in KF) + '}.'
        for x in rows(brief(i) + '\n' + read('fields.md'), msg, [x['id'] for x in w], KF, i, f'{i} fill{h}', True): have[x['id']] = x
        save([have[x['id']] for x in R if x['id'] in have], f'table/{i}.json')
def full(x): return ' | '.join([x['id'], x['people'] or 'monster', x['sex'], x['body'] or '-', x['who'], x['look'], x['expression'], x['clothes'] or 'no clothes', x['weapon']])
def smiles(i, R):
    S = [x['id'] for x in R if re.search(r'smil|smirk|grin', x['expression'], re.I)]; random.Random(i).shuffle(S)
    return [{'id': k, 'wrong': 'too many in this faction smile or smirk; change the expression only, keep every other field word for word', 'instead': 'another dangerous expression that suits them'} for k in S[4:]]
def readrows(i):
    R = J(f'{HERE}/table/{i}.json'); assert len(R) == 96; R = mend(i, R, reading(i, '\n'.join(map(full, R)), i + ' rows-read') + smiles(i, R), KF, True, i + ' rows-mend'); save(R, f'table/{i}.json'); open(f'{HERE}/notes/{i}.done', 'w').write('')
def across(N='6'):
    """one light reading a role over all the factions: the same enemy under two flags; the weaker is rewritten by its own faction's writer"""
    T = {i: J(f'{HERE}/table/{i}.json') for i in D}; by = {a: [(i, x) for i, R in T.items() for x in R if x['id'].rsplit('-', 2)[0] == slug(a)] for a in ROLES}
    def rd(a):
        sysm = f"""You read the enemies of airaider, a medieval-fantasy mercenary game, before they are painted. These all fight as {a} ({dict(w for v in ARCH.values() for w in v)[a].removeprefix('New. ')}), and come from {len({i for i, _ in by[a]})} factions. Each was written among its own faction; you are the first to see them side by side.
Name the enemies that a player would take for one already met in ANOTHER faction: the same kind of person or creature, doing the same with the same thing, in much the same look. The same weapon, the same trade or the same animal alone is no fault, and a kind that both factions would naturally have may stay if the two look different. Most are fine. Of each pair name only the one whose faction needs it less.
If there are none, reply NONE. Else one JSON object per enemy to change, each on ONE line: {{"id": faction/role-rank-version as given, "like": the other one's id, "wrong": what is the same, under 15 words, "instead": who else would stand there naturally in that faction, under 20 words}}."""
        def go():
            t = P.ask(sysm, '\n'.join(f"{i}/{x['id']} | {x['people'] or 'monster'} {x['sex']} | {x['who']} | {x['clothes'][:90]} | {', '.join(x['colours'])}" for i, x in by[a]), effort='low', writes=False)[0]; r = [json.loads(m.rstrip(',')) for m in re.findall(r'(?m)^\s*(\{.*\},?)\s*$', t)]; assert r or 'NONE' in t, t[:200]; return r
        return P.tries(go, 'across ' + a)
    with cf.ThreadPoolExecutor(int(N)) as e: A = [q for r in e.map(rd, ROLES) for q in r]
    save(A, 'notes/across.json'); print(len(A), collections.Counter(q['id'].split('/')[0] for q in A))
def mendacross(N='6'):
    A = J(f'{HERE}/notes/across.json'); G = collections.defaultdict(list); all_ = {f'{i}/{x["id"]}': x['who'] for i in D for x in J(f'{HERE}/table/{i}.json')}
    for q in A:
        if '/' in q['id']: i, k = q['id'].split('/'); G[i].append({'id': k, 'wrong': f"too like an enemy of another faction ({q['like']}: {all_.get(q['like'], '')}): {q['wrong']}", 'instead': q['instead']})
    def go(i):
        try: R = J(f'{HERE}/table/{i}.json'); save(mend(i, R, G.get(i, []), KF, True, i + ' across-mend'), f'table/{i}.json')
        except (SystemExit, Exception) as e: print('FAILED', i, str(e)[:200], flush=True)
    with cf.ThreadPoolExecutor(int(N)) as e: list(e.map(go, D))
def one(i):
    if os.path.exists(f'{HERE}/STOP'): return
    try:
        if not os.path.exists(f'{HERE}/draft/{i}.json'): draft(i)
        if not J(f'{HERE}/draft/{i}.json').get('read'): readdraft(i)
        fill(i)
        if not os.path.exists(f'{HERE}/notes/{i}.done'): readrows(i)
        print('DONE', i, flush=True)
    except (SystemExit, Exception) as e: print('FAILED', i, str(e)[:200], flush=True)
def check(which):
    T = {i: J(f'{HERE}/table/{i}.json') for i in which}; C = collections.Counter
    for i, R in T.items():
        d = J(f'{HERE}/draft/{i}.json'); print(f"\n{i} {len(R)}  out: {', '.join(v[0] for v in d['drop'].values())}  flaws {[(x['id'], b) for x in R if (b := flaws(x, i, True))]}")
        print('  ', dict(C(x['sex'] for x in R)), '|', dict(C(x['people'] for x in R if x['people']).most_common(9)), '|', dict(C(x['member'] for x in R)), '|', dict(C(x['body'] for x in R if x['body']).most_common()))
        w = [(x['id'], m[0]) for x in R for m in [re.search(r'\b(smil\w+|smirk\w*|grin\w*|rid(es|ing)|child\w*|modern|goggles)\b', json.dumps(x), re.I)] if m]; print('   look at', w) if w else 0
        f = F9.get(D[i]['faction'], D[i]['faction']); q = [(x['id'], x['people']) for x in R if f and x['people'] and x['people'] != f]; print('   other people', q) if q else 0
    A = [x for R in T.values() for x in R]; print(f"\nALL {len(A)}", {k: (min(v), round(sum(v) / len(v), 1), max(v)) for k in ('who', 'look', 'clothes', 'weapon') for v in [[n(x[k]) for x in A]]}); print(dict(C(x['sex'] for x in A)), dict(C(x['body'] for x in A if x['body']).most_common())); print('weapons', C(w for x in A for w in re.findall(r'[a-z]+', x['weapon'].lower()) if len(w) > 3).most_common(24)); print('opening', C(' '.join(x['who'].split()[:2]) for x in A).most_common(8))
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'all':
        with cf.ThreadPoolExecutor(int(a[1])) as e: list(e.map(one, a[2:]))
    elif a[0] == 'check': check(a[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(HERE + '/table/*.json')))
    else: globals()[a[0]](*a[1:])
