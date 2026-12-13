"""Copy the selected live thrall set and retain its exact written concept."""
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import shutil
import sys

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
TOOLS = ROOT / 'v6/tools/merc-looks'
sys.path.insert(0, str(TOOLS))
module = importlib.util.spec_from_file_location('installer', TOOLS / 'install.py')
installer = importlib.util.module_from_spec(module)
module.loader.exec_module(installer)
SOURCE = Path.home() / 'airaider-assets/gen/c1430-mxm3dp7y'
LOOK_ID = 'easterner-woman/thrall-mining-6'
TARGET = Path.home() / 'airaider/assets/v6/merc-looks' / LOOK_ID
save = lambda path, data: path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
digest = lambda path: hashlib.sha256(path.read_bytes()).hexdigest()

files = installer.validate(SOURCE / 'u', pixels=False)
alpha = {}
for source in files:
    if source.suffix == '.webp':
        with installer.Image.open(source) as image:
            alpha[source.name] = image.getchannel('A').getextrema()
            # Exact reuse: the designer-selected splash has its original alpha ceiling of 254.
            expected = (0, 254) if source.name == 'u-splash.webp' else (0, 255)
            assert alpha[source.name] == expected, (source.name, alpha[source.name])
look = json.loads((SOURCE / 'look.json').read_text())['look']
sp = look['spec']
run = json.loads((SOURCE / 'run.json').read_text())
assert (sp['race'], sp['gender'], sp['skill']) == ('easterner', 'woman', 'Mining')
assert run['ok'] and sp['height_cm'] == run['art']['drawnCm'] == 165
archive = HERE / 'raw' / SOURCE.name
if not archive.exists():
    shutil.copytree(SOURCE, archive)
TARGET.parent.mkdir(parents=True, exist_ok=True)
manifest = {}
for source in files:
    target = Path(str(TARGET) + source.name[1:])
    shutil.copyfile(source, target)
    assert digest(source) == digest(target)
    manifest[target.name] = digest(target)
save(Path(str(TARGET) + '.spec.json'), sp)
installer.validate(TARGET, pixels=False)

# Retain the actual fourteen cell descriptions from the original rendered prompt.
rows = '\n'.join(line for line in (SOURCE / 'prompts.txt').read_text().splitlines()
                 if line.startswith(('Top row, left to right:', 'Middle row, left to right:', 'Bottom row, left to right:')))
rows = re.sub(r'(?:Top|Middle|Bottom) row, left to right: ', '', rows)
labels = ['idle A, ', 'idle B, ', 'leisure, ', 'rest A: ', 'rest B: ', 'serious, ',
          'hurt by a blow from the right, ', 'victory, ', 'work A, ', 'work B, ',
          'walk A, ', 'walk B, ', 'attack wind-up, ', '(wide) attack to the right, ']
roles = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']
positions = [re.search(r'\b' + str(i + 1) + ' ' + re.escape(label), rows) for i, label in enumerate(labels)]
assert all(positions)
poses = {role: rows[match.end():positions[i + 1].start() if i < 13 else len(rows)].strip(' ;.\n')
         for i, (role, match) in enumerate(zip(roles, positions))}
poses['work-b'] = poses['work-b'].split('. The leisure, rest and work cells', 1)[0]
concept = {'id': LOOK_ID, 'name': sp['name'], 'race': sp['race'], 'gender': 'woman', 'skill': 'Mining',
           'slot': 6, 'origin': 'approved', 'legacyKey': None, 'designerApproved': True,
           'approvedDispositions': ['Enduring'], 'temperament': 'Enduring',
           'concept': look['look']['look'], 'restraint': {'weight': 'middle', 'signature': 'collar and separate wrist cuffs', 'worn': 'A loose, low rough-iron collar and separate rough-iron wrist cuffs'},
           'sources': {'record': 'E-0521', 'run': SOURCE.name, 'name': run['name'],
                       'writtenSpec': f'img/units/shared/{LOOK_ID}.spec.json'},
           'workTrade': 'Mining', 'families': {'build': sp['_sheet']['body'], 'outfit': 'sleeveless sackcloth tunic and shorts', 'work': 'swinging a pickaxe into a small rock', 'kit': 'pickaxe and malachite pouch'},
           'spec': sp, 'splash': sp['poses']['splash'], 'vignette': sp['vignette'], 'poses': poses,
           'sourceCheckFlags': run['art']['checks']['flags']}
path = ROOT / 'v6/tools/thrall-looks/looks.json'
entries = json.loads(path.read_text()); entries[LOOK_ID] = concept
path.write_text('{\n' + ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in entries.items()) + '\n}\n')
path = TOOLS / 'installed.json'; installed = json.loads(path.read_text())
installed[LOOK_ID] = {'base': f'img/units/shared/{LOOK_ID}', 'cm': 165, 'drawnCm': 165, 'canvas': 'v3', 'source': 'E-0521:' + SOURCE.name}
save(path, dict(sorted(installed.items())))
path = ROOT / 'v5/src/unitart/data/pools.json'; text = path.read_text()
row = {'key': 'mining', 'name': sp['name'], 'body': sp['_sheet']['body'], 'height_cm': 165, 'furry': 'none', 'bulge': 'none',
       'archetype_family': 'kuudere', 'twist': look['look']['look'].split(': ', 1)[-1],
       'clothing': sp['clothes'], 'clothing_family': 'revealing', 'clothing_subtype': 'sleeveless sackcloth tunic and ragged shorts',
       'dress': 'easterner', 'colors': sp['colors'], 'gear': sp['gear'], 'body_text': sp['body'], 'face': sp['face']}
if not any(x['name'] == row['name'] for x in json.loads(text)['easterner-woman']):
    marker = ' "easterner-woman": [\n'; assert text.count(marker) == 1
    path.write_text(text.replace(marker, marker + '  ' + json.dumps(row, ensure_ascii=False, separators=(',', ':')) + ',\n'))
save(HERE / 'raw/promotion.json', {'id': LOOK_ID, 'source': str(SOURCE), 'files': manifest, 'alpha': alpha, 'sourceCheckFlags': concept['sourceCheckFlags']})
print(f'{LOOK_ID}: {len(files)} exact assets, written spec and concept retained')
