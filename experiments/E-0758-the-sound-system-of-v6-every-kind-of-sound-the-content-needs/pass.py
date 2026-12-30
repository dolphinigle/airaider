"""The full reading (point 3925): Opus at low effort reads every table's TEXT and picks each thing's sounds by name.
python3 -B pass.py first   a tenth of every kind, so that the lists can grow (then join.py)
python3 -B pass.py all     everything still missing
python3 -B pass.py count   what is there.   Answers: raw/pass/<kind>/<n>.json; resumable; raw/pass/STOP ends it"""
import collections, concurrent.futures as cf, difflib, glob, json, os, random, re, sys, time; MODE = (sys.argv + ['count'])[1]; sys.argv = ['x', 'low']
import wish as w, lists as L, read16 as r
from sounds import SOUNDS as S0
O = w.H + '/raw/pass'; os.makedirs(O, exist_ok=True); G = json.load(open(w.H + '/grown.json')) if os.path.exists(w.H + '/grown.json') else {}
OUT = {'snoring', 'sobbing', 'laughter', 'somebody singing', 'groans and coughs', 'eating and drinking', 'one voice grumbling or quarrelling', 'children playing'}   # single human noises: the voice system's (point 3928)
SOUND = {k: [x.strip() for x in v.split(';')] + G.get('sounds', {}).get(k, []) for k, v in S0.items()}
AMB = {k: [x for x in v if x not in OUT] + G.get('ambience', {}).get(k, []) for k, v in L.AMBIENCE.items()}
SL, AL = [x for v in SOUND.values() for x in v], [x for v in AMB.values() for x in v]; D = r.D
SOUNDS = 'SOUNDS\n' + '\n'.join(f'  heard {k}: ' + '; '.join(v) for k, v in SOUND.items()); AMBI = 'AMBIENCE\n' + '\n'.join(f'  {k}: ' + ', '.join(v) for k, v in AMB.items()); MAT = 'MATERIAL: ' + D(L.M)
HEAD = 'You pick the sounds of a painted 2D fantasy game, seen from the side, from the text of its pictures. Imagine the picture come alive and name what would really be heard. '
NEW = 'Use the lists\' names exactly. When nothing on the list is what you would hear, do not settle for a poor match: write "new: " and a short plain name in the style of the list; the list is meant to grow. "" means quiet, and quiet is a good answer.\n'
VOICE = 'Never a noise of a human mouth or throat (talking, laughing, shouting, sighing, snoring, singing): another system gives people their voices.\n'
i = r.RULES.index('LOUDNESS'); j = r.RULES.index('SOUNDS\n'); LA = r.RULES[i:j]; k0 = LA.index('ATTACK is built'); ATT, LOUD = LA[k0:], LA[:k0]
i = r.RULES.index('For each person answer'); PER = r.RULES[i:r.RULES.index('LOUDNESS')].replace('"id": ""', '"n": 0')
END = '\n\nAnswer with only a JSON list, compact, one object a line, in order, each with its "n".\n\n'
ASK = {
 'people': HEAD + '\n' + PER + LOUD + ATT + SOUNDS + '\n' + AMBI + f'\nSTART: {D(L.START)}\nBLOW: {D(L.BLOW)}\n{MAT}',
 'enemies': HEAD + 'Each line is an enemy.\n\nFor each answer {"n": 0, "attack": {"start": "", "blow": "", "touches": "", "along": [], "loud": ""}, "struck": "", "under": "", "gait": "", "cry": ""}\n\n' + LOUD.replace('("loud", "work loud")', '("loud")') + ATT + f'"under": the MATERIAL under that, or "".\n"gait": how it moves, from GAIT.\n"cry": only for one that is no human being: its kind of cry, one of: {", ".join(L.CRY)}. Whoever looks and speaks like people (vampires, witches, elves, orcs, wolf and cat people too) gets "".\n\nSTART: {D(L.START)}\nBLOW: {D(L.BLOW)}\nGAIT: {D(L.GAIT)}\n{MAT}',
 'curios': HEAD + 'Each line is a curio: a thing, an animal or a person in the way on a quest, what is done to it with each skill, and how it looks afterwards. ' + NEW + VOICE + '''
For each answer {"n": 0, "of": "", "waits": "", "cry": "", "skills": [{"work": "", "loud": "", "gives": ""}], "after": ""}
"of": the MATERIAL it is mainly made of (a person or animal: "flesh").
"waits": from AMBIENCE, what is heard from it before anybody touches it. Mostly "".
"cry": for an animal or monster only, one of: ''' + ', '.join(L.CRY) + '''; else "".
"skills": one object for each skill, in the order given. "work": the sound of the work itself, from SOUNDS; when the work is talking, singing or threatening, "". "loud": soft (one must be near), normal (across the room) or loud (it turns every head); "" when quiet. "gives": the one sound as the thing gives way, from SOUNDS; "" when only a person agrees.
"after": from AMBIENCE, what goes on sounding afterwards. Mostly "".

''' + SOUNDS + '\n' + AMBI + '\n' + MAT,
 'rooms': HEAD + 'Each line is a room, with the effects painted in it. ' + NEW + VOICE + '''
For each answer {"n": 0, "step": "", "heard": []}
"step": its ground under a boot, one of: ''' + ', '.join(L.GROUND) + '''.
"heard": 0 to 3 names from AMBIENCE for what stands or lives in this room and sounds by itself, the most telling first. No wind or echo: the whole place has those already. Every small lamp or candle is silent; a torch counts only when nothing better is there.

''' + AMBI,
 'places': HEAD + 'Each line is a whole place, seen from outside or walked through. ' + NEW + VOICE + '''
For each answer {"n": 0, "air": [], "life": [], "far": []}, all from AMBIENCE.
"air": 1 or 2 that run on without a stop. "life": 1 to 3 heard now and then, from what lives or works there. "far": 0 or 1, now and then, from far off.

''' + AMBI,
 'decorations': HEAD + 'Each line is a decoration that stands in a room of the fort. ' + NEW + VOICE + '\nFor each answer {"n": 0, "heard": ""}: one name from AMBIENCE, only when it moves, burns, flows or lives; mostly "".\n\n' + AMBI}
