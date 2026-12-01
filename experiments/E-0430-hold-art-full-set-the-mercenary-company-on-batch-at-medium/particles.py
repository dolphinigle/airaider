"""E-0430: the full set's particle reads (D-1103 point 847/850: rooms per panel, panoramas for mist, water, smoke), Haiku through
   tools/particles-read.mjs (kind "room background"), then one bundle for the hold: img/hold/particles.json
   { "rooms/<slug>-<place>-t<n>": sources[], "pano/<biome>-s<n>": sources[] }.  python3 particles.py read|bundle"""
import os, sys, json, subprocess, glob
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); HOLD = '/home/irvan/airaider-assets/hold'; ROOT = os.path.abspath(os.path.join(H, '..', '..'))
def items():
    for p in sorted(glob.glob(f'{C}/room-*-t[1-6].jpg')):
        n = os.path.basename(p)[5:-4]; *slug, place, t = n.split('-'); yield p, f"rooms/{''.join(slug)}-{place}-{t}"
    for p in sorted(glob.glob(f'{HOLD}/pano/*-s[1-4].webp')): yield p, 'pano/' + os.path.basename(p)[:-5]
if sys.argv[1] == 'read':
    todo = [p for p, _ in items() if not os.path.exists(os.path.splitext(p)[0] + '.particles.json')]
    lst = os.path.join(H, 'particles-todo.txt'); open(lst, 'w').write('\n'.join(todo) + '\n'); print('to read', len(todo))
    subprocess.run(['node', os.path.join(ROOT, 'tools', 'particles-read.mjs'), 'room background', '--list', lst], env={**os.environ, 'READS': '4'})
else:
    out = {}
    for p, key in items():
        f = os.path.splitext(p)[0] + '.particles.json'
        if os.path.exists(f): out[key] = json.load(open(f)).get('sources', [])
    json.dump(out, open(f'{HOLD}/particles.json', 'w'), separators=(',', ':'))
    print('bundled', len(out), 'images,', sum(len(v) for v in out.values()), 'sources')
