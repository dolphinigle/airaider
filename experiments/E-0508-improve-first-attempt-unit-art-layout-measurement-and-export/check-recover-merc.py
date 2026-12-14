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


def main():
    with TemporaryDirectory() as temp:
        root = Path(temp).resolve()
        source, service = root / 'source', root / 'service'
        source.mkdir()
        service.mkdir()
        source_replay(source)
        isolated_start(service)
    print('Exact archived output refusal quarantined once. Invocation changes, held locks, preserved terminal evidence, '
          'and quota deadlines protected. Exact enabled disposable unit started once with no providers.')


if __name__ == '__main__':
    main()