def marks(m): c = collections.Counter(f"{x['kind']} on {x.get('on') or 'it'}" for x in (m or {}).get('effects', []) if x['kind'] != 'glow'); return ', '.join(c) or 'none'
def things():
    T = {}; B = w.one('E-0744-*') + '/raw/bulk'; X = lambda d: [x for f in sorted(glob.glob(f'{B}/{d}/*.json')) for x in w.J(f)]
    T['people'] = ('people', 16, [(k, r.text(k).split(': ', 1)[1]) for k in sorted(w.PEOPLE)])
    E = w.J(w.one('E-0725-*') + '/sheets.json'); T['envoys'] = ('people', 12, [(k, f"{v['who']}.\n work: {v['a']} THEN {v['b']}\n leisure: {v['leisure']}\n wind-up: {v['windup']}\n attack: {v['attack']}") for k, v in sorted(E.items())])
    T['enemies'] = ('enemies', 20, [(k, f"{v['art']['who']} ({v['concept']['faction']}, {v['concept']['rank']}) Clothes: {v['concept'].get('clothes', '')}. Weapon: {v['concept']['weapon']}. Wind-up: {v['art']['windup']} Attack: {v['art']['attack']}") for f in sorted(glob.glob(w.one('E-0654-*') + '/drawn/*.json')) for k, v in w.J(f).items() if 'art' in v])
    T['curios'] = ('curios', 14, [(x['id'], f"{x['name']}. {x['text']} | " + ' | '.join(f'{a}: {b}' for a, b in x['skills']) + f" | Afterwards: {x['after']} | Effects before: {marks(x['marks'].get('before'))}; after: {marks(x['marks'].get('after'))}") for x in X('curio')])
    T['quest rooms'] = ('rooms', 30, [(x['id'], f"{x['name']} ({x['cover']}). {x['text']} Effects: {marks(x['marks'])}") for x in X('quest')])
    T['fort rooms'] = ('rooms', 30, [(x['id'], f"{x['name']}. {x['text']} Ground: {x['told'].get('ground')}. Effects: {marks(x['marks'])}") for x in X('fort')])
    T['places'] = ('places', 20, [(l['name'], f"{l['name']}, held by {l['enemy']}, {l['land']}. {l['concept']}") for l in w.J(w.one('E-0676-*') + '/locations.json')])
    R = [l.rstrip('\n').split(' | ') for l in open(w.one('E-0700-*') + '/lands.txt') if l.strip() and l[0] != '#']; R = [x for x in R if x[0] != 'Wasteland'] + [['Wasteland', 'old battlefields and a dead cathedral city, desolate in every season', 'cracked bare earth', '', 'grey', 'grey and dry', 'grey', 'frost and ice, never snow', '']]
    T['lands'] = ('places', 14, [(f'{c[0]}/{s}', f"The open land round the player's fort, {c[0].lower()}, {t}. Behind the fort: {c[1]}. The ground: {c[2]}. {('Winter' if 'winter night' in t else 'Now') + ': ' + c[i] + '.' if i else ''}") for c in R for s, t, i in (('spring', 'a spring day', 4), ('summer', 'a summer day', 5), ('autumn', 'an autumn day', 6), ('winter', 'a winter day', 7), ('night', 'a night, not in winter', 0), ('winter night', 'a winter night', 7))])
    P = collections.defaultdict(dict); [P[m[1]].__setitem__(int(m[2]), f) for f in glob.glob(w.one('E-0725-*') + '/prompts/home-*-*.txt') if (m := re.search(r'home-(\w+)-(\d+)\.txt', f))]
    T['homes'] = ('places', 9, [(k, f'The home of a faction, seen from far. {open(v[max(v)]).read()[:1300]}'.replace('\n', ' ')) for k, v in sorted(P.items())])
    T['decorations'] = ('decorations', 40, w.items()['decoration']); return T
