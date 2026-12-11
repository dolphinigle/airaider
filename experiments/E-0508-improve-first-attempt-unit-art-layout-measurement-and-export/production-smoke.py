"""Exercise prefixed production capture, receipt, review and checkpoint paths without calls."""

import argparse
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
        with (patch.object(pilot, 'REPO', pilot.RUNTIME),
              patch.object(bulk, 'prepared_pilot', return_value=(pilot_plan, {}))):
            published = bulk.publish(destination, sources, {}, {}, final=True)
    assert published['merc']['verified'] == [merc_key]
    assert published['thrall'] == ['catkin-man/thrall-artistry-1']
    assert all(archived[key] == hashes(source, archived[key]) for key, source in sources.items())
    result = {'provider_calls': 0, 'remote_writes': 0, 'phases': phases, 'published': published,
              'retained_sources_sha256': archived, 'pilot_capture_sha256': bulk.digest(pilot_root / 'plan.json')}
    bulk.once(destination / 'proof.json', result)
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    parser.add_argument('--followup', action='store_true')
    args = parser.parse_args()
    run(args.destination.resolve(), args.followup)
