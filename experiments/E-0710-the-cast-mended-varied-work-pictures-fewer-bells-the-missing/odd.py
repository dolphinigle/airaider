"""The six odd trades down to 10 each, and the real bells out of the hands of the rest.  python3 -B odd.py trades | bells   -> trades.json, bells.json"""
from cast import *
SY = 'You mend the cast of a medieval-fantasy mercenary-company game: hundreds of finished characters, mercs and thralls (captives who fight or work), each with a body, a face, a temper and a skill that stay as they are.'
BELL = re.compile(r"\b(?:hand|cow|door|sleigh|jingle|temple)?-?bells?(?! ?-?(?:shaped|sleeved?|bottom|muzzled?|guard|mouthed|flowers?|jar))\b|\bchimes?\b|\bgongs?\b", re.I); HELD = ('name', 'twist', 'kit', 'variant', 'keepsake', 'jobPiece', 'work', 'before')
def show(k): r = R[k]; return json.dumps({'id': k[1], 'sheet': 'drawn' if drawn(k) else 'splash drawn' if splashed(k) else 'nothing drawn', 'name': r['name'], 'temper': r['archetypeFamily'], 'body': r['body'], 'skill': r['job'].split(' (')[0], 'who': r['twist'], 'gear': r['kit'], 'variant': r.get('variant', ''), **({'old life': r.get('before', ''), 'keepsake': r.get('keepsake', '')} if r['kind'] == 'thrall' else {}), 'clothes': r['clothes'][:160]}, ensure_ascii=False)
def run(msg, ids, want, name, need):
    def go():
        q = [json.loads(l) for l in P.ask(SY, msg, effort='medium', writes=False)[0].split('\n') if l.strip().startswith('{')]; assert {x['id'] for x in q} <= ids and len({x['id'] for x in q}) >= need, (len(q), need, [x['id'] for x in q if x['id'] not in ids][:3]); return q
    return P.tries(go, name)
if ARG[:1] == ['trades']:
    G = odd(); ids = {k[1] for I, n in G.values() for k in I}; C = [o['occ'] + ' ' + str(len(o['ids'])) for o in O if o['kind'] == 'ordinary']; casted = {x['id'] for x in J(ME + '/cast.json')} if os.path.exists(ME + '/cast.json') else set()
    msg = '\n\n'.join(f'## {o}: {len(I)} people, {n} must get another trade\n' + '\n'.join(show(k) for k in I) for o, (I, n) in G.items()) + f'''\n\nThere are too many people of these six trades; ten of each stay. Choose who stays: the best and most different ones, and whoever has a sheet drawn if you can. Whoever is no such person at all (a wrong count) stays as they are too and is not counted.
Everybody else gets ANOTHER trade that suits their temper, body, people and the same skill or fighting style, so natural that nobody would guess they ever had another one. Plain trades, the kind a company, a castle, a farm, a temple or a town is full of; never one of the six again, and nothing with a bell, bees, honey, puppets, lamps, graves or juggling. These trades exist already, with how many people: {', '.join(C)}. Spread the new ones; no trade more than twice.
Reply with one JSON object on ONE line for each person who changes, trade after trade: {{"id": "...", "was": "bell-ringer", "trade": "the new trade, 1 to 3 words", "becomes": "the new person in one plain sentence, 12 to 25 words, the way the 'who' lines are written"}}.'''
    q = run(msg, ids, 58, 'trades', 52); json.dump(q, open(ME + '/trades.json', 'w'), indent=0, ensure_ascii=False)
    print(collections.Counter(x['was'] for x in q)); [print(x['id'], '|', x['was'], '->', x['trade'], '|', x['becomes']) for x in q]
if ARG[:1] == ['bells']:
    t = {x['id'] for x in J(ME + '/trades.json')} | {x['id'] for x in J(ME + '/cast.json')}; keepers = {k[1] for k in odd()['bell-ringer'][0]}
    L = [k for k in sorted(R) if k[1] not in t and k[1] not in keepers and any(isinstance(R[k].get(f), str) and BELL.search(R[k][f]) for f in HELD)]; print(len(L), 'hold or live by a bell', sum(map(drawn, L)), 'sheets drawn')
    B = [L[i::2] for i in range(2)] if len(L) > 70 else [L]
    def go(z):
        i, b = z; msg = '\n'.join(show(k) for k in b) + '\n\nToo many people in the cast have a bell, a chime or a gong. Each of these people has one in their gear, trade or keepsake. Give each ANOTHER thing in its place that does the same for them: it suits their trade, temper and fighting style, a player sees it at a glance, and it is as fine as the bell was (a staff topped with a ram skull, a rattle of shells, a horn, a brass censer...). The people here differ from each other: no thing comes more than twice. If the whole trade was about bells, change the trade in the same spirit. No candles, lanterns, puppets, flowers, cats or coins.\nReply with one JSON object on ONE line for each person, in this order: {"id": "...", "instead": "the new thing in 3 to 10 words", "who": "their \'who\' sentence, mended, or the same if no bell stood in it"}.'
        return run(msg, {k[1] for k in b}, len(b), f'bells {i}', len(b) - 1)
    with cf.ThreadPoolExecutor(2) as ex: q = [x for r in ex.map(go, enumerate(B)) for x in r]
    json.dump(q, open(ME + '/bells.json', 'w'), indent=0, ensure_ascii=False); [print(x['id'], '|', x['instead'], '|', x['who']) for x in q]
