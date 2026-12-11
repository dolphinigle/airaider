"""Exercise prefixed production capture, receipt, review and checkpoint paths without calls."""

import argparse
from contextlib import redirect_stdout
import io
from importlib import import_module
import json
from pathlib import Path
import shutil
import sys
from unittest.mock import patch

bulk = import_module('fresh-production')
pilot, receipt = bulk.pilot, bulk.receipt
read, hashes = bulk.read, bulk.hashes
MOCK_READ = r"""
import json, sys
from pathlib import Path
runtime, work, source, kind = map(Path, sys.argv[1:])
sys.path[:0] = [str(runtime / 'v6/tools' / name) for name in ('merc-looks', 'thrall-looks')]
import sprite_review as sprite
import thrall_review as thrall
saved = json.loads((source / 'sprite-read.json').read_text())
calls = 0
def replay(views, prompt, system, timeout, meta):
    global calls
    calls += 1
    assert calls == 1 and sprite.hashes(work, [view.name for view in views]) == saved['images']
    assert prompt + '\n' == (source / 'sprite-review-prompt.txt').read_text() and system == saved['system']
    meta.update(saved['call'])
    return saved['answer']
sprite.read_luna = replay
if str(kind) == 'thrall':
    concept = thrall.prepare_binding(work)
    result = thrall.with_thrall_policy(concept, lambda: sprite.run(work))
    assert thrall.verified(work)['look'] == concept['id']
else:
    result = sprite.run(work)
assert calls == 1
raise SystemExit(result)
"""


def run(destination, followup=False):
    pilot_root = bulk.SECOND_PILOT_ROOT if followup else bulk.INITIAL_PILOT_ROOT
    pilot_plan = read(pilot_root / 'plan.json')
    runtime = pilot_root / 'runtime'
    assert hashes(runtime, pilot_plan['source_sha256']) == pilot_plan['source_sha256']
    assert pilot_plan['source_sha256'][str(bulk.PILOT_SOURCE.relative_to(pilot.REPO))] == bulk.digest(bulk.PILOT_SOURCE)
    merc_key = 'northerner-woman/weapon-and-shield-4' if followup else 'elf-woman/polearm-4'
    sources = {
        f'merc/{merc_key}': pilot_root / 'merc' / merc_key,
        'thrall/catkin-man/thrall-artistry-1': pilot_root / 'offline-preflight/thrall-normal',
    }
    destination.mkdir(parents=True)
    (destination / 'runtime').symlink_to(runtime, target_is_directory=True)
    locks = destination / 'slots'
    locks.mkdir()
    render = {(r['kind'], r['id']): r for r in read(pilot.RENDER)}
    archived = {key: hashes(source, ('splash.png', 'sheet.png', 'sprite-read.json')) for key, source in sources.items()}
    phases = []
    original = bulk.producer.run_phase
    genuine_prepare = pilot.prepare_look

    def prepare(kind, key, rendered):
        if kind == 'merc':
            return genuine_prepare(kind, key, rendered)
        work = destination / kind / key
        work.mkdir(parents=True)
        names = (*pilot.trial.PREPARED, 'prepared.json')
        for name in names:
            shutil.copyfile(sources[f'{kind}/{key}'] / name, work / name)
        return {'inputs': hashes(work, names)}

    def simulate(work, phase, args):
        key = str(work.relative_to(destination))
        if phase == 'draw':
            role = args[-1]
            assert role in ('splash', 'sheet')
            shutil.copyfile(sources[key] / f'{role}.png', work / f'{role}.png')
            phases.append([key, role])
            return 0, 'Simulated exact native admission'
        if phase == 'sprite-review':
            phases.append([key, 'one simulated combined read'])
            return original(work, phase, [sys.executable, '-c', MOCK_READ, pilot.RUNTIME,
                                          work, sources[key], key.split('/', 1)[0]])
        return original(work, phase, args)

    def merc_media(approved):
        assert set(approved) == {merc_key} and bulk.trial.RUN == destination / 'merc'
        bulk.producer.marker(bulk.trial.RUN / 'publication.json', {'verified': list(approved)})
        return {'verified': list(approved)}

    def thrall_media(directory, key, work, *_args):
        assert directory == destination and work == destination / 'thrall' / key
        proof = pilot.verify_exports(work)
        assert proof['look'] == key and len(proof['sha256']) == 21
        bulk.producer.marker(directory / 'verified-index.json', {key: proof})

    with (patch.object(bulk.queue, 'RUN', destination),
          patch.object(pilot, 'RUN', destination), patch.object(pilot, 'RUNTIME', runtime),
          patch.object(pilot, 'SLOTS', locks),
          patch.object(bulk, 'prepare_source', side_effect=prepare),
          patch.object(bulk, 'available', return_value=True),
          patch.object(bulk.producer, 'RUN', destination), patch.object(bulk.producer, 'run_phase', side_effect=simulate),
          patch.object(bulk.queue.publish, 'publish', side_effect=merc_media),
          patch.object(bulk.media, 'publish', side_effect=thrall_media)):
        for key, slot in zip(sources, (0, 2), strict=True):
            stage = bulk.look(key, slot, destination, {'carry': {}}, {}, {}, render, 'offline',
                              float('inf'))
            assert stage == 'verified', (key, stage, read(destination / key / 'blocked.json', {}))
            work = destination / key
            inputs = receipt.prepared(work, key)
            assert receipt.completed(work, 'splash', inputs) == archived[key]['splash.png']
            assert receipt.completed(work, 'sheet', inputs) == archived[key]['sheet.png']
        publication_plan = destination / 'publication-smoke-plan.json'
        bulk.once(publication_plan, {'publication_sha256': pilot_plan['publication_sha256']})
        with (patch.object(pilot, 'REPO', pilot.RUNTIME),
              patch.object(bulk, 'CAPTURE', publication_plan)):
            published = bulk.publish(destination, sources, {}, {}, final=True)
    assert published['merc']['verified'] == [merc_key]
    assert published['thrall'] == ['catkin-man/thrall-artistry-1']
    assert all(archived[key] == hashes(source, archived[key]) for key, source in sources.items())
    result = {'provider_calls': 0, 'remote_writes': 0, 'phases': phases, 'published': published,
              'retained_sources_sha256': archived, 'pilot_capture_sha256': bulk.digest(pilot_root / 'plan.json')}
    bulk.once(destination / 'proof.json', result)
    print(json.dumps(result, indent=2))


