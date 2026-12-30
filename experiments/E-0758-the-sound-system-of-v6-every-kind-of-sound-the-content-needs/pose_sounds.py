"""The sound part of the pose writer's prompt, and the check of its answer (B40 step 3; docs/design/sound.md "Made while the game runs").
  python3 -B pose_sounds.py make       -> pose-sounds.md (the words the AI gets) and pose-sounds.json (lists, other names, stand-ins: ships with v6)
  python3 -B pose_sounds.py try        three poses changed by hand, read again (alone(): the sounds without the poses)
PART is added to the brief that writes the poses (E-0646 table.py); check(sounds, skill) -> (every name a listed one, what was mended)."""
import difflib, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); J = lambda f: json.load(open(f'{H}/{f}'))
SHAPE = '{"attack": {"start": "", "blow": "", "touches": "", "along": [], "loud": ""}, "work": "", "work loud": "", "work beside": "", "leisure": ""}'
WORDS = '''SOUNDS. One more field, last: "sounds". The game plays a sound with the blow, with the work and now and then in a free hour, and you pick them from the sentences you have just written. Write the pictures first, as if there were no sounds; a picture is never changed to get one.

"sounds": ''' + SHAPE + '''

Every name comes from the lists below, spelled exactly as it stands there. When nothing there is near what one would really hear, "" is the right answer: silence is better than a wrong sound, and quiet is normal.
Never a noise of a human mouth or throat: another system gives people their voices.

- "attack", in layers; the game adds the element (fire, frost) and the body of the enemy by itself. "start": how it leaves, from START. "blow": how it lands, from BLOW. "touches": what the part that touches the enemy is made of, from MATERIAL, "" for pure light or force. "along": 0 to 2 more from MATERIAL that rattle or slosh along, mostly [].
- "work": the one main sound of the job, from SOUNDS. "a" and "b" alternate, one stroke of the job: name the sound of that stroke. Work is nearly always heard.
- "work beside": from AMBIENCE, only when something in the work pictures sounds even if the person did nothing (a fire, a pot on the boil, an animal). Mostly "".
- "leisure": from AMBIENCE, what softly goes on sounding there: an instrument being played, running water, a fire, an animal. Mostly "": writing, sewing, carving, eating have none.
- "loud" and "work loud": soft (one must be near to notice it: a brush, a pen, cloth, a few coins), normal (heard clearly across the room: chopping, sawing, most blows) or loud (it turns every head: a hammer on an anvil, a drum, a gun); "" when there is no sound. Judge this person's own size, force and tool: a giant's hammer is loud, a jeweller's is soft. An attack is compared with other attacks: soft (a fan, a wand, a dart, a small knife), normal (a sword, a spear, a club, a fist), loud (a huge axe or maul, an anvil swung with the whole body, a gun).
'''
FIRST = '''You choose the sounds of one person in a medieval-fantasy game, from the sentences that say what each picture shows; the player has changed some of them. The game plays a sound with the blow, with the work and now and then in a free hour. Reply with one JSON object on one line, nothing else:'''      # the question's first line when only the sounds are asked (alone())
# names of the wrong list, or near ones, that cheap writers gave (cheap.py); the game's log brings more
MORE = {'start': {'swing': 'light swing', 'slash': 'light swing', 'weapon swished through the air': 'light swing', 'magic': 'gather', 'cast': 'gather', 'bowstring': 'bow', 'gunshot': 'gun', 'lunge': 'thrust', 'leap': 'rush', 'jump': 'rush', 'whip': 'light swing'},
        'blow': {'slash': 'cut', 'slice': 'cut', 'pierce': 'stab', 'hit': 'smash', 'crush': 'smash', 'kick': 'punch', 'whip': 'lash', 'explode': 'burst', 'explosion': 'burst', 'scratch': 'claw'},
        'material': {'steel': 'metal', 'iron': 'metal', 'chain': 'loose metal', 'chains': 'loose metal', 'fur': 'flesh', 'skin': 'flesh', 'silk': 'cloth', 'water': 'liquid', 'feathers': 'cloth', 'crystal': 'glass'},
        'ambience': {'plucked strings': 'lute or harp', 'fire crackling': 'hearth or campfire', 'flute': 'flute or pipes', 'liquid boiling and bubbling': 'pot boiling', 'wind blowing': 'breeze', 'water dripping': 'drips'}, 'sounds': {'flare': 'fire flares up', 'sawing': 'sawing wood', 'hammering': 'hammer on metal', 'lute or harp': 'plucked strings'}}
