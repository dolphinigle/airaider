"""Claude's picks (the designer: "ill leave this to you") into the game: python3 final.py -> final.json, weather.json, the files in the sound store (picked/), and v6's words covers.json and land-beds.json.
Then label_work.py write (work.json) and node v6/tools/sound/export.mjs. Only v6 has these moments, so v5's table stays as it is."""
import glob, json, shutil, subprocess, sys
from pathlib import Path
import mix, mix_work
H = mix.H; R = H.parents[1]; X = R / 'experiments'; P = Path('/home/irvan/airaider-assets/sound/picked'); V6 = R / 'v6/apps/game/sound'
COVER = {'cover-shake-cloak': 'cloak-shake-A', 'cover-shake-iron': 'iron-shake-A', 'cover-shake-wood': 'wood-shake-A', 'cover-shake-rope': 'rope-shake-A', 'cover-shake-chain': 'chain-shake-C', 'cover-shake-bundle': 'bundle-shake-A',
 'cover-burst-cloak': 'cloak-burst-A', 'cover-burst-iron': 'iron-burst-B', 'cover-burst-wood': 'wood-burst-A', 'cover-burst-rope': 'rope-burst-A', 'cover-burst-chain': 'chain-burst-A', 'cover-burst-bundle': 'bundle-burst-B', 'cover-burst-veil': 'veil-burst-C',
 'cover-five': 'five-A', 'loot-epic-plus': 'half-C'}
VOL = lambda e: (.43, .47) if 'shake' in e else (1.1, 1.14) if e == 'cover-five' else (1.09, 1.09) if e == 'loot-epic-plus' else (.95, 1.0) if e.startswith('cover') else (.4, .46) if e.startswith('build') else (.27, .33)
# what a cage is made of, and what holds a tied captive at 1-2, 3, 4 and 5 stars (E-0656's table.json, read row by row; wood is also vines, roots and bone, rope also cloth and leather, iron also brass and rings)
KIND = '''plain iron rope rope rope chain|melee iron chain chain chain chain|ranged wood rope rope rope rope|magic iron rope chain chain iron|spirit wood rope wood rope chain|nature wood wood wood wood wood|athletics wood rope rope rope rope
cooking iron rope rope chain chain|crafting wood rope wood wood wood|tailoring wood rope rope rope rope|mining iron chain chain chain iron|artistry wood rope rope rope rope|negotiation iron rope chain rope chain|leadership iron rope rope chain chain
intimidation iron rope chain chain chain|lore wood rope wood rope rope|smithing iron chain iron chain chain|roguery iron rope chain rope chain|animal-handling wood rope wood chain rope|doctor iron rope rope rope rope|alchemy iron rope iron rope iron
survival wood rope rope rope rope|northern-human wood rope chain rope rope|western-human iron wood chain chain chain|eastern-human wood rope rope rope rope|southern-human iron rope rope chain chain|wolfkin wood rope rope rope rope
catfolk iron rope rope chain rope|elf wood rope iron chain wood|dragonkin iron chain chain chain chain|orc wood rope rope rope chain'''
# the fort's own background by land, from the quests' backgrounds: the year, and winter where birds and insects would be wrong
LAND = '''mountains mountains-frozen-north/plants mountains-frozen-north/greenskins|plains settlement/spirits wilderness/greenskins|hills settlement/ensorcelled-thralls wilderness/greenskins|forest wilderness/gargoyles wilderness/unknown|taiga wilderness/unknown wilderness/unknown
tundra mountains-frozen-north/greenskins mountains-frozen-north/greenskins|jungle otherworld/beasts otherworld/beasts|savanna wastes/plants wastes/greenskins|desert wastes/greenskins wastes/greenskins|riverlands waterside/inquisitors ruins/slimes
waterside waterside/insects waterside/insects|marsh waterside/plants waterside/tribesmen|volcanic wilderness/demons wilderness/demons|wasteland ruins/soldiers ruins/soldiers'''
split = lambda s: [r.split() for r in s.replace('\n', '|').split('|')]
old = {}
for p in ('E-0405-*/sounds.json', 'E-0610-*/final.json', 'E-0617-*/quest.json'):
    for r in json.load(open(glob.glob(str(X / p))[0])):
        for n, f in enumerate([r['file'], *r.get('more', [])]): s = r['source']; old[f] = [s] if isinstance(s, str) else s
def sources(layers, played=0):
    out = ['vsco2-ce'] if played else []
    for p, *_ in layers:
        if p == 'boom': continue
        if p.startswith('v5/'): out += old[p[3:]]; continue
        f = next(f for f in mix.ALL if p.lower() in f.lower()); out.append(f'bigsoundbank.com sound {Path(f).stem}' if '/bsb/' in f else f.split('/lib/sound/')[1])
    return sorted({str(s).split('airaider-assets/sound/')[-1] for s in out})
rows = []; cut = {f'{s}-{l}': (note, m) for s, l, note, _, m in mix.scenes()}
def add(event, files, note, src): rows.append({'event': event, 'what': note, 'file': files[0], **({'more': files[1:]} if files[1:] else {}), 'source': src, 'loop': False, 'vary': {'pitch': [1, 1] if event == 'loot-epic-plus' else [.95, 1.05], 'volume': list(VOL(event))}, **({'tune': True} if event == 'loot-epic-plus' else {})})
def put(src, name): shutil.copyfile(src, P / name); return name
for e, c in COVER.items():
    note, m = cut[c]; assert isinstance(m, mix.Mix) or e == 'loot-epic-plus'; add(e, [put(H / f'raw/cut/{c}.ogg', f'v6-{e}.ogg')], note, sources(m.fs, m.n) if isinstance(m, mix.Mix) else ['vsco2-ce'])
for w, (note, takes) in mix_work.scenes().items(): add(w, [put(H / f'raw/fort/{w}-{n}.ogg', f'v6-{w}-{n}.ogg') for n in range(1, len(takes) + 1)], note, sorted({s for _, m in takes for s in sources(m.fs, m.n)}))
wx = {}
for name, layers in mix_work.WX: (P / 'amb' / name).mkdir(parents=True, exist_ok=True); shutil.copyfile(H / f'raw/fort/{name}.ogg', P / f'amb/{name}/1.ogg'); wx[name] = {'file': f'amb/{name}/1.ogg', 'source': sources(layers)}
line = lambda rs: '[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rs) + '\n]\n'; obj = lambda d: '{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v, separators=(",", ":"))}' for k, v in d.items()) + '\n}\n'
(H / 'final.json').write_text(line(rows)); (H / 'weather.json').write_text(json.dumps(wx, indent=1) + '\n')
K = split(KIND); assert {r[0] for r in K} == {k.rsplit('-', 1)[0] for k in json.load(open(R / 'v6/covers/set.json'))['person']}, 'kinds'
(V6 / 'covers.json').write_text(obj({k: {'caged': c, 'tied': {'1': a, '2': a, '3': b, '4': d, '5': e}} for k, c, a, b, d, e in K}))
L = split(LAND); assert {r[0] for r in L} == set(json.load(open(R / 'v6/land/lands.json'))['lands']); (V6 / 'land-beds.json').write_text(obj({k: {'year': 'amb:' + a, 'winter': 'amb:' + b} for k, a, b in L}))
print(len(rows), 'sounds in', sum(1 + len(r.get('more', [])) for r in rows), 'files,', len(wx), 'weathers')
