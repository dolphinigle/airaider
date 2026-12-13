"""Admit the forty-five extra Intimidation looks to the existing merc queue."""

import argparse
from collections import Counter
from contextlib import redirect_stdout
from hashlib import sha256
from importlib import import_module
from io import StringIO
import json
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory

fresh = import_module('obvious-merc')
progress, policy, run, pilot, trial = fresh.progress, fresh.policy, fresh.run, fresh.pilot, fresh.trial
base = policy.base
read, digest, hashes, once = fresh.read, fresh.digest, fresh.hashes, fresh.once
PREVIOUS, PREVIOUS_UNIT = fresh.RUN, fresh.UNIT + '.service'
PREVIOUS_SHA = '17f909314ebb3dbda3ee6fdfa547340562d8edc1e4760b48969f02417c3a347c'
OLD_SOURCE, REVIEW_RUNTIME = policy.RUNTIME, fresh.REVIEW_RUNTIME
UNARMED = PREVIOUS.with_name('fresh-production-v9')
UNARMED_SHA = '72c0deb9b8008b8a14cbea9985a20c43bab6614d6739585859311e307fbd162c'
RUN = PREVIOUS.with_name('fresh-production-v9-r2')
CAPTURE, RUNTIME, INDEX = RUN / 'capture.json', RUN / 'runtime', RUN / 'extra-render-index.json'
UNIT = 'airaider-e0508-merc-continuation-v9'
SCRIPT = Path(__file__).resolve()
CATALOG = str(pilot.tool_path('merc') / 'looks.json')
ADDITIONS_COMMIT = 'b6ca3d1619a45a51f968191c4c3610f5477a6f27'
RENDER_INDEX = base.render_index
PER_RACE = 5


def additive(earlier, later):
    if any(later.get(key) != row for key, row in earlier.items()):
        raise ValueError('An existing merc concept changed in the additive catalog')
    return [key for key in later if key not in earlier]


def priority_keys(before, revised):
    keys = additive(before, revised)
    races = {key.split('/', 1)[0].rsplit('-', 1)[0] for key in before}
    actual = Counter(key.split('/', 1)[0].rsplit('-', 1)[0] for key in keys)
    if (len(races) != 9 or actual != dict.fromkeys(races, PER_RACE)
            or any(not re.fullmatch(r'[a-z]+-(?:man|woman)/[a-z0-9-]+', key)
                   or revised[key]['skill'] != 'Intimidation' or revised[key]['legacyKey']
                   or not revised[key].get('archetypes') or not revised[key].get('vignette') for key in keys)):
        raise ValueError('Expected five new Intimidation looks for each of the nine merc races')
    return [f'merc/{key}' for key in keys]


def approved_priority(revised):
    before = json.loads(fresh.committed_file(f'{ADDITIONS_COMMIT}^', CATALOG))
    original_additions = json.loads(fresh.committed_file(ADDITIONS_COMMIT, CATALOG))
    approved = priority_keys(before, original_additions)
    if priority_keys(before, revised) != approved:
        raise ValueError('The catalog fix changed the approved Intimidation IDs or their order')
    return approved


def inherited(require_live_publication=False):
    path = PREVIOUS / 'capture.json'
    if digest(path) != PREVIOUS_SHA:
        raise ValueError('The v8 capture changed')
    plan = read(path)
    live = plan['code_sha256']
    if require_live_publication:
        live = {**live, **plan['publication_sha256']}
    if (hashes(pilot.REPO, live) != live or hashes(OLD_SOURCE, plan['source_sha256']) != plan['source_sha256']
            or hashes(REVIEW_RUNTIME, plan['review_runtime_sha256']) != plan['review_runtime_sha256']
            or plan['renderer_index_sha256'] != base.render_hashes(('merc',))):
        raise ValueError('The v8 code, frozen review or source inputs changed')
    return plan


