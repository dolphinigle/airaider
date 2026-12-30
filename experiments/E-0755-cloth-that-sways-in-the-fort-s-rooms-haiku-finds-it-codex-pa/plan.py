"""The list of rooms whose cloth sways and the wind in each: python3 -B plan.py -> plan.json {room: {"wind": .., "n": [indexes in raw/list], "why": ..}}. Rules, then hand:
 banners, flags, ribbons, sails that hang free and washing on a line sway; what lies over a barrel, a bench, a chest, a basket, a loom or a frame does not; a single towel on a hook does not either"""
import json, glob, os, re; H = os.path.dirname(os.path.abspath(__file__)); R = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(H + '/raw/list/*.json') if not re.match(r'q\d', os.path.basename(f))}
LIES = r'over|draped|drape|loom|book|tape\b|tassel|wrapped|caparison|runner|rug|hammock|hide|scarf|lectern|rack|yarn|napkin|sock|strips?|backdrop|table|seal\b|shawl|blanket|cloth on|fringed horse|grinder|knitted|rag\b|gathered'
def rows(r): return [i for i, c in enumerate(R[r]) if c.get('kind') in ('banner', 'flag', 'ribbon', 'sail') and not re.search(LIES, c['name'].lower())] + ([i for i, c in enumerate(R[r]) if c.get('kind') == 'washing' and not re.search(r'over |draped over|bench|barrel|bucket', c['name'].lower())] if r.startswith('laundry') or r in ('dormitory-t2', 'dormitory-t2-below', 'tailor-t1-below') else [])
STILL = {'guild-hall-t1'}      # the designer, point 3901: "its a curtain not a flag"
ADD = {'tailor-t1-below': ('curtain', r'swag|drape'), 'pasture-t4': ('ribbon', r'ribbon')}      # undyed cloth on lines; ribbons on a rack
# The designer's rule (point 3906): indoors faint at most, sometimes no wind at all; light = outdoors but not windy; breeze = windy; strong = a windstorm (only the weather makes it)
STILL0, FAINT, LIGHT, BREEZE, STRONG = 0, .35, .65, 1, 1.7
CLOSED = 'alchemy-lab-t4-below dormitory-t2-below embassy-t1-below embassy-t3-below scriptorium-t3-below war-room-t4-below'.split()      # shut in the rock, no opening: no wind (C)
OUT = 'pasture-t4 port-t1 port-t3 tournament-grounds-t3'.split()      # the Gate has only the player's flag: gateflags.py (point 3908). A covered walk, the sea port, a balcony (C)
WINDY = ['watchtower-t1']      # the lookout, high up (C)
def wind(r): return 0 if r in CLOSED else LIGHT if r in OUT else BREEZE if r in WINDY else FAINT
if __name__ == '__main__':
    P = {r: rows(r) for r in sorted(R) if r not in STILL and r != 'laundry-t2-below' and not r.startswith('gate-')}
    for r, (k, w) in ADD.items(): P[r] = [i for i, x in enumerate(R[r]) if x.get('kind') == k and re.search(w, x['name'].lower())]
    P = {r: dict(wind=wind(r), n=v, names=[R[r][i]['name'] for i in v]) for r, v in sorted(P.items()) if v}; json.dump(P, open(H + '/plan.json', 'w'), indent=1); json.dump({r: p['wind'] for r, p in P.items()}, open(H + '/wind.json', 'w'), indent=1)
    import collections; print(len(P), 'rooms with such cloth,', sum(len(p['n']) for p in P.values()), 'pieces', {k: sum(p['wind'] == k for p in P.values()) for k in (0, FAINT, LIGHT, BREEZE)}); open(H + '/todo.txt', 'w').write('\n'.join(r for r, p in P.items() if p['wind']))
