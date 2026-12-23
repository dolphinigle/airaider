"""E-0625: the dragonkin men's heads, varied (the designer: "way too many have water dragon ears i think? pls check. the dragon features should vary more? (males only)").
  plan          one Opus medium call a kind sees the whole table side by side and gives each man his dragon head  -> plan-KIND.json {id: head}
  write         Opus low, 26 a call: the table's "face", the splash "look" and any portrait that named a changed part  -> written-KIND.json
  extras        one Opus medium call a kind: who is a predator dinosaur, which odd heads turn cool, who has wings; the women's wings too  -> extras-KIND.json, wings-woman-KIND.json
  rewrite       write again for the men whose head changed
  trex          the other dinosaurs become dragons again
  horns, lines  every odd pair of horns made natural, then the lines written again
  dragon merc|thrall   goat-like horns become dragon horns (then lines, save)
  snouts, snoutlines merc|thrall   only the hooked snouts and the fossil digger's change, varied
  save          into the table's rows and E-0620's batches
  count         the shares, from the plan"""
import collections, concurrent.futures as cf, glob, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); A = sys.argv; W = glob.glob(H + '/../E-0620-*')[0]; ROWS = sorted(glob.glob(H + '/../E-0564-*/tables/dragonkin-man/rows/*.json'))
sys.argv = ['x', 'dragonkin-man', 'merc']; sys.path.insert(0, W); import write as w; P = w.P; sys.argv = A
R = {x['id']: x for f in ROWS for x in json.load(open(f))}; L = {k: {x['id']: x for f in glob.glob(f'{W}/dragonkin-man-{k}/batches/*.json') for x in json.load(open(f))} for k in ('merc', 'thrall')}
hair = lambda x: not re.search(r'no (?:head )?hair', x['face'], re.I)
ONLY = set()
GUIDE = '''A guide, close to it rather than exact, out of every 100 men:
- Horns: one matched pair of DRAGON horns in ONE clean line, never weird and never a goat's: smooth, tapering to a sharp point, raked back from the brow or the back of the skull. They differ by length, thickness, angle, straight or gently curved, finish, colour and tips. A few bull horns, antlers and rams, as given.
- Crown: about half bare and smooth. The others: a row of spines, a tall sail, overlapping bony plates, a knobbly ridge, a soft feathery crest (two or three). A man marked HAIR keeps his hair, and nothing else goes on his crown.
- Sides of the head: about 75 bare and smooth, with no ears at all. About 10 small pointed scaled ears, about 10 spikes or a bony guard on the cheeks, at most 5 fins or frills, only for a man of water, wind or soft manners.
- Snout: varied, as given: square like a crocodile's, broad and rounded like a lizard's, short and blunt, long and straight, narrow. Never hooked, never a beak.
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
                none = 'no ears' in z['sides']; assert re.search('horn|antler', x['face']) and re.search('horn|antler', x['look']) and len(x['look'].split()) <= 50 and len(x['faces']) == 4, (x['id'], len(x['look'].split()))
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
ODD = r"forward|sideways|cross|fork|prong|zigzag|crown|\\bring of|fan\\b|fanned|halo|\\bS-|double|hook|droop|down\\b|downward|inward|corkscrew|twist|spiral up|spire|spike|torch|blade|needle|coral|hang|two pairs|three pairs|four|five|smaller pair|nose|brow horn|stub|sawn|filed|wav|flame|sun rays|wide open|flat|like (?!a? ?(?:ram|bull|ibex|gazelle|stag|ox|bison|buffalo|mouflon|kudu|oryx|aurochs|antelope)|(?:a )?bull's)"
KEEP = ('single-weapon-2', 'frost-1', 'thrall-artistry-3')  # seen and liked
def horns():
    """the designer, 2026-12-23: "in general dont make them have weird horns", "like the tonic brewer horns is also weird": one Opus medium call a kind gives every odd pair a clean natural one; then the lines are written again"""
    global ONLY
    def one(k):
        Z = json.load(open(f'{H}/plan-{k}.json')); D = [z for z in Z if z['horns'] != 'no horns']; bad = [z['id'] for z in D if z['id'] not in KEEP and re.search(ODD, z['horns'], re.I)]
        s = f'''You are the character designer of {P.WORLD}. Below are the horns of {len(D)} grown dragonkin men, handsome anthro dragons. The players find many of these horns weird, and a handsome head is spoiled by weird horns. Give every man marked CHANGE a pair that looks natural and strong at first sight; and any other man too, if his horns are odd.