OK = {'start': list(L.START), 'blow': list(L.BLOW), 'touches': list(L.M), 'along': list(L.M), 'struck': list(L.M), 'under': list(L.M), 'of': list(L.M), 'gait': list(L.GAIT), 'cry': L.CRY, 'step': L.GROUND, 'loud': ['soft', 'normal', 'loud'], 'work loud': ['soft', 'normal', 'loud'],
      'work': SL, 'gives': SL, 'work beside': AL, 'leisure': AL, 'waits': AL, 'after': AL, 'heard': AL, 'air': AL, 'life': AL, 'far': AL}; OPEN = {'work', 'gives', 'work beside', 'leisure', 'waits', 'after', 'heard', 'air', 'life', 'far'}; SHAPE = {'people': {'attack', 'struck', 'work', 'leisure'}, 'enemies': {'attack', 'struck', 'gait', 'cry'}, 'curios': {'of', 'skills', 'waits'}, 'rooms': {'step', 'heard'}, 'places': {'air', 'life'}, 'decorations': {'heard'}}
odd = collections.Counter()
def fix(x):   # every word one of its list, or "new: ..." where the list may grow; a near spelling is mended
    for k, v in list(x.items()):
        if isinstance(v, dict): fix(v)
        elif k == 'skills': [fix(y) for y in v]
        elif k in OK:
            o = []
            for y in (v if isinstance(v, list) else [v]):
                y = str(y or '').strip()
                if not y or y in OK[k]: o.append(y); continue
                n = re.sub(r'^(new|other): *', '', y.lower()); q = difflib.get_close_matches(n, OK[k], 1, .88) or [z for z in OK[k] if k not in OPEN and n and (z in n or n in z)][:1]
                o.append(q[0] if q else 'new: ' + n if k in OPEN else ''); odd[k, y if not q else f'{y} = {q[0]}'] += k not in OPEN or bool(q)
            x[k] = [y for y in o if y] if isinstance(v, list) else o[0]
    return x
def go(j):
    kind, ask, n, B = j; f = f'{O}/{kind}/{n:03d}.json'; os.makedirs(f'{O}/{kind}', exist_ok=True); err = ''
    if os.path.exists(f) or os.path.exists(O + '/STOP'): return 0
    q = ASK[ask] + END + '\n\n'.join(f'n {i}: {t}' for i, (_, t) in enumerate(B, 1)); spent = 0
    for _ in range(3):
        try:
            a, usd = r.call(q, 'low'); spent += usd; a = {int(x['n']): x for x in a}; assert set(a) == set(range(1, len(B) + 1)), 'lines missing'
            assert all(SHAPE[ask] <= set(x) for x in a.values()), 'a field missing'
            if ask == 'curios': assert all(len(a[i]['skills']) == t.count(' | ') - 2 for i, (_, t) in enumerate(B, 1)), 'skills missing'
            json.dump([dict(id=k, **{y: z for y, z in fix(a[i]).items() if y != 'n'}) for i, (k, _) in enumerate(B, 1)], open(f, 'w'), ensure_ascii=False, indent=0); return spent
        except Exception as e: err = f'{type(e).__name__} {e}'[:160]; time.sleep(5)
    print(kind, n, 'FAILED', err, flush=True); return spent
if __name__ == '__main__':
    T = things(); J = []
    for kind, (ask, size, X) in T.items():
        assert len({k for k, _ in X}) == len(X), kind; X = sorted(X); random.Random(7).shuffle(X); c = [(kind, ask, n, X[i:i + size]) for n, i in enumerate(range(0, len(X), size))]; J.append(c); print(f'{kind:12} {len(X):5} things {len(c):4} calls, there {sum(os.path.exists(f"{O}/{kind}/{n:03d}.json") for _, _, n, _ in c)}, a question of {len(ASK[ask].split())} words', flush=True)
    if MODE == 'try': J = [c[:1] for c in J]
    if MODE == 'first': J = [c[:max(1, len(c) // 10)] for c in J]
    J = [j for c in J for j in c if not os.path.exists(f'{O}/{j[0]}/{j[2]:03d}.json')]; random.Random(1).shuffle(J); t = time.time(); usd = 0
    if MODE != 'count':
        with cf.ThreadPoolExecutor(int(os.environ.get('SLOTS', 5))) as ex:
            for n, u in enumerate(ex.map(go, J), 1):
                usd += u
                if n % 25 == 0 or n == len(J): print(f'{n} of {len(J)} calls, {time.time() - t:.0f} s, {usd:.2f} USD', flush=True)
        print('mended or dropped:', odd.most_common(25))
