#!/usr/bin/env python3
"""Inventory native render receipts and installed art without changing either."""
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re

REPO = Path(__file__).resolve().parents[2]
TOOLS = REPO / 'v6/tools/merc-looks'
PRODUCTION, PILOT = [
    next((REPO / 'experiments').glob(f'E-{number}-*')) / tail
    for number, tail in [('0450', 'raw/draws'), ('0483', 'raw')]
]
VERSIONED = {
    f'E-{number}': folder / 'raw' / version
    for number, version in [('0488', 'e0487-v1'), ('0492', 'combat-v1')]
    for folder in (REPO / 'experiments').glob(f'E-{number}-*')
}
PUBLIC = REPO / 'v5/public'
ASSETS = (
    'splash', 'face', 'face-happy', 'face-serious', 'face-shocked',
    'idle', 'idle-b', 'walk', 'walk-b', 'rest', 'rest-b', 'work', 'work-b',
    'leisure', 'serious', 'celebrate', 'hurt', 'windup', 'attack',
)
ROLE_NAMES = ('splash', 'sheet')


def load(path):
    return json.loads(path.read_text())


def continuation_roots(folder):
    roots = {}
    for version, filename, label in ((1, 'merc-cohort.json', 'E-0499'), (2, 'merc-rearm.json', 'E-0499-v2')):
        manifest = folder / filename
        if not manifest.is_file():
            continue
        expected = [f'raw/merc-v{version}/window-{number}' for number in range(1, 5)]
        if load(manifest)['evidence_roots'] != expected:
            raise ValueError('The E-0499 source roots differ from its four captured windows')
        roots.update({f'{label}-window-{number}': folder / path for number, path in enumerate(expected, start=1)})
    return roots


for folder in (REPO / 'experiments').glob('E-0499-*'):
    VERSIONED.update(continuation_roots(folder))


def stock_key(group, skill, style):
    style_slug = re.sub(r'[^a-z0-9]+', '-', style.lower()).strip('-')
    if style == 'Unorthodox':
        style_slug += f'-{skill}'
    if style in {'Fire', 'Frost', 'Lightning', 'Dark', 'Elemental', 'Blood'}:
        style_slug += '-magic'
    if (skill, style) == ('spirit', 'Nature'):
        style_slug = 'spirit-nature'
    return f'{group}/{style_slug}'


def role_receipt(folder, role, record_hash):
    native = folder / f'{role}.png'
    candidate = folder / f'{role}.candidate.png'
    prompt = folder / f'{role}-prompt.txt'
    source = next((p for p in (native, candidate) if p.is_file()), None)
    if source is None:
        return None
    lines = prompt.read_text().splitlines() if prompt.is_file() else []
    background = next((line for line in reversed(lines) if line.startswith('Background:')), '')
    ink = any(line.startswith('Ink and paint:') for line in lines)
    style = 'unknown'
    if role == 'splash':
        if ink:
            style = 'old-splash-ink'
        elif 'transparent' in background.lower():
            style = 'painted-splash-prompt'
    elif 'transparent' in background.lower():
        style = 'old-transparent-sheet'
    elif '#FF00FF' in background.upper() and ink:
        style = 'magenta-sheet-prompt'
    receipt = {'file': source.name, 'style': style}
    if record_hash:
        receipt['sha256'] = sha256(source.read_bytes()).hexdigest()
    return receipt


def pair(folder, record_hash=False):
    return {role: receipt for role in ROLE_NAMES
            if (receipt := role_receipt(folder, role, record_hash))}


def complete_files(prefix):
    return (Path(f'{prefix}.fx.json').is_file()
            and all(Path(f'{prefix}-{role}.webp').is_file() for role in ASSETS))


def has_native_pair(receipts):
    return all(receipts.get(role, {}).get('file') == f'{role}.png' for role in ROLE_NAMES)


def has_corrected_pair(receipts):
    return (
        has_native_pair(receipts)
        and receipts['splash']['style'] == 'painted-splash-prompt'
        and receipts['sheet']['style'] == 'magenta-sheet-prompt'
    )


