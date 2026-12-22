"""E-0625: the dragonkin men's heads, varied (the designer: "way too many have water dragon ears i think? pls check. the dragon features should vary more? (males only)").
  plan          one Opus medium call a kind sees the whole table side by side and gives each man his dragon head  -> plan-KIND.json {id: head}
  write         Opus low, 26 a call: the table's "face", the splash "look" and any portrait that named a changed part  -> written-KIND.json
  extras        one Opus medium call a kind: who is a predator dinosaur, which odd heads turn cool, who has wings; the women's wings too  -> extras-KIND.json, wings-woman-KIND.json
  rewrite       write again for the men whose head changed
  trex          the other dinosaurs become dragons again
  save          into the table's rows and E-0620's batches
  count         the shares, from the plan"""
import collections, concurrent.futures as cf, glob, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); A = sys.argv; W = glob.glob(H + '/../E-0620-*')[0]; ROWS = sorted(glob.glob(H + '/../E-0564-*/tables/dragonkin-man/rows/*.json'))
sys.argv = ['x', 'dragonkin-man', 'merc']; sys.path.insert(0, W); import write as w; P = w.P; sys.argv = A
R = {x['id']: x for f in ROWS for x in json.load(open(f))}; L = {k: {x['id']: x for f in glob.glob(f'{W}/dragonkin-man-{k}/batches/*.json') for x in json.load(open(f))} for k in ('merc', 'thrall')}
hair = lambda x: not re.search(r'no (?:head )?hair', x['face'], re.I)
ONLY = set()
GUIDE = '''A guide, close to it rather than exact, out of every 100 men:
- Horns: everyone has horns, and they are the first thing that tells two dragons apart. Swept back in a plain curve: at most 20. The others share many shapes: ram curls, straight up like spears, forward like a bull's, wide like an ox's, branched like a stag's, corkscrewed, thin and needle-like, one single horn on the nose, a pair on the brow and a pair behind, a ring of small horns like a crown, thick stubs, one broken short, a heavy ridged pair hugging the skull. Invent more.
- Crown: about half bare and smooth. The others: a row of spines, a tall sail, overlapping bony plates, a knobbly ridge, a soft feathery crest (two or three). A man marked HAIR keeps his hair, and nothing else goes on his crown.
- Sides of the head: about 75 bare and smooth, with no ears at all. About 10 small pointed scaled ears, about 10 spikes or a bony guard on the cheeks, at most 5 fins or frills, only for a man of water, wind or soft manners.
- Snout: short and broad, long and narrow, wedge-shaped like a viper's, heavy and square like a crocodile's, hooked at the tip like a hawk's beak, straight and noble like a horse's. None for more than 30.
- Jaw: about half plain. The others: a beard of short spines, long trailing whiskers, two lower fangs that show over the lip, a jagged jawline, a heavy chin.
- Scales: about a third have a pattern in the colours he already has: bands, spots, stripes, a dark mask round the eyes, a pale blaze down the snout, plates like armour, a crackle like dry earth.'''
def plan(k):
    X = [x for x in R.values() if x['kind'] == k]
    s = f'''You are the character designer of {P.WORLD}. These are all {len(X)} dragonkin {'mercenaries' if k == 'merc' else 'thralls'}, every one a grown man and a fully scaled anthro dragon with a handsome, strong, masculine face. Almost all were given the same head: two horns swept back and nothing more, and a painter then adds the same fins to everyone. Give each man his own dragon head, so that in a roster of small portraits no two look like brothers.
Choose from who he is: a brawler, a scholar, a swindler and a saint are not the same kind of dragon. Plan the whole table side by side; men of the same job, listed together, differ most of all.
{GUIDE}
Few parts, boldly different: one or two strong features a man, the rest plain. Handsome always, never a monster. Keep his scale colours, eyes, hair and marks as they are; keep a feature his story or kit names.
Reply with one JSON object per man, in this order, each on one line: {{"id", "horns": 3 to 8 words, "crown": 1 to 7 words or "smooth" or "hair", "sides": "smooth, no ears" or 2 to 6 words, "snout": 2 to 6 words, "jaw": "plain" or 2 to 6 words, "scales": "plain" or 2 to 7 words}}.'''
    m = '\n'.join(f"{x['id']} | {x['name']} | {x['archetypeFamily']}; {x['twist']} | {x['body']}, {'HAIR' if hair(x) else 'no hair'} | {x['face']}" + (f" | mark: {x['mark']}" if x.get('mark') else '') for x in X)
    def go():
        a = P.ask(s, m, effort='medium', writes=False)[0]; r = [json.loads(q.rstrip(',')) for q in re.findall(r'^\s*(\{.*\},?)\s*$', a, re.M)]; assert [x['id'] for x in r] == [x['id'] for x in X], (len(r), len(X)); assert all(set(x) == {'id', 'horns', 'crown', 'sides', 'snout', 'jaw', 'scales'} for x in r); return r
    r = P.tries(go, 'plan ' + k); json.dump(r, open(f'{H}/plan-{k}.json', 'w'), indent=0, ensure_ascii=False); print(k, len(r), flush=True)
