"""Preserve the designer's black-furred Blidger Rowanpelt pick without drawing or recutting anything (as E-0491, E-0493)."""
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
SOURCE = Path.home() / 'airaider-assets/gen/m1-mxqb1ctq'
LOOK_ID = 'wolfkin-man/two-handed-heavy-8'
PREVIOUS = 'wolfkin-man/two-handed-heavy-7'
ARCHETYPES = ['reluctant hero', 'genius']  # the merc's own
TARGET = Path.home() / 'airaider/assets/v6/merc-looks' / LOOK_ID


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def compact(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':'))


def main():
    look = json.loads((SOURCE / 'look.json').read_text())['look']
    # The in-game splash is a full painted panel (D-1273, D-1103 point 1599): declare it, as the offline ones do.
    sp = {**look['spec'], installer.splash_panel.FIELD: installer.splash_panel.OPAQUE_PANEL}
    raw = HERE / 'raw'
    archive = raw / SOURCE.name
    if not archive.exists():
        shutil.copytree(SOURCE, archive)
    save(archive / 'spec.json', sp)
    files = installer.validate(archive / 'u', pixels=False)
    for file in files:
        if file.suffix == '.webp':
            with installer.Image.open(file) as image:
                extrema = image.convert('RGBA').getchannel('A').getextrema()
                assert extrema == ((255, 255) if file.name == 'u-splash.webp' else (0, 255)), (file.name, extrema)
    run = json.loads((SOURCE / 'run.json').read_text())
    assert (sp['race'], sp['gender'], sp['skill']) == ('wolfkin', 'man', 'Two-handed heavy')
    assert run['ok'] and run['name'] == 'Blidger Rowanpelt' and sp['height_cm'] == run['art']['drawnCm'] == 192
    flags = run['art']['checks']['flags']
    manifest = {}
    for source in files:
        target = Path(str(TARGET) + source.name[1:])
        shutil.copyfile(source, target)
        assert digest(source) == digest(target) == digest(SOURCE / source.name)
        manifest[target.name] = digest(target)
    save(Path(str(TARGET) + '.spec.json'), sp)
    manifest[TARGET.name + '.spec.json'] = digest(Path(str(TARGET) + '.spec.json'))
    installer.validate(TARGET, pixels=False)

    concept = {
        'styleLook': True, 'designerApproved': True, 'style': 'Two-handed heavy',
        'styleKey': 'two-handed-heavy', 'name': sp['name'], 'skill': 'Melee',
        'race': 'wolfkin', 'gender': 'man', 'slot': 8, 'group': 'Steady', 'preferredGroup': 'Steady',
        'body': sp['_sheet']['body'], 'bodyDescription': sp['body'], 'appearance': sp['face'],
        'face': sp['expression'], 'details': sp['details'], 'heightCm': sp['height_cm'],
        'clothes': sp['clothes'], 'clothingFamily': 'revealing', 'kit': sp['gear'],
        'action': sp['poses']['splash'], 'palette': [{'name': n, 'hex': h} for n, h in sp['colors']],
        'artPersona': sp['persona'], 'sourcePersonality': sp['personality'], 'work': sp['poses']['work'],
        'archetypes': ARCHETYPES, 'archetypeCount': len(ARCHETYPES),
        'sourceRun': SOURCE.name, 'sourceName': run['name'], 'sourceRecord': 'E-0544',
        'sourceSpec': f'img/units/shared/{LOOK_ID}.spec.json', 'sourceCheckFlags': flags,
    }
    # The catalog keeps one row a line; add ours after the previous approved look and touch no other row.
    path = TOOLS / 'looks.json'
    text = path.read_text()
    if LOOK_ID not in json.loads(text):
        lines = text.split('\n')
        at = next(i for i, line in enumerate(lines) if line.startswith(f'  "{PREVIOUS}": '))
        row = f'  "{LOOK_ID}": {compact(concept)}'
        if lines[at].endswith(','):
            row += ','
        else:
            lines[at] += ','
        lines.insert(at + 1, row)
        text = '\n'.join(lines)
        json.loads(text)
        path.write_text(text)

    path = TOOLS / 'installed.json'
    installed = json.loads(path.read_text())
    installed[LOOK_ID] = {'base': f'img/units/shared/{LOOK_ID}', 'cm': 192, 'drawnCm': 192,
                          'canvas': 'v3', 'source': f'E-0544:{SOURCE.name}'}
    save(path, dict(sorted(installed.items())))

    path = TOOLS / 'style-mapping.json'
    mapping = json.loads(path.read_text())
    row = mapping['tables']['wolfkin-man']['melee']['Two-handed heavy']
    if LOOK_ID not in row[0]:
        row[0].append(LOOK_ID)
        digits = list(row[1])
        for name in ARCHETYPES:
            at = mapping['archetypes'].index(name)
            assert digits[at] != '-', name
            digits[at] = str(len(row[0]) - 1)
        row[1] = ''.join(digits)
        path.write_text(compact(mapping) + '\n')

    path = ROOT / 'v5/src/unitart/data/pools.json'
    text = path.read_text()
    row = {'key': 'two-handed-heavy', 'name': sp['name'], 'body': sp['_sheet']['body'],
           'height_cm': sp['height_cm'], 'furry': 'furry', 'bulge': sp['_sheet']['bulge'],
           'archetype_family': 'reluctant hero',
           'twist': look['look']['look'].split(': ', 1)[-1], 'clothing': sp['clothes'],
           'clothing_family': 'revealing', 'clothing_subtype': 'half-cloak and crossed harness',
           'dress': 'wolfkin', 'colors': sp['colors'], 'gear': sp['gear'],
           'body_text': sp['body'], 'face': sp['face']}
    if not any(r['name'] == row['name'] for r in json.loads(text)['wolfkin-man']):
        marker = ' "wolfkin-man": [\n'
        assert text.count(marker) == 1
        path.write_text(text.replace(marker, marker + '  ' + compact(row) + ',\n'))
    save(raw / 'promotion.json', {'look': LOOK_ID, 'source': str(SOURCE), 'files': manifest, 'sourceCheckFlags': flags})
    print(f'{LOOK_ID}: {len(files)} exact delivered assets, spec, concept and inspiration row retained')


if __name__ == '__main__':
    main()
