"""Exercise the independent recovery policy with archived evidence and a disposable unit."""

from importlib import import_module
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import patch

recovery = import_module('recover-merc')
production = import_module('durable-source-merc')
receipt = production.receipt
KEY = 'merc/easterner-man/blood-magic-6'


def fixture(root):
    return SimpleNamespace(RUN=root, run=SimpleNamespace(WORK=root / 'work'), fresh=production.fresh,
                           trial=SimpleNamespace(PRODUCTION=root), receipt=receipt,
                           queue=production.queue,
                           launch_failure=production.launch_failure, image_free_session=production.image_free_session,
                           prove_moderation=production.prove_moderation, classify=production.classify)


def source_replay(root):
    runtime = fixture(root)
    work = runtime.run.WORK / KEY
    work.mkdir(parents=True)
    original = production.run.WORK / KEY
    actual = receipt.read(original / 'result.json')
    preserved = actual['evidence']['role_evidence_sha256']
    for name in (*receipt.PREPARED, 'prepared.json', *preserved):
        shutil.copyfile(original / name, work / name)
    plan = {'keys': [KEY]}
    initial, later = 1000, 1140
    initial_status = {'state': 'blocked on prerequisite', 'at': 'retry-1', 'next_retry_epoch': 1020,
                      'error': 'The source outcome needs reconciliation.'}
    (root / 'progress.json').write_text('{"latest":{"source outcome":{"look":"' + KEY + '",'
                                        '"file":"splash-outcome.json","epoch":800}}}')
    status_path = root / 'status.json'
    recovery.monitor.write_state(status_path, initial_status)
    ledger = root / 'recover.json'
    slots = [root / f'slot-{slot}.lock' for slot in range(4)]
    for slot in slots:
        slot.touch()
    service = {'ActiveState': 'active', 'InvocationID': 'fixture-invocation'}
    assert recovery.retry_target(runtime, initial_status) == (KEY, 'splash', False)
    for error in ('The source outcome hashes changed.', 'Live worker dependencies unavailable.', 'Source outcome quota wait.'):
        assert recovery.retry_target(runtime, {**initial_status, 'error': error}) is None
    with (patch.object(recovery, 'show', return_value=service), patch.object(recovery, 'verify_live'),
          patch.object(recovery, 'time', return_value=later)):
        assert recovery.retry(runtime, plan, service, initial_status, {}, ledger, slots, initial, False)['action'] == 'observing'
        assert not (work / 'result.json').exists()
        later_status = {**initial_status, 'at': 'retry-2', 'next_retry_epoch': 1160}
        recovery.monitor.write_state(status_path, later_status)
        state = recovery.monitor.read(ledger)
        with patch.object(recovery, 'show', return_value={**service, 'InvocationID': 'different'}):
            assert recovery.retry(runtime, plan, service, later_status, state, ledger, slots, later, False)['action'] == 'blocked'
        with recovery.locks(slots[:1]):
            try:
                recovery.retry(runtime, plan, service, later_status, state, ledger, slots, later, False)
            except BlockingIOError:
                pass
            else:
                raise AssertionError('A held worker lock did not block recovery')
        wait = root / 'official-wait.json'
        recovery.monitor.write_state(wait, {'after': later + 1})
        assert recovery.protected(root, later_status, later)
        assert recovery.protected(root, later_status, later + 100)
        assert recovery.retry(runtime, plan, service, later_status, state, ledger, slots, later, False)['action'] == 'blocked'
        wait.unlink()
        assert recovery.retry(runtime, plan, service, later_status, state, ledger, slots, later, True)['action'] == 'would quarantine'
        assert not (work / 'result.json').exists()
        result = recovery.retry(runtime, plan, service, later_status, state, ledger, slots, later, False)
        assert result['action'] == 'quarantined' and result['attempted']
        assert receipt.read(work / 'result.json') == actual and receipt.hashes(work, preserved) == preserved
        try:
            recovery.retry(runtime, plan, service, later_status, state, ledger, slots, later, False)
        except ValueError:
            pass
        else:
            raise AssertionError('Recovery could touch an existing terminal receipt')
    assert receipt.hashes(original, preserved) == preserved


def systemctl(*args):
    return subprocess.run(['systemctl', '--user', *args], check=True, timeout=8, capture_output=True, text=True)


