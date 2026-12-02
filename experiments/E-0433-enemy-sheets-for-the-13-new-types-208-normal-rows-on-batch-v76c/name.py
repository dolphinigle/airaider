"""E-0433 step 1 of the wiring (E-0403 wire.sh's naming): each drawn sheet raw/<slug>-<i>-sheet.png is linked as
raw/arch/<type>--<archetype>-sheet.png, and specs.json (height, type, name), poses.json (the frames' pose lines, for the cutter's
standing check) and hints.json (the fx reads' hint) are written.   python3 name.py [--demo]
--demo: E-0431's four round-3 sheets instead (raw/demo/; raw/ is gitignored, so from the main checkout), to test the cutter before the run lands."""
import glob, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); EXP = os.path.dirname(H)
E432 = glob.glob(os.path.join(EXP, 'E-0432-*'))[0]; E431 = glob.glob(os.path.join(EXP, 'E-0431-*'))[0]
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))
POSE = {'idle': 'idle', 'idle-b': 'idle', 'hurt': 'hurt', 'cry': 'cry', 'kneel': 'kneel', 'windup': 'windup', 'attack': 'attack', 'corpse': 'corpse', 'cast-windup': 'castWindup', 'cast': 'cast'}
demo = '--demo' in sys.argv; run = 'demo' if demo else 'arch'
os.makedirs(os.path.join(H, 'raw', run), exist_ok=True)
specs, poses, hints, n = {}, {}, {}, 0
for f in sorted(glob.glob(os.path.join(E432, 'table', '*.json'))):
    t = os.path.basename(f)[:-5]; rows = json.load(open(f)); P = json.load(open(os.path.join(E432, 'poses', t + '.json')))
    demo_name = json.load(open(os.path.join(E431, 'table', t + '.json')))[0]['name'] if os.path.exists(os.path.join(E431, 'table', t + '.json')) else None
    for i, r in enumerate(rows):
        if r['rank'] != 'normal': continue
        src = os.path.join('/home/irvan/airaider/experiments', os.path.basename(E431), 'raw', f'{t}-sheet.png') if demo else os.path.join(H, 'raw', f'{t}-{i}-sheet.png')
        if demo and (r['name'] != demo_name or t not in ('golems', 'wolfkin-tribes', 'western-kingdom', 'southern-isles')): continue
        if not os.path.exists(src): continue
        key = f"{slug(r['type'])}--{slug(r['archetype'])}"; dst = os.path.join(H, 'raw', run, f'{key}-sheet.png')
        if os.path.lexists(dst): os.remove(dst)
        os.symlink(os.path.relpath(src, os.path.dirname(dst)), dst)
        specs[key] = {'type': r['type'], 'height_cm': r['height_cm'], 'name': r['name'], 'archetype': r['archetype'], 'row': f'{t}-{i}'}
        poses[key] = {k: P[i]['poses'].get(v) for k, v in POSE.items()}
        hints[key] = f"{r['name']}, a {r['archetype']}: {r['gear']} ({r['item']})".replace("'", '')
        n += 1
old = json.load(open(os.path.join(H, 'specs.json'))) if os.path.exists(os.path.join(H, 'specs.json')) else {}
for name, d in (('specs.json', specs), ('poses.json', poses), ('hints.json', hints)):
    p = os.path.join(H, name); o = json.load(open(p)) if os.path.exists(p) else {}; o.update(d); json.dump(dict(sorted(o.items())), open(p, 'w'), indent=1)
print('named', n, 'sheets into raw/' + run)
