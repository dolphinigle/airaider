"""Steps 4 and 5 of B40: the sounds of everything there is, as data by id. python3 -B fill.py -> sounds/<kind>.json (one line a thing), checked against list.json. New people: their answer is in E-0646's row ("sounds") and comes in here with the next run."""
import json, os, glob, collections, final, pose_sounds as PS; H = final.H; J = lambda f: json.load(open(f))
def everything():
    O = final.load()
    for f in glob.glob(H + '/../E-0646-*/table/*.json'):
        for r in J(f):
            if r.get('sounds') or r.get('art', {}).get('sounds'): O['people'][f.split('/')[-1][:-5] + '/' + r['id']] = r.get('sounds') or r['art']['sounds']
    for P in J(glob.glob(H + '/../E-0676-*/points.json')[0]).values():      # the second person of a recruit or captive (v6-todo B48): same scene, same skills in the same order, so the first one's sounds; the grunt is E-0770's, in the other sex's voice
        for c in P.values():
            if c.get('other'): O['curios'][c['other']['sheet']] = O['curios'][c['sheet']]
    for k in ('people', 'envoys'): [x.pop('struck', None) for x in O[k].values()]      # what a blow on them meets: only enemies (point 3947)
    return O
def names(x, out):
    for k, v in x.items():
        if k == 'attack': out['start'].add(v['start']); out['blow'].add(v['blow']); out['material'] |= {v['touches'], *v['along']}
        elif k == 'skills': [names(y, out) for y in v]
        elif k in ('struck', 'under', 'of', 'step'): out['material' if k != 'step' else 'step'].add(v)
        elif k in final.EFF: out['sounds'].add(v)
        elif k in final.AMBS: out['ambience'] |= set(v if isinstance(v, list) else [v])
    return out
if __name__ == '__main__':
    O = everything(); os.makedirs(H + '/sounds', exist_ok=True); bad = {}
    for k, v in O.items():
        p = f"{H}/sounds/{k.replace(' ', '-')}.json"; late = {i: x for i, x in (J(p) if os.path.exists(p) else {}).items() if i not in v}; v.update(late); late and print(k, len(late), 'rows kept that others wrote into the file')
        u = collections.defaultdict(set); [names(x, u) for x in v.values()]
        for l, s in u.items():
            L = PS.LISTS.get(l); L and (b := s - {''} - set(L)) and bad.setdefault(k, {}).update({l: sorted(b)[:20]})
        with open(f"{H}/sounds/{k.replace(' ', '-')}.json", 'w') as f: f.write('{\n' + ',\n'.join(json.dumps(i, ensure_ascii=False) + ': ' + json.dumps(v[i], ensure_ascii=False) for i in sorted(v)) + '\n}\n')
        J(f"{H}/sounds/{k.replace(' ', '-')}.json"); print(k, len(v), {l: len(s - {''}) for l, s in u.items()})
    print('lists', list(PS.LISTS)); print('not in the lists', bad)
