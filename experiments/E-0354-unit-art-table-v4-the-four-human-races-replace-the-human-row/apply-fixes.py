# E-0354 variety pass (from E-0213; only human rows, or the splash of a _bulge_redo row, may change): python3 apply-fixes.py variety/fixes-*.json  ->  applies each [{id, path, new, why}] to specs/<table>.json
# (path a dot path into the spec; "" for posture removes it), logs every change to variety/applied.json, then run spec-check.mjs.
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); files = {}; log = []
logf = os.path.join(here, 'variety', 'applied.json'); old = json.load(open(logf)) if os.path.exists(logf) else []
for fx in sys.argv[1:]:
    for f in json.load(open(fx)):
        t, key = f['id'].split('/'); p = os.path.join(here, 'specs', t + '.json')
        d = files.setdefault(p, json.load(open(p))); node = d[key]; parts = f['path'].split('.')
        if not t.startswith(('northerner', 'westerner', 'easterner', 'southerner')) and not (d[key].get('_bulge_redo') and f['path'] == 'poses.splash'):
            print('SKIPPED (final row):', f['id'], f['path']); continue
        for q in parts[:-1]: node = node.setdefault(q, {})
        before = node.get(parts[-1])
        if parts[-1] == 'posture' and f['new'] in ('', None): node.pop('posture', None)
        else: node[parts[-1]] = f['new']
        log.append({'src': os.path.basename(fx), 'id': f['id'], 'path': f['path'], 'before': before, 'new': f['new'], 'why': f.get('why', '')})
for p, d in files.items(): json.dump(d, open(p, 'w'), indent=1, ensure_ascii=False)
json.dump(old + log, open(logf, 'w'), indent=1, ensure_ascii=False)
print(len(log), 'changes in', len(files), 'files')
