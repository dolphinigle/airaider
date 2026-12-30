"""Do the closed lists hold? Fresh things (not those of wish.py), only the lists' words, "other: ..." when none fits.  python3 -B fit.py [out folder]  (resumable)"""
import json, os, random, re, sys, time, concurrent.futures as cf, collections
import wish as w, lists1 as L
out = sys.argv[1] if len(sys.argv) > 1 else 'fit'; W = w.H + '/raw/' + out; os.makedirs(W, exist_ok=True)
D = lambda d: '; '.join(f'{k} ({v})' for k, v in d.items()); G = 'gather: ' ; A = '\n'.join(f'  {g}: ' + ', '.join(v) for g, v in L.AMBIENCE.items())
HEAD = 'You are the sound designer of a 2D fantasy colony game, seen from the side, in painted pictures. For each numbered line pick what the player should HEAR, only with words from the lists below, written exactly. Leave a field empty when nothing would be heard: silence is a good answer. Only when no word on the list comes near, write "other: " and one to three words of your own.\n'
M = '\nMATERIAL, what it is made of: ' + D(L.MATERIAL) + '.'
ASK = {
 'attack': HEAD + 'Each line is one attack. The damage type (fire, frost ...) is added by the game on top, never say it. Fields: "start": how it leaves, from START; "blow": how it lands on the enemy, from BLOW; "of": the MATERIAL of the thing that hits them, empty for pure light or force; "also": one more MATERIAL that rattles, sloshes or flutters along with it, mostly empty; "weight": light, normal or heavy.\nSTART: ' + D(L.START) + '.\nBLOW: ' + D(L.BLOW) + '.' + M,
 'body': HEAD + 'Each line is an enemy. Fields: "of": the MATERIAL that is heard when a club strikes its body; "wears": one more MATERIAL that rattles or rustles on it as it is struck and falls, or empty; "gait": how it moves, from GAIT; "cry": its voice, in one of: man, woman, brute, imp, undead, ghost, demon, beast, dog or wolf, cat, bird, reptile, dragon, insect, frog, sea creature, plant, slime, bones, stone, machine, none.\nGAIT: ' + D(L.GAIT) + '.' + M,
 'picture': HEAD + 'Each line is a picture of one of the player\'s people. Fields: "act": the one main thing heard, from ACT; "on": the MATERIAL it is done to or with, if that is heard; "how": ' + ', '.join(L.HOW) + '.\nACT: ' + D(L.ACT) + '.' + M,
 'curio': HEAD + 'Each line is a thing or person in the way on a quest, what somebody does to it with one skill, and how it looks afterwards. Fields: "waits": what is heard from it before anybody touches it, from AMBIENCE, mostly empty; "act", "on": the work, from ACT and MATERIAL; "works", "works on": what it does as it gives way, from ACT and MATERIAL; "fails", "fails on": as it goes wrong; "after": what is heard from it afterwards, from AMBIENCE, mostly empty.\nACT: ' + D(L.ACT) + '.' + M + '\nAMBIENCE:\n' + A,
 'room': HEAD + 'Each line is a room. Fields: "step": its ground, one of: ' + ', '.join(L.GROUND) + '; "heard": a list of 0 to 3 words from AMBIENCE, the most telling first.\nAMBIENCE:\n' + A,
 'place': HEAD + 'Each line is a whole place that the squad walks through. Fields: "air": the background that runs on, 1 or 2 words; "life": what lives or works there, heard now and then, 1 to 3 words; "far": something far off, 0 or 1 word; all lists of words from AMBIENCE.\nAMBIENCE:\n' + A,
 'decoration': HEAD + 'Each line is a decoration that stands in a room. Field: "heard": a list of 0 or 1 word from AMBIENCE.\nAMBIENCE:\n' + A}
FLAT = [x for v in L.AMBIENCE.values() for x in v]
OK = {'start': L.START, 'blow': L.BLOW, 'of': L.MATERIAL, 'also': L.MATERIAL, 'wears': L.MATERIAL, 'gait': L.GAIT, 'act': L.ACT, 'on': L.MATERIAL, 'works': L.ACT, 'fails': L.ACT, 'works on': L.MATERIAL, 'fails on': L.MATERIAL, 'waits': FLAT, 'after': FLAT, 'heard': FLAT, 'air': FLAT, 'life': FLAT, 'far': FLAT, 'step': L.GROUND}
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
    random.seed(59); w.random.seed(59); S = w.items(); old = {(s, x['id']) for s in S for f in w.glob.glob(f'{w.W}/{s}-*.json') for x in json.load(open(f))}
    N = {'attack-people': 160, 'attack-enemy': 160, 'body': 80, 'picture': 200, 'curio': 120, 'questroom': 80, 'place': 40, 'fortroom': 60, 'decoration': 60}; S = {s: ([x for x in v if (s, x[0]) not in old] or random.sample(v, len(v)))[:N[s]] for s, v in S.items()}; print({s: len(v) for s, v in S.items()})
    T = [(s, k // 20, v[k:k + 20]) for s, v in S.items() for k in range(0, len(v), 20)]; random.shuffle(T); t = time.time()
    with cf.ThreadPoolExecutor(5) as ex: usd = sum(ex.map(go, T))
    print(len(T), 'calls', round(time.time() - t), 's', round(usd, 2), 'USD'); report()
