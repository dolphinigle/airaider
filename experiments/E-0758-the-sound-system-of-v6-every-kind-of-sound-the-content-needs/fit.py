"""Do the closed lists hold? Fresh things (not those of wish.py), only the lists' words, "other: ..." when none fits.  python3 -B fit.py [out folder]  (resumable)"""
import json, os, random, re, sys, time, concurrent.futures as cf, collections
import wish as w, lists as L
out = sys.argv[1] if len(sys.argv) > 1 else 'fit'; W = w.H + '/raw/' + out; os.makedirs(W, exist_ok=True)
D = lambda d: '; '.join(f'{k} ({v})' for k, v in d.items()); G = 'gather: ' ; A = '\n'.join(f'  {g}: ' + ', '.join(v) for g, v in L.AMBIENCE.items())
HEAD = 'You are the sound designer of a 2D fantasy colony game, seen from the side, in painted pictures. For each numbered line pick what the player should HEAR, only with words from the lists below, written exactly. Leave a field empty when nothing would be heard: silence is a good answer. Only when no word on the list comes near, write "other: " and one to three words of your own.\n'
M = '\nMATERIAL, what it is made of: ' + D(L.M) + '.'
AN = '; ACT "animal" takes a word of the Animals in AMBIENCE as its material, a voice (laugh growl cheer gasp talk snore yawn sing sob) takes none'; ACTS = '; '.join(f"{k} ({v['hint']})" for k, v in L.ACT.items())
ON = 'the MATERIAL that is heard: what is struck, cut, poured or moved, never the tool'
ASK = {
 'attack': HEAD + 'Each line is one attack. The damage type (fire, frost ...) is added by the game on top, never say it. Fields: "start": how it leaves, from START; "blow": how it lands on the enemy, from BLOW; "touches": the MATERIAL of the very part that touches the enemy (an arrow: its metal head, a flail: its ball), empty for pure light or force; "along": a list of 0 to 2 more MATERIALs that rattle, slosh or flutter along with it.\nSTART: ' + D(L.START) + '.\nBLOW: ' + D(L.BLOW) + '.' + M,
 'body': HEAD + 'Each line is an enemy. Fields: "meets": the MATERIAL a club meets first when it strikes the chest: the armour or thick clothes if it wears them, else the body itself; "under": the MATERIAL under that, or empty; "gait": how it moves, from GAIT; "cry": its voice, one of: man, woman, ' + ', '.join(L.CRY) + ' (who looks and lives like people, vampires and witches too, is man or woman; undead is for rotting, moaning ones).\nGAIT: ' + D(L.GAIT) + '.' + M,
 'picture': HEAD + 'Each line is a picture of one of the player\'s people. Two kinds of sound are kept apart. EFFECTS are what the person does, or what happens to them. AMBIENCE is what would still be heard if they did nothing: a fire burning beside them, a pot boiling, an animal. Fields: "act": the one main thing the person does that is heard, from ACT; "on": ' + ON + '; "beside": one word of AMBIENCE for something in the picture that sounds by itself, mostly empty.\nACT: ' + ACTS + AN + '.' + M + '\nAMBIENCE:\n' + A,
 'curio': HEAD + 'Each line is a thing, animal or person in the way on a quest, what somebody does to it with one skill, and how it looks afterwards. Fields: "of": the MATERIAL it is mainly made of; "voice": for a person or animal one of: man, woman, ' + ', '.join(L.CRY) + ', else empty; "waits": what is heard from it before anybody touches it, from AMBIENCE, mostly empty; "act": the work, from ACT, "on": ' + ON + '; "works", "works on": what is heard as it gives way, from ACT and MATERIAL, never empty; "after": what is heard from it afterwards and goes on, from AMBIENCE, mostly empty.\nACT: ' + ACTS + AN + '.' + M + '\nAMBIENCE:\n' + A,
 'room': HEAD + 'Each line is a room. Fields: "step": its ground, one of: ' + ', '.join(L.GROUND) + '; "heard": a list of 0 to 3 words from AMBIENCE for what stands or lives in the room, the most telling first; no wind or echo: the whole place has those already.\nAMBIENCE:\n' + A,
 'place': HEAD + 'Each line is a whole place that the squad walks through. Fields: "air": the background that runs on, 1 or 2 words; "life": what lives or works there, heard now and then, 1 to 3 words; "far": something far off, 0 or 1 word; each a JSON list of words from AMBIENCE.\nAMBIENCE:\n' + A,
 'decoration': HEAD + 'Each line is a decoration that stands in a room. Field: "heard": a list of 0 or 1 word from AMBIENCE.\nAMBIENCE:\n' + A}
