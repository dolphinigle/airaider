"""Preserve the designer's Esne Autrey pick without drawing or recutting anything."""
import hashlib
import importlib.util
import json
from pathlib import Path
import shutil
import sys

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
TOOLS = ROOT / 'v6/tools/merc-looks'
sys.path.insert(0, str(TOOLS))
spec = importlib.util.spec_from_file_location('installer', TOOLS / 'install.py')
installer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(installer)
SOURCE = Path.home() / 'airaider-assets/gen/m51-mxhr6hmz'
LOOK_ID = 'westerner-man/holy-7'
TARGET = Path.home() / 'airaider/assets/v6/merc-looks' / LOOK_ID


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    # The existing delivery gate checks the exact files; source quality flags remain recorded.
    files = installer.validate(SOURCE / 'u', pixels=False)
    for file in files:
        if file.suffix == '.webp':
            with installer.Image.open(file) as image:
                low, high = image.getchannel('A').getextrema()
                # Preserve the approved live cutouts without altering their pixels.
                assert low == 0 and high >= 254, (file.name, low, high)
    look = json.loads((SOURCE / 'look.json').read_text())['look']
    sp = look['spec']
    run = json.loads((SOURCE / 'run.json').read_text())
    assert (sp['race'], sp['gender'], sp['skill']) == ('westerner', 'man', 'Holy')
    assert run['ok'] and sp['height_cm'] == run['art']['drawnCm'] == 184
    raw = HERE / 'raw'
    archive = raw / SOURCE.name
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
    manifest[TARGET.name + '.spec.json'] = digest(Path(str(TARGET) + '.spec.json'))
    installer.validate(TARGET, pixels=False)

    concept = {
        'styleLook': True, 'designerApproved': True, 'style': 'Holy',
        'styleKey': 'holy', 'name': sp['name'], 'skill': 'Spirit',
        'race': 'westerner', 'gender': 'man', 'slot': 7, 'group': 'Steady', 'preferredGroup': 'Steady',
        'body': sp['_sheet']['body'], 'bodyDescription': sp['body'], 'appearance': sp['face'],
        'face': sp['expression'], 'details': sp['details'], 'heightCm': sp['height_cm'],
        'clothes': sp['clothes'], 'clothingFamily': 'military', 'kit': sp['gear'],
        'action': sp['poses']['splash'], 'palette': [{'name': n, 'hex': h} for n, h in sp['colors']],
        'artPersona': sp['persona'], 'sourcePersonality': sp['personality'], 'work': sp['poses']['work'],
        'archetypes': ['idealist'], 'archetypeCount': 1,
        'sourceRun': SOURCE.name, 'sourceName': run['name'], 'sourceRecord': 'E-0493',
        'sourceSpec': f'img/units/shared/{LOOK_ID}.spec.json',
        'sourceCheckFlags': run['art']['checks']['flags'],
    }
    path = TOOLS / 'looks.json'
    looks = json.loads(path.read_text()); looks[LOOK_ID] = concept; save(path, looks)
    path = TOOLS / 'installed.json'
    installed = json.loads(path.read_text())
    installed[LOOK_ID] = {'base': f'img/units/shared/{LOOK_ID}', 'cm': 184, 'drawnCm': 184,
                          'canvas': 'v3', 'source': f'E-0493:{SOURCE.name}'}
    save(path, dict(sorted(installed.items())))

    path = ROOT / 'v5/src/unitart/data/pools.json'
    text = path.read_text(); pools = json.loads(text)
    row = {'key': 'holy', 'name': sp['name'], 'body': sp['_sheet']['body'],
           'height_cm': sp['height_cm'], 'furry': 'none', 'bulge': sp['_sheet']['bulge'],
           'archetype_family': 'idealist',
           'twist': look['look']['look'].split(': ', 1)[-1], 'clothing': sp['clothes'],
           'clothing_family': 'military', 'clothing_subtype': 'sleeveless warpriest cuirass',
           'dress': 'western', 'colors': sp['colors'], 'gear': sp['gear'],
           'body_text': sp['body'], 'face': sp['face']}
    rows = pools['westerner-man']
    if not any(r['name'] == row['name'] for r in rows):
        # Preserve the compact hand-curated table formatting, adding only the approved row.
        marker = ' "westerner-man": [\n'
        assert text.count(marker) == 1
        text = text.replace(marker, marker + '  ' + json.dumps(row, ensure_ascii=False, separators=(',', ':')) + ',\n')
        path.write_text(text)
    save(raw / 'promotion.json', {'look': LOOK_ID, 'source': str(SOURCE), 'files': manifest,
                                'sourceCheckFlags': concept['sourceCheckFlags']})
    print(f'{LOOK_ID}: {len(files)} exact delivered assets, spec, concept and inspiration row retained')


if __name__ == '__main__':
    main()
