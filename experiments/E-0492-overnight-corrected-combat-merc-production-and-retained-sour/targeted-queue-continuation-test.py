#!/usr/bin/env python3
"""Exercise the resumed exact-art gate and one-use guards without provider calls."""

import importlib.util
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
loader = importlib.util.spec_from_file_location('resume', HERE / 'targeted-queue-continuation.py')
resume = importlib.util.module_from_spec(loader)
loader.loader.exec_module(resume)
queue, trial = resume.queue, resume.trial


def rejects(kind, thunk):
    try:
        thunk()
    except kind as error:
        return str(error)
    raise AssertionError(f'Expected {kind.__name__}')


def run():
    frozen = trial.read(resume.RUN / 'plan.json')
    row = frozen['looks'][0]
    assert row['look'] == resume.RECOVER
    queue.RUN = resume.V1
    old = queue.Job(row)
    proof = trial.read(old.stage / 'sprite-cut-report.json')['targeted_pose_repair']
    for key in ('reference_bounds', 'patch_bounds', 'result_bounds'):
        proof['placement'][key] = tuple(proof['placement'][key])
    inputs = trial.read(old.scope / 'prepared.json')['inputs_sha256']
    rejects(ValueError, lambda: resume.original_exact(old, proof, inputs))
    evidence = resume.exact_json(old, proof, inputs)
    assert evidence['images'] == trial.hashes(old.stage, evidence['images'])
    altered = deepcopy(proof)
    altered['placement']['changed_pixels'] += 1
    rejects(ValueError, lambda: resume.exact_json(old, altered, inputs))

    old_kinds = {}
    for look in frozen['excluded']:
        scope = resume.V1 / 'looks' / look
        old_kinds[look] = trial.read(scope / 'result.json')['stage']
        assert not (scope / 'draw-claimed.json').exists() and not (scope / 'review-claimed.json').exists()
    assert len(old_kinds) == 2 and set(old_kinds.values()) == {'offline-hold'}

    with TemporaryDirectory(dir=resume.RUN, prefix='resume-fixture-') as temp:
        queue.RUN = Path(temp)
        queue.PUBLICATION = queue.RUN / 'publication'
        recovered = queue.Job(row)
        calls = []

        def held_review(directory, log, command):
            assert Path(command[1]).name == 'sprite_review.py'
            assert (recovered.scope / 'review-claimed.json').is_file()
            assert not (recovered.scope / 'draw-claimed.json').exists()
            calls.append(command)
            (directory / log).write_text('Fixture simulated a review hold\n')
            return 65

        queue.pilot.run_logged = held_review
        assert resume.recover(recovered, frozen) is None
        assert len(calls) == 1 and not (recovered.scope / 'draw-claimed.json').exists()
        assert trial.read(recovered.scope / 'recovered-draw.json')['provider_calls_added'] == 0
        assert trial.read(recovered.scope / 'result.json')['stage'] == 'review-hold'
        assert trial.digest(recovered.draw / 'sheet.png') == trial.digest(old.draw / 'sheet.png')
        rejects(FileExistsError, lambda: resume.recover(recovered, frozen))
        assert len(calls) == 1
        quota_log = queue.RUN / 'quota.log'
        quota_log.write_text('usage_limit_reached')
        assert 'provider usage limit' in rejects(queue.StopQueue, lambda:
                                               queue.provider_outcome(recovered, queue.RUN, 65, quota_log.name))
        quota_log.write_text('')
        assert 'provider usage limit' in rejects(queue.StopQueue, lambda:
                                               queue.provider_outcome(recovered, queue.RUN, 75, quota_log.name))
        assert 'recover the exact attempt' in rejects(queue.StopQueue, lambda:
                                                     queue.provider_outcome(recovered, queue.RUN, 76, quota_log.name))

    print('Passed exact JSON proof comparison, saved native recovery, one review claim, '
          'offline-hold claim exclusion, quota and unresolved-provider stop guards. Zero provider calls.')


if __name__ == '__main__':
    run()
