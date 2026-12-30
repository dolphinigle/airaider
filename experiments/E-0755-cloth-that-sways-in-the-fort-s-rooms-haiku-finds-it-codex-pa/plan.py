"""The list of rooms whose cloth sways and the wind in each: python3 -B plan.py -> plan.json {room: {"wind": .., "n": [indexes in raw/list], "why": ..}}. Rules, then hand:
 banners, flags, ribbons, sails that hang free and washing on a line sway; what lies over a barrel, a bench, a chest, a basket, a loom or a frame does not; a single towel on a hook does not either"""
import json, glob, os, re; H = os.path.dirname(os.path.abspath(__file__)); R = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(H + '/raw/list/*.json')}
LIES = r'over|draped|drape|loom|book|tape\b|tassel|wrapped|caparison|runner|rug|hammock|hide|scarf|lectern|rack|yarn|napkin|sock|strips?|backdrop|table|seal\b|shawl|blanket|cloth on|fringed horse|grinder|knitted|rag\b|gathered'
def rows(r): return [i for i, c in enumerate(R[r]) if c.get('kind') in ('banner', 'flag', 'ribbon', 'sail') and not re.search(LIES, c['name'].lower())] + ([i for i, c in enumerate(R[r]) if c.get('kind') == 'washing' and not re.search(r'over |draped over|bench|barrel|bucket', c['name'].lower())] if r.startswith('laundry') or r in ('dormitory-t2', 'dormitory-t2-below', 'tailor-t1-below') else [])
STILL = {'guild-hall-t1'}      # the designer, point 3901: "its a curtain not a flag"
ADD = {'tailor-t1-below': ('curtain', r'swag|drape'), 'pasture-t4': ('ribbon', r'ribbon')}      # undyed cloth on lines; ribbons on a rack
FAINT, LIGHT, BREEZE = .35, .65, 1      # strong 1.7 is for storms: the weather multiplies the room's own wind
WIND = [(r'^laundry|^watchtower|^tournament-grounds|^port-t1$', BREEZE), (r'^gate-|^shrine-t1|^prison-t2|^port-|^pasture|^market', LIGHT), (r'', FAINT)]      # the open and the draughty blow; a hall is nearly still
if __name__ == '__main__':
    P = {r: rows(r) for r in sorted(R) if r not in STILL and r != 'laundry-t2-below'}
    for r, (k, w) in ADD.items(): P[r] = [i for i, x in enumerate(R[r]) if x.get('kind') == k and re.search(w, x['name'].lower())]
    P = {r: dict(wind=next(w for p, w in WIND if re.search(p, r)), n=v, names=[R[r][i]['name'] for i in v]) for r, v in sorted(P.items()) if v}; json.dump(P, open(H + '/plan.json', 'w'), indent=1); json.dump({r: p['wind'] for r, p in P.items()}, open(H + '/wind.json', 'w'), indent=1)
    import collections; print(len(P), 'rooms,', sum(len(p['n']) for p in P.values()), 'pieces', {k: [r for r, p in P.items() if p['wind'] == k] for k in (BREEZE, LIGHT)}, 'faint:', sum(p['wind'] == FAINT for p in P.values()))