REPLAY_READ = r"""
import sys
from pathlib import Path
runtime, work = map(Path, sys.argv[1:])
sys.path.insert(0, str(runtime / 'v6/tools/thrall-looks'))
import thrall_review as thrall
def unexpected(*args, **kwargs):
    raise AssertionError('The saved-receipt smoke attempted a provider call')
thrall.sprite.read_luna = unexpected
sys.argv[1:] = ['read', str(work)]
raise SystemExit(thrall.main())
"""


def check_reconciled(destination):
    runtime = bulk.RECONCILED / 'runtime'
    terminal = read(bulk.RECONCILED / 'finished.json')
    with patch.object(pilot, 'RUNTIME', runtime):
        plan, bound = bulk.prepared_pilot()
        destination.mkdir(parents=True)
        rows = {}
        for key, entry in plan['looks']['thrall'].items():
            source = bulk.RECONCILED / 'thrall' / key
            work = destination / 'thrall' / key
            work.mkdir(parents=True)
            names = (*entry['source_files'], 'sprite-read.json')
            before = hashes(source, names)
            for name in entry['source_files']:
                shutil.copyfile(source / name, work / name)
            bulk.bind_native_edge_policy(work, entry['inputs'])
            proof = pilot.command(sys.executable, runtime / pilot.tool_path('thrall') / 'thrall_review.py',
                                  'prepare', work, capture_output=True)
            divider = bulk.verify_native_edge_policy(work)
            if hashes(work, entry['prepared_evidence']) != entry['prepared_evidence']:
                raise ValueError(f'{key}: running corrected preparation changed the approval evidence')
            shutil.copyfile(source / 'sprite-read.json', work / 'sprite-read.json')
            stage = terminal['results']['thrall'][key]
            expected_exit = 0 if stage == 'verified' else 65
            code, output = bulk.producer.run_phase(work, 'saved-read-smoke',
                                                   [sys.executable, '-c', REPLAY_READ, runtime, work])
            if code != expected_exit or hashes(source, names) != before:
                raise ValueError(f'{key}: stale or changed saved read: {output[-500:]}')
            verified = pilot.verify_exports(work)['sha256'] if stage == 'verified' else {}
            rows[key] = {'stage': stage, 'divider_pixels_removed': divider['removed_pixels'],
                         'prepared_evidence': json.loads(proof.stdout.splitlines()[-1]), 'verified_sha256': verified,
                         'saved_receipt_sha256': before['sprite-read.json']}
        earlier = [read(path)['looks'] for path in
                   (bulk.INITIAL_PILOT_PLAN, bulk.SECOND_PILOT_PLAN, bulk.PILOT_PLAN)]
        used = {kind: set().union(*(look[kind] for look in earlier)) for kind in pilot.KINDS}
        ledger = read(pilot.DRAIN)
        available = {kind: [key for key in ledger[kind]['untouched_ids'] if key not in used[kind]]
                     for kind in pilot.KINDS}
        render = bulk.render_index()
        if [len(available[kind]) for kind in pilot.KINDS] != [1583, 1447] or any(
                (kind, key) not in render for kind, keys in available.items() for key in keys):
            raise ValueError('The exact remaining list is not covered by the reviewed render indices')
        draft = destination / 'next-preparations'
        with patch.object(bulk.followup, 'RUN', draft), patch.object(pilot, 'RUN', draft):
            for kind in pilot.KINDS:
                look = available[kind][0]
                work = draft / kind / look
                bulk.prepare(f'{kind}/{look}', work, None, render)
        proof = {'provider_calls': 0, 'remote_writes': 0, 'terminal_evidence': bound,
                 'remaining': {kind: len(keys) for kind, keys in available.items()}, 'cases': rows}
        bulk.once(destination / 'proof.json', proof)
        print(bulk.digest(destination / 'proof.json'))


