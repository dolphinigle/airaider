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
SOURCE = Path.home() / 'airaider-assets/gen/c451-mxj44y9z'
LOOK_ID = 'northerner-man/thrall-doctor-6'
TARGET = Path.home() / 'airaider/assets/v6/merc-looks' / LOOK_ID
save = lambda path, data: path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
digest = lambda path: hashlib.sha256(path.read_bytes()).hexdigest()

files = installer.validate(SOURCE / 'u', pixels=False)
alpha = {}
for source in files:
    if source.suffix == '.webp':
        with installer.Image.open(source) as image:
            alpha[source.name] = image.getchannel('A').getextrema()
            assert alpha[source.name][0] == 0 and alpha[source.name][1] >= 254
look = json.loads((SOURCE / 'look.json').read_text())['look']
sp = look['spec']
run = json.loads((SOURCE / 'run.json').read_text())
assert (sp['race'], sp['gender'], sp['skill']) == ('northerner', 'man', 'Doctor')
assert run['ok'] and sp['height_cm'] == run['art']['drawnCm'] == 186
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
concept = {'id': LOOK_ID, 'name': sp['name'], 'race': sp['race'], 'gender': 'man', 'skill': 'Doctor',
           'slot': 6, 'origin': 'approved', 'legacyKey': None, 'designerApproved': True,
           'approvedDispositions': ['Unruffled', 'Charmer'], 'temperament': 'Unruffled',
           'concept': look['look']['look'], 'restraint': {'weight': 'none', 'signature': 'none', 'worn': ''},
           'sources': {'record': 'E-0504', 'run': SOURCE.name, 'name': run['name'],
                       'writtenSpec': f'img/units/shared/{LOOK_ID}.spec.json'},
           'workTrade': 'Doctor', 'families': {'build': sp['_sheet']['body'], 'outfit': 'sleeveless linen tunic and shorts', 'work': 'grinding herbs', 'kit': 'herbalist pestle'},
           'spec': sp, 'splash': sp['poses']['splash'], 'vignette': sp['vignette'], 'poses': poses,
           'sourceCheckFlags': run['art']['checks']['flags']}
path = ROOT / 'v6/tools/thrall-looks/looks.json'
entries = json.loads(path.read_text()); entries[LOOK_ID] = concept
path.write_text('{\n' + ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in entries.items()) + '\n}\n')
path = TOOLS / 'installed.json'; installed = json.loads(path.read_text())
installed[LOOK_ID] = {'base': f'img/units/shared/{LOOK_ID}', 'cm': 186, 'drawnCm': 186, 'canvas': 'v3', 'source': 'E-0504:' + SOURCE.name}
save(path, dict(sorted(installed.items())))
path = ROOT / 'v5/src/unitart/data/pools.json'; text = path.read_text()
row = {'key': 'doctor', 'name': sp['name'], 'body': sp['_sheet']['body'], 'height_cm': 186, 'furry': 'none', 'bulge': 'none',
       'archetype_family': 'slacker', 'twist': look['look']['look'].split(': ', 1)[-1],
       'clothing': sp['clothes'], 'clothing_family': 'revealing', 'clothing_subtype': 'worn linen tunic and shorts',
       'dress': 'northern', 'colors': sp['colors'], 'gear': sp['gear'], 'body_text': sp['body'], 'face': sp['face']}
if not any(x['name'] == row['name'] for x in json.loads(text)['northerner-man']):
    marker = ' "northerner-man": [\n'; assert text.count(marker) == 1
    path.write_text(text.replace(marker, marker + '  ' + json.dumps(row, ensure_ascii=False, separators=(',', ':')) + ',\n'))
save(HERE / 'raw/promotion.json', {'id': LOOK_ID, 'source': str(SOURCE), 'files': manifest, 'alpha': alpha, 'sourceCheckFlags': concept['sourceCheckFlags']})
print(f'{LOOK_ID}: {len(files)} exact assets, written spec and concept retained')
