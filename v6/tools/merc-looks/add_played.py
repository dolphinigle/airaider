"""Add a unit picture the designer made in play as another shared style look (D-1103 points 1369, 1625). Draws and recuts nothing.

  python3 v6/tools/merc-looks/add_played.py <run in ~/airaider-assets/gen> <E-NNNN> --name "Simaro Topaz" --archetypes "silent protector,laid-back" \\
      --group Steady --clothing revealing --subtype "sleeveless ice plate" [--family "silent protector"]

For a merc with a fighting style: copies the exact files to the media repo, keeps the sources in the experiment's raw/, and adds the rows of
looks.json, installed.json, style-mapping.json and the inspiration pool. Then: node scripts/even-looks.mjs in v5/. Safe to run twice.
"""
import argparse
import json
from pathlib import Path
import shutil

import install as installer

ROOT = Path(__file__).resolve().parents[3]
TOOLS = Path(__file__).resolve().parent
digest = installer.digest


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


def compact(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':'))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for flag in ('run', 'record'):
        ap.add_argument(flag)
    for flag in ('--name', '--archetypes', '--group', '--clothing', '--subtype'):
        ap.add_argument(flag, required=True)
    ap.add_argument('--family')
    a = ap.parse_args()
    archetypes = [x.strip() for x in a.archetypes.split(',')]
    source_dir = Path.home() / 'airaider-assets/gen' / a.run
    here = next((ROOT / 'experiments').glob(f'{a.record}-*'))
    look = json.loads((source_dir / 'look.json').read_text())['look']
    sp = look['spec']
    run = json.loads((source_dir / 'run.json').read_text())
    assert run['ok'] and run['name'] == a.name, run['name']
    cm, drawn = sp['height_cm'], run['art']['drawnCm']
    table, style = f"{sp['race']}-{sp['gender']}", sp['skill']
    with installer.Image.open(source_dir / 'u-splash.webp') as image:
        if image.convert('RGBA').getchannel('A').getextrema() == (255, 255):
            sp[installer.splash_panel.FIELD] = installer.splash_panel.OPAQUE_PANEL  # a full painted splash (D-1273)

    path = TOOLS / 'style-mapping.json'
    mapping = json.loads(path.read_text())
    skill, row = next((s, styles[style]) for s, styles in mapping['tables'][table].items() if style in styles)
    looks = json.loads((TOOLS / 'looks.json').read_text())
    look_id = next((k for k, v in looks.items() if v.get('sourceRun') == a.run), None)
    if not look_id:
        prefix, last = row[0][-1].rsplit('-', 1)
        look_id = f'{prefix}-{int(last) + 1}'
        assert look_id not in looks and len(row[0]) < 10
    target_base = Path.home() / 'airaider/assets/v6/merc-looks' / look_id

    archive = here / 'raw' / a.run
    if not archive.exists():
        shutil.copytree(source_dir, archive)
    save(archive / 'spec.json', sp)
    manifest = {}
    for file in installer.validate(archive / 'u', pixels=False):
        target = Path(str(target_base) + file.name[1:])
        shutil.copyfile(file, target)
        assert digest(target) == digest(source_dir / file.name)
        manifest[target.name] = digest(target)
    save(Path(str(target_base) + '.spec.json'), sp)
    installer.validate(target_base, pixels=False)

    if look_id not in looks:
        previous = [v for v in (looks[k] for k in row[0] if k) if v.get('styleKey')][-1]
        concept = {
            'styleLook': True, 'designerApproved': True, 'style': style, 'styleKey': previous['styleKey'],
            'name': sp['name'], 'skill': previous['skill'], 'race': sp['race'], 'gender': sp['gender'],
            'slot': int(look_id.rsplit('-', 1)[1]), 'group': a.group, 'preferredGroup': a.group,
            'body': sp['_sheet']['body'], 'bodyDescription': sp['body'], 'appearance': sp['face'],
            'face': sp['expression'], 'details': sp['details'], 'heightCm': cm,
            'clothes': sp['clothes'], 'clothingFamily': a.clothing, 'kit': sp['gear'],
            'action': sp['poses']['splash'], 'palette': [{'name': n, 'hex': h} for n, h in sp['colors']],
            'artPersona': sp['persona'], 'sourcePersonality': sp['personality'], 'work': sp['poses']['work'],
            'archetypes': archetypes, 'archetypeCount': len(archetypes),
            'sourceRun': a.run, 'sourceName': run['name'], 'sourceRecord': a.record,
            'sourceSpec': f'img/units/shared/{look_id}.spec.json', 'sourceCheckFlags': run['art']['checks']['flags'],
        }
        # One row a line: insert ours after the group's last look, touch no other row.
        lines = (TOOLS / 'looks.json').read_text().split('\n')
        at = next(i for i, line in enumerate(lines) if line.startswith(f'  "{row[0][-1]}": '))
        assert json.loads('{' + lines[at].rstrip(',') + '}')
        comma = ',' if lines[at].endswith(',') else ''
        lines[at] = lines[at].rstrip(',') + ','
        lines.insert(at + 1, f'  "{look_id}": {compact(concept)}{comma}')
        text = '\n'.join(lines)
        assert len(json.loads(text)) == len(looks) + 1
        (TOOLS / 'looks.json').write_text(text)

    installed = json.loads((TOOLS / 'installed.json').read_text())
    installed[look_id] = {'base': f'img/units/shared/{look_id}', 'cm': cm, 'drawnCm': drawn, 'canvas': 'v3', 'source': f'{a.record}:{a.run}'}
    save(TOOLS / 'installed.json', dict(sorted(installed.items())))

    if look_id not in row[0]:
        row[0].append(look_id)
        digits = list(row[1])
        for name in archetypes:
            at = mapping['archetypes'].index(name)
            assert digits[at] != '-', name
            digits[at] = str(len(row[0]) - 1)
        row[1] = ''.join(digits)
        path.write_text(compact(mapping) + '\n')

    path = ROOT / 'v5/src/unitart/data/pools.json'
    text = path.read_text()
    key = look_id.split('/')[1].rsplit('-', 1)[0]
    if not any(r['name'] == sp['name'] and r['key'] == key for r in json.loads(text)[table]):
        worn = [r['dress'] for r in json.loads(text)[table] if r.get('dress')]
        pool = {'key': key, 'name': sp['name'], 'body': sp['_sheet']['body'], 'height_cm': cm,
                'furry': 'furry' if sp['furry'] else 'none', 'bulge': sp['_sheet']['bulge'],
                'archetype_family': a.family or archetypes[0], 'twist': look['look']['look'].split(': ', 1)[-1],
                'clothing': sp['clothes'], 'clothing_family': a.clothing, 'clothing_subtype': a.subtype,
                'dress': max(set(worn), key=worn.count), 'colors': sp['colors'], 'gear': sp['gear'], 'body_text': sp['body'], 'face': sp['face']}
        marker = f' "{table}": [\n'
        assert text.count(marker) == 1
        path.write_text(text.replace(marker, marker + '  ' + compact(pool) + ',\n'))
    save(here / 'raw/promotion.json', {'look': look_id, 'source': str(source_dir), 'files': manifest})
    print(f'{look_id}: {len(manifest)} exact files, spec, concept and inspiration row; flags {run["art"]["checks"]["flags"]}')


if __name__ == '__main__':
    main()