def check_merc_scope(destination, revision):
    """Use a scratch runtime and a fake worker to prove the selector and routing."""
    plan, evidence = bulk.prepared_pilot()
    source, publication, overrides = bulk.runtime_revision(plan, revision)
    both = bulk.untouched(bulk.SCOPE['both'], plan['looks'])
    choices = bulk.untouched(bulk.SCOPE['merc'], plan['looks'])
    keys = choices['merc']
    catalog = {'merc': read(pilot.REPO / pilot.tool_path('merc') / 'looks.json')}
    installed = read(pilot.REPO / bulk.checkpoint.REGISTRY)
    if ([len(both[kind]) for kind in pilot.KINDS] != [1583, 1447] or choices != {'merc': both['merc']}
            or not all(bulk.available(key, installed, catalog) for key in keys)):
        raise ValueError('Expected 1,583 untouched and locally unoccupied merc IDs')
    renders = bulk.render_index(('merc',))
    if any(tuple(key.split('/', 1)) not in renders for key in keys):
        raise ValueError('A merc is absent from its reviewed render index')
    destination.mkdir(parents=True)
    shadow = destination / 'scratch'
    with patch.object(bulk, 'RUN', shadow):
        bulk.freeze_runtime(source, overrides)
    runtime = shadow / 'runtime'
    scope = {'kind': 'merc', 'slots': {'merc': [0, 1]}}
    window = destination / 'window'
    window.mkdir()
    slots = destination / 'slots'
    visited = {}

    def visit(key, slot, directory, request, catalog, _remote, render, *_args):
        assert directory == window and request['keys'] == keys
        assert key.startswith('merc/') and slot in (0, 1)
        assert sorted(catalog) == ['merc'] and all(kind == 'merc' for kind, _ in render)
        assert key not in visited
        if not visited:
            claim = directory / key
            claim.mkdir(parents=True)
            bulk.once(claim / 'splash-request.json', {'synthetic': True})
        visited[key] = slot
        return 'native hold'

    with (patch.object(pilot, 'RUNTIME', runtime), patch.object(pilot, 'SLOTS', slots),
          patch.object(bulk, 'look', side_effect=visit), patch.object(bulk, 'publish', return_value={}),
          patch.object(bulk.queue, 'stop_requested', return_value=False),
          patch.object(bulk.producer, 'run_phase', side_effect=AssertionError('The dry run reached a provider phase')),
          redirect_stdout(io.StringIO())):
        rejected = window / 'off-scope'
        try:
            bulk.drive(rejected, {'keys': both['thrall'][:1]}, scope, {}, float('inf'), {})
        except ValueError:
            assert not rejected.exists()
        else:
            raise AssertionError('Merc-only worker accepted a thrall key')
        outcomes = bulk.drive(window, {'keys': keys, 'carry': {}}, scope, {}, float('inf'), {})
    assert set(visited) == set(outcomes) == set(keys) and set(visited.values()) == {0, 1}
    proof = {'provider_calls': 0, 'remote_writes': 0, 'scope': scope, 'merc_ids': keys,
             'review_commit': revision, 'terminal_evidence': evidence,
             'source_sha256': source, 'publication_sha256': publication,
             'slot_loads': {slot: list(visited.values()).count(slot) for slot in (0, 1)}}
    bulk.once(destination / 'proof.json', proof)
    print(bulk.digest(destination / 'proof.json'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    history = parser.add_mutually_exclusive_group()
    history.add_argument('--followup', action='store_true')
    history.add_argument('--reconciled', action='store_true')
    history.add_argument('--merc-scope', action='store_true')
    parser.add_argument('--review-commit')
    args = parser.parse_args()
    destination = args.destination.resolve()
    if args.merc_scope:
        check_merc_scope(destination, args.review_commit)
    elif args.reconciled:
        check_reconciled(destination)
    else:
        run(destination, args.followup)