A good pair: two matching horns growing from the top of the head, of ONE natural shape in ONE clean curve:
- swept back, short, long, thin or heavy (about half of all men);
- ram horns, one curl beside the head (about 15 in 100);
- ibex, gazelle or antelope horns rising and arching back (about 15);
- bull or bison horns curving out and up (about 12);
- stag antlers (about 4); one horn of a plain pair snapped short (about 4, for a veteran).
Never: pointing forward, sideways or down; changing direction; hooked, forked, crossing, wavy, zigzag, twisted or drooping; more than one pair; a crown, fan, ring or halo; stubs; the shape of a thing (no "like ...", except an animal's own horns).
Men differ by thickness, length, ridges or smoothness, matt, polished or stone-like, the colour, dark or pale tips, a gold cap or band on a few. Keep his horn colour, and decoration that suits him.
Reply with one JSON object per man who changes, each on one line: {{"id", "horns": 4 to 9 words}}.'''
        m = '\n'.join(f"{z['id']} | {R[z['id']]['name']} | {R[z['id']]['body']} | {z['horns']}{' | CHANGE' if z['id'] in bad else ''}" for z in D if z['id'] not in KEEP)
        def go():
            r = P.lastjson(P.ask(s, m, effort='medium', writes=False)[0], None) if False else [json.loads(q.rstrip(',')) for q in re.findall(r'^\s*(\{.*\},?)\s*$', P.ask(s, m, effort='medium', writes=False)[0], re.M)]
            n = {x['id']: x['horns'] for x in r}; assert set(bad) <= set(n), len(set(bad) - set(n)); w_ = [(i, h) for i, h in n.items() if re.search(ODD, h, re.I)]; assert len(w_) <= 3, w_[:6]; return {i: h for i, h in n.items() if i in {z['id'] for z in D}}
        n = P.tries(go, f'horns {k} {len(bad)}')
        for z in Z:
            if z['id'] in n: z['horns'] = n[z['id']]
        json.dump(Z, open(f'{H}/plan-{k}.json', 'w'), indent=0, ensure_ascii=False); E_ = json.load(open(f'{H}/extras-{k}.json'))
        for x in E_:
            if x['id'] in n and x['head']: x['head']['horns'] = n[x['id']]
        json.dump(E_, open(f'{H}/extras-{k}.json', 'w'), indent=0, ensure_ascii=False)
        json.dump(sorted(n), open(f'{H}/raw/horns-changed-{k}.json', 'w')); print(k, 'changed', len(n), 'of', len(D), '| still odd', [(z['id'], z['horns']) for z in Z if z['id'] not in KEEP and re.search(ODD, z['horns'].replace('no horns', ''), re.I)], flush=True)
        # what stands now is the start, so nothing fixed since goes back
        json.dump([dict(id=z['id'], face=R[z['id']]['face'], look=L[k][z['id']]['look'].split('; wings: ')[0], faces=L[k][z['id']]['faces']) for z in Z], open(f'{H}/written-{k}.json', 'w'), indent=0, ensure_ascii=False)
    with cf.ThreadPoolExecutor(2) as e: list(e.map(one, ('merc', 'thrall')))
GOAT = r"\bram\b|\bram-|mouflon|ibex|gazelle|antelope|oryx|kudu|goat|curl|spiral|ridge|ringed|\brings?\b"
def dragon():
    """the designer, 2026-12-23: "dragonkin: way too many have that goat like horns", "thats not very dragon-ey": one Opus medium call a kind; then `lines` and `save`"""
    k = A[2]; Z = json.load(open(f'{H}/plan-{k}.json')); few = max(2, round(len(Z) / 40))
    bad = [z['id'] for z in Z if z['horns'] != 'no horns' and z['id'] not in KEEP and re.search(GOAT, z['horns'], re.I) and not re.search(r'antler|bull|bison|buffalo|aurochs|yak|\box\b', z['horns'])]
    s = f'''You are the character designer of {P.WORLD}. Below are {len(bad)} grown dragonkin men, handsome anthro dragons, whose horns look like a goat's or a ram's. That is not dragon-like. Give each a pair of true DRAGON horns, as on the great dragons of fantasy art: smooth and hard, thick at the base, tapering to a sharp point, raked back from the brow or the back of the skull.
They vary, and no two men have the same:
- line: dead straight and raked back; one long gentle curve like a sabre; low and close along the skull; raised high and swept back; short, stout and sharp;
- weight: slender, strong, massive;
- finish: polished like obsidian, matt, scaled over the base, keen-edged, faceted, weathered and scarred;
- colour: his old horn colour, now and then darkening or paling to the tips, a glow deep inside for a man of magic; keep decoration that suits him (a gold cap, a band, a ribbon).
Always one matched pair in one clean line. Never curled, coiled, ridged, ringed, wavy, hooked, forked, or pointing forward or sideways, and never an animal's name.
At most {few} of them, big old brawlers or herders it truly suits, may keep heavy ram horns.
Reply with one JSON object per man, in this order, each on one line: {{"id", "horns": 5 to 10 words, with "dragon horns" in it unless he keeps ram horns}}.'''
    m = '\n'.join(f"{z['id']} | {R[z['id']]['name']} | {R[z['id']]['body']} | {z['horns']}" for z in Z if z['id'] in bad)
    def go():
        n = {x['id']: x['horns'] for x in (json.loads(q.rstrip(',')) for q in re.findall(r'^\s*(\{.*\},?)\s*$', P.ask(s, m, effort='medium', writes=False)[0], re.M))}; assert set(n) == set(bad), (len(n), len(bad))
        ram = [i for i, h in n.items() if re.search(r'\bram\b', h)]; assert len(ram) <= few, ram; w_ = [h for i, h in n.items() if i not in ram and ('dragon horns' not in h or re.search(GOAT + '|forward|sideways|hook|fork|wav|twist', h, re.I))]; assert not w_, w_[:5]; return n
    n = P.tries(go, f'dragon {k} {len(bad)}')
    for z in Z: z['horns'] = n.get(z['id'], z['horns'])
    json.dump(Z, open(f'{H}/plan-{k}.json', 'w'), indent=0, ensure_ascii=False); E_ = json.load(open(f'{H}/extras-{k}.json'))
    for x in E_:
        if x['id'] in n and x['head']: x['head']['horns'] = n[x['id']]
    json.dump(E_, open(f'{H}/extras-{k}.json', 'w'), indent=0, ensure_ascii=False); json.dump(sorted(n), open(f'{H}/raw/horns-changed-{k}.json', 'w'))
    json.dump([dict(id=z['id'], face=R[z['id']]['face'], look=L[k][z['id']]['look'].split('; wings: ')[0], faces=L[k][z['id']]['faces']) for z in Z], open(f'{H}/written-{k}.json', 'w'), indent=0, ensure_ascii=False)
    print(k, 'changed', len(n), 'of', len(Z), '|', ' / '.join(n.values()), flush=True)
def lines():
    global ONLY
    for k in A[2:] or ('merc', 'thrall'): ONLY = set(json.load(open(f'{H}/raw/horns-changed-{k}.json'))); write(k, 'dragon')
BEAK = r"hook|beak|hawk|eagle|raptor|falcon"
def snouts():
    """the designer, 2026-12-23: "tonic brewer snout looks like beak, beak is bacd", "fossil digger snout is very weird too", "vary the snout to some extent", "the other snouts are fine too, im pointing the ones that are not fine": only the hooked snouts and the fossil digger's change"""
    def one(k):
        Z = json.load(open(f'{H}/plan-{k}.json')); D = [z for z in Z if z['horns'] != 'no horns']
        bad = [z['id'] for z in D if z['id'] not in KEEP and (re.search(BEAK, z['snout'], re.I) or z['id'] == 'thrall-lore-1')]
        s = f'''You are the character designer of {P.WORLD}. Below are the snouts of {len(D)} grown dragonkin men, handsome anthro dragons, with their builds. Most are good and stay. The men marked CHANGE have a hooked snout, which is drawn as a bird's beak, or one that came out odd.
Give each of them a new snout that suits him and his build, and keep them varied, no kind on more than a quarter of them: massive and square like a crocodile's; broad and rounded like a big lizard's; short, broad and blunt; long, straight and strong; deep and heavy-jawed; medium and smooth; slim and straight on a lighter man. Keep what is good in his old one (long, short, heavy, slim) and drop the hook. Never hooked, beaked, or like a bird's.
Reply with one JSON object per man marked CHANGE, in this order, each on one line: {{"id", "snout": 3 to 7 words}}.'''
        m = '\n'.join(f"{z['id']} | {R[z['id']]['name']} | {R[z['id']]['body']} | {z['snout']}{' | CHANGE' if z['id'] in bad else ''}" for z in D)
        def go():
            r = [json.loads(q.rstrip(',')) for q in re.findall(r'^\s*(\{.*\},?)\s*$', P.ask(s, m, effort='medium', writes=False)[0], re.M)]; n = {x['id']: x['snout'] for x in r}
            assert set(bad) == set(n), (len(bad), len(n)); w_ = [h for h in n.values() if re.search(BEAK, h, re.I)]; assert not w_, w_[:5]; return n
        n = P.tries(go, f'snouts {k} {len(bad)}')
        for z in Z:
            if z['id'] in n: z['snout'] = n[z['id']]
        json.dump(Z, open(f'{H}/plan-{k}.json', 'w'), indent=0, ensure_ascii=False); E_ = json.load(open(f'{H}/extras-{k}.json'))
        for x in E_:
            if x['id'] in n and x['head']: x['head']['snout'] = n[x['id']]
        json.dump(E_, open(f'{H}/extras-{k}.json', 'w'), indent=0, ensure_ascii=False); c = f'{H}/raw/snouts-changed-{k}.json'; json.dump(sorted(set(n) | set(json.load(open(c)) if os.path.exists(c) else [])), open(c, 'w'))
        print(k, 'changed', len(n), 'of', len(D), '|', sum(bool(re.search('square|croc|heavy|massive|deep', z['snout'])) for z in D), 'heavy now |', ' / '.join(n.values()), flush=True)
        json.dump([dict(id=z['id'], face=R[z['id']]['face'], look=L[k][z['id']]['look'].split('; wings: ')[0], faces=L[k][z['id']]['faces']) for z in Z], open(f'{H}/written-{k}.json', 'w'), indent=0, ensure_ascii=False)
    one(A[2])
def snoutlines():
    global ONLY
    k = A[2]; ONLY = set(json.load(open(f'{H}/raw/snouts-changed-{k}.json'))); write(k, 'beak')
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