def derive(mapping, installed, looks):
    for root in (PRODUCTION, PILOT):
        if not root.is_dir():
            raise FileNotFoundError(f'Missing render receipt archive: {root}')
    combat = set()
    stock_fallbacks = set()
    groups = 0
    for group, skills in mapping['tables'].items():
        for skill, styles in skills.items():
            for style, (ids, *_assignments) in styles.items():
                groups += 1
                combat.update(look for look in ids if look is not None)
                if None in ids:
                    stock_fallbacks.add(stock_key(group, skill, style))

    entries = {}
    totals = Counter()
    prior_style = Counter()
    seen = combat | installed.keys() | {
        '/'.join(folder.parts[-2:])
        for root in (PRODUCTION, PILOT, *VERSIONED.values()) for folder in root.glob('*/*')
        if folder.is_dir() and (folder / 'spec.json').is_file()
    }
    missing_concepts = combat - looks.keys()
    if missing_concepts:
        raise ValueError(f'Combat catalog points to missing concepts: {sorted(missing_concepts)}')
    for look in sorted(seen & looks.keys()):
        record = {}
        installed_row = installed.get(look)
        files_complete = False
        if installed_row:
            files_complete = complete_files(PUBLIC / installed_row['base'])
            record['installed'] = {'source': installed_row['source'], 'files_complete': files_complete}
            if 'portraitReview' in installed_row:
                record['installed']['portrait_review'] = installed_row['portraitReview']
        old = pair(PRODUCTION / look)
        pilot = pair(PILOT / look, record_hash=True)
        versioned = {}
        for experiment, root in VERSIONED.items():
            work = root / look
            sources = pair(work, record_hash=True)
            markers = sorted(file.name for file in work.iterdir()
                             if file.name.endswith(('.attempt', '.limit', '.hold', '-request.json'))
                             or file.name in {'claimed.json', 'result.json', 'blocked.json'}) if work.is_dir() else []
            if sources or markers:
                versioned[experiment] = {'sources': sources, 'markers': markers}
        if versioned:
            record['versioned_receipts'] = versioned
        if old:
            record['production_sources'] = old
        if pilot:
            record['pilot_sources'] = pilot
        prior = {}
        for folder in sorted((PRODUCTION / look).parent.glob(f'{Path(look).name}.attempt*')):
            if folder.is_dir() and (prior_pair := pair(folder)):
                prior[folder.name] = prior_pair
        if prior:
            record['prior_attempt_sources'] = prior
        old_style = any(x['style'].startswith('old-') for x in old.values())
        verified_native_pair = has_native_pair(old)
        current_pilot = has_corrected_pair(pilot)
        current_production = has_corrected_pair(old) or any(
            has_corrected_pair(entry['sources']) for entry in versioned.values())
        if old_style:
            record['deferred_style_update'] = 'reuse-corrected-pilot' if current_pilot else 'redraw'
            prior_style['looks'] += 1
            prior_style['corrected_pilot_replacements'] += int(current_pilot)
            prior_style['installed_looks'] += int(files_complete)
            prior_style['installed_looks_with_corrected_pilot'] += int(files_complete and current_pilot)
            for role, receipt in old.items():
                if receipt['style'].startswith('old-'):
                    file_kind = 'candidate' if receipt['file'] == f'{role}.candidate.png' else 'native'
                    plural_role = 'splashes' if role == 'splash' else 'sheets'
                    prior_style[f'{file_kind}_{plural_role}'] += 1
        if current_production:
            record['status'] = 'current-style-installed' if files_complete else 'current-style-pair-held'
        elif current_pilot:
            record['status'] = 'corrected-pilot-awaiting-publication'
        elif installed_row and installed_row['source'].startswith('E-0354:'):
            record['status'] = 'stock-style-unverified'
        elif old_style:
            if installed_row and files_complete:
                record['status'] = 'old-style-installed'
            else:
                record['status'] = 'old-style-pair-held' if verified_native_pair else 'old-style-source-held'
        elif record:
            record['status'] = 'style-unverified'
        if record:
            entries[look] = record
        if look in combat:
            if files_complete:
                work = 'installed_files_present'
            elif current_pilot:
                work = 'corrected_pilot_publication_pending'
            elif current_production:
                work = 'current_native_pair_held'
            elif verified_native_pair:
                work = 'old_native_pair_held' if old_style else 'unclassified_native_pair_held'
            elif old or any(entry['sources'] for entry in versioned.values()):
                work = 'partial_verified_native_sources'
            elif versioned:
                work = 'prior_attempt_needs_recovery'
            else:
                work = 'no_native_sources'
            totals[work] += 1
    for key in sorted(stock_fallbacks):
        complete = complete_files(PUBLIC / 'img/units' / key)
        entries[f'stock:{key}'] = {'status': 'stock-style-unverified', 'files_complete': complete}
        totals['stock_fallback_files_present' if complete else 'stock_fallback_files_missing'] += 1
    return {
        'source_roots': {'production_sources': str(PRODUCTION.relative_to(REPO)),
                         'pilot_sources': str(PILOT.relative_to(REPO)),
                         **{key: str(path.relative_to(REPO)) for key, path in VERSIONED.items()}},
        'combat_groups': groups,
        'combat_slots': len(combat) + len(stock_fallbacks),
        'combat_coverage': dict(sorted(totals.items())),
        'old_style': dict(sorted(prior_style.items())),
        'looks': entries,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=TOOLS / 'render-status.json')
    args = parser.parse_args()
    inventory = derive(*(load(TOOLS / name) for name in ('style-mapping.json', 'installed.json', 'looks.json')))
    summary = {key: value for key, value in inventory.items() if key != 'looks'}
    lines = json.dumps(summary, indent=2).splitlines()[:-1]
    lines[-1] += ','
    lines.append('  "looks": {')
    lines.append(',\n'.join(f'    {json.dumps(key)}: {json.dumps(record, sort_keys=True)}'
                            for key, record in inventory['looks'].items()))
    lines += ['  }', '}']
    args.output.write_text('\n'.join(lines) + '\n')
    print(json.dumps(inventory['combat_coverage'], sort_keys=True))


if __name__ == '__main__':
    main()