def render_new(runtime, workspace, keys):
    results = []
    tool = runtime / pilot.tool_path('merc') / 'prepare.ts'
    tsx = runtime / 'v5/node_modules/.bin/tsx'
    for qualified in keys:
        _, key = qualified.split('/', 1)
        directory = workspace / qualified
        pilot.command(tsx, tool, key, directory, '--inset-layout', capture_output=True)
        spec = read(directory / 'spec.json')
        concept = read(directory / 'concept.json')
        vignette = concept['vignette'].strip()
        if (concept['id'] != key or spec['_offlineArtLayout'] != pilot.LAYOUT
                or not spec['poses']['splash'].strip() or spec['vignette'] != vignette
                or vignette in spec['poses']['splash'] or digest(directory / 'template.png') != digest(runtime / pilot.TEMPLATE)):
            raise ValueError(f'{key}: frozen preparation changed the layout or authored splash')
        prompts = {}
        for role in run.receipt.ROLES:
            path = directory / f'{role}-prompt.txt'
            prompts[role] = {'sha256': digest(path), 'insetWords': len(path.read_text().split())}
        results.append({'kind': 'merc', 'id': key, **prompts,
                        'prepared_sha256': hashes(directory, trial.PREPARED)})
    return results


def capture(revision):
    old = fresh.check_plan(PREVIOUS_SHA)
    pilot.stopped_units()
    if (policy.service_state(PREVIOUS_UNIT).get('ActiveState') != 'active' or (PREVIOUS / 'stop').exists()):
        raise ValueError('The v8 queue is unavailable for handover')
    if not revision or len(revision) != 40 or subprocess.check_output(
            ['git', 'rev-parse', f'{revision}^{{commit}}'], cwd=pilot.REPO, text=True).strip() != revision:
        raise ValueError('Capture requires the full reviewed Intimidation catalog commit')
    if (revision == ADDITIONS_COMMIT or subprocess.run(
            ['git', 'merge-base', '--is-ancestor', ADDITIONS_COMMIT, revision], cwd=pilot.REPO).returncode
            or digest(UNARMED / 'capture.json') != UNARMED_SHA or (UNARMED / 'handover.json').exists()):
        raise ValueError('Use the revised catalog and preserve the original unarmed capture')
    catalog = fresh.committed_file(revision, CATALOG)
    if (pilot.REPO / CATALOG).read_bytes() != catalog:
        raise ValueError('The reviewed additive catalog must be on the live trunk before capture')
    revised = json.loads(catalog)
    keys = approved_priority(revised)
    additive(read(OLD_SOURCE / CATALOG), revised)
    if set(keys) & set(old['keys']) or any(run.receipt.exists(run.WORK / key) for key in keys):
        raise ValueError('A priority look overlaps existing queue work')
    pilot.check_untouched({'merc': [{'id': key.removeprefix('merc/')} for key in keys]})
    name = str(SCRIPT.relative_to(pilot.REPO))
    if SCRIPT.read_bytes() != fresh.committed_file('HEAD', name):
        raise ValueError('Commit the v9 queue policy before capture')
    source = {**old['source_sha256'], CATALOG: sha256(catalog).hexdigest()}
    with TemporaryDirectory(dir=RUN.parent, prefix='intimidation-merc-capture-') as temp:
        replacement = Path(temp) / 'capture'
        runtime = replacement / 'runtime'
        for path in source:
            target = runtime / path
            target.parent.mkdir(parents=True, exist_ok=True)
            if path == CATALOG:
                target.write_bytes(catalog)
            else:
                shutil.copyfile(OLD_SOURCE / path, target)
        (runtime / 'v5/node_modules').symlink_to((OLD_SOURCE / 'v5/node_modules').resolve(strict=True))
        once(replacement / INDEX.name, render_new(runtime, replacement / 'rendered', keys))
        if hashes(runtime, source) != source:
            raise ValueError('The frozen source snapshot changed during capture')
        plan = {**old, 'keys': [*keys, *old['keys']], 'priority_keys': keys,
                'source_sha256': source, 'catalog_commit': revision,
                'additions_commit': ADDITIONS_COMMIT, 'unarmed_capture_sha256': UNARMED_SHA,
                'extra_render_index_sha256': digest(replacement / INDEX.name),
                'code_sha256': {**old['code_sha256'], name: digest(SCRIPT)},
                'previous_capture_sha256': PREVIOUS_SHA, 'captured_at': trial.timestamp(),
                'new_source_ceiling': old['new_source_ceiling'] + len(keys) * len(run.receipt.ROLES)}
        once(replacement / CAPTURE.name, plan)
        replacement.rename(RUN)
    print(json.dumps({'capture_sha256': digest(CAPTURE), 'priority': keys,
                      'cohort': len(plan['keys']), 'slots': plan['slots']}), flush=True)


