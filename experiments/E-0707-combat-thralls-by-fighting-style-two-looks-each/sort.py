"""E-0707 step 1: the 362 combat thralls that exist (E-0564) sorted into the 28 fighting styles, by weapon and powers.
  python3 sort.py read    -> raw/sort-a.json, raw/sort-b.json: two Opus readings that do not see each other (low; other order), a class at a time
  python3 sort.py show    -> where the two differ, and what each style got
  python3 sort.py apply   -> styles.json {"<race-gender>/<id>": style group}, from both readings and sort-fix.json (the session's own answers)"""
import concurrent.futures as cf, glob, json, os, re, sys
from collections import Counter, defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); E = glob.glob(HERE + '/../E-0564-*')[0]; sys.path.insert(0, glob.glob(HERE + '/../E-0553-*')[0]); from llm import ask
CLASS = {'melee': ['two-handed-heavy', 'two-handed-graceful', 'polearm', 'weapon-and-shield', 'dual-wield', 'single-weapon', 'unarmed', 'melee-natural-or-beast', 'melee-unorthodox'], 'ranged': ['bow', 'crossbow', 'throwing', 'firearm', 'ranged-unorthodox'],
         'magic': ['fire', 'frost', 'lightning', 'dark', 'elemental', 'blood', 'magic-unorthodox'], 'spirit': ['fae', 'holy', 'spirit-nature', 'faith', 'draconic', 'animal-companion', 'spirit-unorthodox']}
SAY = {'two-handed-heavy': 'a huge, heavy two-handed weapon: greatsword, maul, great axe, great club, long warhammer, great cleaver, two-handed flail', 'two-handed-graceful': 'a long, elegant two-handed sword or glaive, worn with finesse: nodachi, zweihander, longsword held in two hands, moon glaive, two-handed sabre',
       'polearm': 'spear, halberd, trident, pike, staff, bardiche, scythe on a pole', 'weapon-and-shield': 'any weapon with a shield or buckler', 'dual-wield': 'a weapon in each hand, or a matched pair', 'single-weapon': 'one one-handed weapon alone: sabre, rapier, arming sword, mace, hand axe, club',
       'unarmed': 'fists, wraps, knuckles, wrestling, kicks', 'melee-natural-or-beast': 'their own claws, fangs, horns or tail, or a change into a beast', 'melee-unorthodox': 'a strange weapon: chains, whips, an anchor, an oar, a pan, a net as the main weapon, fans',
       'bow': 'a bow', 'crossbow': 'a crossbow', 'throwing': 'thrown knives, axes, javelins, discs, darts, stones, fire pots by hand', 'firearm': 'pistol, musket, hand cannon, blunderbuss', 'ranged-unorthodox': 'a sling, bolas, boomerang, blowpipe, net or lasso thrown, a harpoon on a line, rockets, any strange thing that shoots',
       'fire': 'fire, embers, lava', 'frost': 'ice, snow, cold', 'lightning': 'lightning, thunder, static', 'dark': 'shadow, darkness, curses', 'elemental': 'wind, water, steam, sand, stone, weather, or several elements at once', 'blood': 'blood magic, crimson light from blood', 'magic-unorthodox': 'a strange school: ink, cards, music, mirrors, glass, dreams, paper, dolls, potions, light, time',
       'fae': 'fairies, pacts with the fair folk, glamour, will-o\'-the-wisps', 'holy': 'radiant holy light, sun, halos, a cleric or paladin', 'spirit-nature': 'a druid or shaman: a glowing animal spirit, a tree, plant, river or storm spirit', 'faith': 'devotion: prayer, relics, incense, bells, vows', 'draconic': 'a dragon spirit, pact or breath', 'animal-companion': 'a living, real animal at their side (not a glowing or ghostly one)', 'spirit-unorthodox': 'ghosts, ancestors, bones, puppets, masks, haunted things, soul lanterns'}
def rows(): return {f.split('/')[-3] + '/' + x['id']: x for c in CLASS for f in sorted(glob.glob(f'{E}/tables/*/rows/thrall-{c}.json')) for x in json.load(open(f))}
def read(which):
    R = rows(); J = []
    for c in CLASS:
        L = [k for k, x in R.items() if x['group'] == 'thrall-' + c]; L = L if which == 'a' else sorted(L, key=lambda k: (k[-1], k)); J += [(c, L[i:i + 46]) for i in range(0, len(L), 46)]
    def go(j):
        c, L = j; sysm = ('You sort the arena fighters of a fantasy mercenary game into fighting styles, by what each one really fights with: the weapon in the kit and the power in the sentence, never by the race or the name alone.\nThe styles of this class:\n' + '\n'.join(f'- {s}: {SAY[s]}' for s in CLASS[c])
              + '\nPick the plain style wherever one fits; the unorthodox one is only for a weapon or school that fits none of the others. A spirit that is an animal but glows, floats or is a ghost is a nature spirit; a dragon is draconic.')
        msg = '\n'.join(f'{k} | {R[k]["name"]} | {R[k]["twist"]} | {R[k]["kit"]} | {R[k]["variant"]} | before: {R[k]["before"]}' for k in L) + '\n\nReply with one JSON object per fighter, each on ONE line: {"id", "style", "second": the next best style, only where it is really doubtful, else ""}.'
        for _ in range(3):
            t, _n = ask(sysm, msg, effort='low', writes=False); O = {}
            for l in t.splitlines():
                try: x = json.loads(l.strip().rstrip(',')); O[x['id']] = [x['style'], x.get('second', '')]
                except Exception: pass
            if set(O) == set(L) and all(v[0] in CLASS[c] for v in O.values()): print(which, c, len(L), flush=True); return O
        raise SystemExit(f'{which} {c} failed')
    with cf.ThreadPoolExecutor(3) as ex: O = {k: v for r in ex.map(go, J) for k, v in r.items()}
    json.dump(O, open(f'{HERE}/raw/sort-{which}.json', 'w'), indent=0)
def both(): return [json.load(open(f'{HERE}/raw/sort-{w}.json')) for w in 'ab']
def show():
    R = rows(); a, b = both(); d = [k for k in R if a[k][0] != b[k][0] or a[k][1] and b[k][1]]; print(len(d), 'doubtful')
    for k in d: print(k, a[k], b[k], '|', R[k]['name'], '|', R[k]['twist'], '|', R[k]['kit'])
def apply():
    R = rows(); a, b = both(); F = json.load(open(HERE + '/sort-fix.json')) if os.path.exists(HERE + '/sort-fix.json') else {}; S = {}
    for k in R: S[k] = F.get(k) or (a[k][0] if a[k][0] == b[k][0] else None); assert S[k], ('not settled', k)
    json.dump(S, open(HERE + '/styles.json', 'w'), indent=0); C = Counter(S.values()); print(len(S), dict(C)); P = Counter((k.split('/')[0], s) for k, s in S.items()); print('fill a place', sum(min(2, n) for n in P.values()), '| over two', sum(max(0, n - 2) for n in P.values()))
if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'read': [read(w) for w in 'ab' if not os.path.exists(f'{HERE}/raw/sort-{w}.json')]
    else: {'show': show, 'apply': apply}[c]()
