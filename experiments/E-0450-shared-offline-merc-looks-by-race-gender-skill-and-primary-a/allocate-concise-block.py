"""Allocate and score the frozen E-0450 40-pair sheet-prompt comparison."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import time
from tempfile import NamedTemporaryFile

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
RUN = (HERE / 'raw/draws').resolve()
BLOCK = HERE / 'concise-sheet-block40.json'
CODE = 'e0450-tool-matched-40-v1'
STYLE = 'e0450-concise-sheet-v1'


def read(path):
    return json.loads(path.read_text()) if path.is_file() else {}


def prepared(key):
    return any((RUN / key / name).exists() for name in (
        'spec.json', 'template.png', 'splash-prompt.txt', 'sheet-prompt.txt',
        'splash.png', 'sheet.png', 'splash.attempt', 'sheet.attempt', 'result.json'))


def kit_family(kit):
    families = {
        'reach-tool': 'sledge|mallet|hammer|baton|staff|crook|bill|spade|sword|rope|pole',
        'precision-hand-tool': 'chisel|knife|punch|ruler|shears|scissors|awl|fork|brush|tongs|blade|file',
        'container': 'glass|pan|bowl|flask|crock|mortar|cup|basket|scoop|tray|jar|waterskin|pot',
        'combat-ranged': 'sling|crossbow|blunderbuss|harpoon|firearm|quarrel',
        'work-object': 'dial|board|parcel|tile|panels|counter|shoe|book|map|flag|lock|splint|mirror',
    }
    return next((family for family, tokens in families.items() if re.search(r'\b(?:' + tokens + r')\b', kit, re.I)), 'other-held')


def allocate():
    active = RUN / 'active-cohort.json'
    cohort = read(active)
    if not cohort:
        raise ValueError('No active production order')
    looks = read(REPO / 'v6/tools/merc-looks/looks.json')
    pilots = set(read(HERE / 'concise-sheet-pilots.json'))
    eligible = []
    for position, key in enumerate(cohort['selected'], 1):
        style = looks[key]
        if key in pilots or style['legacyKey'] or not style['kit'].strip() or prepared(key):
            continue
        kit = style['kit'].split('. Finish the carried tools', 1)[0]
        eligible.append({'look': key, 'position': position, 'skill': style['skill'],
                         'role': style.get('seedName', style['name']), 'kit_family': kit_family(kit)})
        if len(eligible) == 80:
            break
    if len(eligible) != 80:
        raise ValueError('Fewer than 80 unprepared tool-bearing looks in this invocation')
    remaining = list(eligible)
    pairs = []
    for match, fields in (
        ('same-skill-role', ('skill', 'role')), ('same-skill', ('skill',)),
        ('same-tool-family', ('kit_family',)), ('queue-neighbors', ()),
    ):
        pools = {}
        for look in remaining:
            key = tuple(look[field] for field in fields)
            pools.setdefault(key, []).append(look)
        remaining = []
        for pool in pools.values():
            groups = [pool[i:i+2] for i in range(0, len(pool), 2)]
            for group in groups:
                if len(group) == 2:
                    pairs.append((match, *group))
                else:
                    remaining.extend(group)
        remaining.sort(key=lambda row: row['position'])
    assert len(pairs) == 40 and not remaining
    pairs.sort(key=lambda pair: pair[1]['position'])
    rows = {}
    for n, (match, near, far) in enumerate(pairs, 1):
        for offset, look in enumerate((near, far)):
            # Alternate which member gets the concise brief. Both arms have
            # the earlier position in exactly 20 matched blocks.
            rows[look['look']] = {**look, 'pair': n, 'match': match, 'arm': 'concise' if (n + offset) % 2 else 'standard'}
    return {'cohort': CODE, 'selection_sha256': hashlib.sha256(active.read_bytes()).hexdigest(),
            'looks': sorted(rows.values(), key=lambda x: x['position'])}


def score():
    block = read(BLOCK)
    if not block:
        raise ValueError('No frozen block to score')
    first = {}
    keys = {x['look'] for x in block['looks']}
    for line in (RUN / 'production.log').read_text().splitlines():
        key, _, outcome = line.partition(' ')
        if key in keys and outcome and outcome != 'paused':
            first.setdefault(key, outcome)
    out = []
    for entry in block['looks']:
        key = entry['look']
        work = RUN / key
        spec = read(work / 'spec.json')
        result = read(work / 'result.json')
        review = read(work / 'review.json')
        outcome = first.get(key)
        stage = outcome.split(':')[0] if outcome else result.get('stage', 'pending')
        out.append({**entry, 'prepared': bool(spec),
                    'style_matches': None if not spec else spec.get('_offlineSheetCohort') == CODE and
                    (spec.get('_offlineSheetStyle') == STYLE) == (entry['arm'] == 'concise'),
                    'source_pair': all((work / (part+'.png')).is_file() for part in ('splash','sheet')),
                    'first_stage': stage, 'first_outcome': outcome or result.get('reason', ''),
                    'visual_pass': review.get('visual_ok'), 'first_install': stage == 'installed',
                    'notes': review.get('notes', '')})
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--freeze', action='store_true')
    parser.add_argument('--status', action='store_true')
    parser.add_argument('--watch', action='store_true', help='Record outcomes while the named production invocation runs')
    args = parser.parse_args()
    if args.watch:
        command = ['systemctl', '--user', 'show', 'airaider-e0450-production.service', '-p', 'InvocationID', '--value']
        invocation = subprocess.check_output(command, text=True).strip()
        if not invocation:
            raise ValueError('No active E-0450 production invocation to monitor')
        out = HERE / 'raw/concise-block40-status.json'
        while True:
            rows = score()
            with NamedTemporaryFile('w', dir=out.parent, delete=False) as file:
                json.dump(rows, file, indent=2)
                file.write('\n')
            Path(file.name).replace(out)
            if all(row['first_stage'] != 'pending' for row in rows):
                break
            if subprocess.check_output(command, text=True).strip() != invocation:
                break
            time.sleep(45)
        return
    if args.status:
        print(json.dumps(score(), indent=2))
        return
    value = allocate()
    if args.freeze:
        if BLOCK.exists():
            raise ValueError('The prompt comparison is already frozen')
        changed = [row['look'] for row in value['looks'] if prepared(row['look'])]
        if changed:
            raise ValueError('Queue advanced during selection; allocate again: ' + ', '.join(changed))
        with NamedTemporaryFile('w', dir=HERE, delete=False) as file:
            json.dump(value, file, indent=2)
            file.write('\n')
        Path(file.name).replace(BLOCK)
    print(json.dumps(value, indent=2))


if __name__ == '__main__':
    main()