def check_plan(expected, require_live_publication=True):
    plan = read(CAPTURE)
    old = inherited(require_live_publication)
    added = plan['priority_keys']
    sources = plan['source_sha256']
    if (digest(CAPTURE) != expected or plan['previous_capture_sha256'] != PREVIOUS_SHA
            or plan['review_profile'] != fresh.PROFILE or plan['slots'] != old['slots'] or plan['kind'] != 'merc'
            or plan['keys'] != [*added, *old['keys']] or len(set(plan['keys'])) != len(plan['keys'])
            or plan['additions_commit'] != ADDITIONS_COMMIT or plan['unarmed_capture_sha256'] != UNARMED_SHA
            or added != approved_priority(read(RUNTIME / CATALOG))
            or digest(INDEX) != plan['extra_render_index_sha256']
            or [f"{row['kind']}/{row['id']}" for row in read(INDEX)] != added
            or sources != {**old['source_sha256'], CATALOG: digest(RUNTIME / CATALOG)}
            or hashes(RUNTIME, sources) != sources or plan['publication_sha256'] != old['publication_sha256']
            or hashes(pilot.REPO, plan['code_sha256']) != plan['code_sha256']):
        raise ValueError('The v9 capture, catalog or reviewed render index changed')
    if require_live_publication and digest(pilot.REPO / CATALOG) != sources[CATALOG]:
        raise ValueError('The live catalog differs from the reviewed addition')
    return plan


def render_index(kinds=pilot.KINDS):
    rows = RENDER_INDEX(kinds)
    if 'merc' in kinds:
        extra = {('merc', row['id']): row for row in read(INDEX)}
        if extra.keys() & rows.keys():
            raise ValueError('An Intimidation render overwrites an inherited layout')
        rows.update(extra)
    return rows


def configure():
    fresh.configure()
    fresh.RUN, fresh.CAPTURE, fresh.UNIT = RUN, CAPTURE, UNIT
    fresh.PREVIOUS, fresh.PREVIOUS_UNIT, fresh.PREVIOUS_SHA = PREVIOUS, PREVIOUS_UNIT, PREVIOUS_SHA
    fresh.previous_plan, fresh.check_plan = inherited, check_plan
    progress.RUN, progress.CAPTURE = RUN, CAPTURE
    policy.RUN, policy.CAPTURE, policy.UNIT = RUN, CAPTURE, UNIT
    policy.SCRIPT, policy.RUNTIME = SCRIPT, RUNTIME
    policy.configure()
    run.check_plan = fresh.supervised_plan
    base.render_index = render_index


def priority_progress(keys):
    publication = read(run.WORK / 'merc/publication.json', {})
    installed = {f'merc/{key}' for key in publication.get('verified', [])}
    counts = dict.fromkeys(('published', 'verified_pending_publication', 'held', 'other_terminal', 'outstanding'), 0)
    for key in keys:
        stage = read(run.WORK / key / 'result.json', {}).get('stage')
        if stage == 'verified':
            bucket = 'published' if key in installed else 'verified_pending_publication'
        elif stage and stage.endswith('hold'):
            bucket = 'held'
        elif stage and stage not in run.receipt.ROLES:
            bucket = 'other_terminal'
        else:
            bucket = 'outstanding'
        counts[bucket] += 1
    latest = progress.progress(keys)
    receipts = [latest[kind] for kind in ('source outcome', 'vision receipt', 'look outcome') if kind in latest]
    return {'total': len(keys), **counts, 'latest_receipt': max(receipts, key=lambda row: row['epoch'], default=None)}


def status():
    output = StringIO()
    with redirect_stdout(output):
        progress.status()
    data = json.loads(output.getvalue())
    data['intimidation'] = priority_progress(read(CAPTURE, {}).get('priority_keys', []))
    print(json.dumps(data, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('capture', 'preflight', 'drain', 'start', 'run', 'status'))
    parser.add_argument('revision_or_capture_sha256', nargs='?')
    args = parser.parse_args()
    value = args.revision_or_capture_sha256
    if not value and args.action != 'status':
        parser.error('Provide the exact catalog commit for capture or the capture hash for other actions')
    if args.action == 'capture':
        return capture(value)
    configure()
    actions = {'preflight': fresh.preflight, 'drain': fresh.drain, 'start': fresh.start,
               'run': progress.supervise, 'status': lambda _: status()}
    return actions[args.action](value)


if __name__ == '__main__':
    raise SystemExit(main())