def count():
    for k in ('merc', 'thrall'):
        r = json.load(open(f'{H}/plan-{k}.json')); n = len(r); q = lambda f, p: sum(bool(re.search(p, x[f], re.I)) for x in r)
        print(k, n, '| swept back', q('horns', r'swept|back'), '| same horns twice', [z for z in collections.Counter(x['horns'].lower() for x in r).most_common(4) if z[1] > 1], '| crown smooth', q('crown', '^smooth'), 'hair', q('crown', 'hair'), 'was', sum(hair(R[x['id']]) for x in r), '| sides none', q('sides', 'no ears'), 'fins', q('sides', 'fin|frill|web'), 'ears', q('sides', r'\bears?\b') - q('sides', 'no ears'), '| jaw plain', q('jaw', '^plain'), '| pattern', n - q('scales', '^plain'))
        print('  snouts', collections.Counter(next((p for p in ('short', 'long', 'wedge', 'square', 'hook', 'straight') if p in x['snout'].lower()), 'other') for x in r).most_common()); print('  horn words', collections.Counter(z for x in r for z in set(re.findall(r'[a-z]{4,}', x['horns'].lower()))).most_common(25))
        t = collections.Counter((x['horns'].split()[-1], x['snout'], x['sides'], x['crown']) for x in r); print('  most repeated head', t.most_common(2))
