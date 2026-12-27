"""Haiku over a batch of drawn rooms, faults only: bulkcheck.py <file of names> ["name" ...]   -> raw/bulkcheck.json; only pictures not yet checked, or changed since (round 34)"""
import sys, os, re, json, glob; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L, from_row as F; from concurrent.futures import ThreadPoolExecutor as X
N = [l.strip() for l in open(sys.argv[1]) if l.strip()] if os.path.exists(sys.argv[1]) else sys.argv[1:]; J = 'raw/bulkcheck.json'; old = json.load(open(J)) if os.path.exists(J) else {}
def pic(n): b, t, u = re.match(r'(.+) (\d)( below)?$', n).groups(); return f'raw/pics/solo-{F.slug(b, t, bool(u))}.png', F.row(b, int(t), bool(u))
def r_(n): return bool(pic(n)[1]['folk'])
def one(n):
    p, r = pic(n); w = re.search(r'only [^,]*|the stands[^,]*|about \w+ spec[^,]*', r['folk']); g = f'There should be a few small background people: {w[0] if w else r["folk"][:90]}. Say how many there are, how tall one is in % of the picture height, and if anyone could look under twenty or is misdrawn.' if r['folk'] else 'There should be NO living person painted (statues, dummies are fine). Say if there is one.'
    return n, os.path.getmtime(p), L.ask([p], f'''A painted room of a serious, good-looking medieval fantasy RPG, seen from the front, meant to show: {r["space"]}. {r["say"]} Walls: {r["walls"]}. {'It is deep underground: no windows, no magenta.' if n.endswith('below') else 'Flat magenta is open air or a window, on purpose.'} Look hard and answer in numbered lines of a few words each; write OK when there is no fault.
1. Is a named main thing missing or in another place?
2. Anything misdrawn, melted, tangled, floating or impossible?
3. Anything silly, comic or modern (gym, school, office, factory)?
4. Does it look endless, a corridor or tunnel running far away?
5. Letters or numbers?
6. A second floor, gallery, or stairs up or down?
7. The floor along the bottom edge, in the left third and in the right third: is a big thing standing there where a person should stand?
8. {g}
9. Seen tiny, does the first main thing stand out from the walls?''').strip()
if __name__ == '__main__':
    D = [n for n in N if os.path.exists(pic(n)[0]) and (n not in old or old[n][0] != os.path.getmtime(pic(n)[0]))]
    with X(8) as x:
        for n, m, a in x.map(one, D): old[n] = [m, a]; print('==', n, '|', ' '.join(l for l in a.replace('*', '').split('\n') if l.strip() and ('OK' not in l or l.strip().startswith('8.') and r_(n))))
    json.dump(old, open(J, 'w'), indent=1); print(len(D), 'checked')
