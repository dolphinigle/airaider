# E-0365 the redo: the text review page of all rewritten sets (mercs and thralls), each beside its E-0293 original.
# python3 build-sets-page.py <out.html>
import json, os, sys, glob
here = os.path.dirname(os.path.abspath(__file__))
old_dir = glob.glob(os.path.join(here, '..', 'E-0293-*'))[0]
old = {s['id']: s for f in ('sets-men.json', 'sets-women.json') for s in json.load(open(os.path.join(old_dir, f)))}
rows = []
for f, kind in (('sets-men.json', 'merc'), ('sets-women.json', 'merc'), ('thralls-men.json', 'thrall'), ('thralls-women.json', 'thrall')):
    for s in json.load(open(os.path.join(here, f))):
        o = old.get(s['id'])
        rows.append({'kind': kind, 'id': s['id'], 'voice': s['voice'], 'style': s['style'], 'direction': s['direction'],
                     'items': s['job'] + s['quest'] + s['thanks'] + list(s['sounds'].values()), 'cues': s['cues'],
                     'old': (o['job'] + o['quest'] + o['thanks'] + list(o['sounds'].values())) if o else None,
                     'oldDirection': o['direction'] if o else None})
tpl = open(os.path.join(here, 'sets-page-template.html')).read()
open(sys.argv[1], 'w').write(tpl.replace('/*DATA*/', json.dumps(rows)))
print('ok', len(rows), os.path.getsize(sys.argv[1]) // 1024, 'KB')