def write(k, tag=''):
    Z = [z for z in json.load(open(f'{H}/plan-{k}.json')) if not ONLY or z['id'] in ONLY]; B = [Z[n::-(-len(Z) // 26)] for n in range(-(-len(Z) // 26))]
    s = f'''You edit the finished characters of {P.WORLD}: dragonkin men, fully scaled anthro dragons, all grown and handsome. Each was given a new dragon head ("head"). Write it into his lines; everything else about him stays as it is.
- "face": his table line, the same kind of sentence and length as the old one. The same scale colours, eyes, age, brow, expression, hair and marks, word for word where you can, with the horns, crown, sides, snout, jaw and scale pattern of the new head. Old horns, crests, fins, frills, ears, whiskers, spines and snout shapes that are not in the new head go. Without hair it still says "no head hair". A man whose sides are "smooth, no ears" has "smooth sides to his head, no ears".
- A head whose snout names a dinosaur: he is a dinosaur-headed dragonkin; "face" and "look" name the dinosaur ("a tyrannosaurus rex head with a massive snout"), and say "no horns" when he has none.
- "look": the painter's line, read after "a fully scaled anthro dragon:", under 32 words. The horns and the one or two boldest features come FIRST, in plain words a painter cannot mistake, then the snout, then the scale colours, hair or "no hair", eyes, and his bold mark if the old line had one. "smooth head with no ears" when he has none.
- "faces": his four portraits, neutral, happy, angry, shocked. Copy them exactly, and change only words that name a part he no longer has (an ear, fin, frill or crest that moved); then say the same feeling with eyes, brow, jaw, fangs, nostrils or the tilt of the head, 3 to 6 words.
Reply with one JSON object per man, in this order, each on one line: {{"id", "face", "look", "faces"}}.'''
    def one(b):
        def go():
            r = P.lastjson(P.ask(s, '\n'.join(json.dumps(dict(id=z['id'], name=R[z['id']]['name'], head={f: v for f, v in z.items() if f != 'id'}, face=R[z['id']]['face'], look=L[k][z['id']]['look'], faces=L[k][z['id']]['faces']), ensure_ascii=False) for z in b), effort='low', writes=False)[0], len(b)); assert [x['id'] for x in r] == [z['id'] for z in b], 'ids'
            for x, z in zip(r, b):
                none = 'no ears' in z['sides']; assert re.search('horn|antler', x['face']) and re.search('horn|antler', x['look']) and len(x['look'].split()) <= 36 and len(x['faces']) == 4, (x['id'], len(x['look'].split()))
                assert hair(x) == hair(R[z['id']]), (x['id'], 'hair'); t = (x['face'] + x['look']).replace('no ears', '').replace('without ears', '').replace('ear holes', ''); assert not (none and re.search(r'\bfins?\b|frill|\bears?\b(?! ring)', t)), (x['id'], 'ears', re.findall(r'.{0,30}(?:fin|frill|ears?)\b.{0,20}', t)); assert not (none and re.search(r'\bfins?\b|frill|\bears?\b', ' '.join(x['faces']))), (x['id'], x['faces'])
            return r
        f = f'{H}/raw/w{tag}-{k}-{len(ONLY)}-{b[0]["id"]}.json'
        if os.path.exists(f): return json.load(open(f))
        r = P.tries(go, f'write {k}'); json.dump(r, open(f, 'w'), ensure_ascii=False); return r
    with cf.ThreadPoolExecutor(5) as e: r = [x for b in e.map(one, B) for x in b]
    if ONLY: new = {x['id']: x for x in r}; r = [new.get(x['id'], x) for x in json.load(open(f'{H}/written-{k}.json'))]
    json.dump(r, open(f'{H}/written-{k}.json', 'w'), indent=0, ensure_ascii=False); print(k, 'written', len(r), flush=True)
DINO = 'a tyrannosaurus rex, a raptor, an allosaurus, a giganotosaurus, a carnotaurus, a spinosaurus'
WINGS = '''about 16 in 100 have wings; whoever it suits by who they are (a champion, a storm mage, a fallen noble, a lookout, a braggart), spread over the jobs, fighters and workers alike. Their wings are of different kinds: broad leathery bat wings, long narrow gliding wings, tattered old ones, small neat ones, feathered or finned ones for one or two, in the colours of their scales. "wings" is one phrase of 5 to 12 words for the painter that says kind, colour and what they do in this pose, half of them spread and half folded ("huge black leathery wings spread wide behind him"). The pose stays as it is, so they never hold or carry anything.'''
def extras(j):
    k, g = j; man = g == 'man'
    if man: X = R; LL = L[k]; Z = {z['id']: z for z in json.load(open(f'{H}/plan-{k}.json'))}
    else: X = {x['id']: x for f in glob.glob(H + '/../E-0564-*/tables/dragonkin-woman/rows/*.json') for x in json.load(open(f))}; LL = {x['id']: x for f in glob.glob(f'{W}/dragonkin-woman-{k}/batches/*.json') for x in json.load(open(f))}
    n = len(LL); s = f'You are the character designer of {P.WORLD}. These are all {n} dragonkin {"men" if man else "women"} who are {"mercenaries" if k == "merc" else "thralls"}, all grown adults' + (', fully scaled anthro dragons, each with his dragon head planned.\n' if man else ', human-skinned with dragon horns and a tail.\n')
    if man: s += f'''1. DINOSAURS: about {round(n / 10)} of them become men with the head of a great predator dinosaur instead of a dragon: only {DINO}. No other kind, never one with an odd head (no duckbill, dome, beak or neck frill). Whoever it suits, by who he is, not only brawlers; share the kinds evenly and keep two of a kind far apart in job, build and manner. A man marked HAIR stays a dragon. His head: "horns" says "no horns" (a carnotaurus: "two short thick horns over the brows"), "snout" is the dinosaur's and names it ("a massive tyrannosaurus snout with big teeth"), "crown" smooth or a low ridge, "sides" "smooth, no ears", jaw and scales as suits him. Handsome and fearsome, never clumsy.
2. ODD HEADS: a dragon head that would look silly or strange and not cool or handsome (horns like a household thing, a joke shape, horns pointing in different ways) gets a cool one, with horns unlike the others. Leave every cool one.
3. WINGS: {WINGS} Few dinosaurs or none.
Reply with one JSON object per man who changes, each on one line, and nothing for the others: {{"id", "dino": the kind or "", "head": null or {{"horns", "crown", "sides", "snout", "jaw", "scales"}} in full, "wings": the phrase or ""}}.'''
    else: s += f'WINGS: {WINGS.replace("behind him", "behind her")} She keeps her human skin, horns and tail.\nReply with one JSON object per woman who gets wings, each on one line: {{"id", "wings"}}.'
    def line(i):
        x = X[i]; l = LL[i]; h = ' | head: ' + '; '.join(v for f, v in Z[i].items() if f != 'id') + (' | HAIR' if hair(x) else '') if man else ''
        return f"{i} | {x['name']} | {x['twist']} | {x['body']} | {l['look']}{h} | wears {l['out']} | {l['pose']}"
    def go():
        a = P.ask(s, '\n'.join(map(line, LL)), effort='medium', writes=False)[0]; r = [json.loads(q.rstrip(',')) for q in re.findall(r'^\s*(\{.*\},?)\s*$', a, re.M)]; assert r and len({x['id'] for x in r}) == len(r) and all(x['id'] in LL for x in r), len(r)
        w_ = [x for x in r if x['wings']]; assert .10 * n < len(w_) < .24 * n and all('wing' in x['wings'] for x in w_), len(w_)
        if man:
            d = [x for x in r if x['dino']]; assert .06 * n < len(d) < .15 * n and all(x['head'] and not hair(R[x['id']]) and re.search('tyranno|t-rex|raptor|allosaur|giganoto|carnotaur|spinosaur', x['dino'], re.I) for x in d), len(d)
            assert all(set(x['head']) == {'horns', 'crown', 'sides', 'snout', 'jaw', 'scales'} for x in r if x['head'])
        return r
    r = P.tries(go, f'extras {g} {k}'); json.dump(r, open(f'{H}/' + (f'extras-{k}.json' if man else f'wings-woman-{k}.json'), 'w'), indent=0, ensure_ascii=False)
    if man:
        print(k, 'dinosaurs', collections.Counter(x['dino'] for x in r if x['dino']), '| odd heads', [(Z[x['id']]['horns'], x['head']['horns']) for x in r if x['head'] and not x['dino']][:12])
    print(g, k, 'wings', sum(bool(x['wings']) for x in r), 'of', n, [x['wings'] for x in r if x['wings']][:8], flush=True)
def trex():
    """the designer, 2026-12-23: "only the trex one looks good. stick with just trex": every other dinosaur gets a dragon head again (one Opus medium call), written into the plan and the extras; then `rewrite` and `save`"""
    E_ = {k: json.load(open(f'{H}/extras-{k}.json')) for k in ('merc', 'thrall')}; Z = {k: json.load(open(f'{H}/plan-{k}.json')) for k in E_}
    X = [x['id'] for k in E_ for x in E_[k] if x['dino'] and not re.search('tyranno|t-rex', x['dino'], re.I)]; taken = [z['horns'] for k in Z for z in Z[k] if z['id'] not in X and z['horns'] != 'no horns']
    s = f'''You are the character designer of {P.WORLD}. These {len(X)} grown dragonkin men, fully scaled anthro dragons, had odd heads and each needs a new dragon head: handsome, strong, masculine, a head that players find cool and hot at first sight.
Two that the designer loves: a charcoal knight with heavy horns, the right one snapped halfway, one eye scarred shut, short jaw spines, a blunt square snout and scales crackled grey; a frost officer with flat blade-like dark horns rimmed in frost and a long hooked snout. Clear, simple, bold shapes that suit who the man is. The horns are a matched pair (or a pair with one broken), a natural shape with weight and a clean line. Nothing odd, small or comical.
{GUIDE}
No dinosaurs. None of these men has hair, so "crown" is never hair. Horns unlike each other's and unlike those already taken: {"; ".join(taken)}.
Reply with one JSON object per man, in this order, each on one line: {{"id", "horns": 3 to 8 words, "crown": 1 to 7 words or "smooth", "sides": "smooth, no ears" or 2 to 6 words, "snout": 2 to 6 words, "jaw": "plain" or 2 to 6 words, "scales": "plain" or 2 to 7 words}}.'''
    def old(x): return re.sub(r'(?i)tyrannosaurus|raptor|allosaurus|giganotosaurus|carnotaurus|spinosaurus|dinosaur', '', x)
    m = '\n'.join(f"{i} | {R[i]['name']} | {R[i]['twist']} | {R[i]['personality']} | {R[i]['body']} | colours, eyes and marks: {old(R[i]['face'])}" for i in X)
    def go():
        r = P.lastjson(P.ask(s, m, effort='medium', writes=False)[0], len(X)); assert [x['id'] for x in r] == X and all(set(x) == {'id', 'horns', 'crown', 'sides', 'snout', 'jaw', 'scales'} and 'hair' not in x['crown'] and 'saur' not in json.dumps(x) and 'raptor' not in json.dumps(x) for x in r); return {x['id']: {f: v for f, v in x.items() if f != 'id'} for x in r}
    n = P.tries(go, f'trex {len(X)}')
    for k in E_:
        for x in E_[k]:
            if x['id'] in n: x['dino'], x['head'] = '', n[x['id']]
        json.dump(E_[k], open(f'{H}/extras-{k}.json', 'w'), indent=0, ensure_ascii=False)
        Z[k] = [{'id': z['id']} | n.get(z['id'], {f: v for f, v in z.items() if f != 'id'}) for z in Z[k]]; json.dump(Z[k], open(f'{H}/plan-{k}.json', 'w'), indent=0, ensure_ascii=False)
    for k in E_:
        global ONLY; ONLY = {x['id'] for x in E_[k] if x['id'] in n}; write(k, 'trex')
    for i, h in n.items(): print(i, '|', R[i]['name'], '|', ' | '.join(h.values()))
def rewrite():
    global ONLY
    for k in ('merc', 'thrall'):
        E_ = {x['id']: x for x in json.load(open(f'{H}/extras-{k}.json')) if x['head']}; Z = json.load(open(f'{H}/plan-{k}.json')); Z = [{'id': z['id']} | (E_[z['id']]['head'] if z['id'] in E_ else {f: v for f, v in z.items() if f != 'id'}) for z in Z]
        json.dump(Z, open(f'{H}/plan-{k}.json', 'w'), indent=0, ensure_ascii=False); ONLY = set(E_); write(k)
def save():
    """face, look, faces and wings into the rows (E-0564) and the splash lines (E-0620); safe to run twice"""
    N = {x['id']: x for k in ('merc', 'thrall') for x in json.load(open(f'{H}/written-{k}.json'))}; dot = lambda s: s.strip().rstrip('.')
    for g in ('man', 'woman'):
        wing = {x['id']: dot(x['wings']) for k in ('merc', 'thrall') for x in json.load(open(f'{H}/' + (f'extras-{k}.json' if g == 'man' else f'wings-woman-{k}.json'))) if x['wings']}
        for f in glob.glob(H + f'/../E-0564-*/tables/dragonkin-{g}/rows/*.json'):
            raw = open(f).read(); X = json.loads(raw)
            for x in X:
                if g == 'man': x['face'] = N[x['id']]['face']
                x.pop('wings', None)
                if x['id'] in wing: x['wings'] = wing[x['id']]
            open(f, 'w').write(json.dumps(X, indent=1, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
        for f in glob.glob(f'{W}/dragonkin-{g}-*/batches/*.json'):
            X = json.load(open(f))
            for x in X:
                if g == 'man': x['look'], x['faces'] = N[x['id']]['look'], N[x['id']]['faces']
                x['look'] = dot(x['look'].split('; wings: ')[0]) + (f"; wings: {wing[x['id']]}" if x['id'] in wing else '')
            json.dump(X, open(f, 'w'), indent=1, ensure_ascii=False)
if __name__ == '__main__':
    if A[1] in ('plan', 'write'):
        with cf.ThreadPoolExecutor(2) as e: list(e.map(globals()[A[1]], ('merc', 'thrall')))
    elif A[1] == 'extras':
        with cf.ThreadPoolExecutor(4) as e: list(e.map(extras, [(k, g) for g in ('man', 'woman') for k in ('merc', 'thrall')]))
    else: globals()[A[1]]()
