"""The picture plans of the stories written for the v6 locations and the 13 Greenskins and Fae events (D-1103 point 2742), the way of the first run (art_lean.py): about 100 stories a table, the four of an event together, each table with a note on its places and enemies.
python3 place_art.py deal ; RUN=1 python3 place_art.py write [LANES] ; python3 place_art.py count      -> table/art/places/x01.jsonl .."""
import collections, glob, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, event_places as P
N = 'places/x'; os.makedirs(A.D + 'places', exist_ok=True)
def deal():
    E = {e['id']: e for e in A.everything()}; mend = [json.loads(l) for l in open(P.O + 'mend.jsonl')]; new = [e['id'] for e in E.values() if str(e.get('src', '')).startswith('f54/') or any(str(c.get('src', '')).startswith('o20/') for c in e.get('cards') or [])]
    G = [[(i, k) for k in range(4)] for i in P.WHOLE] + [[(i, k) for k in range(len(E[i]['cards']))] for i in new] + [[(r['id'], r['v'] - 1)] for r in mend if r.get('how') == 'rewrite']
    n = sum(map(len, G)); q = round(n / 95); T = [G[i::q] for i in range(q)]  # an enemy's places are spread over the tables, so that each table is a mix
    for t, L in enumerate(T, 1):
        rows = [A.row(E[i], k) for g in L for i, k in g]; A.save(f'{N}{t:02d}', rows); X = [P.T[i] for i in dict.fromkeys(i for g in L for i, _ in g) if i in P.T]; foes = list(dict.fromkeys([x['enemy'] for x in X] + ['Greenskins', 'Fae']))
        open(f'{A.D}{N}{t:02d}-note.txt', 'w').write('\nMost of these stories happen at a place that our squad went to. What each place looks like (choose a spot in it that the story needs, and say it plainly):\n' + '\n'.join(f"- {x['id']}, {x['name']} (enemy: {x['enemy']}): {x['concept']}" for x in X) + '\n\nThe enemies, who they are. When one of them is a main person of the picture and is none of the nine peoples, write the nearest of the nine that it looks like, and say in "who" what it is ("the pixie, tiny, with butterfly wings", "the zombie farmer"); a creature that looks like no person is not listed in "people", for the story names it already:\n' + '\n'.join(f'- {k}: {P.WHO[k]}' for k in foes) + '\n')
NINE = 'e1618-3 e2366-3 e5020-3 e3674-4 e1749-3 e0123-4 e1916-4 e2929-4 e1535-4'.split()  # drawn, their stories stay, but the place in the picture looks different now (a cheap look at all 178 kept pictures)
def nine():
    E = {e['id']: e for e in A.everything()}; A.save(N + '09', [A.row(E[i[:5]], int(i[-1]) - 1) for i in NINE]); X = [P.T[i[:5]] for i in NINE]
    open(f'{A.D}{N}09-note.txt', 'w').write('\nThese stories happen at a place that our squad went to. What each place looks like (choose a spot in it that the story needs, and say it plainly, with what makes it look like this place):\n' + '\n'.join(f"- {x['id']}, {x['name']} (enemy: {x['enemy']}): {x['concept']}" for x in X) + '\n')
def tables(): return sorted(os.path.basename(f)[:-8] for f in glob.glob(f'{A.D}{N}*-in.json'))
def write(lanes=3):
    def one(t):
        if not os.path.exists(f'{A.D}places/{t}.jsonl'):
            for again in range(3):
                try: A.write('places/' + t); return
                except AssertionError: print(t, 'not whole, again', flush=True); os.rename(f'{A.D}places/{t}.jsonl', f'{A.D}places/{t}-part.txt')
    with ThreadPoolExecutor(lanes) as ex: list(ex.map(one, tables()))
if __name__ == '__main__': {'deal': deal, 'nine': nine, 'write': lambda: write(int(sys.argv[2]) if len(sys.argv) > 2 else 3), 'tables': lambda: print(*tables())}[sys.argv[1]]()