def isolated_start(root):
    runtime = fixture(root)
    runtime.run.WORK.mkdir()
    recovery.monitor.write_state(root / 'status.json', {'state': 'running'})
    path = root / 'recover.json'
    lock = root / 'slot-0.lock'
    lock.touch()
    (root / 'cohort.lock').touch()
    marker = root / 'started'
    unit = f'airaider-recovery-smoke-{os.getpid()}.service'
    config = Path(os.environ.get('XDG_CONFIG_HOME', Path.home() / '.config')) / 'systemd/user'
    fragment = config / unit
    command = f'/usr/bin/touch {marker}'
    definition = ('[Unit]\nDescription=Provider-free E-0508 recovery test\n\n[Service]\nType=oneshot\n'
                  f'RemainAfterExit=yes\nWorkingDirectory={root}\nExecStart={command}\n\n[Install]\nWantedBy=default.target\n')
    with fragment.open('x') as out:
        out.write(definition)
    try:
        systemctl('daemon-reload')
        systemctl('enable', unit)
        service = recovery.show(unit)
        assert recovery.drained(service)
        plan = {'keys': [KEY]}
        with (patch.object(recovery, 'UNIT', unit), patch.object(recovery, 'verify_live',
                 side_effect=lambda _runtime, _plan, service: recovery.verify_unit(unit, service, command, definition, root))):
            no_action = recovery.restart(runtime, plan, service, {}, path, [lock], 1000, True)
            assert no_action['action'] == 'would start' and not marker.exists()
            result = recovery.restart(runtime, plan, service, {}, path, [lock], 1000, False)
            assert result['action'] == 'start requested' and result['attempted']
            systemctl('start', unit)  # Wait on the same start job and verify its local artifact.
            assert marker.is_file()
            systemctl('stop', unit)
            duplicate = recovery.restart(runtime, plan, recovery.show(unit), recovery.monitor.read(path), path,
                                         [lock], 5000, False)
            assert duplicate['action'] == 'blocked' and not duplicate['attempted']
    finally:
        systemctl('disable', '--now', unit)
        fragment.unlink(missing_ok=True)
        systemctl('daemon-reload')