FLAT = [x for v in L.AMBIENCE.values() for x in v]
OK = {'start': L.START, 'blow': L.BLOW, 'of': L.M, 'touches': L.M, 'along': L.M, 'meets': L.M, 'under': L.M, 'cry': L.CRY + ['man', 'woman'], 'voice': L.CRY + ['man', 'woman'], 'gait': L.GAIT, 'act': L.ACT, 'on': [*L.M, *L.AMBIENCE['Animals']], 'works': L.ACT, 'works on': [*L.M, *L.AMBIENCE['Animals']], 'waits': FLAT, 'beside': FLAT, 'after': FLAT, 'heard': FLAT, 'air': FLAT, 'life': FLAT, 'far': FLAT, 'step': L.GROUND}
def go(j):
    s, n, B = j; f = f'{W}/{s}-{n}.json'
    if os.path.exists(f): return 0
    q = ASK[w.WHICH.get(s, s)] + '\n\nAnswer with only a JSON list, compact, one object a line, in order, each with "n".\n\n' + '\n'.join(f'{i}. {t}' for i, (_, t) in enumerate(B, 1))
    for _ in range(3):
        try:
            a, usd = w.call(q); a = {int(x['n']): x for x in a}; assert set(a) >= set(range(1, len(B) + 1)), 'lines missing'
            json.dump([dict(id=k, text=t, **{x: y for x, y in a[i].items() if x != 'n'}) for i, (k, t) in enumerate(B, 1)], open(f, 'w'), ensure_ascii=False, indent=0); return usd
        except Exception as e: err = e
    print(s, n, 'FAILED', str(err)[:160], flush=True); return 0
def report():
    import glob
    U = collections.defaultdict(collections.Counter); O = collections.defaultdict(list); N = collections.Counter()
    for f in sorted(glob.glob(W + '/*.json')):
        s = os.path.basename(f).rsplit('-', 1)[0]
        for x in json.load(open(f)):
            N[s] += 1
            for k, ok in OK.items():
                v = x.get(k) or []
                for y in (v if isinstance(v, list) else [v]):
                    U[s, k][y if y in ok else 'OUT'] += 1
                    if y not in ok: O[s, k].append((y, x['text'][:70]))
    print(dict(N)); json.dump({f'{s}|{k}': dict(c) for (s, k), c in U.items()}, open(w.H + f'/raw/{out}.json', 'w'))
    for (s, k), c in U.items(): t = sum(c.values()); print(f'{s:14} {k:9} {t:4} said, outside {c["OUT"]:3} = {c["OUT"] / t:.1%}')
    for (s, k), v in O.items(): print(s, k, '|', '; '.join(y for y, _ in v)[:1200])
if __name__ == '__main__':
    w.random.seed(int(sys.argv[2]) if len(sys.argv) > 2 else 59); S = w.items(); old = {(s, x['id']) for s in S for f in w.glob.glob(f'{w.W}/{s}-*.json') for x in json.load(open(f))}
    N = {'attack-people': 100, 'attack-enemy': 100, 'body': 60, 'picture': 140, 'curio': 100, 'questroom': 60, 'place': 40, 'fortroom': 40, 'decoration': 40}; S = {s: ([x for x in v if (s, x[0]) not in old] or random.sample(v, len(v)))[:N[s]] for s, v in S.items()}; print({s: len(v) for s, v in S.items()})
    T = [(s, k // 20, v[k:k + 20]) for s, v in S.items() for k in range(0, len(v), 20)]; random.shuffle(T); t = time.time()
    with cf.ThreadPoolExecutor(8) as ex: usd = sum(ex.map(go, T))
    print(len(T), 'calls', round(time.time() - t), 's', round(usd, 2), 'USD'); report()