def make():
    sys.path.insert(0, H); import lists as L
    l = J('list.json'); D = lambda d: '; '.join(f'{k} ({v})' for k, v in d.items())
    def by(k):
        o = {}; [o.setdefault(x['category'], []).append(x['name']) for x in l[k]]; return '\n'.join(f'  {c}: ' + '; '.join(v) for c, v in o.items())
    open(H + '/pose-sounds.md', 'w').write(WORDS + f"\nSOUNDS\n{by('effects')}\nAMBIENCE\n{by('ambience')}\nSTART: {D(L.START)}\nBLOW: {D(L.BLOW)}\nMATERIAL: {D(L.M)}\n")
    P = open(H + '/pose-sounds.md').read(); open(H + '/pose-sounds-alone.md', 'w').write(P.replace(P[:P.index('\n')], FIRST, 1))
    j = J('raw/joined.json'); other = {k: {a: b for a, b in v.items() if a != b} for k, v in j.items()}
    for k, v in MORE.items(): assert all(b in {'sounds': [x['name'] for x in l['effects']], 'ambience': [x['name'] for x in l['ambience']], 'start': L.START, 'blow': L.BLOW, 'material': L.M}[k] for b in v.values()), k; other[k] = {**v, **other.get(k, {})}
    json.dump({'sounds': [x['name'] for x in l['effects']], 'ambience': [x['name'] for x in l['ambience']], 'start': list(L.START), 'blow': list(L.BLOW), 'material': list(L.M), 'other names': other,
               'stand-in': {'Melee': ['light swing', 'cut', 'metal'], 'Ranged': ['throw', 'stab', 'metal'], 'Magic': ['gather', 'burst', ''], 'Spirit': ['gather', 'touch', ''], '': ['light swing', 'thump', 'wood']}}, open(H + '/pose-sounds.json', 'w'), ensure_ascii=False, indent=0)
if __name__ == '__main__' and sys.argv[1:2] == ['make']: make()
PART = open(H + '/pose-sounds.md').read(); LISTS = J('pose-sounds.json'); LOUD = ['soft', 'normal', 'loud']; FIELDS = {'attack', 'work', 'work loud', 'work beside', 'leisure'}
def name(y, k, mended):
    """one answer -> a name of list k; None when nothing helps. The order of sound.md: as it stands, tidied, the table of other names, the near spelling"""
    y = str(y or '').strip()
    if not y or y in LISTS[k]: return y
    n = re.sub(r'^(new|other): *', '', y.lower()).strip(); O = LISTS['other names'].get(k, {})
    t = n if n in LISTS[k] else O.get(n) or next(iter(difflib.get_close_matches(n, LISTS[k], 1, .95 if k in ('sounds', 'ambience') else .88)), None)
    mended.append(f'{k}: {y} = {t}'); return t
def check(s, skill=''):
    """skill: Melee, Ranged, Magic, Spirit, or '' for somebody who is no fighter"""
    m = []; a = s.get('attack') or {}; st = LISTS['stand-in'].get(skill, LISTS['stand-in']['']); loud = lambda v: v if v in LOUD else 'normal'
    def layer(k, f, i): r = name(a.get(f), k, m); return st[i] if r is None or not r and f != 'touches' else r
    w = name(s.get('work'), 'sounds', m) or ''; al = a.get('along') or []; al = al if isinstance(al, list) else [al]
    return {'attack': {'start': layer('start', 'start', 0), 'blow': layer('blow', 'blow', 1), 'touches': layer('material', 'touches', 2), 'along': [x for x in dict.fromkeys(name(y, 'material', m) for y in al) if x][:2], 'loud': loud(a.get('loud'))},
            'work': w, 'work loud': loud(s.get('work loud')) if w else '', 'work beside': name(s.get('work beside'), 'ambience', m) or '', 'leisure': name(s.get('leisure'), 'ambience', m) or ''}, m
