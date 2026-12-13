"""Reproduce the overnight crop failure through the four-worker driver without providers."""

from importlib import import_module
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from unittest.mock import MagicMock, patch

recovery = import_module('progress-merc')
policy, run = recovery.policy, recovery.run
FAILED = 'merc/orc-man/spirit-nature-4'


def main():
    plan = policy.check_plan(recovery.PREVIOUS_SHA)
    archived = run.WORK / FAILED
    source_inputs = run.receipt.prepared(archived, FAILED)
    for role in run.receipt.ROLES:
        run.receipt.completed(archived, role, source_inputs)
    names = {*run.receipt.PREPARED, 'prepared.json', 'native-edge-policy.json'}
    for role in run.receipt.ROLES:
        names.update((*run.receipt.saved(archived, role), f'{role}-request.json', f'{role}-outcome.json'))
    before = run.hashes(archived, names)
    next_keys = [key for key in plan['keys'] if not (run.WORK / key).exists()][:3]
    assert len(next_keys) == 3
    plan = {**plan, 'keys': [FAILED, *next_keys]}
    recovery.configure()
    with TemporaryDirectory() as temporary:
        root = Path(temporary)
        work = root / 'work'
        fixture = work / FAILED
        fixture.mkdir(parents=True)
        (root / 'slots').mkdir()
        for name in names:
            shutil.copyfile(archived / name, fixture / name)

        gate = policy.RUNTIME / run.pilot.tool_path('merc') / 'sprite_review.py'
        old = subprocess.run([sys.executable, gate, fixture, '--prepare-only'], capture_output=True, text=True)
        assert old.returncode == 1
        assert 'Expected an exact left splash crop with alpha from 0 to 254' in old.stderr
        observed = []

        def simulate_first_source(key, directory, role, _operator, inputs):
            assert key in next_keys and role == 'splash' and key not in observed
            assert run.receipt.prepared(directory, key) == inputs
            observed.append(key)
            return run.queue.terminal(key, directory, 'offline test source handoff')

        def zero_provider_phase(directory, name, command):
            assert name == 'sprite-code', 'Unexpected actual provider call'
            return recovery.phase(directory, name, command)

        with (patch.object(recovery, 'RUN', root), patch.object(policy, 'RUN', root),
              patch.object(run, 'WORK', work), patch.object(run, 'STATUS', root / 'status.json'),
              patch.object(run.pilot, 'SLOTS', root / 'slots'),
              patch.object(run.checkpoint, 'remote_tip', return_value='offline'),
              patch.object(run.checkpoint, 'remote_registry', return_value={}),
              patch.object(run.base, 'publish'), patch.object(run.base, 'phase', zero_provider_phase),
              patch.object(run, 'draw_once', side_effect=simulate_first_source)):
            meter = {'resets_at': run.time()+300}
            policy.process(plan, meter)
            policy.process(plan, meter)
            assert set(observed) == set(next_keys) and len(observed) == 3
        assert run.read(fixture / 'result.json')['stage'] == 'native hold'
        assert 'Splash crop alpha range 0..253' in run.read(fixture / 'pilot-result.json')['detail']
        assert run.hashes(fixture, names) == before and run.hashes(archived, names) == before
        assert not (fixture / 'sprite-review-request.json').exists()
        print('Exact old exit 1 reproduced, then typed native hold; three unrelated real prepared looks reached source boundary once.')

        latest = {'source request': {'epoch': 150}}
        stale = 150 + recovery.PROGRESS_TIMEOUT
        assert recovery.stale_deadline(latest, 100) == stale
        assert recovery.explicit_wait({'state': 'daily image quota wait', 'resumes_at': 6000}, stale)
        stopped = MagicMock()
        stopped.wait.return_value = False
        with (patch.object(recovery, 'RUN', root), patch.object(run, 'STATUS', root / 'status.json'),
              patch.object(recovery, 'time', side_effect=[100, stale]),
              patch.object(recovery, 'progress', return_value=latest),
              patch.object(recovery, 'notify') as notify):
            run.set_status('blocked on prerequisite', error='Offline sprite code failed with exit 1',
                           next_retry_epoch=stale+60)
            recovery.watch(plan['keys'], stopped)
            notify.assert_called_once_with('WATCHDOG=trigger')
            assert run.read(run.STATUS)['state'] == 'progress restart wait'
        print('Rolling retry heartbeat does not hide a stall; receipt-based watchdog triggers recovery.')
        with patch.object(recovery, 'CHECKPOINT_COMMAND') as git:
            recovery.checkpoint_command('git', 'push', timeout=None)
            git.assert_called_once_with('git', 'push', timeout=600)
        with (patch.object(recovery.fcntl, 'flock', side_effect=BlockingIOError),
              patch.object(recovery, 'monotonic', side_effect=[0, 121])):
            try:
                recovery.publication_lock(1, recovery.fcntl.LOCK_EX)
            except RuntimeError as error:
                assert 'checkpoint lock was busy' in str(error)
            else:
                raise AssertionError('The publisher blocked indefinitely on a busy lock')


if __name__ == '__main__':
    main()