def daily_replay(root):
    original = production.SCRIPT.parent / 'raw/v10-daily-window-reconciliation-marker.json'
    assert recovery.digest(original) == '9b7c77840b0d2b2acd3ad2cf27ef66c47e326bb36e5e0f8b89185e53cfe32111'
    expected = receipt.read(original)
    deadline = expected['after']
    assert deadline == 1797258463
    runtime = fixture(root)
    shared = runtime.run.WORK
    keys = list(expected['carry'])
    for key in keys:
        archived = production.RUN / 'quota-history' / str(deadline) / key
        source = archived if archived.exists() else production.run.WORK / key
        shutil.copytree(source, shared / key)
    runner = production.run
    runtime.run.reset_queue = runner.reset_queue
    plan = {'keys': keys}
    state = root / 'status.json'
    proof_marker = root / 'official-wait.json'
    slots = [root / f'slot-{slot}.lock' for slot in range(4)]
    for slot in slots:
        slot.touch()
    (root / 'cohort.lock').touch()
    service = {'ActiveState': 'active', 'InvocationID': 'daily-fixture'}
    stalled = {'state': 'blocked on prerequisite', 'error': recovery.DAILY_CONFLICT}
    daily = {'state': recovery.DAILY_WAIT, 'resumes_at': deadline}
    with (patch.object(runner, 'WORK', shared), patch.object(runner, 'RUN', root),
          patch.object(recovery, 'show', return_value=service), patch.object(recovery, 'verify_live')):
        assert runner.reset_queue(keys) == expected['carry']

        class ObservedLegacyBlock(Exception):
            pass

        def legacy_wait(state, error):
            assert (state, str(error)) == ('blocked on prerequisite', recovery.DAILY_CONFLICT)
            raise ObservedLegacyBlock

        with (patch.object(runner.trial, 'PRODUCTION', root), patch.object(runner.signal, 'signal'),
              patch.object(runner.pilot, 'SLOTS', root / 'slots'), patch.object(runner, 'check_plan', return_value=plan),
              patch.object(runner, 'wait_recheck', legacy_wait),
              patch.object(runner, 'wait_for_weekly', side_effect=AssertionError('Probed before quota proof'))):
            try:
                runner.supervise('legacy-offline')
            except ObservedLegacyBlock:
                pass
            else:
                raise AssertionError('The real mismatch did not reproduce the original prerequisite failure')
        recovery.monitor.write_state(state, stalled)
        stop = root / 'stop'
        stop.touch()
        assert recovery.reconcile_daily(runtime, plan, service, slots, deadline - 1, False)['action'] == 'blocked'
        assert not proof_marker.exists()
        stop.unlink()
        assert recovery.reconcile_daily(runtime, plan, service, slots, deadline - 1, True)['action'] == 'would record quota wait'
        assert not proof_marker.exists()
        result = recovery.reconcile_daily(runtime, plan, service, slots, deadline - 1, False)
        assert result['action'] == 'quota wait recorded' and receipt.read(proof_marker) == expected
        assert recovery.reconcile_daily(runtime, plan, service, slots, deadline + 1, False)['action'] == 'blocked'
        assert recovery.matured_daily(runtime, plan, daily, deadline - 1) is None
        valid_sha = recovery.digest(proof_marker)
        assert recovery.matured_daily(runtime, plan, daily, deadline + 1) == valid_sha
        recovery.monitor.write_state(proof_marker, {**expected, 'after': deadline - 1})
        try:
            recovery.matured_daily(runtime, plan, daily, deadline - 1)
        except ValueError:
            pass
        else:
            raise AssertionError('An earlier marker bypassed the latest official reset')
        recovery.monitor.write_state(proof_marker, expected)
        assert recovery.digest(proof_marker) == valid_sha
        recovery.monitor.write_state(state, daily)
        down = {'ActiveState': 'inactive', 'MainPID': '0', 'ControlPID': '0', 'TasksCurrent': '', 'ControlGroup': ''}
        reserve = root / 'recover.json'
        with (patch.object(recovery, 'show', return_value=down),
              patch.object(recovery.subprocess, 'run', return_value=SimpleNamespace(returncode=0)) as start):
            too_soon = recovery.restart(runtime, plan, down, {}, reserve, slots, deadline - 1, False, valid_sha)
            assert too_soon['action'] == 'blocked' and not reserve.exists()
            start.assert_not_called()
            due = recovery.restart(runtime, plan, down, {}, reserve, slots, deadline + 1, False, valid_sha)
            assert due['action'] == 'start requested'
            again = recovery.restart(runtime, plan, down, receipt.read(reserve), reserve, slots, deadline + 3601, False, valid_sha)
            assert again['action'] == 'blocked'
            start.assert_called_once_with(['systemctl', '--user', 'start', '--no-block', recovery.UNIT],
                                          capture_output=True, timeout=2)
        clock = [deadline - 1]
        with (patch.object(runner, 'time', side_effect=lambda: clock[0]), patch.object(runner, 'sleep'),
              patch.object(runner, 'set_status') as status):
            assert runner.carry_after_reset() is False
            status.assert_called_once_with(recovery.DAILY_WAIT, resumes_at=deadline)
            assert runner.reset_queue(keys) == expected['carry']

        # Transfer the marker to an isolated successor. A crash after one
        # archive-and-copy must resume from that archive, preserving its splash.
        successor = root / 'successor'
        successor.mkdir()
        carried_marker = successor / proof_marker.name
        shutil.copyfile(proof_marker, carried_marker)
        assert recovery.digest(proof_marker) == recovery.digest(carried_marker)
        partial = next(key for key, proof in expected['carry'].items() if proof['completed_roles'])
        original_look = successor / 'quota-history' / str(deadline) / partial
        original_look.parent.mkdir(parents=True)
        (shared / partial).rename(original_look)
        runner.move_carry(original_look, shared / partial, partial, expected['carry'][partial])
        runtime.RUN = successor
        assert recovery.matured_daily(runtime, plan, daily, deadline + 1) == recovery.digest(carried_marker)

        reached = []

        def deny_early_access():
            assert clock[0] >= deadline
            return {'offline': 1}

        def offline_source(key, work, role, _operator, inputs):
            assert clock[0] >= deadline and receipt.prepared(work, key) == inputs
            reached.append((key, role))

        def process(_plan, _meter):
            for key, proof in expected['carry'].items():
                work = shared / key
                archive = successor / 'quota-history' / str(deadline) / key
                assert receipt.partial(archive, key, runner.queue.CACHE_ROOTS) == proof
                inputs = receipt.prepared(work, key)
                for role, sha in proof['completed_roles'].items():
                    assert receipt.completed(work, role, inputs) == sha
                    assert runner.role_step(key, work, role, '', inputs) is None
                only = proof['refusal']['role']
                assert not receipt.saved(work, only)
                runner.role_step(key, work, only, '', inputs)
                runner.queue.terminal(key, work, 'offline complete')

        (successor / 'cohort.lock').touch()
        with (patch.object(runner, 'RUN', successor), patch.object(runner, 'STATUS', successor / 'status.json'),
              patch.object(runner.trial, 'PRODUCTION', successor), patch.object(runner.pilot, 'SLOTS', successor / 'slots'),
              patch.object(runner, 'check_plan', return_value=plan), patch.object(runner, 'process', process),
              patch.object(runner, 'wait_for_weekly', deny_early_access), patch.object(runner, 'draw_once', offline_source),
              patch.object(runner, 'time', side_effect=lambda: clock[0]),
              patch.object(runner, 'sleep', side_effect=lambda _: clock.__setitem__(0, deadline + 1)),
              patch.object(runner.signal, 'signal')):
            assert runner.supervise('offline') == 0
        assert sorted(reached) == sorted((key, proof['refusal']['role']) for key, proof in expected['carry'].items())
        assert not carried_marker.exists() and proof_marker.is_file()


def main():
    with TemporaryDirectory() as temp:
        root = Path(temp).resolve()
        source, service = root / 'source', root / 'service'
        source.mkdir()
        service.mkdir()
        source_replay(source)
        isolated_start(service)
        daily = root / 'daily'
        daily.mkdir()
        daily_replay(daily)
    print('Exact archived output refusal quarantined once. Invocation changes, held locks, preserved terminal evidence, '
          'and quota deadlines protected. Exact enabled disposable unit started once with no providers.')
    print('Exact dual-reset evidence passed: latest reset, early wait, handover, partial carry, and one eligible role per look.')


if __name__ == '__main__':
    main()