ALONE = open(H + '/pose-sounds-alone.md').read()
def alone(person, lines, skill, ask):
    """the sounds of poses that stand already, or were changed by the player. person: clothes and tool; lines: windup, attack, a, b, leisure; ask(system, message) -> the AI's text"""
    t = ask(ALONE, person + '\n' + '\n'.join(f'{n}: {lines[k]}' for k, n in (('windup', 'wind-up'), ('attack', 'attack'), ('a', 'work, first picture'), ('b', 'work, second picture'), ('leisure', 'leisure'))))
    s = json.loads(t[t.index('{'):t.rindex('}') + 1]); s = s.get('sounds', s); assert FIELDS <= set(s), ('fields missing', t[:300]); return check(s, skill)   # an answer without its fields is asked again, never read as silence
if __name__ == '__main__' and sys.argv[1:2] == ['try']:
    import glob, concurrent.futures as cf; sys.path.insert(0, glob.glob(H + '/../E-0564-*')[0]); import pilot as P
    R, Q = J('new10/rows.json'), J('new10/poses.json'); ask = lambda s, m: P.ask(s, m, effort='low', writes=False)[0]
    E = [('southerner-man/survival-6', {'leisure': 'He plays a slow tune on a small wooden flute, eyes closed.'}), ('northerner-woman/blood-5', {'a': 'She lifts a garden spade high above a rose bed.', 'b': 'She drives the garden spade deep into the soil of the rose bed.'}),
         ('westerner-man/leadership-6', {'windup': 'He draws his cavalry sabre back over his left shoulder, coolly smiling.', 'attack': 'He lunges far to the right, slashing the cavalry sabre down at full reach.'})]
    def one(e): i, d = e; return i, d, alone(f"{R[i]['clothes']}. Carries {R[i]['kit']}", {**Q[i]['art'], **d}, '', ask), Q[i]['art']['sounds']
    with cf.ThreadPoolExecutor(3) as ex:
        for i, d, (n, m), o in ex.map(one, E): print(i, d, '\n  before', json.dumps(o), '\n  after ', json.dumps(n), m)
if __name__ == '__main__' and sys.argv[1:2] == ['cases']:      # pose-sounds-cases.json: answers and what the check must make of them; v6's own check has to give the same
    A = {'start': 'light swing', 'blow': 'cut', 'touches': 'metal', 'along': [], 'loud': 'normal'}; B = {'attack': A, 'work': 'hammer on metal', 'work loud': 'loud', 'work beside': '', 'leisure': ''}; b = lambda **k: {**B, **{x.replace('_', ' '): y for x, y in k.items()}}; a = lambda **k: b(attack={**A, **k}); O = LISTS['other names']['sounds']
    C = [('every name listed: nothing changes', B, 'Melee'), ('capitals and spaces', b(work='  Hammer On Metal '), 'Melee'), ('new: before a listed name', b(work='new: sawing wood'), 'Melee'), ('a joined name', b(work=next(iter(O))), 'Melee'), ('two letters wrong', b(work='hamer on metall'), 'Melee'), ('one letter wrong', b(work='hammer on metl'), 'Melee'),
         ('unknown work: silence, and no loudness', b(work='zzz qqq'), 'Melee'), ('an effect given as ambience', b(leisure='plucked strings'), 'Melee'), ('unknown ambience: silence', b(leisure='zzz', work_beside='qqq'), ''), ('swing', a(start='swing'), 'Melee'), ('steel', a(touches='steel'), 'Melee'), ('light or force: touches stays empty', a(touches=''), 'Magic'),
         *[(f'nothing usable in the attack, {k or "no fighter"}', a(start='zzz', blow='', touches='qqq', loud='huge'), k) for k in ('Melee', 'Ranged', 'Magic', 'Spirit', '')], ('three things along, one unknown, one twice', a(along=['cloth', 'zzz', 'cloth', 'coins', 'leather']), 'Melee'), ('along as one word', a(along='cloth'), 'Melee'), ('quiet work', b(work='', work_loud='loud'), 'Melee'), ('unknown loudness', b(work_loud='very loud'), 'Melee')]
    json.dump([dict(case=n, skill=k, answer=x, stored=(q := check(json.loads(json.dumps(x)), k))[0], log=q[1]) for n, x, k in C], open(H + '/pose-sounds-cases.json', 'w'), ensure_ascii=False, indent=1); print(len(C)); [print(n, '->', json.dumps(check(x, k)[0]), check(x, k)[1]) for n, x, k in C]
